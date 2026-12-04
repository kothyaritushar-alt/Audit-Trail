import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { FlowEdge, FlowNode, FlowSpec, Tone } from '../content/flows'
import { sound } from '../audio/sound'

const TONE: Record<Tone, string> = { ink: '#17204a', red: '#d9433b', amber: '#d98a0b', green: '#1f9d63', mute: '#4b5579' }
const FONT = 'Atkinson Hyperlegible Next, sans-serif'
const STEP_MS = 3400

/** Point on a node's outline in the direction of another point, with a small gap. */
function rim(n: FlowNode, toward: { x: number; y: number }, gap = 4) {
  const dx = toward.x - n.x, dy = toward.y - n.y
  const len = Math.hypot(dx, dy) || 1
  if (n.shape === 'dot') {
    const r = n.w / 2 + gap
    return { x: n.x + (dx / len) * r, y: n.y + (dy / len) * r }
  }
  const hw = n.w / 2 + gap, hh = n.h / 2 + gap
  const t = Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
  return { x: n.x + dx * t, y: n.y + dy * t }
}

function edgeGeometry(e: FlowEdge, byId: Record<string, FlowNode>) {
  if (e.d) return { d: e.d, end: null as null | { x: number; y: number; a: number }, mid: { x: e.lx ?? 0, y: e.ly ?? 0 } }
  const a = byId[e.from!], b = byId[e.to!]
  const p = rim(a, b), q = rim(b, a, e.arrow ? 7 : 4)
  const ang = Math.atan2(q.y - p.y, q.x - p.x)
  return { d: `M${p.x.toFixed(1)} ${p.y.toFixed(1)} L${q.x.toFixed(1)} ${q.y.toFixed(1)}`, end: { x: q.x, y: q.y, a: ang }, mid: { x: e.lx ?? (p.x + q.x) / 2, y: e.ly ?? (p.y + q.y) / 2 - 7 } }
}

