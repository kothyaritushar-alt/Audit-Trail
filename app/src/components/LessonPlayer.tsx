import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'
import { CHARACTERS } from '../content/characters'
import { TERM_BY_ID } from '../content/glossary'
import type { Beat, ChoiceBeat, ConceptBeat, RecapBeat, SceneBeat, SpeakerId } from '../content/types'
import { fill, useGame } from '../state/store'
import { sound } from '../audio/sound'
import Portrait from './Portrait'
import QuestionCard from './QuestionCard'
import ConceptVisual from './ConceptVisual'
import Sources from './Sources'
import { SOURCES } from '../content/sources'
import Stamp from './Stamp'
import FlowDiagram from './FlowDiagram'
import ConceptSheet, { printSheet } from './ConceptSheet'
import { FLOWS } from '../content/flows'
import { ClockOut, ShiftClock } from './ShiftClock'

/** Pitch of each speaker's dialogue blip (1 = as recorded); the narrator has none. */
const VOICE: Partial<Record<SpeakerId, number>> = { meera: 1, kabir: 0.82, aria: 1.18, farah: 1.08, ruth: 0.92, you: 1.04 }

function useTypewriter(text: string, instant: boolean, voice?: number) {
  const [n, setN] = useState(instant ? text.length : 0)
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)
  useEffect(() => {
    if (timer.current) clearInterval(timer.current)
    if (instant) { setN(text.length); return }
    setN(0)
    let i = 0
    let tick = 0
    timer.current = setInterval(() => {
      i = Math.min(text.length, i + 3)
      setN(i)
      if (voice && tick++ % 3 === 0 && i < text.length && text[i] !== ' ') void sound.play('blip', 0.22, voice * (0.96 + Math.random() * 0.08))
      if (i >= text.length && timer.current) clearInterval(timer.current)
    }, 22)
    return () => { if (timer.current) clearInterval(timer.current) }
  }, [text, instant, voice])
  const finish = () => {
    if (timer.current) clearInterval(timer.current)
    setN(text.length)
  }
  return { shown: text.slice(0, n), done: n >= text.length, finish }
}

function SceneView({ beat, line, name, reduce, typer }: { beat: SceneBeat; line: number; name: string; reduce: boolean; typer: ReturnType<typeof useTypewriter> }) {
  const cur = beat.lines[line]
  const c = CHARACTERS[cur.who]
  const style = { '--who': c.color } as CSSProperties
  const earlier = beat.lines.slice(Math.max(0, line - 2), line)
  return (
    <div className="col">
      {beat.setting && <p className="setting">{beat.setting}</p>}
      {earlier.length > 0 && (
        <div className="history" aria-label="Earlier lines">
          {earlier.map((l, i) => (
            <p key={i} style={{ '--who': CHARACTERS[l.who].color } as CSSProperties}>
              <b>{l.who === 'you' ? name || 'You' : CHARACTERS[l.who].name}</b>{fill(l.text, name)}
            </p>
          ))}
        </div>
      )}
      <div className="scene" style={style}>
        <Portrait who={cur.who} glitch={cur.glitch && !reduce} name={name} />
        <div className="speech">
          <span className="who">
            {cur.who === 'you' ? name || 'You' : c.name}
            {c.role && cur.who !== 'you' && <span>{c.role}</span>}
          </span>
          <p className={`line${cur.who === 'you' ? ' is-you' : ''}`} aria-live="polite">{typer.shown}</p>
          <span className="tap">Line {line + 1} of {beat.lines.length}</span>
        </div>
      </div>
    </div>
  )
}

function ConceptView({ beat }: { beat: ConceptBeat }) {
  return (
    <div className="col">
      <article className="paper concept on-paper">
        <h2>{beat.title}</h2>
        <p className="plain">{beat.plain}</p>
        {beat.visual && FLOWS[beat.visual] && <FlowDiagram key={beat.id} spec={FLOWS[beat.visual]!} />}
        {beat.visual && !FLOWS[beat.visual] && <div className="visual"><ConceptVisual id={beat.visual} /></div>}
        {beat.detail && <p className="detail">{beat.detail}</p>}
        {beat.example && (
          <div className="example">
            <b>At Novaterra</b>
            {beat.example}
          </div>
        )}
        {beat.formal && (
          <div className="formal">
            <q>{beat.formal.text}</q>
            <span className="meta">{beat.formal.label}. <a href={SOURCES[beat.formal.source]?.url} target="_blank" rel="noopener noreferrer">Open source</a></span>
          </div>
        )}
        {beat.terms && beat.terms.length > 0 && (
          <p className="terms-added">Added to your Codex: <b>{beat.terms.map((t) => TERM_BY_ID[t]?.term ?? t).join(', ')}</b></p>
        )}
        <Sources ids={beat.sources} />
      </article>
    </div>
  )
}

