import { useState } from 'react'
import { useGame, type Experience } from '../state/store'
import { sound } from '../audio/sound'
import { OFFER } from '../content/offer'
import { ExperiencePicker } from './Journey'

export default function TitleScreen() {
  const { playerName, setName, go, xp, experience, setExperience } = useGame()
  const [asking, setAsking] = useState<false | 'name' | 'level'>(false)
  const [draft, setDraft] = useState(playerName)
  const [level, setLevel] = useState<Experience | null>(experience)
  const returning = !!playerName

  const begin = () => {
    sound.unlock()
    void sound.ambience('amb-night')
    void sound.play('elevator', 0.7)
    go({ name: 'hub' })
  }

  return (
    <main className={`title-screen${asking === 'level' ? ' is-level' : ''}`}>
      <h1 className="title-word" aria-label="Audit Trail">
        <span><span className="rise" style={{ animationDelay: '0.05s' }}>Audit</span></span>
        <span><span className="rise trail" style={{ animationDelay: '0.25s' }}>Trail</span></span>
      </h1>
      <p className="title-tag">
        The breach happened at 2:47 a.m. You start as a GRC intern at Novaterra Pay the next morning. <strong>Learn governance, risk and compliance from zero by playing</strong>, and climb the tower to CISO.
      </p>

      {asking === 'name' ? (
        <form className="name-field" onSubmit={(e) => { e.preventDefault(); setName(draft || 'Analyst'); void sound.play('ui-click'); setAsking('level') }}>
          <label htmlFor="pname">What should Meera call you?</label>
          <input id="pname" autoFocus maxLength={24} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your first name" />
          <div className="title-actions" style={{ animation: 'none' }}>
            <button type="submit" className="btn btn-primary btn-lg">Next</button>
            <button type="button" className="btn btn-quiet" onClick={() => setAsking(false)}>Back</button>
          </div>
        </form>
      ) : asking === 'level' ? (
        <form className="name-field level-field" onSubmit={(e) => { e.preventDefault(); if (level) { setExperience(level); begin() } }}>
          <span className="level-q" id="levelq">Where are you starting from, {draft.trim() || 'Analyst'}?</span>
          <ExperiencePicker value={level} onPick={setLevel} />
          <div className="title-actions" style={{ animation: 'none' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={!level}>Start my first shift</button>
            <button type="button" className="btn btn-quiet" onClick={() => setAsking('name')}>Back</button>
          </div>
          <span className="meta">You can change this any time from the tower.</span>
        </form>
      ) : (
        <div className="title-actions">
          {returning ? (
            <>
              <button type="button" className="btn btn-primary btn-lg" onClick={begin}>Continue as {playerName}</button>
              <span className="meta" style={{ alignSelf: 'center' }}>{xp} XP saved on this device</span>
            </>
          ) : (
            <button type="button" className="btn btn-primary btn-lg" onClick={() => { sound.unlock(); void sound.play('ui-click'); setAsking('name') }}>Start your first shift</button>
          )}
        </div>
      )}

      <p className="title-foot">
        Free and open source. Fictional company, real frameworks: every fact links to its official source. Sound on for the full experience.
      </p>
      <nav className="title-links" aria-label="About Audit Trail">
        <a href={OFFER.url}>Founding members</a>
        <a href="./terms/">Terms</a>
        <a href="./privacy/">Privacy</a>
        <a href="./contact/">Contact</a>
      </nav>
    </main>
  )
}
