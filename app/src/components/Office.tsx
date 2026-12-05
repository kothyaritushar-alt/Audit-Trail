import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import MAP from '../content/office/office-map.json'
import SPRITES from '../content/office/office-sprites.json'
import { WORLDS, LESSON_BY_ID } from '../content/worlds'
import { BOSSES } from '../content/boss'
import { EXAMS } from '../content/exams'
import { TERMS } from '../content/glossary'
import { isWorldUnlocked, nextInWorld, nextUp, rankFor, useGame } from '../state/store'
import { sound } from '../audio/sound'
import { examStatus } from './Exam'
import { FounderPass } from './Journey'
import { OFFER } from '../content/offer'
import { PRO } from '../state/pro'
import { CertificateViewer } from './Certificate'

type RoomId = 'board' | 'cabin' | 'exam' | 'cafe' | 'desk' | 'vault'
type Pt = [number, number]
interface Room { id: RoomId; name: string; row: string; floor: Pt[]; stop: Pt; label: Pt }

const ROOMS = MAP.rooms as unknown as Room[]
const W = MAP.size[0]
const H = MAP.size[1]
const UNIT_X = MAP.unit_x as unknown as Pt
const BASE = `${import.meta.env.BASE_URL}art/office/`
const SPR = SPRITES.sprites as unknown as Record<string, { anchor: Pt; size: Pt }>

const WHAT: Record<RoomId, string> = {
  desk: 'Lessons, career file, Forge',
  cabin: 'Codex and Meera’s tips',
  board: 'Boss battles',
  exam: 'Floor exams',
  cafe: 'Memory Vault reviews',
  vault: 'Pro: Floor 6, DPDP',
}

function useStageWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [w, setW] = useState(1200)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const r = el.getBoundingClientRect()
      const narrow = window.innerWidth < 760
      const byH = (r.height / H) * W
      setW(narrow ? Math.max(820, Math.min(byH * 0.96, 1500)) : Math.min(r.width, byH))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return w
}

