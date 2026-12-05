import { useState } from 'react'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'
import { BOSSES } from '../content/boss'
import { isLessonUnlocked, isWorldUnlocked, nextUp, rankFor, useGame, worldProgress } from '../state/store'
import { sound } from '../audio/sound'
import { OFFER } from '../content/offer'
import { BackupNudge, FounderPass, PathCard, StreakCard } from './Journey'

const Icon = {
  codex: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h11a3 3 0 0 1 3 3v13H7a3 3 0 0 1-3-3z" /><path d="M8 8h6M8 12h6" /></svg>,
  vault: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="12" cy="12" r="3.5" /><path d="M12 8.5V7M15.5 12H17" /></svg>,
  trail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="5" r="2" /><circle cx="18" cy="12" r="2" /><circle cx="6" cy="19" r="2" /><path d="M8 5h4a4 4 0 0 1 4 4v1M16 14v1a4 4 0 0 1-4 4H8" /></svg>,
  forge: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M9 9v11" /></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>,
}

export function TopBar() {
  const { xp, trust, open, vault, forgeUnlocked, go, founder } = useGame()
  const [pass, setPass] = useState(false)
  const r = rankFor(xp)
  const due = Object.values(vault).filter((v) => v.due <= Date.now()).length
  return (
    <nav className="topbar" aria-label="Game menu">
      <button type="button" className="brand" onClick={() => go({ name: 'title' })} aria-label="Audit Trail, back to title screen">Audit <b>Trail</b></button>
      <button type="button" className="rank-chip" onClick={() => open('career')} aria-label={`Career file: ${r.title}, ${xp} XP`} style={{ cursor: 'pointer', color: 'inherit' }}>
        <span className="rank-badge">{r.index + 1}</span>
        <span className="rank-text">
          <b>{r.title}</b>
          <span className="meta">{xp} XP{r.next ? ` · next: ${r.next.title}` : ''}</span>
          <span className="xpbar"><i style={{ width: `${Math.round(r.pct * 100)}%` }} /></span>
        </span>
      </button>
      <span className="trust" title="Company trust goes up and down with your decisions">
        <span className="label-hide">Company trust</span> <b>{trust}</b>
      </span>
      <span className="spacer" />
      {(founder?.shown.length ?? 0) > 0 && (
        <button type="button" className="founder-chip" onClick={() => setPass(true)} aria-label={`Founding member pass, ${OFFER.seats} seats`}>
          <span className="fc-dot" aria-hidden="true" />Founding pass
        </button>
      )}
      <button type="button" className="icon-btn" aria-label="Codex" title="Codex" onClick={() => open('codex')}>{Icon.codex}<span className="label-hide">Codex</span></button>
      <button type="button" className="icon-btn" aria-label={due > 0 ? `Memory Vault, ${due} due` : 'Memory Vault'} title="Memory Vault" onClick={() => open('vault')}>{Icon.vault}<span className="label-hide">Memory Vault</span>{due > 0 && <span className="count">{due}</span>}</button>
      <button type="button" className="icon-btn" aria-label="Audit trail" title="Audit trail" onClick={() => open('trail')}>{Icon.trail}<span className="label-hide">Audit trail</span></button>
      {forgeUnlocked && <button type="button" className="icon-btn" aria-label="Portfolio Forge" title="Portfolio Forge" onClick={() => open('forge')}>{Icon.forge}<span className="label-hide">Portfolio Forge</span></button>}
      <button type="button" className="icon-btn" onClick={() => open('settings')} aria-label="Settings">{Icon.settings}</button>
      {pass && <FounderPass reason="manual" onClose={() => setPass(false)} />}
    </nav>
  )
}