function Arrowhead({ x, y, a, color }: { x: number; y: number; a: number; color: string }) {
  const s = 7
  const pts = [[x + Math.cos(a) * 3, y + Math.sin(a) * 3], [x - Math.cos(a - 0.5) * s, y - Math.sin(a - 0.5) * s], [x - Math.cos(a + 0.5) * s, y - Math.sin(a + 0.5) * s]]
  return <polygon className="fl-head" points={pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')} fill={color} />
}

function NodeShape({ n }: { n: FlowNode }) {
  const c = TONE[n.tone ?? 'ink']
  if (n.shape === 'text') return null
  if (n.shape === 'dot') {
    return <circle className="fl-box" cx={n.x} cy={n.y} r={n.w / 2} fill={n.tone === 'green' || n.tone === 'amber' ? c : 'white'} stroke={c} strokeWidth={2.2} />
  }
  const rx = n.shape === 'pill' ? n.h / 2 : 10
  return <rect className="fl-box" x={n.x - n.w / 2} y={n.y - n.h / 2} width={n.w} height={n.h} rx={rx} fill="white" stroke={c} strokeWidth={2.2} strokeDasharray={n.dashed ? '5 4' : undefined} />
}

function NodeText({ n }: { n: FlowNode }) {
  const c = TONE[n.tone ?? 'ink']
  if (n.shape === 'dot') {
    const filled = n.tone === 'green' || n.tone === 'amber'
    return (
      <>
        {n.tag && <text x={n.x} y={n.y + 5.5} fontSize={15} fontWeight={800} textAnchor="middle" fill={filled ? 'white' : TONE.ink} fontFamily={FONT}>{n.tag}</text>}
        <text x={n.x} y={n.below ? n.y + n.h / 2 + 16 : n.y - n.h / 2 - 8} fontSize={11.5} fontWeight={700} textAnchor="middle" fill={TONE.ink} fontFamily={FONT}>{n.label}</text>
        {n.sub && <text x={n.x} y={n.y + n.h / 2 + (n.below ? 30 : 16)} fontSize={10} fontWeight={400} textAnchor="middle" fill={TONE.mute} fontFamily={FONT}>{n.sub}</text>}
      </>
    )
  }
  const hasTag = !!n.tag, hasSub = !!n.sub
  const labelY = n.y + (hasSub ? -3 : 4.5) + (hasTag ? 6 : 0)
  return (
    <>
      {hasTag && <text x={n.x} y={n.y - 7} fontSize={10} fontWeight={800} textAnchor="middle" fill={TONE.amber} fontFamily={FONT}>{n.tag}</text>}
      <text x={n.x} y={labelY} fontSize={n.label.length > 18 ? 12 : 13.5} fontWeight={700} textAnchor="middle" fill={n.tone === 'mute' ? TONE.mute : n.tone ? c : TONE.ink} fontFamily={FONT}>{n.label}</text>
      {hasSub && <text x={n.x} y={labelY + 15} fontSize={10.5} fontWeight={400} textAnchor="middle" fill={TONE.mute} fontFamily={FONT}>{n.sub}</text>}
    </>
  )
}

/**
 * A diagram that builds itself one step at a time, with a caption for each step.
 * `still` draws the finished diagram with no controls (for concept sheets and print).
 */
export default function FlowDiagram({ spec, still = false }: { spec: FlowSpec; still?: boolean }) {
  const uid = useId().replace(/:/g, '')
  const reduce = useMemo(() => typeof document !== 'undefined' && document.documentElement.classList.contains('reduce-motion'), [])
  const last = spec.steps.length - 1
  const [cur, setCur] = useState(still || reduce ? last : 0)
  const [playing, setPlaying] = useState(!still && !reduce)
  const [note, setNote] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const byId = useMemo(() => Object.fromEntries(spec.nodes.map((n) => [n.id, n])), [spec])
  const shownAt = useMemo(() => {
    const m: Record<string, number> = {}
    spec.steps.forEach((s, i) => s.show.forEach((id) => { if (!(id in m)) m[id] = i }))
    return m
  }, [spec])
  const visible = (id: string) => (shownAt[id] ?? -1) <= cur
  const step = spec.steps[cur]
  const focusId = note ?? step.focus ?? [...step.show].reverse().find((id) => byId[id] && byId[id].shape !== 'text')
  const caption = note ? spec.steps[shownAt[note] ?? cur].caption : step.caption

  // autoplay: advance until the last step, then stop
  useEffect(() => {
    if (!playing) return
    if (cur >= last) { setPlaying(false); return }
    timer.current = setTimeout(() => setCur((c) => Math.min(last, c + 1)), cur === 0 ? STEP_MS * 0.8 : STEP_MS)
    return () => { if (timer.current) clearTimeout(timer.current) }
  }, [playing, cur, last])

  const go = (i: number) => { setPlaying(false); setNote(null); setCur(Math.max(0, Math.min(last, i))); void sound.play('ui-click', 0.4) }
  const replay = () => { setNote(null); setCur(0); setPlaying(true); void sound.play('ui-click', 0.4) }
  const tapNode = (id: string) => { setPlaying(false); setNote(id === note ? null : id); void sound.play('ui-click', 0.35) }
  const onKey = (e: KeyboardEvent, id: string) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); tapNode(id) } }

  const [w, h] = spec.viewBox
  return (
    <figure className={`flow${still ? ' is-still' : ''}`}>
      <svg viewBox={`0 0 ${w} ${h}`} role={still ? 'img' : 'group'} aria-label={spec.title}>
        <defs>
          {(Object.keys(TONE) as Tone[]).map((t) => (
            <marker key={t} id={`fh${uid}${t}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={TONE[t]} /></marker>
          ))}
        </defs>
        {spec.edges.map((e) => {
          const g = edgeGeometry(e, byId)
          const color = TONE[e.tone ?? 'ink']
          const on = visible(e.id)
          return (
            <g key={e.id} className={`fl-edge${on ? ' is-in' : ''}${e.dashed ? ' is-dashed' : ''}`} aria-hidden="true">
              <path d={g.d} fill="none" stroke={color} strokeWidth={2} pathLength={e.dashed ? undefined : 1} strokeDasharray={e.dashed ? '5 4' : undefined} markerEnd={e.arrow && !g.end ? `url(#fh${uid}${e.tone ?? 'ink'})` : undefined} />
              {e.arrow && g.end && <Arrowhead x={g.end.x} y={g.end.y} a={g.end.a} color={color} />}
              {e.label && <text className="fl-elabel" x={g.mid.x} y={g.mid.y} fontSize={10} fontWeight={400} textAnchor="middle" fill={TONE.mute} fontFamily={FONT}>{e.label}</text>}
            </g>
          )
        })}
        {spec.nodes.map((n) => {
          const on = visible(n.id)
          const tappable = !still && on && n.shape !== 'text'
          const focus = tappable && n.id === focusId
          return (
            <g key={n.id}
              className={`fl-node${on ? ' is-in' : ''}${focus ? ' is-focus' : ''}`}
              role={tappable ? 'button' : undefined}
              tabIndex={tappable ? 0 : undefined}
              aria-label={tappable ? `${n.label}: ${spec.steps[shownAt[n.id] ?? 0]?.caption ?? ''}` : undefined}
              aria-hidden={on ? undefined : true}
              onClick={tappable ? () => tapNode(n.id) : undefined}
              onKeyDown={tappable ? (e) => onKey(e, n.id) : undefined}>
              {focus && (n.shape === 'dot'
                ? <circle className="fl-halo" cx={n.x} cy={n.y} r={n.w / 2 + 7} />
                : <rect className="fl-halo" x={n.x - n.w / 2 - 5} y={n.y - n.h / 2 - 5} width={n.w + 10} height={n.h + 10} rx={n.shape === 'pill' ? (n.h + 10) / 2 : 14} />)}
              <NodeShape n={n} />
              <NodeText n={n} />
            </g>
          )
        })}
      </svg>
      {!still && (
        <figcaption className="flow-bar">
          <p className="flow-caption" aria-live="polite">
            <span className="flow-count">{note ? 'About this box' : `Step ${cur + 1} of ${spec.steps.length}`}</span>
            {caption}
          </p>
          <div className="flow-controls">
            <button type="button" className="flow-btn" onClick={() => go(cur - 1)} disabled={cur === 0 && !note} aria-label="Previous step">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <div className="flow-dots" aria-hidden="true">
              {spec.steps.map((_, i) => <i key={i} className={i < cur ? 'is-done' : i === cur ? 'is-now' : ''} />)}
            </div>
            {cur < last ? (
              <button type="button" className="flow-btn is-next" onClick={() => go(cur + 1)} aria-label="Next step">
                <span>Next step</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            ) : (
              <button type="button" className="flow-btn is-next" onClick={replay}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" /></svg>
                <span>Replay</span>
              </button>
            )}
          </div>
          <p className="flow-hint">Tap any box to read about it.</p>
        </figcaption>
      )}
    </figure>
  )
}