export default function OfficeView() {
  const g = useGame()
  const { look, xp, completed, bossWins, vault, codex, exams, go, open } = g
  const rank = rankFor(xp).index
  const wrapRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sw = useStageWidth(wrapRef)
  const sh = (sw / W) * H
  const k = sw / W

  const startStop = ROOMS.find((r) => r.id === 'desk')!.stop
  const [pos, setPos] = useState<Pt>(startStop)
  const [facing, setFacing] = useState<'idle' | 'left' | 'right'>('idle')
  const [walking, setWalking] = useState(false)
  const [target, setTarget] = useState<RoomId | null>(null)
  const [hover, setHover] = useState<RoomId | null>(null)
  const [openRoom, setOpenRoom] = useState<RoomId | null>(null)
  const [pass, setPass] = useState(false)
  const [cert, setCert] = useState<string | null>(null)
  const raf = useRef(0)
  const [trail, setTrail] = useState<Pt[]>([])

  useEffect(() => {
    void sound.ambience('amb-office')
    return () => cancelAnimationFrame(raf.current)
  }, [])

  // on phones the stage is wider than the screen: keep the character in view
  useEffect(() => {
    const el = scrollRef.current
    if (!el || el.scrollWidth <= el.clientWidth) return
    el.scrollTo({ left: pos[0] * sw - el.clientWidth / 2, behavior: walking ? 'auto' : 'smooth' })
  }, [pos, sw, walking])

  const walkTo = useCallback((id: RoomId) => {
    const room = ROOMS.find((r) => r.id === id)!
    setOpenRoom(null)
    setTarget(id)
    void sound.play('ui-click', 0.6)
    const from = pos
    const to = room.stop
    const dx = (to[0] - from[0]) * W
    const dy = (to[1] - from[1]) * H
    const dist = Math.hypot(dx, dy)
    if (dist < 4) { setOpenRoom(id); setTarget(null); void sound.play('panel-open', 0.7); return }
    const dot = dx * UNIT_X[0] * W + dy * UNIT_X[1] * H
    setFacing(dot >= 0 ? 'right' : 'left')
    setWalking(true)
    const dur = Math.min(2200, 420 + dist * 1.15)
    const t0 = performance.now()
    let lastStep = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur)
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const now: Pt = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]
      setPos(now)
      setTrail((tr) => [now, ...tr].slice(0, 4))
      if (t - lastStep > 260 && p < 0.95) { lastStep = t; void sound.play('blip', 0.14, 0.7 + Math.random() * 0.1) }
      if (p < 1) raf.current = requestAnimationFrame(step)
      else {
        setWalking(false)
        setTrail([])
        setFacing('idle')
        setTarget(null)
        setOpenRoom(id)
        void sound.play('panel-open', 0.7)
      }
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(step)
  }, [pos])

  // keyboard: left and right walk along the corridor, Enter opens the room you're at
  useEffect(() => {
    const order: RoomId[] = [...ROOMS].sort((a, b) => a.stop[0] - b.stop[0]).map((r) => r.id)
    const onKey = (e: KeyboardEvent) => {
      if (walking || pass || cert || (e.target as HTMLElement)?.closest('input, textarea')) return
      const here = ROOMS.reduce((best, r) => (Math.abs(r.stop[0] - pos[0]) < Math.abs(best.stop[0] - pos[0]) ? r : best))
      const i = order.indexOf(here.id)
      if (e.key === 'ArrowRight') walkTo(order[Math.min(order.length - 1, i + 1)])
      else if (e.key === 'ArrowLeft') walkTo(order[Math.max(0, i - 1)])
      else if (e.key === 'Enter' && !openRoom) walkTo(here.id)
      else if (e.key === 'Escape') setOpenRoom(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pos, walking, pass, cert, openRoom, walkTo])

  // live status for each room
  const nu = nextUp(completed, bossWins)
  const due = Object.values(vault).filter((v) => v.due <= Date.now()).length
  const bossReady = WORLDS.map((w, i) => ({ w, i })).filter(({ w, i }) => w.open && w.boss && !bossWins[w.boss] && w.lessons.every((id) => completed[id]) && isWorldUnlocked(i, completed, bossWins))
  const examReady = EXAMS.filter((e) => !exams?.[e.id]?.passedAt && examStatus(e, completed, bossWins).open)
  const badge: Record<RoomId, { text: string; hot?: boolean } | null> = {
    desk: nu.kind === 'lesson' ? { text: 'Next lesson', hot: true } : null,
    cabin: { text: `${codex.length}/${TERMS.length} terms` },
    board: bossReady.length ? { text: 'Boss ready', hot: true } : null,
    exam: examReady.length ? { text: 'Exam ready', hot: true } : EXAMS.some((e) => exams?.[e.id]?.passedAt) ? { text: 'Passed' } : null,
    cafe: due ? { text: `${due} to review`, hot: true } : null,
    vault: PRO && WORLDS[5]?.open ? { text: 'Floor 6 open', hot: true } : { text: 'Pro' },
  }

  const sprite = `you-${look}-${rank + 1}-${facing}`
  const sp = SPR[sprite] ?? SPR[`you-a-1-idle`]
  const px = pos[0] * sw - sp.anchor[0] * k
  const py = pos[1] * sh - sp.anchor[1] * k
  const poly = (r: Room) => r.floor.map(([x, y]) => `${x * sw},${y * sh}`).join(' ')
  const targetRoom = ROOMS.find((r) => r.id === target)

  return (
    <div className="office" ref={wrapRef}>
      <div className="office-scroll" ref={scrollRef}>
        <div className={`office-stage${openRoom ? ' is-focus' : ''}`} style={{ width: sw, height: sh }}>
          <img className="office-bg" src={`${BASE}office-bg.webp`} alt="" draggable={false} />
          <svg className="office-rooms" width={sw} height={sh} viewBox={`0 0 ${sw} ${sh}`}>
            {ROOMS.map((r) => (
              <polygon key={r.id} points={poly(r)}
                className={`room-poly is-${r.id}${hover === r.id || openRoom === r.id ? ' is-on' : ''}`}
                onPointerEnter={() => { setHover(r.id); void sound.play('ui-hover', 0.3) }}
                onPointerLeave={() => setHover(null)}
                onClick={() => walkTo(r.id)} />
            ))}
            {targetRoom && (
              <line className="office-route" x1={pos[0] * sw} y1={pos[1] * sh} x2={targetRoom.stop[0] * sw} y2={targetRoom.stop[1] * sh} />
            )}
          </svg>
          {walking && trail.slice(1).map((t, n) => (
            <div key={n} className="you-ghost" aria-hidden="true"
              style={{ left: t[0] * sw - sp.anchor[0] * k, top: t[1] * sh - sp.anchor[1] * k, width: sp.size[0] * k, height: sp.size[1] * k, opacity: 0.28 - n * 0.09 }}>
              <img src={`${BASE}${sprite}.webp`} alt="" draggable={false} />
            </div>
          ))}
          <div className={`you-sprite${walking ? ' is-walking' : ''} tier-${rank}`}
            style={{ left: px, top: py, width: sp.size[0] * k, height: sp.size[1] * k }} aria-hidden="true">
            <img src={`${BASE}${sprite}.webp`} alt="" draggable={false} />
          </div>
          <img className="office-fg" src={`${BASE}office-fg.webp`} alt="" draggable={false} />
          {ROOMS.map((r) => (
            <button key={r.id} type="button"
              className={`room-tag is-${r.id}${hover === r.id ? ' is-on' : ''}${r.id === 'vault' ? ' is-pro' : ''}`}
              style={{ left: r.label[0] * sw, top: r.label[1] * sh }}
              onPointerEnter={() => setHover(r.id)} onPointerLeave={() => setHover(null)}
              onClick={() => walkTo(r.id)}>
              <b>{r.id === 'vault' && !(PRO && WORLDS[5]?.open) ? '🔒 ' : ''}{r.name}</b>
              <span>{WHAT[r.id]}</span>
              {badge[r.id] && <em className={badge[r.id]!.hot ? 'is-hot' : ''}>{badge[r.id]!.text}</em>}
            </button>
          ))}
        </div>
      </div>

      <div className="office-hint" aria-hidden="true">Tap a room to walk there · ← → on a keyboard</div>

      {openRoom && (
        <RoomCard id={openRoom} onClose={() => setOpenRoom(null)}
          actions={{
            lesson: () => { void sound.play('elevator', 0.6); if (nu.kind === 'lesson' || nu.kind === 'boss') go({ name: nu.kind, id: nu.id }) },
            open: (p) => { setOpenRoom(null); open(p) },
            boss: (id) => { void sound.play('elevator', 0.6); go({ name: 'boss', id }) },
            exam: (id) => { void sound.play('elevator', 0.6); go({ name: 'exam', id }) },
            pass: () => setPass(true),
            cert: (id) => setCert(id),
            play: (n) => { void sound.play('elevator', 0.6); go({ name: n.kind, id: n.id }) },
          }}
          info={{ nu, due, bossReady: bossReady.map(({ w }) => w.boss!), codex: codex.length }} />
      )}
      {pass && <FounderPass reason="manual" onClose={() => setPass(false)} />}
      {cert && <CertificateViewer examId={cert} onClose={() => setCert(null)} />}
    </div>
  )
}

type Actions = {
  lesson: () => void
  open: (p: 'codex' | 'vault' | 'career' | 'forge') => void
  boss: (id: string) => void
  exam: (id: string) => void
  pass: () => void
  cert: (id: string) => void
  play: (n: { kind: 'lesson' | 'boss'; id: string }) => void
}

function RoomCard({ id, onClose, actions, info }: { id: RoomId; onClose: () => void; actions: Actions; info: { nu: ReturnType<typeof nextUp>; due: number; bossReady: string[]; codex: number } }) {
  const { completed, bossWins, exams, forgeUnlocked, seenTips } = useGame()
  const room = ROOMS.find((r) => r.id === id)!
  const passed = EXAMS.filter((e) => exams?.[e.id]?.passedAt)
  const f6 = !!WORLDS[5]?.open
  const f6next = f6 ? nextInWorld(5, completed, bossWins) : null
  const f6started = f6 && WORLDS[5].lessons.some((l) => completed[l])
  let body: React.ReactNode = null
  if (id === 'desk') {
    const nu = info.nu
    body = (
      <>
        {nu.kind === 'lesson' && <p>Next up on Floor {WORLDS[nu.world].floor}: <b>{LESSON_BY_ID[nu.id].title}</b>, about {LESSON_BY_ID[nu.id].minutes} minutes.</p>}
        {nu.kind === 'boss' && <p>Floor {WORLDS[nu.world].floor}’s boss is waiting: <b>{BOSSES[nu.id].title}</b>.</p>}
        {nu.kind === 'done' && <p>Every free floor is cleared. Review in the cafeteria, or polish your Forge.</p>}
        <div className="rc-actions">
          {nu.kind !== 'done' && <button type="button" className="btn btn-primary" onClick={actions.lesson}>{nu.kind === 'boss' ? 'Go to the boss' : 'Start the lesson'}</button>}
          <button type="button" className="btn btn-ghost" onClick={() => actions.open('career')}>Career file</button>
          {forgeUnlocked && <button type="button" className="btn btn-ghost" onClick={() => actions.open('forge')}>Portfolio Forge</button>}
        </div>
        <div className="rc-wall">
          <span className="meta">Certificate wall</span>
          {passed.length
            ? <div className="rc-certs">{passed.map((e) => <button key={e.id} type="button" className="rc-cert" onClick={() => actions.cert(e.id)}><i aria-hidden="true" />{e.short}</button>)}</div>
            : <p className="meta">Pass a floor exam to hang your first certificate here.</p>}
        </div>
      </>
    )
  } else if (id === 'cabin') {
    const tip = !seenTips.includes('office-1')
      ? 'Welcome to the office. Walk to a room to use it: lessons at your desk, reviews in the cafeteria, bosses in the boardroom, exams next door.'
      : info.codex < 10 ? 'Every new term you meet goes into the Codex, with its official source. Skim it before an exam.' : 'Stuck on a question type? The Memory Vault in the cafeteria brings back the ones you missed until they stick.'
    body = (
      <>
        <div className="rc-meera"><img src={`${import.meta.env.BASE_URL}art/meera.webp`} alt="" /><p><b>Meera</b>{tip}</p></div>
        <div className="rc-actions"><button type="button" className="btn btn-primary" onClick={() => { useGame.getState().seeTip('office-1'); actions.open('codex') }}>Open the Codex</button></div>
      </>
    )
  } else if (id === 'board') {
    const bosses = WORLDS.map((w, i) => ({ w, i })).filter(({ w }) => w.open && w.boss)
    body = (
      <div className="rc-list">
        {bosses.map(({ w, i }) => {
          const won = !!bossWins[w.boss!]
          const ready = w.lessons.every((l) => completed[l]) && isWorldUnlocked(i, completed, bossWins)
          return (
            <button key={w.boss} type="button" className={`rc-item${won ? ' is-done' : ''}`} disabled={!ready} onClick={() => actions.boss(w.boss!)}>
              <span><b>{BOSSES[w.boss!].title}</b><span>Floor {w.floor}, {w.title}</span></span>
              <em>{won ? 'Won ✓' : ready ? 'Ready' : 'Finish the floor first'}</em>
            </button>
          )
        })}
      </div>
    )
  } else if (id === 'exam') {
    body = (
      <div className="rc-list">
        {EXAMS.map((e) => {
          const st = examStatus(e, completed, bossWins, exams?.[e.id])
          return (
            <button key={e.id} type="button" className={`rc-item${exams?.[e.id]?.passedAt ? ' is-done' : ''}`} disabled={!st.open} onClick={() => actions.exam(e.id)}>
              <span><b>{e.title}</b><span>Floor {e.floor} · {e.topics.reduce((a, t) => a + t.draw, 0)} questions · {e.minutes} min · pass at {e.passPct}%</span></span>
              <em>{st.label}</em>
            </button>
          )
        })}
        <p className="meta">More floor exams arrive with their floors.</p>
      </div>
    )
  } else if (id === 'cafe') {
    body = (
      <>
        <p>{info.due ? `${info.due} ${info.due === 1 ? 'question is' : 'questions are'} due for review. A two-minute review makes them stick.` : 'Nothing is due right now. Questions you miss come back here on a schedule.'}</p>
        <div className="rc-actions"><button type="button" className="btn btn-primary" onClick={() => actions.open('vault')}>Open the Memory Vault</button></div>
      </>
    )
  } else {
    body = (
      <>
        {PRO && f6 ? (
          <>
            <p>Floor 6, Bharat Data Vault, is open for founders: India’s DPDP Act and Rules, and the RBI and SEBI cyber rules.</p>
            <div className="rc-actions">{f6next
              ? <button type="button" className="btn btn-primary" onClick={() => actions.play(f6next)}>{f6started ? 'Continue Floor 6' : 'Start Floor 6'}</button>
              : <span className="meta">Floor 6 cleared.</span>}</div>
          </>
        ) : PRO ? (
          <p>Floor 6, Bharat Data Vault, teaches India’s DPDP Act and Rules. You’re a founding member, so it opens here first, by {OFFER.floor6Date}.</p>
        ) : (
          <>
            <p>Floor 6, Bharat Data Vault, teaches India’s DPDP Act and Rules. It is part of Pro and opens first for founding members.</p>
            <div className="rc-actions"><button type="button" className="btn btn-primary" onClick={actions.pass}>See the founding pass</button></div>
          </>
        )}
      </>
    )
  }
  return (
    <aside className={`room-card is-${id}`} role="dialog" aria-label={room.name}>
      <header>
        <div><span className="meta">{WHAT[id]}</span><h2>{room.name}</h2></div>
        <button type="button" className="btn btn-quiet" onClick={onClose} aria-label="Close">✕</button>
      </header>
      {body}
    </aside>
  )
}
