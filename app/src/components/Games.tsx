import { useEffect, useMemo, useState } from 'react'
import { sound } from '../audio/sound'
import type { PairsQ, WheelQ } from '../content/types'

/* Floor 4 mini-games: the CSF wheel sorter and the memory-match card game.
   Both report their result once, when the player finishes. */

export const CSF_FUNCTIONS = [
  { code: 'GV', name: 'Govern', color: '#d98a0b' },
  { code: 'ID', name: 'Identify', color: '#2f6fd6' },
  { code: 'PR', name: 'Protect', color: '#7b4fd1' },
  { code: 'DE', name: 'Detect', color: '#c9a400' },
  { code: 'RS', name: 'Respond', color: '#d9433b' },
  { code: 'RC', name: 'Recover', color: '#1f9d63' },
]

function wedge(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`
  const large = a1 - a0 > Math.PI ? 1 : 0
  return `M${p(r0, a0)} L${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`
}

export function CsfWheel({ flash, onPick, disabled, size = 300 }: { flash?: { fn: number; ok: boolean } | null; onPick?: (fn: number) => void; disabled?: boolean; size?: number }) {
  const cx = 150, cy = 150
  const seg = (Math.PI * 2) / 5
  const start = -Math.PI / 2 - seg / 2
  const fill = (fn: number) => (flash && flash.fn === fn ? (flash.ok ? '#1f9d63' : '#d9433b') : CSF_FUNCTIONS[fn].color)
  const interactive = !!onPick && !disabled
  const btn = (fn: number) => interactive ? {
    role: 'button', tabIndex: 0, 'aria-label': CSF_FUNCTIONS[fn].name,
    onClick: () => onPick!(fn),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick!(fn) } },
  } : {}
  return (
    <svg className={`csf-wheel${interactive ? ' is-live' : ''}`} viewBox="0 0 300 300" width={size} height={size} role={interactive ? 'group' : 'img'} aria-label="NIST CSF 2.0 functions: Govern in the centre, surrounded by Identify, Protect, Detect, Respond and Recover">
      {[1, 2, 3, 4, 5].map((fn, i) => {
        const a0 = start + i * seg + 0.02, a1 = start + (i + 1) * seg - 0.02, mid = (a0 + a1) / 2
        return (
          <g key={fn} className="wseg" {...btn(fn)}>
            <path d={wedge(cx, cy, 66, 146, a0, a1)} fill={fill(fn)} />
            <text x={cx + 106 * Math.cos(mid)} y={cy + 106 * Math.sin(mid) + 5} textAnchor="middle" fontSize="15" fontWeight="800" fill="white">{CSF_FUNCTIONS[fn].name}</text>
          </g>
        )
      })}
      <g className="wseg" {...btn(0)}>
        <circle cx={cx} cy={cy} r={60} fill={fill(0)} />
        <text x={cx} y={cy + 6} textAnchor="middle" fontSize="17" fontWeight="800" fill="white">Govern</text>
      </g>
    </svg>
  )
}

export function WheelGame({ q, onDone, done }: { q: WheelQ; onDone: (ok: boolean, mistakes: number) => void; done: boolean }) {
  const [i, setI] = useState(0)
  const [miss, setMiss] = useState(0)
  const [flash, setFlash] = useState<{ fn: number; ok: boolean } | null>(null)
  const [wrongHere, setWrongHere] = useState(false)
  const [log, setLog] = useState<{ text: string; fn: number; first: boolean }[]>([])
  const item = q.items[i]

  function pick(fn: number) {
    if (done || !item || flash?.ok) return
    if (fn === item.fn) {
      setFlash({ fn, ok: true })
      void sound.play('correct', 0.6)
      const nextLog = [...log, { text: item.text, fn, first: !wrongHere }]
      setLog(nextLog)
      window.setTimeout(() => {
        setFlash(null); setWrongHere(false)
        if (i + 1 >= q.items.length) onDone(miss <= 1, miss)
        else setI(i + 1)
      }, 650)
    } else {
      setFlash({ fn, ok: false }); setWrongHere(true); setMiss(miss + 1)
      void sound.play('wrong', 0.5)
      window.setTimeout(() => setFlash(null), 450)
    }
  }

  return (
    <div className="wheel-game">
      <CsfWheel flash={flash} onPick={pick} disabled={done} />
      <div className="wheel-side">
        {!done && item && (
          <>
            <p className="wheel-count">Card {i + 1} of {q.items.length}{miss > 0 && <span> · {miss} {miss === 1 ? 'slip' : 'slips'}</span>}</p>
            <div className={`wheel-card${flash && !flash.ok ? ' is-shake' : ''}${flash?.ok ? ' is-ok' : ''}`} aria-live="polite">
              {item.text}
            </div>
            {wrongHere && !flash?.ok && <p className="wheel-hint">Not that one. Think about when this happens: before, during or after an attack, or setting the rules?</p>}
            {flash?.ok && <p className="wheel-why"><b>{CSF_FUNCTIONS[item.fn].name}.</b> {item.why}</p>}
          </>
        )}
        {done && (
          <ul className="wheel-log">
            {log.map((l, k) => (
              <li key={k}><span className="pill" style={{ background: CSF_FUNCTIONS[l.fn].color }}>{CSF_FUNCTIONS[l.fn].code}</span> {l.text}{!l.first && <em> (second try)</em>}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function seeded(seed: string) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return () => { h = (h * 1103515245 + 12345) >>> 0; return h / 4294967296 }
}

export function PairsGame({ q, qid, onDone, done }: { q: PairsQ; qid: string; onDone: (moves: number) => void; done: boolean }) {
  const cards = useMemo(() => {
    const all = q.pairs.flatMap(([a, b], k) => [{ k, side: 0, text: a }, { k, side: 1, text: b }])
    const r = seeded(qid)
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]] }
    return all
  }, [q, qid])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [miss, setMiss] = useState<number[]>([])

  useEffect(() => {
    if (open.length !== 2) return
    const [a, b] = open
    const hit = cards[a].k === cards[b].k
    const t = window.setTimeout(() => {
      if (hit) {
        const m = [...matched, cards[a].k]
        setMatched(m)
        void sound.play('correct', 0.5)
        if (m.length === q.pairs.length) onDone(moves)
      } else {
        setMiss([a, b]); void sound.play('ui-select', 0.4)
        window.setTimeout(() => setMiss([]), 350)
      }
      setOpen([])
    }, hit ? 260 : 820)
    return () => window.clearTimeout(t)
  }, [open, cards, matched, moves, q.pairs.length, onDone])

  function flip(i: number) {
    if (done || open.length === 2 || open.includes(i) || matched.includes(cards[i].k)) return
    void sound.play('paper', 0.3)
    const o = [...open, i]
    setOpen(o)
    if (o.length === 2) setMoves(moves + 1)
  }

  return (
    <div className="pairs">
      <p className="wheel-count">{matched.length} of {q.pairs.length} pairs · {moves} {moves === 1 ? 'move' : 'moves'}</p>
      <div className="pairs-grid">
        {cards.map((c, i) => {
          const isUp = open.includes(i) || matched.includes(c.k) || done
          const cls = `pcard${isUp ? ' is-up' : ''}${matched.includes(c.k) ? ' is-matched' : ''}${miss.includes(i) ? ' is-miss' : ''}${c.side === 0 ? ' is-code' : ''}`
          return (
            <button key={i} type="button" className={cls} onClick={() => flip(i)} aria-label={isUp ? c.text : `Hidden card ${i + 1}`} disabled={done}>
              <span className="pcard-in">
                <span className="pcard-back" aria-hidden>?</span>
                <span className="pcard-face">{c.text}</span>
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
