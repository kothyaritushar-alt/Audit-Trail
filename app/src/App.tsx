import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { WORLDS } from './content/worlds'
import { avatarSrc, isWorldUnlocked, rankFor, useGame, worldProgress } from './state/store'
import { installHoverSounds, sound } from './audio/sound'
import type { FloorState } from './three/Tower3D'
import TitleScreen from './components/TitleScreen'
import { Coach, ShiftBoard, TopBar } from './components/Hub'
import LessonPlayer from './components/LessonPlayer'
import BossBattle from './components/BossBattle'
import ExamRoom from './components/Exam'
import OfficeView from './components/Office'
import { Career, Codex, Forge, SettingsPanel, Trail, Vault } from './components/Panels'
import { PRO } from './state/pro'
import { FounderMoment, MilestoneReward, PayLines } from './components/Journey'

const Tower3D = lazy(() => import('./three/Tower3D'))

function useReducedMotion(pref: 'system' | 'reduce' | 'full') {
  const [sys, setSys] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    const fn = () => setSys(mq.matches)
    mq.addEventListener('change', fn)
    return () => mq.removeEventListener('change', fn)
  }, [])
  return pref === 'reduce' || (pref === 'system' && sys)
}

function Toasts() {
  const toasts = useGame((s) => s.toasts)
  const heard = useRef(0)
  useEffect(() => {
    const fresh = toasts.filter((t) => t.id > heard.current)
    if (!fresh.length) return
    heard.current = Math.max(...fresh.map((t) => t.id))
    if (fresh.some((t) => t.kind === 'streak')) void sound.play('streak', 0.9)
    else if (fresh.some((t) => t.kind === 'freeze')) void sound.play('freeze', 0.9)
  }, [toasts])
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className={`toast is-${t.kind}`}>{t.text}</div>)}
    </div>
  )
}

function RankUp() {
  const { rankUp, dismissRankUp, xp, look } = useGame()
  useEffect(() => { if (rankUp) void sound.play('rank-up') }, [rankUp])
  if (!rankUp) return null
  const r = rankFor(xp)
  return (
    <>
      <div className="scrim" />
      <div className="modal" role="dialog" aria-modal="true" aria-label="Promotion">
        <div className="rankup">
          <div className={`rankup-figure tier-${r.index}`} aria-hidden="true">
            <img className="ru-prev" src={avatarSrc(look, Math.max(0, r.index - 1))} alt="" />
            <img className="ru-new" src={avatarSrc(look, r.index)} alt="" />
          </div>
          <span className="meta">Promotion</span>
          <div className="big">{rankUp}</div>
          <p>Your new title is on your career file. {r.next ? `Next stop: ${r.next.title} at ${r.next.xp} XP.` : 'You reached the top of the tower.'}</p>
          <div className="rankup-pay">
            <span className="meta">What this job pays in the real world</span>
            <PayLines index={r.index} />
            <span className="meta">Market figures from salary sites, not a promise. Full sources in your career file.</span>
          </div>
          <button className="btn btn-primary btn-lg" onClick={dismissRankUp} autoFocus>Back to work</button>
        </div>
      </div>
    </>
  )
}

export default function App() {
  const { screen, panel, settings, completed, bossWins, setHoverFloor, hoverFloor, toast, checkStreak } = useGame()
  const reduce = useReducedMotion(settings.motion)
  const [selectedFloor, setSelectedFloor] = useState<number | null>(null)

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduce)
    document.documentElement.classList.toggle('text-lg', settings.textSize === 'large')
  }, [reduce, settings.textSize])

  useEffect(() => { sound.setVolumes(settings.sfx, settings.ambience, settings.muted) }, [settings.sfx, settings.ambience, settings.muted])
  // Pro: the founder's private link lands here once, with ?welcome
  useEffect(() => {
    if (!PRO || !new URLSearchParams(location.search).has('welcome')) return
    history.replaceState(null, '', location.pathname)
    toast('Welcome, founding member. This is Audit Trail Pro.', 'info')
  }, [toast])

  useEffect(() => {
    const unlock = () => sound.unlock()
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    sound.preload(['ui-click', 'ui-select', 'correct', 'wrong', 'xp', 'paper', 'stamp', 'ui-hover', 'panel-open', 'panel-close', 'blip', 'streak'])
    const stopHover = installHoverSounds()
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); stopHover() }
  }, [])

  useEffect(() => {
    if (screen.name === 'hub') { void sound.ambience('amb-night'); checkStreak() }
    if (screen.name === 'office') checkStreak()
  }, [screen.name, checkStreak])

  const floors: FloorState[] = useMemo(
    () => WORLDS.map((_, i) => (worldProgress(i, completed, bossWins).complete ? 'done' : isWorldUnlocked(i, completed, bossWins) ? 'open' : 'locked')),
    [completed, bossWins],
  )
  const labels = useMemo(() => WORLDS.map((w, i) => `Floor ${w.floor} · ${w.title}${!w.open ? ' · coming soon' : floors[i] === 'locked' ? ' · locked' : ''}`), [floors])

  const low = useMemo(() => {
    if (settings.quality === 'low') return true
    if (settings.quality === 'high') return false
    const cores = navigator.hardwareConcurrency ?? 4
    return cores <= 4 || window.matchMedia('(max-width: 700px)').matches
  }, [settings.quality])

  const mode = screen.name === 'title' ? 'title' : screen.name === 'hub' ? 'hub' : 'idle'

  const selectFloor = (f: number) => {
    const w = WORLDS[f]
    void sound.play('ui-click', 0.6)
    if (!w.open) { toast(`Floor ${w.floor}, ${w.title}, opens in a later update`); return }
    if (floors[f] === 'locked') { toast(`Finish Floor ${f} first to open Floor ${w.floor}`); return }
    setSelectedFloor(f)
  }

  return (
    <>
      <Suspense fallback={<div className="stage-poster" style={{ position: 'fixed', inset: 0, backgroundImage: `url(${import.meta.env.BASE_URL}art/keyart.jpg)` }} />}>
        <Tower3D floors={floors} hover={hoverFloor} onHover={setHoverFloor} onSelect={selectFloor} mode={mode} reduceMotion={reduce} low={low} labels={labels} />
      </Suspense>
      {mode === 'idle' && <div className="stage-dim is-strong" />}

      {screen.name === 'title' && <TitleScreen />}

      {screen.name === 'hub' && (
        <>
          <TopBar />
          <ShiftBoard selected={selectedFloor} onSelect={setSelectedFloor} />
          {!panel && <Coach />}
        </>
      )}
      {screen.name === 'office' && (
        <>
          <TopBar />
          <OfficeView />
        </>
      )}

      {screen.name === 'lesson' && <LessonPlayer key={screen.id} id={screen.id} />}
      {screen.name === 'boss' && <BossBattle key={screen.id} id={screen.id} />}
      {screen.name === 'exam' && <ExamRoom key={screen.id} id={screen.id} />}

      {panel === 'codex' && <Codex />}
      {panel === 'trail' && <Trail />}
      {panel === 'vault' && <Vault />}
      {panel === 'forge' && <Forge />}
      {panel === 'settings' && <SettingsPanel />}
      {panel === 'career' && <Career />}

      <RankUp />
      <MilestoneReward />
      {!PRO && <FounderMoment />}
      <Toasts />
    </>
  )
}
