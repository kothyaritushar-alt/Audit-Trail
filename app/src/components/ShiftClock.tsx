import { useEffect, useRef, useState } from 'react'
import { fmtDuration, studyStats, useGame } from '../state/store'

const IDLE_MS = 2 * 60 * 1000
const FLUSH_EVERY = 5

/**
 * Counts active learning time for a lesson: only while the page is visible and the
 * learner has touched, clicked, scrolled or typed in the last two minutes.
 * Time is saved on this device only.
 */
export function useStudyTimer(lessonId: string) {
  const addStudy = useGame((s) => s.addStudy)
  const [secs, setSecs] = useState(0)
  const [idle, setIdle] = useState(false)
  const pending = useRef(0)
  const last = useRef(Date.now())

  useEffect(() => {
    const bump = () => { last.current = Date.now(); setIdle(false) }
    const events = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll'] as const
    events.forEach((e) => window.addEventListener(e, bump, { passive: true, capture: true }))
    const iv = setInterval(() => {
      const away = document.visibilityState !== 'visible' || Date.now() - last.current > IDLE_MS
      setIdle(away)
      if (away) return
      pending.current += 1
      setSecs((s) => s + 1)
      if (pending.current >= FLUSH_EVERY) { addStudy(lessonId, pending.current); pending.current = 0 }
    }, 1000)
    return () => {
      clearInterval(iv)
      events.forEach((e) => window.removeEventListener(e, bump, { capture: true }))
      if (pending.current) { addStudy(lessonId, pending.current); pending.current = 0 }
    }
  }, [lessonId, addStudy])

  return { secs, idle }
}

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

/** The punch clock in the lesson header: a ring that fills toward the lesson's planned time. */
export function ShiftClock({ lessonId, planned }: { lessonId: string; planned: number }) {
  const { secs, idle } = useStudyTimer(lessonId)
  const target = Math.max(1, planned) * 60
  const p = Math.min(1, secs / target)
  const over = secs >= target
  const R = 15, C = 2 * Math.PI * R
  const hand = (secs % 60) * 6
  return (
    <div className={`shift-clock${over ? ' is-over' : ''}${idle ? ' is-idle' : ''}`} role="timer" aria-live="off"
      title="Active learning time on this lesson. It pauses when you switch tabs or step away, and stays on this device.">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r={R} className="sc-track" />
        <circle cx="20" cy="20" r={R} className="sc-fill" strokeDasharray={C} strokeDashoffset={C * (1 - p)} transform="rotate(-90 20 20)" />
        <line x1="20" y1="20" x2="20" y2="9" className="sc-hand" transform={`rotate(${hand} 20 20)`} />
        <circle cx="20" cy="20" r="2" className="sc-hub" />
      </svg>
      <span className="sc-text">
        <b>{mmss(secs)}</b>
        <span>{idle ? 'paused' : over ? 'take your time' : `of ~${planned} min`}</span>
      </span>
    </div>
  )
}

/** End-of-lesson "clock-out" line for the concept sheet tally. */
export function ClockOut({ lessonId, planned }: { lessonId: string; planned: number }) {
  const spent = useGame((s) => s.study?.lessons[lessonId] ?? 0)
  const done = useGame((s) => Object.keys(s.completed).length)
  const already = useGame((s) => !!s.completed[lessonId])
  const n = already ? done : done + 1
  return (
    <div>
      <b>{spent < 60 ? '<1' : Math.round(spent / 60)} min</b>
      <span className="meta">on this lesson (planned about {planned}) · lesson {n} for you</span>
    </div>
  )
}

/** The hub's shift log: seven days of learning time, today, streak and total. */
export function ShiftLog() {
  const study = useGame((s) => s.study)
  const st = studyStats(study, useGame.getState().streak)
  if (st.total < 60) return null
  const peak = Math.max(60, ...st.week.map((d) => d.seconds))
  return (
    <section className="shift-log" aria-label="Your shift log">
      <div className="sl-bars" aria-hidden="true">
        {st.week.map((d, i) => (
          <span key={d.key} className={i === 6 ? 'is-today' : ''}>
            <i style={{ height: `${Math.max(d.seconds ? 8 : 3, (d.seconds / peak) * 100)}%`, animationDelay: `${i * 60}ms` }} />
            <em>{d.label}</em>
          </span>
        ))}
      </div>
      <div className="sl-text">
        <b>Today {fmtDuration(st.today)}</b>
        <span>{st.streak > 1 ? `${st.streak}-day streak · ` : ''}{fmtDuration(st.total)} of GRC learned</span>
      </div>
    </section>
  )
}
