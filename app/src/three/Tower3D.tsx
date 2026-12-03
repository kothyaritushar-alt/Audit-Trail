import { WORLDS } from '../content/worlds'
import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Environment, Html, Lightformer, MeshReflectorMaterial, OrbitControls, useGLTF } from '@react-three/drei'
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'

/* The Novaterra Tower HQ. Geometry is modelled in Blender (see /blender/tower.py)
   and restyled here so each floor can light up as the player progresses. */

export type FloorState = 'locked' | 'open' | 'done'
const LIVE_FLOORS = WORLDS.filter((w) => w.open).length

const MODEL = `${import.meta.env.BASE_URL}models/novaterra-tower.glb`
const LOBBY_H = 1.7
const BAND_H = 1.25
const FLOORS = 13
const TOWER_TOP = LOBBY_H + FLOORS * BAND_H
const floorY = (f: number) => LOBBY_H + f * BAND_H + BAND_H / 2

const STRIP = {
  locked: new THREE.Color('#3a4280'),
  open: new THREE.Color('#f5a524'),
  done: new THREE.Color('#2ee69b'),
}

interface TowerProps {
  floors: FloorState[]
  hover: number | null
  onHover: (f: number | null) => void
  onSelect: (f: number) => void
  mode: 'title' | 'hub' | 'idle'
  reduceMotion: boolean
  low: boolean
  labels: string[]
}

function floorFromName(name: string): number | null {
  const m = /^(Glass|Strip|Inner|Slab)_(\d\d)/.exec(name)
  return m ? Number(m[2]) : null
}

const noRaycast = () => {}

