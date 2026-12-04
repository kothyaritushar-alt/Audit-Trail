import { useEffect, useState, type CSSProperties } from 'react'
import { BOSSES } from '../content/boss'
import { CHARACTERS } from '../content/characters'
import { WORLDS } from '../content/worlds'
import { fill, useGame } from '../state/store'
import { sound } from '../audio/sound'
import Portrait from './Portrait'
import Sources from './Sources'
import Stamp from './Stamp'
import { Tick } from './QuestionCard'

type Phase = 'intro' | 'round' | 'result'

const fmtLeft = (m: number) => (m < 0 ? `−${Math.floor(-m / 60)}:${String(-m % 60).padStart(2, '0')}` : `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`)
function clockNow(start: string, used: number) {
  const [h, mm] = start.split(':').map(Number)
  const t = (h * 60 + mm + used) % (24 * 60)
  const hh = Math.floor(t / 60), ap = hh >= 12 ? 'p.m.' : 'a.m.'
  return `${((hh + 11) % 12) + 1}:${String(t % 60).padStart(2, '0')} ${ap}`
}

export default function BossBattle({ id }: { id: string }) {
  const boss = BOSSES[id]
  const { playerName, go, winBoss, addTrust, log } = useGame()
  const [phase, setPhase] = useState<Phase>('intro')
  const [introLine, setIntroLine] = useState(0)
  const [round, setRound] = useState(0)
  const [meter, setMeter] = useState(boss.start)
  const [picked, setPicked] = useState<number | null>(null)
  const [history, setHistory] = useState<boolean[]>([])
  const [stamp, setStamp] = useState<null | 'win' | 'lose'>(null)
  const [used, setUsed] = useState(0)

  useEffect(() => {
    void sound.ambience('amb-tension')
    void sound.play('alarm', 0.5)
    return () => { void sound.ambience('amb-night') }
  }, [])

  const opp = CHARACTERS[boss.opponent]
  const r = boss.rounds[round]
  const world = WORLDS[boss.world]
  const clock = boss.mode === 'clock' ? boss.clock : undefined
  const late = !!clock && used > clock.minutes
  const won = meter >= boss.goal && !late
  const ev = boss.mode === 'evidence'
  const meterLabel = boss.meterLabel ?? 'Board confidence'

  function pick(i: number) {
    if (picked !== null) return
    setPicked(i)
    const o = r.options[i]
    setHistory([...history, o.good])
    setMeter((m) => Math.max(0, Math.min(100, m + (o.good ? 15 : -8))))
    if (clock) setUsed((u) => u + (o.cost ?? 30))
    void sound.play(o.good ? 'boss-hit' : 'wrong')
  }

  function nextRound() {
    if (round < boss.rounds.length - 1) {
      setRound(round + 1)
      setPicked(null)
      void sound.play('ui-click', 0.6)
      return
    }
    setPhase('result')
    if (won) {
      setStamp('win')
      void sound.play('stamp')
      setTimeout(() => void sound.play('rank-up', 0.8), 500)
      winBoss(boss.id)
      addTrust(10)
    } else {
      setStamp('lose')
      void sound.play('stamp')
      log(boss.loseLog, 'decision')
    }
    setTimeout(() => setStamp(null), 1700)
  }

  function retry() {
    setPhase('intro'); setIntroLine(0); setRound(0); setMeter(boss.start); setPicked(null); setHistory([]); setUsed(0)
  }

  const opt = picked !== null ? r.options[picked] : null
  const lines = phase === 'result' ? (won ? boss.win : boss.lose) : boss.intro

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Boss battle: ${boss.title}`}>
      <header className="overlay-head">
        <div className="title">
          <span className="meta">Floor {world.floor} boss battle</span>
          <b>{boss.title}</b>
        </div>
        <div className="segs" aria-label={`Round ${round + 1} of ${boss.rounds.length}`}>
          {boss.rounds.map((_, i) => <i key={i} className={i < history.length ? 'is-done' : i === round && phase === 'round' ? 'is-now' : ''} />)}
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => go({ name: 'hub' })} aria-label="Leave boss battle">✕</button>
      </header>

      <div className="overlay-body">
        <div className="col" style={{ maxWidth: '58rem' }}>
          <p className="setting">{boss.setting}</p>
          {clock && (
            <div className={`doom-clock${late ? ' is-late' : clock.minutes - used <= 60 ? ' is-low' : ''}`} role="timer" aria-label={`${fmtLeft(clock.minutes - used)} left ${clock.label}`}>
              <span className="doom-time">{fmtLeft(clock.minutes - used)}</span>
              <span className="doom-label">{late ? 'Deadline missed' : `left ${clock.label}`}<br /><small>clock started {clock.startAt} · now {clockNow(clock.startAt, used)}</small></span>
            </div>
          )}
          <div className="meter" aria-label={`${meterLabel} ${meter} of 100, goal ${boss.goal}`}>
            <div className="meter-label"><b>{meterLabel}</b><span>{meter} / 100 · you need {boss.goal}</span></div>
            <div className="meter-track">
              <div className="meter-fill" style={{ width: `${meter}%` }} />
              <div className="meter-goal" style={{ left: `${boss.goal}%` }} />
            </div>
          </div>

          {phase !== 'round' && (
            <div className="scene" style={{ '--who': CHARACTERS[lines[introLine]?.who ?? 'kabir'].color } as CSSProperties}>
              <Portrait who={lines[Math.min(introLine, lines.length - 1)].who} />
              <div className="speech">
                <span className="who">{CHARACTERS[lines[Math.min(introLine, lines.length - 1)].who].name}</span>
                <p className="line">{fill(lines[Math.min(introLine, lines.length - 1)].text, playerName)}</p>
                {phase === 'result' && (
                  <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap' }}>
                    <span className="meta">You won {history.filter(Boolean).length} of {boss.rounds.length} rounds.</span>
                    {won && <span className="meta" style={{ color: 'var(--amber)' }}>+200 XP · badge: {boss.badge}</span>}
                  </div>
                )}
              </div>
            </div>
          )}

          {phase === 'round' && (
            <div className="boss" style={{ '--who': opp.color } as CSSProperties}>
              <Portrait who={boss.opponent} />
              <div>
                <p className="round-tag">{ev ? 'Request' : 'Round'} {round + 1} of {boss.rounds.length} · {opp.name} {ev ? 'asks' : 'says'}:</p>
                <p className="claim">{r.claim}</p>
                {ev ? (
                  <div className="locker" role="group" aria-label="Evidence locker">
                    {r.options.map((o, i) => {
                      const state = picked === null ? '' : picked === i ? (o.good ? ' is-accepted' : ' is-finding') : ' is-dim'
                      return (
                        <button key={i} type="button" className={`ev-card${state}`} disabled={picked !== null} onClick={() => pick(i)}>
                          <span className="ev-tab">{o.kind ?? 'Evidence'}</span>
                          <span className="ev-text">{o.text}</span>
                          {picked === i && <span className="ev-mark" aria-hidden>{o.good ? 'Accepted' : 'Finding'}</span>}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="choice-opts">
                    {r.options.map((o, i) => (
                      <button key={i} type="button" className={`choice-opt${picked === i ? ' is-picked' : ''}`} disabled={picked !== null} onClick={() => pick(i)}>
                        {o.text}
                      </button>
                    ))}
                  </div>
                )}
                {opt && (
                  <div className={`outcome ${opt.good ? 'is-good' : 'is-bad'}`} role="status">
                    <div style={{ display: 'grid', gridTemplateColumns: '3rem 1fr', gap: '0.8rem' }}>
                      <Tick right={opt.good} />
                      <div>
                        <p><b>{opp.name}:</b> “{opt.reply}”</p>
                        <p className="note-red" style={{ color: opt.good ? 'var(--green-glow)' : '#ff8a80' }}>Meera’s note: {opt.why}</p>
                        <span className={`delta ${opt.good ? 'up' : 'down'}`}>{meterLabel} {opt.good ? '+15' : '−8'}</span>{clock && <span className="delta down">{`−${opt.cost ?? 30} min`}</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {phase === 'result' && (
            <div className="paper on-paper" style={{ marginTop: '1.6rem' }}>
              <b>Why each round mattered</b>
              <ol style={{ margin: '0.6rem 0 0', paddingLeft: '1.2rem' }}>
                {boss.rounds.map((rr, i) => {
                  const good = rr.options.find((o) => o.good)
                  return <li key={i} style={{ margin: '0.35rem 0' }}>{history[i] ? '✓ ' : '✗ '}{good?.why}</li>
                })}
              </ol>
              <Sources ids={boss.sources} />
            </div>
          )}
        </div>
      </div>

      <footer className="overlay-foot">
        {phase === 'intro' && (
          introLine < boss.intro.length - 1
            ? <button className="btn btn-primary btn-lg" onClick={() => { setIntroLine(introLine + 1); void sound.play('ui-click', 0.6) }} autoFocus>Continue</button>
            : <button className="btn btn-primary btn-lg" onClick={() => { setPhase('round'); setIntroLine(0); void sound.play('boss-hit', 0.6) }} autoFocus>{ev ? 'Open the evidence locker' : 'Start the battle'}</button>
        )}
        {phase === 'round' && (
          <button className="btn btn-primary btn-lg" disabled={picked === null} onClick={nextRound}>
            {picked === null ? (ev ? 'Pick your evidence' : 'Choose your answer') : round < boss.rounds.length - 1 ? 'Next round' : 'See the verdict'}
          </button>
        )}
        {phase === 'result' && (
          introLine < lines.length - 1
            ? <button className="btn btn-primary btn-lg" onClick={() => setIntroLine(introLine + 1)}>Continue</button>
            : won
              ? <button className="btn btn-primary btn-lg" onClick={() => go({ name: 'hub' })}>Back to the tower</button>
              : <>
                  <button className="btn btn-ghost" onClick={() => go({ name: 'hub' })}>Review the floor</button>
                  <button className="btn btn-primary btn-lg" onClick={retry}>Try again</button>
                </>
        )}
      </footer>
      {stamp && <Stamp text={boss.stamps[stamp][0]} sub={boss.stamps[stamp][1]} red={stamp === 'lose'} />}
    </div>
  )
}
