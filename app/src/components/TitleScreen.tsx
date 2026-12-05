import { useState } from 'react'
import { avatarSrc, useGame, type Experience } from '../state/store'
import { sound } from '../audio/sound'
import { OFFER } from '../content/offer'
import { BackupSection, ExperiencePicker } from './Journey'
import { PRO } from '../state/pro'
import { ProSeal } from './ProMark'

export default function TitleScreen() {
  const { playerName, setName, go, xp, experience, setExperience, look, setLook } = useGame()
  const [asking, setAsking] = useState<false | 'name' | 'level'>(false)
  const [draft, setDraft] = useState(playerName)
  const [level, setLevel] = useState<Experience | null>(experience)
  const [moving, setMoving] = useState(false)
  const returning = !!playerName

  const begin = () => {
    sound.unlock()
    void sound.ambience('amb-night')
    void sound.play('elevator', 0.7)
    go({ name: 'hub' })
  }

  return (
    <main className={`title-screen${asking ? ' is-level' : ''}`}>
      <h1 className="title-word" aria-label={PRO ? 'Audit Trail Pro' : 'Audit Trail'}>
        <span><span className="rise" style={{ animationDelay: '0.05s' }}>Audit</span></span>
        <span><span className="rise trail" style={{ animationDelay: '0.25s' }}>Trail</span></span>
        {PRO && <span className="pro-seal-wrap" aria-hidden="true"><ProSeal /></span>}
      </h1>
      <p className="title-tag">
        The breach happened at 2:47 a.m. You start as a GRC intern at Novaterra Pay the next morning. <strong>Learn governance, risk and compliance from zero by playing</strong>, and climb the tower to CISO.
      </p>

      {asking === 'name' ? (
        <form className="name-field" onSubmit={(e) => { e.preventDefault(); setName(draft || 'Analyst'); void sound.play('ui-click'); setAsking('level') }}>
          <label htmlFor="pname">What should Meera call you?</label>
          <input id="pname" autoFocus maxLength={24} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your first name" />
          <span className="look-q" id="lookq">Pick your character</span>
          <div className="look-pick" role="radiogroup" aria-labelledby="lookq">
            {(['a', 'b'] as const).map((l, k) => (
              <button key={l} type="button" role="radio" aria-checked={look === l} className={`look-card${look === l ? ' is-on' : ''}`}
                onClick={() => { setLook(l); void sound.play('ui-select', 0.7) }}>
                <img src={avatarSrc(l, 0)} alt="" />
                <span>Look {k + 1}</span>
              </button>
            ))}
          </div>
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

      {PRO && !asking && (
        <div className="title-pro">
          <span className="title-pro-badge">Pro edition · founding member</span>
          <button type="button" className="btn btn-quiet" onClick={() => setMoving(!moving)} aria-expanded={moving}>Bring your progress from the free game</button>
          {moving && (
            <div className="title-move">
              <p>Your progress in the free game is saved in that browser, so it doesn’t come here by itself. In the free game, open Settings and choose Copy backup code. Then choose Restore a backup below and paste the code.</p>
              <BackupSection />
            </div>
          )}
        </div>
      )}

      <p className="title-foot">
        {PRO ? 'The Pro edition, for founding members.' : 'Free and open source.'} Fictional company, real frameworks: every fact links to its official source. Sound on for the full experience.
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
