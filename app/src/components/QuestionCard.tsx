import { useMemo, useState } from 'react'
import type { Question } from '../content/types'
import { sound } from '../audio/sound'
import { PairsGame, WheelGame } from './Games'
import { heatColor } from './ConceptVisual'
import Sources from './Sources'

const KEYS = 'ABCDEFGH'

function shuffle<T>(arr: T[], seed: string): T[] {
  // deterministic shuffle so the order doesn't jump between renders
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0
    const j = h % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function Tick({ right }: { right: boolean }) {
  return (
    <div className="tick" aria-hidden>
      <svg viewBox="0 0 48 48">
        {right ? (
          <path d="M8 26 L19 37 L41 11" fill="none" stroke="#1f9d63" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M24 6 C 10 6, 5 18, 7 27 C 9 38, 22 44, 33 39 C 44 33, 44 16, 34 9 C 28 5, 18 6, 14 10" fill="none" stroke="#d9433b" strokeWidth="4" strokeLinecap="round" />
        )}
      </svg>
    </div>
  )
}

const TYPE_HINT: Record<Question['type'], string> = {
  single: 'Choose one answer',
  multi: 'Choose all that apply',
  order: 'Tap the steps in order',
  sort: 'Pick a label for each item',
  number: 'Type a number',
  grid: 'Tap a square on the heat map',
  spot: 'Tap the line with the problem',
  wheel: 'Tap the right part of the wheel',
  pairs: 'Flip two cards to find a pair',
  rows: 'Pick one option on every row',
}

export default function QuestionCard({ q, qid, onResult, pitch = 1 }: { q: Question; qid: string; onResult: (right: boolean) => void; pitch?: number }) {
  const [checked, setChecked] = useState(false)
  const [right, setRight] = useState(false)
  const [pick, setPick] = useState<number | null>(null)
  const [multi, setMulti] = useState<number[]>([])
  const [sorts, setSorts] = useState<Record<number, number>>({})
  const [order, setOrder] = useState<number[]>([])
  const [num, setNum] = useState('')
  const [cell, setCell] = useState<[number, number] | null>(null)
  const [game, setGame] = useState<{ ok: boolean; note: string } | null>(null)
  const [rows, setRows] = useState<Record<number, number>>({})

  const orderPool = useMemo(() => (q.type === 'order' ? shuffle(q.items.map((_, i) => i), qid) : []), [q, qid])

  const ready = (() => {
    switch (q.type) {
      case 'single': return pick !== null
      case 'multi': return multi.length > 0
      case 'sort': return Object.keys(sorts).length === q.items.length
      case 'order': return order.length === q.items.length
      case 'number': return num.trim() !== '' && !Number.isNaN(parseNum(num))
      case 'grid': return cell !== null
      case 'spot': return pick !== null
      case 'wheel': case 'pairs': return game !== null
      case 'rows': return Object.keys(rows).length === q.rows.length
    }
  })()

  function parseNum(s: string) {
    return Number(s.replace(/[₹,\s]/g, ''))
  }

  function check(gameOk?: boolean) {
    let ok = false
    switch (q.type) {
      case 'single': ok = pick === q.answer; break
      case 'multi': ok = multi.length === q.answers.length && q.answers.every((a) => multi.includes(a)); break
      case 'sort': ok = q.items.every((it, i) => sorts[i] === it.bucket); break
      case 'order': ok = order.every((v, i) => v === i); break
      case 'number': {
        const v = parseNum(num)
        const tol = q.tolerance ?? Math.max(0.0001, Math.abs(q.answer) * 0.005)
        ok = Math.abs(v - q.answer) <= tol
        break
      }
      case 'grid': ok = !!cell && cell[0] === q.answer[0] && cell[1] === q.answer[1]; break
      case 'spot': ok = pick === q.answer; break
      case 'wheel': case 'pairs': ok = gameOk ?? game?.ok ?? false; break
      case 'rows': ok = q.rows.every((r, i) => rows[i] === r.answer); break
    }
    setChecked(true)
    setRight(ok)
    void sound.play(ok ? 'correct' : 'wrong', 1, ok ? pitch : 1)
    onResult(ok)
  }

  const optClass = (_i: number, isPicked: boolean, isAnswer: boolean) => {
    if (!checked) return `opt${isPicked ? ' is-picked' : ''}`
    if (isAnswer) return 'opt is-right'
    if (isPicked) return 'opt is-wrong'
    return 'opt'
  }

  return (
    <div className="paper q on-paper">
      <span className="qtype">{TYPE_HINT[q.type]}</span>
      <h2>{q.prompt}</h2>

      {q.type === 'single' && (
        <div className="opts" role="radiogroup">
          {q.options.map((o, i) => (
            <button key={i} type="button" role="radio" aria-checked={pick === i} disabled={checked}
              className={optClass(i, pick === i, i === q.answer)}
              onClick={() => { setPick(i); void sound.play('ui-select', 0.6) }}>
              <span className="key">{KEYS[i]}</span><span>{o}</span>
            </button>
          ))}
        </div>
      )}

      {q.type === 'multi' && (
        <div className="opts" role="group">
          {q.options.map((o, i) => {
            const on = multi.includes(i)
            return (
              <button key={i} type="button" role="checkbox" aria-checked={on} disabled={checked}
                className={optClass(i, on, q.answers.includes(i))}
                onClick={() => { setMulti(on ? multi.filter((x) => x !== i) : [...multi, i]); void sound.play('ui-select', 0.6) }}>
                <span className="key">{on ? '✓' : KEYS[i]}</span><span>{o}</span>
              </button>
            )
          })}
        </div>
      )}

      {q.type === 'sort' && (
        <div className="sort-rows">
          {q.items.map((it, i) => {
            const st = checked ? (sorts[i] === it.bucket ? ' is-right' : ' is-wrong') : ''
            return (
              <div key={i} className={`sort-row${st}`}>
                <p>{it.text}</p>
                <div className="chips" role="radiogroup" aria-label={it.text}>
                  {q.buckets.map((b, k) => (
                    <button key={k} type="button" role="radio" aria-checked={sorts[i] === k} disabled={checked}
                      className={`chip${sorts[i] === k ? ' is-on' : ''}${checked && k === it.bucket ? ' is-answer' : ''}`}
                      onClick={() => { setSorts({ ...sorts, [i]: k }); void sound.play('ui-select', 0.5) }}>
                      {b}
                    </button>
                  ))}
                </div>
                {checked && sorts[i] !== it.bucket && <span className="fix">Correct label: {q.buckets[it.bucket]}</span>}
              </div>
            )
          })}
        </div>
      )}

      {q.type === 'order' && (
        <>
          <ol className="order-list" aria-label="Your order">
            {q.items.map((_, slot) => {
              const v = order[slot]
              if (v === undefined) return <li key={slot} className="slot-empty">Step {slot + 1}: tap a step below</li>
              const st = checked ? (v === slot ? ' is-right' : ' is-wrong') : ''
              return (
                <li key={slot}>
                  <button type="button" className={`order-item is-placed${st}`} disabled={checked}
                    onClick={() => setOrder(order.filter((x) => x !== v))} aria-label={`Remove: ${q.items[v]}`}>
                    <span className="n">{slot + 1}</span><span>{q.items[v]}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          {!checked && (
            <div className="order-pool">
              {orderPool.filter((i) => !order.includes(i)).map((i) => (
                <button key={i} type="button" className="order-item" onClick={() => { setOrder([...order, i]); void sound.play('ui-select', 0.5) }}>
                  <span className="n">+</span><span>{q.items[i]}</span>
                </button>
              ))}
            </div>
          )}
          {checked && !right && (
            <ol className="hint">
              {q.items.map((it, i) => <li key={i}>{it}</li>)}
            </ol>
          )}
        </>
      )}

      {q.type === 'number' && (
        <>
          <div className="num-row">
            {q.prefix && <span className="unit">{q.prefix}</span>}
            <input inputMode="decimal" aria-label="Your answer" value={num} disabled={checked}
              onChange={(e) => setNum(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && ready && !checked) check() }} />
            {q.unit && <span className="unit">{q.unit}</span>}
          </div>
          {q.hint && <p className="hint note-red">Hint: {q.hint}</p>}
        </>
      )}

      {q.type === 'grid' && (
        <div className="hm">
          <span className="hm-axis-y">Likelihood ↑</span>
          <div className="hm-grid" role="grid">
            {[5, 4, 3, 2, 1].flatMap((l) =>
              [1, 2, 3, 4, 5].map((i) => {
                const picked = cell?.[0] === l && cell?.[1] === i
                const isAns = checked && q.answer[0] === l && q.answer[1] === i
                return (
                  <button key={`${l}${i}`} type="button" disabled={checked}
                    className={`hm-cell${picked ? ' is-picked' : ''}${isAns ? ' is-answer' : ''}`}
                    style={{ background: heatColor(l * i) }}
                    aria-label={`Likelihood ${l}, impact ${i}, score ${l * i}`}
                    onClick={() => { setCell([l, i]); void sound.play('ui-select', 0.5) }}>
                    {l * i}
                  </button>
                )
              }),
            )}
          </div>
          <span className="hm-axis-x">Impact →</span>
        </div>
      )}

      {q.type === 'spot' && (
        <div className="spot-doc" role="radiogroup" aria-label={q.doc.title}>
          <div className="spot-head">
            <b>{q.doc.title}</b>
            {q.doc.meta && <span>{q.doc.meta}</span>}
          </div>
          <ol className="spot-lines">
            {q.doc.lines.map((line, i) => {
              const isPick = pick === i
              const isAns = checked && i === q.answer
              const cls = `spot-line${isPick ? ' is-picked' : ''}${isAns ? ' is-answer' : ''}${checked && isPick && !isAns ? ' is-wrong' : ''}`
              return (
                <li key={i}>
                  <button type="button" role="radio" aria-checked={isPick} disabled={checked} className={cls}
                    onClick={() => { setPick(i); void sound.play('paper', 0.35) }}>
                    <span className="ln">{String(i + 1).padStart(2, '0')}</span>
                    <span className="tx">{line}</span>
                    {isAns && (
                      <svg className="pen-ring" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden>
                        <path d="M10 22 C 20 4, 120 2, 188 12 C 200 18, 190 34, 120 37 C 60 39, 8 36, 6 24 C 5 16, 24 8, 44 7" />
                      </svg>
                    )}
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      )}

      {q.type === 'wheel' && (
        <WheelGame q={q} done={checked} onDone={(ok, m) => { setGame({ ok, note: m === 0 ? 'Perfect wheel: no slips.' : `${m} ${m === 1 ? 'slip' : 'slips'}.` }); check(ok) }} />
      )}
      {q.type === 'pairs' && (
        <PairsGame q={q} qid={qid} done={checked} onDone={(m) => { setGame({ ok: true, note: `All pairs found in ${m} moves${m <= q.pairs.length + 2 ? '. Sharp memory!' : '.'}` }); check(true) }} />
      )}
      {q.type === 'rows' && (
        <div className="rows-q" role="group" aria-label={q.prompt}>
          {q.rows.map((r, ri) => (
            <div key={ri} className="rows-line">
              <div className="rows-label"><b>{r.label}</b>{r.detail && <span>{r.detail}</span>}</div>
              <div className="seg" role="radiogroup" aria-label={r.label}>
                {q.options.map((o, oi) => {
                  const isPick = rows[ri] === oi
                  const cls = !checked ? (isPick ? ' is-picked' : '') : oi === r.answer ? ' is-right' : isPick ? ' is-wrong' : ''
                  return (
                    <button key={oi} type="button" role="radio" aria-checked={isPick} disabled={checked} className={`seg-btn${cls}`}
                      onClick={() => { setRows({ ...rows, [ri]: oi }); void sound.play('ui-select', 0.4) }}>{o}</button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      {game && checked && <p className="game-note">{game.note}</p>}
      {!checked && q.type !== 'wheel' && q.type !== 'pairs' && (
        <div style={{ marginTop: '1.2rem' }}>
          <button type="button" className="btn btn-primary" disabled={!ready} onClick={() => check()}>Check answer</button>
        </div>
      )}

      {checked && (
        <div className={`feedback ${right ? 'is-right' : 'is-wrong'}`} role="status">
          <Tick right={right} />
          <div>
            <h3>{right ? 'Correct.' : 'Not quite.'}</h3>
            {!right && q.type === 'number' && <p><b>Answer: {q.prefix ?? ''}{q.answer.toLocaleString('en-IN')}{q.unit ? ` ${q.unit}` : ''}</b></p>}
            <p>{q.explain}</p>
            {!right && <p className="mute" style={{ fontSize: '0.88rem' }}>Saved to your Memory Vault for a quick review later.</p>}
            {q.sources && q.sources.length > 0 && <Sources ids={q.sources} compact />}
          </div>
        </div>
      )}
    </div>
  )
}