function ChoiceView({ beat, picked, onPick, name }: { beat: ChoiceBeat; picked: number | null; onPick: (i: number) => void; name: string }) {
  const c = CHARACTERS[beat.who]
  const opt = picked !== null ? beat.options[picked] : null
  return (
    <div className="col">
      <p className="setting">Your call</p>
      <div className="scene" style={{ '--who': c.color } as CSSProperties}>
        <Portrait who={beat.who} />
        <div>
          <p className="choice-prompt">{fill(beat.prompt, name)}</p>
          <div className="choice-opts">
            {beat.options.map((o, i) => (
              <button key={i} type="button" className={`choice-opt${picked === i ? ' is-picked' : ''}`} disabled={picked !== null} onClick={() => onPick(i)}>
                {o.text}
              </button>
            ))}
          </div>
          {opt && (
            <div className={`outcome ${opt.good ? 'is-good' : 'is-bad'}`} role="status">
              <p>{fill(opt.outcome, name)}</p>
              <span className={`delta ${opt.trust >= 0 ? 'up' : 'down'}`}>Company trust {opt.trust >= 0 ? '+' : ''}{opt.trust}</span>
              <span className="meta"> · logged to your audit trail</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function RecapView({ lessonId, correct, total }: { beat: RecapBeat; lessonId: string; correct: number; total: number; title: string }) {
  const planned = LESSON_BY_ID[lessonId]?.minutes ?? 5
  return (
    <div className="col col-wide">
      <ConceptSheet lessonId={lessonId} onPrint={() => printSheet(lessonId)}>
        <div className="tally">
          <div><b>{correct}/{total}</b><span className="meta">right first time</span></div>
          <div><b>+50</b><span className="meta">XP for finishing (first time)</span></div>
          <ClockOut lessonId={lessonId} planned={planned} />
          <div><b>+1</b><span className="meta">concept sheet for your Codex</span></div>
        </div>
        {correct < total && <p className="note-red" style={{ marginTop: '0.8rem' }}>Missed ones are waiting in your Memory Vault. A two-minute review makes them stick.</p>}
      </ConceptSheet>
    </div>
  )
}

export default function LessonPlayer({ id }: { id: string }) {
  const lesson = LESSON_BY_ID[id]
  const { playerName, go, unlockTerms, recordAnswer, addTrust, log, completeLesson, toast } = useGame()
  const [bi, setBi] = useState(0)
  const [line, setLine] = useState(0)
  const [answered, setAnswered] = useState<Record<string, boolean>>({})
  const [choices, setChoices] = useState<Record<string, number>>({})
  const [confirmExit, setConfirmExit] = useState(false)
  const [stamp, setStamp] = useState(false)
  const reduce = useMemo(() => document.documentElement.classList.contains('reduce-motion'), [])
  const bodyRef = useRef<HTMLDivElement>(null)

  const beat: Beat | undefined = lesson?.beats[bi]
  const lineText = beat?.kind === 'scene' ? fill(beat.lines[line]?.text ?? '', playerName) : ''
  const who = beat?.kind === 'scene' ? beat.lines[line]?.who : undefined
  const typer = useTypewriter(lineText, reduce, who ? VOICE[who] : undefined)
  const [combo, setCombo] = useState(0)
  const questionBeats = lesson ? lesson.beats.filter((b) => b.kind === 'question') : []
  const correct = Object.values(answered).filter(Boolean).length

  // side effects when a beat starts
  useEffect(() => {
    if (!beat) return
    bodyRef.current?.scrollTo({ top: 0 })
    if (beat.kind === 'scene') {
      if (beat.ambience) void sound.ambience(beat.ambience)
      if (beat.sfx) void sound.play(beat.sfx)
    }
    if (beat.kind === 'concept') {
      void sound.play('paper')
      if (beat.terms) unlockTerms(beat.terms)
    }
  }, [bi]) // eslint-disable-line react-hooks/exhaustive-deps

  const canContinue = (() => {
    if (!beat) return false
    if (beat.kind === 'question') return beat.id in answered
    if (beat.kind === 'choice') return beat.id in choices
    return true
  })()

  const finish = useCallback(() => {
    completeLesson(id, correct, questionBeats.length)
    setStamp(true)
    void sound.play('stamp')
    setTimeout(() => {
      setStamp(false)
      void sound.play('elevator', 0.7)
      go({ name: 'hub' })
    }, 1500)
  }, [id, correct, questionBeats.length, completeLesson, go])

  const next = useCallback(() => {
    if (!beat || !canContinue || stamp) return
    if (beat.kind === 'scene') {
      if (!typer.done) { typer.finish(); return }
      if (line < beat.lines.length - 1) { setLine(line + 1); void sound.play('ui-click', 0.6); return }
    }
    if (beat.kind === 'recap') { finish(); return }
    void sound.play('ui-click', 0.6)
    setLine(0)
    setBi(bi + 1)
  }, [beat, canContinue, typer, line, bi, finish, stamp])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (e.key === 'Enter' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'BUTTON') next()
      if (e.key === 'Escape') setConfirmExit(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  if (!lesson || !beat) return null
  const world = WORLDS[lesson.world]
  const label = (() => {
    if (beat.kind === 'scene') return 'Continue'
    if (beat.kind === 'question') return canContinue ? 'Continue' : 'Answer to continue'
    if (beat.kind === 'choice') return canContinue ? 'Continue' : 'Make your call'
    if (beat.kind === 'recap') return 'Finish lesson'
    return 'Got it, continue'
  })()

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={lesson.title}>
      <header className="overlay-head">
        <div className="title">
          <span className="meta">Floor {world.floor} · {world.title}</span>
          <b>{lesson.title}</b>
        </div>
        <ShiftClock lessonId={lesson.id} planned={lesson.minutes} />
        <div className="segs" aria-label={`Step ${bi + 1} of ${lesson.beats.length}`}>
          {lesson.beats.map((_, i) => <i key={i} className={i < bi ? 'is-done' : i === bi ? 'is-now' : ''} />)}
        </div>
        <button type="button" className="btn btn-quiet" onClick={() => setConfirmExit(true)} aria-label="Leave lesson">✕</button>
      </header>

      <div className="overlay-body" ref={bodyRef} onClick={(e) => { if (beat.kind === 'scene' && (e.target as HTMLElement).closest('.speech')) next() }}>
        <div key={bi} className="beat">
        {beat.kind === 'scene' && <SceneView beat={beat} line={line} name={playerName} reduce={reduce} typer={typer} />}
        {beat.kind === 'concept' && <ConceptView beat={beat} />}
        {beat.kind === 'question' && (
          <div className="col">
            <QuestionCard key={beat.id} q={beat.q} qid={beat.id} pitch={1 + Math.min(combo, 5) * 0.04}
              onResult={(ok) => {
                setAnswered({ ...answered, [beat.id]: ok }); recordAnswer(beat.id, ok)
                const next = ok ? combo + 1 : 0
                setCombo(next)
                if (next === 3 || next === 5) toast(`${next} right in a row`, 'xp')
              }} />
          </div>
        )}
        {beat.kind === 'choice' && (
          <ChoiceView beat={beat} name={playerName} picked={choices[beat.id] ?? null} onPick={(i) => {
            const o = beat.options[i]
            setChoices({ ...choices, [beat.id]: i })
            addTrust(o.trust)
            log(o.trail, 'decision')
            void sound.play(o.good ? 'correct' : 'wrong', 0.8)
          }} />
        )}
        {beat.kind === 'recap' && <RecapView beat={beat} lessonId={lesson.id} correct={correct} total={questionBeats.length} title={lesson.title} />}
        </div>
      </div>

      <footer className="overlay-foot">
        {confirmExit ? (
          <>
            <span>Leave this lesson? You’ll restart it next time.</span>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmExit(false)}>Stay</button>
            <button type="button" className="btn btn-primary" onClick={() => { void sound.ambience('amb-night'); go({ name: 'hub' }) }}>Leave</button>
          </>
        ) : (
          <button type="button" className="btn btn-primary btn-lg" disabled={!canContinue} onClick={next} autoFocus>
            {label}
          </button>
        )}
      </footer>
      {stamp && <Stamp text="Shift complete" sub={`${lesson.title} · filed`} />}
    </div>
  )
}
