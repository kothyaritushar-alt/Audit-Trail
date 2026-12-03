import type { AmbienceId, SfxId } from '../content/types'

/* Small Web Audio engine: one-shot effects plus a cross-fading ambience loop.
   Files live in public/audio and can be swapped for new takes with the same names. */

const BASE = `${import.meta.env.BASE_URL}audio/`

class SoundEngine {
  private ctx: AudioContext | null = null
  private sfxGain: GainNode | null = null
  private ambGain: GainNode | null = null
  private buffers = new Map<string, Promise<AudioBuffer | null>>()
  private amb: { id: AmbienceId; src: AudioBufferSourceNode; gain: GainNode } | null = null
  private wantedAmb: AmbienceId | null = null
  private vol = { sfx: 0.8, amb: 0.45, muted: false }

  /** Call from a user gesture (browsers block audio until then). */
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (!AC) return
      this.ctx = new AC()
      this.sfxGain = this.ctx.createGain()
      this.ambGain = this.ctx.createGain()
      this.sfxGain.connect(this.ctx.destination)
      this.ambGain.connect(this.ctx.destination)
      this.applyVolumes()
      if (this.wantedAmb) void this.ambience(this.wantedAmb)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }

  setVolumes(sfx: number, amb: number, muted: boolean) {
    this.vol = { sfx, amb, muted }
    this.applyVolumes()
  }

  private applyVolumes() {
    if (!this.ctx || !this.sfxGain || !this.ambGain) return
    const t = this.ctx.currentTime
    this.sfxGain.gain.setTargetAtTime(this.vol.muted ? 0 : this.vol.sfx, t, 0.05)
    this.ambGain.gain.setTargetAtTime(this.vol.muted ? 0 : this.vol.amb, t, 0.2)
  }

  private load(id: string) {
    if (!this.ctx) return Promise.resolve(null)
    let p = this.buffers.get(id)
    if (!p) {
      const ctx = this.ctx
      p = fetch(`${BASE}${id}.mp3`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.statusText))))
        .then((b) => ctx.decodeAudioData(b))
        .catch(() => null)
      this.buffers.set(id, p)
    }
    return p
  }

  preload(ids: string[]) { ids.forEach((i) => void this.load(i)) }

  async play(id: SfxId, gain = 1) {
    if (!this.ctx || !this.sfxGain || this.vol.muted) return
    const buf = await this.load(id)
    if (!buf || !this.ctx || !this.sfxGain) return
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    const g = this.ctx.createGain()
    g.gain.value = gain
    src.connect(g).connect(this.sfxGain)
    src.start()
  }

  async ambience(id: AmbienceId | null) {
    this.wantedAmb = id
    if (!this.ctx || !this.ambGain) return
    if (this.amb?.id === id) return
    const ctx = this.ctx
    const old = this.amb
    if (old) {
      old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.6)
      setTimeout(() => { try { old.src.stop() } catch { /* already stopped */ } }, 3000)
      this.amb = null
    }
    if (!id) return
    const buf = await this.load(id)
    if (!buf || this.wantedAmb !== id || !this.ctx || !this.ambGain) return
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    const g = ctx.createGain()
    g.gain.value = 0
    src.connect(g).connect(this.ambGain)
    src.start()
    g.gain.setTargetAtTime(1, ctx.currentTime, 0.8)
    this.amb = { id, src, gain: g }
  }
}

export const sound = new SoundEngine()
