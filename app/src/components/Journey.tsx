import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'
import type { QuestionBeat } from '../content/types'
import { CAREERS, PAY_CHECKED, PAY_DISCLAIMER, type Pay } from '../content/careers'
import { OFFER } from '../content/offer'
import {
  FREEZES_PER_MONTH, MILESTONES, flameTier, fmtDuration, rankFor, studyStats, useGame, type Experience,
} from '../state/store'
import { sound } from '../audio/sound'
import { makeCode, rawSave, readBackup, type BackupPreview } from '../state/backup'
import QuestionCard from './QuestionCard'

/* ------------------------------------------------------------------ shared */
function Sheet({ label, onClose, className = '', children }: { label: string; onClose: () => void; className?: string; children: ReactNode }) {
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    void sound.play('panel-open', 0.6)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current() }
    window.addEventListener('keydown', onKey)
    return () => { window.removeEventListener('keydown', onKey); void sound.play('panel-close', 0.5) }
  }, [])
  return createPortal(
    <>
      <div className="scrim is-top" onClick={onClose} />
      <div className={`modal is-top journey-modal ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        <button type="button" className="btn btn-quiet jm-close" onClick={onClose} aria-label="Close">✕</button>
        {children}
      </div>
    </>,
    document.body,
  )
}

export function Flame({ tier, size = 34 }: { tier: string; size?: number }) {
  return (
    <svg className={`flame is-${tier}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <path className="f-outer" d="M16 2c1.5 5.2 7.8 8.4 7.8 15.6A7.8 7.8 0 0 1 16 30a7.8 7.8 0 0 1-7.8-8.1c0-3.6 1.8-5.9 3.3-7.6.3 2.4 1.4 3.9 2.9 4.5C13.2 13 13.6 7.4 16 2z" />
      <path className="f-inner" d="M16 15.5c.9 2.6 4 4 4 7.6A4 4 0 0 1 16 27a4 4 0 0 1-4-3.9c0-2.2 1.3-3.4 2.3-4.3.2 1.1.8 1.8 1.5 2-.4-2 0-3.6.2-5.3z" />
    </svg>
  )
}