export function ShiftBoard({ selected, onSelect }: { selected: number | null; onSelect: (f: number | null) => void }) {
  const { completed, bossWins, go, hoverFloor } = useGame()
  const nu = nextUp(completed, bossWins)
  const [expanded, setExpanded] = useState<number | null>(null)
  const openFloor = selected ?? expanded

  const start = (s: { kind: 'lesson' | 'boss'; id: string }) => {
    void sound.play('elevator', 0.6)
    go({ name: s.kind, id: s.id })
  }

  return (
    <aside className="hub-board" aria-label="Shift board">
      <section className="paper next-card on-paper">
        {nu.kind === 'done' ? (
          <>
            <span className="meta">Every open floor cleared</span>
            <h2>Floors 1 to {WORLDS.filter((w) => w.open).length} cleared</h2>
            <p>{(() => { const n = WORLDS.find((w) => !w.open); return n ? `Floor ${n.floor}, ${n.title}, arrives in a later update. ` : '' })()}Meanwhile, review your Memory Vault and polish your portfolio in the Portfolio Forge.</p>
            <a className="btn btn-primary btn-lg btn-block" href={OFFER.url}>Get Floor 6 first</a>
            <p className="founder-note">Become a founding member: ₹{OFFER.price} once, {OFFER.seats} seats, full refund within {OFFER.refundDays} days.</p>
          </>
        ) : (
          <>
            <span className="meta">Next up · Floor {WORLDS[nu.world].floor}</span>
            <h2>{nu.kind === 'lesson' ? LESSON_BY_ID[nu.id].title : `Boss: ${BOSSES[nu.id].title}`}</h2>
            <p>{nu.kind === 'lesson' ? `${LESSON_BY_ID[nu.id].summary} About ${LESSON_BY_ID[nu.id].minutes} minutes.` : BOSSES[nu.id].pitch}</p>
            <button type="button" className="btn btn-primary btn-lg btn-block" onClick={() => start(nu)}>
              {nu.kind === 'lesson' ? (Object.keys(completed).length === 0 ? 'Start your first lesson' : 'Start lesson') : BOSSES[nu.id].enterLabel}
            </button>
          </>
        )}
      </section>

      <BackupNudge />
      <StreakCard />
      <PathCard />

      <section className="floors" aria-label="Tower floors">
        <h3>Tower floors · tap a floor to see its lessons</h3>
        <a className="founder-strip" href={OFFER.url}>
          <b>Floors 6 to 13 are on the way.</b>
          <span>Founding members fund them and play them first.</span>
        </a>
        {WORLDS.map((w, wi) => {
          const unlocked = isWorldUnlocked(wi, completed, bossWins)
          const prog = worldProgress(wi, completed, bossWins)
          const state = !w.open ? 'is-locked' : prog.complete ? 'is-done' : unlocked ? 'is-open' : 'is-locked'
          const isOpen = openFloor === wi && w.open
          return (
            <div key={w.floor}>
              <button type="button"
                className={`floor-item ${state}${hoverFloor === wi ? ' is-hover' : ''}`}
                disabled={!w.open}
                aria-expanded={w.open ? isOpen : undefined}
                onClick={() => { setExpanded(isOpen ? null : wi); onSelect(isOpen ? null : wi); void sound.play('ui-click', 0.5) }}>
                <span className="floor-num">{w.floor}</span>
                <span className="floor-name"><b>{w.title}</b><span>{w.topics}</span></span>
                <span className="floor-state">{!w.open ? 'Coming soon' : prog.complete ? 'Cleared' : unlocked ? `${prog.done}/${prog.total}` : 'Locked'}</span>
              </button>
              {isOpen && (
                <ul className="lessons-of">
                  {w.lessons.map((id, li) => {
                    const ok = isLessonUnlocked(wi, li, completed, bossWins)
                    return (
                      <li key={id}>
                        <button type="button" className="lesson-link" disabled={!ok} onClick={() => start({ kind: 'lesson', id })}>
                          <span>{li + 1}. {LESSON_BY_ID[id].title}</span>
                          {completed[id] ? <span className="done">Done ✓</span> : !ok ? <span className="meta">Locked</span> : <span className="meta">{LESSON_BY_ID[id].minutes} min</span>}
                        </button>
                      </li>
                    )
                  })}
                  {w.boss && (
                    <li>
                      <button type="button" className="lesson-link is-boss" disabled={!w.lessons.every((id) => completed[id])} onClick={() => start({ kind: 'boss', id: w.boss! })}>
                        <span>Boss: {BOSSES[w.boss].title}</span>
                        {bossWins[w.boss] ? <span className="done">Won ✓</span> : <span className="meta">{w.lessons.every((id) => completed[id]) ? 'Ready' : 'Finish the lessons first'}</span>}
                      </button>
                    </li>
                  )}
                </ul>
              )}
            </div>
          )
        })}
      </section>
    </aside>
  )
}

export function Coach() {
  const { seenTips, seeTip, completed } = useGame()
  const tip = (() => {
    if (!seenTips.includes('hub-1')) return { id: 'hub-1', text: 'This is Novaterra Tower. Each floor is a world of lessons. To begin, press the big yellow Start button. That’s all you need to do. Everything else you’ll learn as you go.' }
    if (completed['w0-l2'] && !seenTips.includes('hub-codex')) return { id: 'hub-codex', text: 'Every term you learn goes into your Codex at the top, with links to the official sources. Questions you miss wait in the Memory Vault.' }
    if (completed['w1-l4'] && !seenTips.includes('hub-forge')) return { id: 'hub-forge', text: 'The Portfolio Forge is open. Build your own risk register there and export it to GitHub as a work sample.' }
    if (completed['w2-l5'] && !seenTips.includes('hub-soa')) return { id: 'hub-soa', text: 'The Portfolio Forge now has a Statement of Applicability builder with all 93 Annex A controls. Fill it in and export it next to your risk register.' }
    return null
  })()
  if (!tip) return null
  return (
    <aside className="coach" role="note">
      <img src={`${import.meta.env.BASE_URL}art/meera.webp`} alt="" />
      <div>
        <b className="who">Meera</b>
        <p>{tip.text}</p>
        <button type="button" className="btn btn-ghost" onClick={() => seeTip(tip.id)}>Got it</button>
      </div>
    </aside>
  )
}