function cityMaterial() {
  const mat = new THREE.MeshStandardMaterial({ color: '#141a40', roughness: 0.7, metalness: 0.15 })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWNorm;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvWNorm = normalize(mat3(modelMatrix) * objectNormal);')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vWPos;
varying vec3 vWNorm;
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{
  vec3 n = normalize(vWNorm);
  float side = 1.0 - step(0.5, abs(n.y));
  vec2 uv = abs(n.x) > 0.5 ? vec2(vWPos.z, vWPos.y) : vec2(vWPos.x, vWPos.y);
  vec2 cs = vec2(0.42, 0.34);
  vec2 cell = floor(uv / cs);
  vec2 f = fract(uv / cs);
  float win = step(0.2, f.x) * step(f.x, 0.8) * step(0.25, f.y) * step(f.y, 0.75);
  float h = hash12(cell + vec2(floor(vWPos.x * 0.3) * 17.0, floor(vWPos.z * 0.3) * 31.0));
  float lit = step(0.74, h);
  vec3 col = mix(vec3(1.0, 0.68, 0.32), vec3(0.72, 0.8, 1.0), step(0.95, h));
  float ground = smoothstep(0.2, 0.6, vWPos.y);
  totalEmissiveRadiance += col * win * lit * side * ground * 1.5;
}`)
  }
  return mat
}

function Rain({ count, active }: { count: number; active: boolean }) {
  const ref = useRef<THREE.ShaderMaterial>(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 2 * 3)
    const seed = new Float32Array(count * 2 * 2)
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 34
      const a = Math.random() * Math.PI * 2
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      const y = Math.random() * 30
      const sp = 14 + Math.random() * 8
      for (let k = 0; k < 2; k++) {
        pos.set([x, y, z], (i * 2 + k) * 3)
        seed.set([sp, k], (i * 2 + k) * 2)
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('seed', new THREE.BufferAttribute(seed, 2))
    return g
  }, [count])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color('#9fb0ff') } },
        vertexShader: `
          attribute vec2 seed; uniform float uTime; varying float vA;
          void main(){
            vec3 p = position;
            float y = mod(p.y - uTime * seed.x, 30.0);
            p.y = y - seed.y * 0.55; p.x += seed.y * 0.06;
            vA = (1.0 - seed.y) * 0.55 + 0.1;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }`,
        fragmentShader: `uniform vec3 uColor; varying float vA; void main(){ gl_FragColor = vec4(uColor, vA * 0.45); }`,
      }),
    [],
  )
  useFrame((_, dt) => {
    if (active && ref.current) ref.current.uniforms.uTime.value += dt
  })
  return (
    <lineSegments geometry={geo} frustumCulled={false} raycast={noRaycast}>
      <primitive object={mat} ref={ref} attach="material" />
    </lineSegments>
  )
}

function FloorTag({ floor, label, locked }: { floor: number; label: string; locked: boolean }) {
  const g = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const right = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    if (!g.current) return
    right.setFromMatrixColumn(camera.matrixWorld, 0).normalize()
    g.current.position.set(right.x * 2.4, floorY(floor), right.z * 2.4)
  })
  return (
    <group ref={g}>
      <Html zIndexRange={[8, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`floor-tag${locked ? ' is-locked' : ''}`}>{label}</div>
      </Html>
    </group>
  )
}

function TowerModel({ floors, hover, onHover, onSelect, mode, reduceMotion, low }: TowerProps) {
  const gltf = useGLTF(MODEL)
  const scene = gltf.scene
  const mats = useMemo(() => {
    const strips = Array.from({ length: FLOORS }, () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#3a4280', emissiveIntensity: 1, toneMapped: false }))
    const inners = Array.from({ length: FLOORS }, () => new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#f7c873', emissiveIntensity: 0.03 }))
    return {
      strips,
      inners,
      glass: new THREE.MeshPhysicalMaterial({ color: '#141b46', metalness: 0.9, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }),
      slab: new THREE.MeshStandardMaterial({ color: '#262d5e', metalness: 0.45, roughness: 0.5 }),
      fin: new THREE.MeshStandardMaterial({ color: '#9aa2cf', metalness: 1, roughness: 0.22, envMapIntensity: 1.2 }),
      beacon: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#d9433b', emissiveIntensity: 4, toneMapped: false }),
      lobby: new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#f7c873', emissiveIntensity: 1.1 }),
      city: cityMaterial(),
    }
  }, [])

  useEffect(() => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const n = mesh.name
      const f = floorFromName(n)
      if (n.startsWith('Strip_') && f !== null) mesh.material = mats.strips[f]
      else if (n.startsWith('Inner_') && f !== null) mesh.material = mats.inners[f]
      else if (n.startsWith('Glass_') || n === 'Lobby' || n === 'Crown_2') mesh.material = mats.glass
      else if (n.startsWith('Slab_') || n === 'Canopy' || n === 'Crown_1') mesh.material = mats.slab
      else if (n === 'Crown_Strip') mesh.material = mats.strips[FLOORS - 1]
      else if (n === 'Fins' || n === 'Antenna') mesh.material = mats.fin
      else if (n === 'Beacon') mesh.material = mats.beacon
      else if (n === 'LobbyGlow') mesh.material = mats.lobby
      else if (n === 'City') mesh.material = mats.city
      else if (n === 'Ground') mesh.visible = false
      if (f === null || n.startsWith('Inner_')) mesh.raycast = noRaycast
    })
  }, [scene, mats])

  const intro = useRef(0)
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    intro.current = Math.min(1.6, intro.current + dt * (reduceMotion ? 10 : 0.32))
    const wave = intro.current * FLOORS
    for (let f = 0; f < FLOORS; f++) {
      const st = mode === 'title' ? (f < LIVE_FLOORS ? 'done' : 'open') : floors[f] ?? 'locked'
      const target = STRIP[st]
      const m = mats.strips[f]
      const isHover = hover === f && mode === 'hub'
      const lit = f < wave
      const base = st === 'locked' ? 0.55 : st === 'done' ? 2.2 : 2.8
      const pulse = st === 'open' && !reduceMotion ? 0.5 + 0.5 * Math.sin(t * 2.4 + f * 0.4) : 1
      m.emissive.lerp(target, 0.12)
      const k = (lit ? base * (st === 'open' ? 0.7 + 0.5 * pulse : 1) : 0.05) * (isHover ? 1.8 : 1)
      m.emissiveIntensity += (k - m.emissiveIntensity) * 0.12
      const inner = mats.inners[f]
      const ik = st === 'locked' ? 0.03 : isHover ? 1.4 : 0.75
      inner.emissiveIntensity += ((lit ? ik : 0.02) - inner.emissiveIntensity) * 0.1
    }
    mats.beacon.emissiveIntensity = reduceMotion ? 3 : Math.sin(t * 3) > 0.6 ? 6 : 0.2
  })

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (mode !== 'hub') return
    e.stopPropagation()
    const f = floorFromName(e.object.name)
    onHover(f)
    document.body.style.cursor = f !== null ? 'pointer' : ''
  }
  const onOut = () => {
    if (mode !== 'hub') return
    onHover(null)
    document.body.style.cursor = ''
  }
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (mode !== 'hub') return
    e.stopPropagation()
    const f = floorFromName(e.object.name)
    if (f !== null) onSelect(f)
  }

  return (
    <>
      <primitive object={scene} onPointerMove={onMove} onPointerOut={onOut} onClick={onClick} />
      <mesh rotation-x={-Math.PI / 2} position-y={0.001} raycast={noRaycast}>
        <planeGeometry args={[160, 160]} />
        {low ? (
          <meshStandardMaterial color="#0b0e26" roughness={0.3} metalness={0.6} />
        ) : (
          <MeshReflectorMaterial
            resolution={512}
            mirror={0.55}
            blur={[280, 90]}
            mixBlur={1}
            mixStrength={1.6}
            depthScale={0.6}
            minDepthThreshold={0.4}
            color="#0a0d24"
            metalness={0.6}
            roughness={0.85}
          />
        )}
      </mesh>
    </>
  )
}

function CameraRig({ mode, reduceMotion }: { mode: TowerProps['mode']; reduceMotion: boolean }) {
  const { camera, size } = useThree()
  const narrow = size.width < 860
  useFrame((state) => {
    if (mode !== 'title') return
    const t = reduceMotion ? 0.6 : state.clock.elapsedTime * 0.05 + 0.6
    const r = narrow ? 36 : 31
    camera.position.set(Math.cos(t) * r, narrow ? 12 : 13, Math.sin(t) * r)
    camera.lookAt(narrow ? 0 : -5.5, narrow ? 13 : 11.5, 0)
  })
  return null
}

function HubCamera({ narrow }: { narrow: boolean }) {
  const { camera } = useThree()
  useEffect(() => {
    camera.position.set(narrow ? 20 : 17, narrow ? 15 : 14, narrow ? 26 : 22)
  }, [camera, narrow])
  return null
}

function Scene(props: TowerProps) {
  const { mode, reduceMotion, low, hover, labels, floors } = props
  const { size } = useThree()
  const narrow = size.width < 860
  return (
    <>
      <color attach="background" args={['#0b0d2a']} />
      <fogExp2 attach="fog" args={['#0d1030', 0.021]} />
      <ambientLight intensity={0.35} color="#8f98d8" />
      <directionalLight position={[-12, 24, 10]} intensity={0.9} color="#a8b2ff" />
      <pointLight position={[3, 2, 6]} intensity={30} distance={22} color="#f5a524" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#7f8cff" position={[0, 14, -14]} scale={[30, 6, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#f5a524" position={[14, 3, 4]} rotation-y={-Math.PI / 2} scale={[20, 3, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffffff" position={[-14, 8, 2]} rotation-y={Math.PI / 2} scale={[12, 12, 1]} />
      </Environment>
      <Suspense fallback={null}>
        <TowerModel {...props} />
      </Suspense>
      <Rain count={low ? 700 : 1800} active={!reduceMotion && mode !== 'idle'} />
      {mode === 'hub' && hover !== null && <FloorTag floor={hover} label={labels[hover]} locked={floors[hover] === 'locked'} />}
      <CameraRig mode={mode} reduceMotion={reduceMotion} />
      {mode === 'hub' && <HubCamera narrow={narrow} />}
      {mode === 'hub' && (
        <OrbitControls
          makeDefault
          target={[narrow ? 0 : 3.2, narrow ? 11 : 9.5, 0]}
          enablePan={false}
          minDistance={16}
          maxDistance={44}
          minPolarAngle={0.85}
          maxPolarAngle={1.3}
          autoRotate={!reduceMotion}
          autoRotateSpeed={0.35}
          enableDamping
        />
      )}
      {!low && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={0.85} luminanceThreshold={0.62} luminanceSmoothing={0.25} />
          <Vignette offset={0.28} darkness={0.72} />
        </EffectComposer>
      )}
    </>
  )
}

class GLBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

export default function Tower3D(props: TowerProps) {
  const poster = <div className="stage-poster" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}art/keyart.jpg)` }} />
  return (
    <div className="stage" aria-hidden={props.mode !== 'hub'}>
      <GLBoundary fallback={poster}>
        <Canvas
          dpr={props.low ? [1, 1.25] : [1, 1.75]}
          frameloop={props.mode === 'idle' ? 'demand' : 'always'}
          camera={{ position: [24, 8, 26], fov: 38, near: 0.5, far: 220 }}
          gl={{ antialias: !props.low, powerPreference: 'high-performance' }}
          onPointerMissed={() => props.onHover(null)}
        >
          <Scene {...props} />
        </Canvas>
      </GLBoundary>
    </div>
  )
}

useGLTF.preload(MODEL)
export { TOWER_TOP }