function Snow({ on }: { on: boolean }) {
  return (
    <svg className={`snow${on ? ' is-on' : ''}`} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2v20M4 6.5l16 11M20 6.5l-16 11M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ experience */
export const EXPERIENCES: { id: Experience; title: string; line: string; badge: string }[] = [
  { id: 'new', title: 'New to tech', line: 'No IT or security background yet. Every term is explained in plain words.', badge: 'Starts on Floor 1' },
  { id: 'it', title: 'Working in IT', line: 'You know systems and networks. Security rules and audits are new to you.', badge: 'Placement check available' },
  { id: 'cyber', title: 'In cyber, moving to GRC', line: 'You know threats and tools. You want the governance, risk and audit side.', badge: 'Placement check available' },
]

export function ExperiencePicker({ value, onPick }: { value: Experience | null; onPick: (e: Experience) => void }) {
  return (
    <div className="exp-grid" role="radiogroup" aria-label="Your experience">
      {EXPERIENCES.map((x, i) => (
        <button key={x.id} type="button" role="radio" aria-checked={value === x.id}
          className={`exp-card is-${x.id}${value === x.id ? ' is-on' : ''}`}
          style={{ animationDelay: `${0.08 + i * 0.07}s` }}
          onClick={() => { void sound.play('ui-select', 0.7); onPick(x.id) }}>
          <span className="exp-clip" aria-hidden="true" />
          <span className="exp-level">Level {i + 1}</span>
          <b>{x.title}</b>
          <span className="exp-line">{x.line}</span>
          <span className="exp-badge">{x.badge}</span>
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ path card */
function openMinutes() {
  const lessons = WORLDS.filter((w) => w.open).flatMap((w) => w.lessons)
  return lessons.map((id) => ({ id, min: LESSON_BY_ID[id].minutes }))
}

export function PathCard() {
  const { experience, setExperience, completed, testedOut } = useGame()
  const [choosing, setChoosing] = useState(false)
  const [placing, setPlacing] = useState(false)
  const all = useMemo(() => openMinutes(), [])
  const left = all.filter((l) => !completed[l.id]).reduce((a, l) => a + l.min, 0)
  const lastOpen = WORLDS.filter((w) => w.open).length
  const floor1Done = WORLDS[0].lessons.every((id) => completed[id])
  const canPlace = !floor1Done && !testedOut.includes(0)

  if (!experience || choosing) {
    return (
      <section className="path-card is-choosing" aria-label="Your starting point">
        <h3>Where are you starting from?</h3>
        <p className="meta">This shapes your path. You can change it later.</p>
        <ExperiencePicker value={experience} onPick={(e) => { setExperience(e); setChoosing(false) }} />
      </section>
    )
  }
  const x = EXPERIENCES.find((e) => e.id === experience)!
  const focus = {
    new: 'Go in order, floor by floor. Every term goes into your Codex, and questions you miss come back in the Memory Vault until they stick.',
    it: 'Floor 1 covers the basics (what GRC is, the CIA triad, policies and controls) in about 17 minutes. Know them already? Take the placement check and start on Floor 2.',
    cyber: 'Floor 2 is where the GRC work starts: assessing risk, keeping a risk register and choosing how to treat each risk. Floors 3 to 5 then cover ISO/IEC 27001 certification, the NIST frameworks, and incident response with breach-notification rules. Take the placement check to start there.',
  }[experience]
  return (
    <section className="path-card" aria-label="Your path">
      <div className="pc-head">
        <span className={`pc-dot is-${experience}`} aria-hidden="true" />
        <div>
          <span className="meta">Your path</span>
          <b>{x.title}</b>
        </div>
        <button type="button" className="btn btn-quiet pc-change" onClick={() => setChoosing(true)}>Change</button>
      </div>
      {left > 0 && (
        <p className="pc-pace">
          <b>{fmtDuration(left * 60)}</b> of lessons left on Floors 1 to {lastOpen}: about {Math.ceil(left / 10)} days at 10 minutes a day, or {Math.ceil(left / 20)} at 20.
        </p>
      )}
      {canPlace && (
        <button type="button" className="btn btn-ghost btn-block pc-place" onClick={() => setPlacing(true)}>
          Take the Floor 1 placement check
        </button>
      )}
      {testedOut.includes(0) && !floor1Done && <p className="meta">You placed out of Floor 1. Its lessons stay open whenever you want them.</p>}
      <details>
        <summary>How to use your path</summary>
        <p>{focus}</p>
      </details>
      {placing && <PlacementCheck onClose={() => setPlacing(false)} />}
    </section>
  )
}

/* ------------------------------------------------------------------ placement check */
const PASS = 7

export function PlacementCheck({ onClose }: { onClose: () => void }) {
  const passPlacement = useGame((s) => s.passPlacement)
  const qs = useMemo(
    () => WORLDS[0].lessons.flatMap((id) => LESSON_BY_ID[id].beats.filter((b): b is QuestionBeat => b.kind === 'question')),
    [],
  )
  // step -1 = intro, 0..n-1 = questions, n = result
  const [step, setStep] = useState(-1)
  const [results, setResults] = useState<boolean[]>([])
  const score = results.filter(Boolean).length
  const atResult = step >= qs.length
  const passed = atResult && score >= PASS

  useEffect(() => {
    if (!atResult) return
    if (passed) {
      passPlacement(0)
      void sound.play('unlock', 0.9)
      const t = setTimeout(() => void sound.play('reward', 0.6), 450)
      return () => clearTimeout(t)
    }
    void sound.play('stamp', 0.6)
  }, [atResult, passed, passPlacement])

  return (
    <Sheet label="Floor 1 placement check" onClose={onClose} className="is-wide">
      {step < 0 && (
        <div className="place-intro">
          <span className="meta">Placement check · Floor 1, {WORLDS[0].title}</span>
          <h2>Already know the basics?</h2>
          <p>Answer all {qs.length} questions from Floor 1. Get {PASS} right and Floor {WORLDS[1].floor}, {WORLDS[1].title}, opens straight away.</p>
          <ul className="place-rules">
            <li>One try per question. You see the answer and the reason straight after.</li>
            <li>Nothing here changes your XP or your Memory Vault.</li>
            <li>Floor 1 stays open to play any time.</li>
          </ul>
          <button type="button" className="btn btn-primary btn-lg" onClick={() => { void sound.play('ui-click'); setStep(0) }}>Start the check</button>
        </div>
      )}
      {step >= 0 && !atResult && (
        <div className="place-run">
          <div className="place-progress" role="img" aria-label={`Question ${step + 1} of ${qs.length}`}>
            {qs.map((_, k) => <span key={k} className={k < results.length ? (results[k] ? 'is-right' : 'is-wrong') : k === step ? 'is-now' : ''} />)}
          </div>
          <QuestionCard key={qs[step].id} q={qs[step].q} qid={`place-${qs[step].id}`}
            onResult={(ok) => setResults((r) => (r.length > step ? r : [...r, ok]))} />
          {results.length > step && (
            <button type="button" className="btn btn-primary btn-lg place-next" onClick={() => { void sound.play('ui-click', 0.6); setStep(step + 1) }}>
              {step < qs.length - 1 ? 'Next question' : 'See my result'}
            </button>
          )}
        </div>
      )}
      {atResult && (
        <div className={`place-result${passed ? ' is-pass' : ''}`}>
          <div className="pr-score"><b>{score}</b><span>of {qs.length}</span></div>
          <h2>{passed ? `Floor ${WORLDS[1].floor} is open` : 'Start with Floor 1'}</h2>
          <p>{passed
            ? `You placed out of Floor 1. ${WORLDS[1].title} is waiting, and Floor 1 stays open if you ever want a refresher.`
            : `You needed ${PASS}. Floor 1 takes about 17 minutes and fills in the gaps.`}</p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>{passed ? `Go to Floor ${WORLDS[1].floor}` : 'Back to the tower'}</button>
        </div>
      )}
    </Sheet>
  )
}

/* ------------------------------------------------------------------ streak card */
export function StreakCard() {
  const { study, streak: sd } = useGame()
  const [remind, setRemind] = useState(false)
  const st = studyStats(study, sd)
  const tier = flameTier(st.streak)
  const pct = Math.min(1, st.today / st.goal)
  const peak = Math.max(st.goal, ...st.week.map((d) => d.seconds))
  const month = new Date().toLocaleDateString('en-IN', { month: 'long' })
  const r = 19, c = 2 * Math.PI * r
  return (
    <section className={`streak-card is-${tier}`} aria-label="Your daily streak">
      <div className="sk-top">
        <div className="sk-flame">
          <Flame tier={tier} size={38} />
          <div>
            <b className="sk-num">{st.streak}</b>
            <span className="sk-label">day streak</span>
          </div>
        </div>
        <div className="sl-bars sk-bars" aria-hidden="true">
          {st.week.map((d, i) => (
            <span key={d.key} className={`${i === 6 ? 'is-today' : ''}${d.counts ? ' is-met' : ''}${d.frozen ? ' is-frozen' : ''}`}>
              {d.frozen ? <Snow on /> : <i style={{ height: `${Math.max(d.seconds ? 8 : 3, (d.seconds / peak) * 100)}%`, animationDelay: `${i * 60}ms` }} />}
              <em>{d.label}</em>
            </span>
          ))}
        </div>
        <div className="sk-goal" title="A streak day needs 10 minutes of active learning">
          <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true">
            <circle cx="24" cy="24" r={r} className="sk-track" />
            <circle cx="24" cy="24" r={r} className="sk-fill" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} />
          </svg>
          <span className="sk-goal-text">
            {st.goalDone ? <b>Done ✓</b> : <><b>{Math.floor(st.today / 60)}/{Math.round(st.goal / 60)}</b></>}
            <em>min today</em>
          </span>
        </div>
      </div>
      {st.next && (
        <p className="sk-next">
          <b>{st.next.days - st.streak} {st.next.days - st.streak === 1 ? 'day' : 'days'}</b> to <b>{st.next.name}</b>: +{st.next.xp} XP and a badge
        </p>
      )}
      <div className="sk-foot">
        <span className="sk-freezes" title={`${FREEZES_PER_MONTH} free streak freezes every month. If you miss a day, one covers it automatically.`}>
          {Array.from({ length: FREEZES_PER_MONTH }, (_, k) => <Snow key={k} on={k < st.freezesLeft} />)}
          <span>{st.freezesLeft} {st.freezesLeft === 1 ? 'freeze' : 'freezes'} left in {month}</span>
        </span>
        <button type="button" className="btn btn-quiet" onClick={() => setRemind(true)}>Remind me daily</button>
      </div>
      {remind && <ReminderSheet onClose={() => setRemind(false)} />}
    </section>
  )
}

/* ------------------------------------------------------------------ reminders */
const GAME_URL = 'https://kothyaritushar-alt.github.io/Audit-Trail/'

function nextAt(time: string) {
  const [h, m] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m, 0, 0)
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1)
  return d
}
const stamp = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`
}

export function reminderLinks(time: string) {
  const start = nextAt(time)
  const end = new Date(start.getTime() + 10 * 60000)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const title = 'Audit Trail: 10 minutes of GRC'
  const details = `Keep your streak alive: play 10 minutes today. ${GAME_URL}`
  const google = 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${stamp(start)}/${stamp(end)}`, recur: 'RRULE:FREQ=DAILY', details, ctz: tz,
  }).toString()
  const utc = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Audit Trail//Daily reminder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:daily-${Date.now()}@audit-trail`,
    `DTSTAMP:${utc}`,
    `DTSTART:${stamp(start)}`,
    'DURATION:PT10M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${title}`,
    'DESCRIPTION:Keep your streak alive: play 10 minutes today.',
    `URL:${GAME_URL}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Audit Trail: 10 minutes of GRC', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
  return { google, ics }
}

export function ReminderSheet({ onClose }: { onClose: () => void }) {
  const [time, setTime] = useState('19:00')
  const links = reminderLinks(time)
  const download = () => {
    const url = URL.createObjectURL(new Blob([links.ics], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'audit-trail-daily-reminder.ics'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    void sound.play('save', 0.7)
  }
  return (
    <Sheet label="Daily reminder" onClose={onClose}>
      <div className="remind">
        <span className="meta">Daily reminder</span>
        <h2>Pick a time you’re free for 10 minutes</h2>
        <label className="remind-time">
          <span>Every day at</span>
          <input type="time" value={time} onChange={(e) => setTime(e.target.value || '19:00')} />
        </label>
        <div className="remind-actions">
          <a className="btn btn-primary btn-block" href={links.google} target="_blank" rel="noopener noreferrer" onClick={() => void sound.play('save', 0.7)}>Add to Google Calendar</a>
          <button type="button" className="btn btn-ghost btn-block" onClick={download}>Download for Apple, Outlook and other calendars (.ics)</button>
        </div>
        <p className="meta">The reminder lives in your own calendar, which sends the alert. Audit Trail doesn’t store your time or send anything itself. To stop it, delete the event in your calendar.</p>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ milestone reward */
export function MilestoneReward() {
  const { milestone, dismissMilestone, screen } = useGame()
  const m = MILESTONES.find((x) => x.days === milestone)
  const visible = !!m && (screen.name === 'hub' || screen.name === 'title' || screen.name === 'office')
  useEffect(() => { if (visible) void sound.play('reward') }, [visible])
  if (!visible || !m) return null
  const next = MILESTONES.find((x) => x.days > m.days)
  return (
    <Sheet label="Streak reward" onClose={dismissMilestone} className="reward-modal">
      <div className="reward" role="status">
        <div className="confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, k) => <i key={k} style={{ ['--k' as string]: k }} />)}</div>
        <Flame tier={flameTier(m.days)} size={92} />
        <span className="meta">Streak reward unlocked</span>
        <div className="reward-days"><b>{m.days}</b> days in a row</div>
        <h2>{m.name}</h2>
        <p className="reward-xp">+{m.xp} XP · new badge in your career file</p>
        {flameTier(m.days) !== flameTier(m.days - 1) && <p className="meta">Your flame changed colour.</p>}
        {next && <p className="meta">Next: {next.name} at {next.days} days.</p>}
        <button type="button" className="btn btn-primary btn-lg" onClick={dismissMilestone} autoFocus>Keep the streak going</button>
      </div>
    </Sheet>
  )
}

/* ------------------------------------------------------------------ career ladder */
function PayBlock({ where, pay }: { where: string; pay: Pay }) {
  return (
    <div className="pay">
      <span className="pay-where">{where}</span>
      <b className="pay-range">{pay.range} <span>{pay.per}</span></b>
      <span className="pay-measure">{pay.measure}</span>
      {pay.note && <span className="pay-note">{pay.note}</span>}
      <a className="pay-src" href={pay.url} target="_blank" rel="noopener noreferrer">{pay.source}, data as of {pay.asOf} ↗</a>
    </div>
  )
}

export function PayLines({ index }: { index: number }) {
  const c = CAREERS[index]
  if (!c) return null
  return (
    <div className="pay-lines">
      <span><em>India</em> {c.india.range} {c.india.per} <small>({c.india.source})</small></span>
      <span><em>United States</em> {c.us.range} {c.us.per} <small>({c.us.source})</small></span>
    </div>
  )
}

export function CareerLadder() {
  const xp = useGame((s) => s.xp)
  const r = rankFor(xp)
  const [openI, setOpenI] = useState<number>(r.index)
  return (
    <div className="ladder">
      <ol>
        {[...CAREERS].map((c, i) => ({ c, i })).reverse().map(({ c, i }) => {
          const state = i === r.index ? 'is-now' : i < r.index ? 'is-past' : 'is-future'
          const isOpen = openI === i
          return (
            <li key={c.title} className={`rung ${state}${isOpen ? ' is-open' : ''}`}>
              <button type="button" className="rung-head" aria-expanded={isOpen} onClick={() => { setOpenI(isOpen ? -1 : i); void sound.play('ui-click', 0.4) }}>
                <span className="rung-lvl">{i + 1}</span>
                <span className="rung-title">
                  <b>{c.title}</b>
                  <span>{i === r.index ? 'You are here' : i > r.index ? `${c.xp - xp} XP to go` : 'Reached'}</span>
                </span>
                <span className="rung-pay">
                  <span>{c.india.range}</span>
                  <span>{c.us.range}</span>
                </span>
              </button>
              {isOpen && (
                <div className="rung-body">
                  <p>{c.does}</p>
                  <div className="pay-grid">
                    <PayBlock where="India" pay={c.india} />
                    <PayBlock where="United States" pay={c.us} />
                  </div>
                  <p className="meta">Unlocks at {c.xp} XP.</p>
                </div>
              )}
            </li>
          )
        })}
      </ol>
      <p className="ladder-note">{PAY_DISCLAIMER} India figures are the salary range shown on AmbitionBox and US figures are the middle half of salaries on Salary.com, so they measure different things and are never converted into each other. Figures checked {PAY_CHECKED}.</p>
    </div>
  )
}

export function StreakRewards() {
  const { study, streak } = useGame()
  const st = studyStats(study, streak)
  const claimed = new Set(streak?.claimed ?? [])
  return (
    <div className="rewards-track">
      {MILESTONES.map((m) => {
        const got = claimed.has(m.days)
        return (
          <span key={m.days} className={`rw${got ? ' is-got' : ''}${!got && st.streak < m.days && st.next?.days === m.days ? ' is-next' : ''}`} title={`${m.name}: +${m.xp} XP`}>
            <Flame tier={flameTier(m.days)} size={22} />
            <b>{m.days}</b>
            <em>{m.name}</em>
          </span>
        )
      })}
    </div>
  )
}

/* ------------------------------------------------------------------ founder pass */
type FounderReason = 'floor1' | 'floor3' | 'all'
const WEEK = 7 * 86400000

export function founderDue(): FounderReason | null {
  const s = useGame.getState()
  const shown = s.founder?.shown ?? []
  if (s.founder && Date.now() - s.founder.last < WEEK) return null
  const done = (w: number) => WORLDS[w].lessons.every((id) => s.completed[id])
  const openWorlds = WORLDS.map((w, i) => ({ w, i })).filter(({ w }) => w.open)
  if (openWorlds.every(({ i, w }) => done(i) && (!w.boss || s.bossWins[w.boss])) && !shown.includes('all')) return 'all'
  if (done(2) && !shown.includes('floor3')) return 'floor3'
  const triedFloor1 = WORLDS[0].lessons.some((id) => s.completed[id]) || s.testedOut.includes(0)
  if (triedFloor1 && !shown.includes('floor1')) return 'floor1'
  return null
}

const PERKS = [
  ['Floor 6 first', `Bharat Data Vault, on India’s DPDP Act and Rules, by ${OFFER.floor6Date}, before anyone else.`],
  ['A full year of Pro', 'Every Pro floor and feature for 12 months, counted from the day Floor 6 opens to you.'],
  ['Every new floor early', 'Floors 7 to 13 reach founders first as they are released.'],
  ['A say in the roadmap', 'Vote on the order of the next floors.'],
  ['Your name in the credits', 'Optional, shown the way you choose.'],
]

export function FounderPass({ reason, onClose }: { reason: FounderReason | 'manual'; onClose: () => void }) {
  const name = useGame((s) => s.playerName)
  const lessons = useGame((s) => Object.keys(s.completed).length)
  useEffect(() => {
    void sound.play('elevator', 0.5)
    const t = setTimeout(() => void sound.play('reward', 0.55), 700)
    return () => clearTimeout(t)
  }, [])
  const kicker = {
    floor1: lessons > 1 ? `${lessons} lessons done` : lessons === 1 ? 'First shift done' : 'Placement check passed',
    floor3: 'Floor 3 cleared', all: 'Every free floor cleared', manual: 'Founding seats',
  }[reason]
  return (
    <Sheet label="Founding member pass" onClose={onClose} className="founder-modal">
      <div className="fp">
        <div className="fp-tower" aria-hidden="true">
          {Array.from({ length: 13 }, (_, k) => 13 - k).map((f) => (
            <span key={f} className={f <= 5 ? 'is-free' : f === 6 ? 'is-next' : 'is-dark'} style={{ animationDelay: `${(13 - f) * 0.06}s` }}>
              <em>{f}</em>
            </span>
          ))}
        </div>
        <div className="fp-copy">
          <span className="fp-kicker">{kicker}{name ? `, ${name}` : ''}</span>
          <h2>The tower goes higher.</h2>
          <p className="fp-lede">Floors 1 to 5 stay free, for good. Floors 6 to 13 are still to come, and they’re paid. Founding members pay once to fund them, and play each one first.</p>
          <div className="fp-card" aria-label={`Founding member pass: ₹${OFFER.price} once, ${OFFER.seats} seats`}>
            <span className="fp-holo" aria-hidden="true" />
            <span className="fp-card-top"><span>Audit Trail</span><span>Founding member</span></span>
            <b className="fp-price">₹{OFFER.price}<span> once</span></b>
            <span className="fp-card-foot"><span>Only {OFFER.seats} seats</span><span>No subscription, no auto-renewal</span></span>
          </div>
          <ul className="fp-perks">
            {PERKS.map(([t, d]) => <li key={t}><b>{t}.</b> {d}</li>)}
          </ul>
          <p className="fp-promise">If Floor 6 isn’t with you by {OFFER.floor6Date}, ask and get every rupee back.</p>
          <div className="fp-actions">
            <a className="btn btn-primary btn-lg" href={OFFER.url} onClick={() => void sound.play('ui-click')}>See the founding offer</a>
            <button type="button" className="btn btn-quiet" onClick={onClose}>Keep playing free</button>
          </div>
        </div>
      </div>
    </Sheet>
  )
}

/** Shows the founder pass once at a few milestones (never more than once a week). */
export function FounderMoment() {
  const { screen, markFounder } = useGame()
  const [reason, setReason] = useState<FounderReason | null>(null)
  useEffect(() => {
    if ((screen.name !== 'hub' && screen.name !== 'office') || reason) return
    // check every 1.5 s, and wait until no other window (promotion, reward, panel, placement check) is open
    const t = setInterval(() => {
      const s = useGame.getState()
      if (s.rankUp || s.milestone || s.panel || document.querySelector('[aria-modal="true"]')) return
      const due = founderDue()
      if (!due) return
      setReason(due)
      markFounder(due)
    }, 1500)
    return () => clearInterval(t)
  }, [screen.name, reason, markFounder])
  if (!reason) return null
  return <FounderPass reason={reason} onClose={() => setReason(null)} />
}

/* ------------------------------------------------------------------ backup */
const longDate = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })

export function BackupSection() {
  const { lastBackup, markBackup, importSave, toast } = useGame()
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<BackupPreview | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const copy = async () => {
    const c = await makeCode()
    setCode(c)
    try { await navigator.clipboard.writeText(c); setCopied(true) } catch { setCopied(false) }
    markBackup()
    void sound.play('save', 0.8)
  }
  const downloadFile = () => {
    const url = URL.createObjectURL(new Blob([rawSave()], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `audit-trail-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    markBackup()
    void sound.play('save', 0.8)
  }
  const check = async (text: string) => {
    setError(''); setPreview(null)
    try { setPreview(await readBackup(text)); void sound.play('ui-select', 0.7) } catch (e) { setError((e as Error).message); void sound.play('wrong', 0.5) }
  }
  const restore = () => {
    if (!preview) return
    const ok = importSave(preview.state)
    if (ok) { toast('Progress restored'); void sound.play('save'); setRestoring(false); setPreview(null); setInput('') } else setError('That backup couldn’t be restored.')
  }

  return (
    <section className="backup" aria-label="Back up your progress">
      <div className="backup-head">
        <div>
          <b>Back up your progress</b>
          <p>Your progress lives only in this browser. Clearing site data or switching device loses it, unless you keep a backup.</p>
        </div>
        <span className={`backup-when${lastBackup ? '' : ' is-never'}`}>{lastBackup ? `Last backup ${longDate(lastBackup)}` : 'No backup yet'}</span>
      </div>
      <div className="backup-actions">
        <button type="button" className="btn btn-primary" onClick={() => void copy()}>Copy backup code</button>
        <button type="button" className="btn btn-ghost" onClick={downloadFile}>Download backup file</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setRestoring(!restoring); setError(''); setPreview(null) }} aria-expanded={restoring}>Restore a backup</button>
      </div>
      {code && (
        <div className="backup-code">
          <span className="meta">{copied ? 'Copied. Paste it somewhere safe, such as a note or an email to yourself.' : 'Select the code below and copy it somewhere safe.'}</span>
          <textarea readOnly rows={3} value={code} onFocus={(e) => e.currentTarget.select()} aria-label="Your backup code" />
        </div>
      )}
      {restoring && (
        <div className="backup-restore">
          <label htmlFor="restore-code" className="meta">Paste a backup code, or choose a backup file</label>
          <textarea id="restore-code" rows={3} value={input} placeholder="ATB1.…" onChange={(e) => { setInput(e.target.value); setPreview(null); setError('') }} />
          <div className="backup-actions">
            <button type="button" className="btn btn-primary" disabled={!input.trim()} onClick={() => void check(input)}>Check this code</button>
            <button type="button" className="btn btn-ghost" onClick={() => fileRef.current?.click()}>Choose a file</button>
            <input ref={fileRef} type="file" accept=".json,.txt,application/json,text/plain" hidden
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(check); e.target.value = '' }} />
          </div>
          {error && <p className="backup-error" role="alert">{error}</p>}
          {preview && (
            <div className="backup-preview">
              <span className="meta">Backup found</span>
              <b>{preview.name}</b>
              <span>{preview.rank} · {preview.xp} XP · {preview.lessons} {preview.lessons === 1 ? 'lesson' : 'lessons'} done{preview.streak ? ` · ${preview.streak}-day streak` : ''}</span>
              <p>Restoring replaces the progress in this browser with this backup.</p>
              <div className="backup-actions">
                <button type="button" className="btn btn-primary" onClick={restore}>Restore this progress</button>
                <button type="button" className="btn btn-quiet" onClick={() => setPreview(null)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      )}
      <p className="meta">Codes and files are made in your browser. Nothing is uploaded.</p>
    </section>
  )
}

/** Hub nudge: shown when there is progress worth protecting and no recent backup. */
export function BackupNudge() {
  const { completed, lastBackup, open } = useGame()
  const [hidden, setHidden] = useState(false)
  const n = Object.keys(completed).length
  if (hidden || n < 3 || Date.now() - (lastBackup || 0) < 14 * 86400000) return null
  return (
    <div className="backup-nudge" role="note">
      <span>{lastBackup ? `Your last backup was ${longDate(lastBackup)}.` : `${n} lessons done and no backup yet.`} Progress is saved only in this browser.</span>
      <button type="button" className="btn btn-ghost" onClick={() => open('settings')}>Back up now</button>
      <button type="button" className="btn btn-quiet" onClick={() => setHidden(true)} aria-label="Hide for now">✕</button>
    </div>
  )
}
