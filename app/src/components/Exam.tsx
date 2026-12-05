import { useEffect, useMemo, useRef, useState } from 'react'
import { EXAM_BY_ID, drawPaper, passMark, paperSize, type Exam, type ExamQ } from '../content/exams'
import { WORLDS } from '../content/worlds'
import { BOSSES } from '../content/boss'
import { useGame, worldProgress, type ProofItem } from '../state/store'
import { sound } from '../audio/sound'
import Sources from './Sources'
import { CertificateViewer } from './Certificate'

const KEYS = 'ABCDEFGH'
type Answer = number | number[] | undefined

function isRight(q: ExamQ, a: Answer) {
  if (q.q.type === 'single') return a === q.q.answer
  const want = [...q.q.answers].sort().join(',')
  return Array.isArray(a) && [...a].sort().join(',') === want
}

export function examUnlocked(exam: Exam, completed: Record<string, unknown>, bossWins: Record<string, unknown>) {
  return worldProgress(exam.world, completed, bossWins).complete
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`

export default function ExamRoom({ id }: { id: string }) {
  const exam = EXAM_BY_ID[id]
  const { go, recordExam, exams } = useGame()
  const [phase, setPhase] = useState<'intro' | 'run' | 'result'>('intro')
  const [paper, setPaper] = useState<ExamQ[]>([])
  const [answers, setAnswers] = useState<Answer[]>([])
  const [i, setI] = useState(0)
  const [endsAt, setEndsAt] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [confirm, setConfirm] = useState(false)
  const [firstPass, setFirstPass] = useState(false)
  const [cert, setCert] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const submitted = useRef(false)
  const total = paperSize(exam)
  const need = passMark(exam)
  const rec = exams?.[id]

  useEffect(() => {
    void sound.ambience('amb-clock')
    return () => { void sound.ambience('amb-night') }
  }, [])

  const start = () => {
    submitted.current = false
    setPaper(drawPaper(exam))
    setAnswers(Array(total).fill(undefined))
    setI(0)
    setEndsAt(Date.now() + exam.minutes * 60000)
    setConfirm(false)
    setOpen(null)
    setPhase('run')
    void sound.play('elevator', 0.6)
  }

  const score = useMemo(() => paper.reduce((n, q, k) => n + (isRight(q, answers[k]) ? 1 : 0), 0), [paper, answers])
  const passed = score >= need

  const submit = () => {
    if (submitted.current) return
    submitted.current = true
    // the answers go with a passing result, so a Pro player can later publish a check page
    // and the server can work out the score itself
    const proof = { score, items: paper.map((q, k): ProofItem => [q.id, q.order ?? q.q.options.map((_, n) => n), answers[k] ?? null]) }
    const first = recordExam(id, exam.title, score, total, need, proof)
    setFirstPass(first)
    setPhase('result')
    void sound.play(score >= need ? 'rank-up' : 'stamp', 0.8)
    if (first) setTimeout(() => void sound.play('reward', 0.7), 700)
  }

  // countdown; submit automatically when time runs out
  useEffect(() => {
    if (phase !== 'run') return
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [phase])
  const left = Math.max(0, Math.round((endsAt - now) / 1000))
  useEffect(() => { if (phase === 'run' && left === 0) submit() })

  const q = paper[i]
  const a = answers[i]
  const setA = (v: Answer) => setAnswers(answers.map((x, k) => (k === i ? v : x)))
  const unanswered = answers.filter((x) => x === undefined || (Array.isArray(x) && x.length === 0)).length

  const byTopic = exam.topics.map((t) => {
    const ks = paper.map((p, k) => ({ p, k })).filter(({ p }) => p.topic === t.id)
    return { ...t, got: ks.filter(({ p, k }) => isRight(p, answers[k])).length, of: ks.length }
  })

  return (
    <div className="overlay exam-room" role="dialog" aria-modal="true" aria-label={exam.title}>
      <header className="overlay-head">
        <div className="title">
          <span className="meta">Floor {exam.floor} exam</span>
          <b>{exam.title}</b>
        </div>
        {phase === 'run' && (
          <div className="segs exam-segs" aria-label={`Question ${i + 1} of ${total}`}>
            {paper.map((_, k) => {
              const done = answers[k] !== undefined && !(Array.isArray(answers[k]) && (answers[k] as number[]).length === 0)
              return <button key={k} type="button" className={`${done ? 'is-done' : ''}${k === i ? ' is-now' : ''}`} onClick={() => setI(k)} aria-label={`Question ${k + 1}${done ? ', answered' : ''}`} />
            })}
          </div>
        )}
        {phase === 'run' && <span className={`exam-timer${left < 120 ? ' is-low' : ''}`} role="timer" aria-label={`${fmt(left)} left`}>{fmt(left)}</span>}
        <button type="button" className="btn btn-quiet" onClick={() => go({ name: 'hub' })} aria-label="Leave the exam">✕</button>
      </header>

      <div className="overlay-body">
        {phase === 'intro' && (
          <div className="col exam-intro">
            <span className="meta">Floor {exam.floor}, {WORLDS[exam.world].title}</span>
            <h1>{exam.title}</h1>
            <p>Show what you learned on Floor {exam.floor}. Pass and your certificate is ready straight away.</p>
            <dl className="exam-facts">
              <div><dt>{total}</dt><dd>questions, drawn from {exam.pool.length}</dd></div>
              <div><dt>{exam.minutes} min</dt><dd>time limit</dd></div>
              <div><dt>{exam.passPct}%</dt><dd>to pass ({need} of {total})</dd></div>
            </dl>
            <ul className="place-rules">
              <li>You see your answers, the right ones and why, after you submit.</li>
              <li>You can go back and change answers until you submit.</li>
              <li>Retake it as often as you like. Each attempt is a new mix of questions.</li>
              <li>This is a learning check inside a game, not an ISO or accredited exam.</li>
            </ul>
            {rec && <p className="meta">Your best so far: {rec.best} of {rec.total}{rec.passedAt ? ', passed' : ''} · {rec.attempts} {rec.attempts === 1 ? 'attempt' : 'attempts'}</p>}
            <div className="exam-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={start}>Start the exam</button>
              {rec?.passedAt ? <button type="button" className="btn btn-ghost btn-lg" onClick={() => setCert(true)}>View my certificate</button> : null}
            </div>
          </div>
        )}

        {phase === 'run' && q && (
          <div className="col exam-run">
            <div className="paper q on-paper exam-q">
              <span className="qtype">Question {i + 1} of {total} · {q.q.type === 'single' ? 'Choose one answer' : 'Choose all that apply'}</span>
              <h2>{q.q.prompt}</h2>
              <div className="opts" role={q.q.type === 'single' ? 'radiogroup' : 'group'}>
                {q.q.options.map((o, k) => {
                  const on = q.q.type === 'single' ? a === k : Array.isArray(a) && a.includes(k)
                  return (
                    <button key={k} type="button" role={q.q.type === 'single' ? 'radio' : 'checkbox'} aria-checked={on}
                      className={`opt${on ? ' is-picked' : ''}`}
                      onClick={() => {
                        void sound.play('ui-select', 0.6)
                        if (q.q.type === 'single') setA(k)
                        else { const cur = Array.isArray(a) ? a : []; setA(on ? cur.filter((x) => x !== k) : [...cur, k]) }
                      }}>
                      <span className="key">{q.q.type === 'multi' && on ? '✓' : KEYS[k]}</span><span>{o}</span>
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="exam-nav">
              <button type="button" className="btn btn-ghost" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
              <span className="meta">{total - unanswered} of {total} answered</span>
              {i < total - 1
                ? <button type="button" className="btn btn-primary" onClick={() => { setI(i + 1); void sound.play('ui-click', 0.5) }}>Next</button>
                : <button type="button" className="btn btn-primary" onClick={() => (unanswered ? setConfirm(true) : submit())}>Submit the exam</button>}
            </div>
            {i === total - 1 && confirm && unanswered > 0 && (
              <div className="exam-confirm" role="alert">
                <span>{unanswered} {unanswered === 1 ? 'question is' : 'questions are'} still unanswered and will count as wrong.</span>
                <button type="button" className="btn btn-ghost" onClick={() => { setConfirm(false); setI(answers.findIndex((x) => x === undefined || (Array.isArray(x) && x.length === 0))) }}>Go to the first one</button>
                <button type="button" className="btn btn-primary" onClick={submit}>Submit anyway</button>
              </div>
            )}
          </div>
        )}

        {phase === 'result' && (
          <div className="col exam-result">
            <div className={`er-head${passed ? ' is-pass' : ''}`}>
              <div className="er-score">
                <b>{score}</b><span>of {total}</span>
              </div>
              <div>
                <span className="er-stamp">{passed ? 'Passed' : 'Not yet'}</span>
                <h1>{passed ? (firstPass ? 'You passed. Your certificate is ready.' : 'Passed again.') : `You needed ${need} of ${total}.`}</h1>
                {!passed && <p>Go through the answers below, then try again with a new set of questions.</p>}
                <p>{Math.round((score / total) * 100)}% · pass mark {exam.passPct}%{firstPass ? ' · +150 XP' : ''}</p>
              </div>
            </div>
            {passed && (
              <button type="button" className="er-cert" onClick={() => setCert(true)}>
                <span className="er-cert-thumb" aria-hidden="true"><i /><i /><i /></span>
                <span><b>Your certificate</b><span>{exam.short} · open it to see it</span></span>
              </button>
            )}
            <h2 className="h-md">By topic</h2>
            <div className="er-topics">
              {byTopic.map((t) => (
                <div key={t.id} className={`er-topic${t.got === t.of ? ' is-full' : t.got === 0 ? ' is-zero' : ''}`}>
                  <span>{t.name}</span>
                  <span className="er-bar"><i style={{ width: `${(t.got / t.of) * 100}%` }} /></span>
                  <b>{t.got}/{t.of}</b>
                </div>
              ))}
            </div>
            <h2 className="h-md">Review your answers</h2>
            <ol className="er-review">
              {paper.map((p, k) => {
                const ok = isRight(p, answers[k])
                const mine = answers[k]
                const right = p.q.type === 'single' ? [p.q.answer] : p.q.answers
                const picked = mine === undefined ? [] : Array.isArray(mine) ? mine : [mine]
                return (
                  <li key={p.id} className={ok ? 'is-right' : 'is-wrong'}>
                    <button type="button" className="er-q" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
                      <span className="er-mark">{ok ? '✓' : '✕'}</span>
                      <span>{p.q.prompt}</span>
                    </button>
                    {open === k && (
                      <div className="er-detail">
                        <ul>
                          {p.q.options.map((o, oi) => (
                            <li key={oi} className={`${right.includes(oi) ? 'is-answer' : ''}${picked.includes(oi) ? ' is-mine' : ''}`}>
                              <span className="key">{KEYS[oi]}</span>{o}
                              {right.includes(oi) && <em>Right answer</em>}
                              {picked.includes(oi) && !right.includes(oi) && <em>Your answer</em>}
                            </li>
                          ))}
                        </ul>
                        <p>{p.q.explain}</p>
                        {p.q.sources && <Sources ids={p.q.sources} compact />}
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>
            <div className="exam-actions">
              <button type="button" className="btn btn-primary btn-lg" onClick={start}>{passed ? 'Retake for a higher score' : 'Try again with new questions'}</button>
              <button type="button" className="btn btn-ghost btn-lg" onClick={() => go({ name: 'hub' })}>Back to the tower</button>
            </div>
          </div>
        )}
      </div>
      {cert && <CertificateViewer examId={id} onClose={() => setCert(false)} />}
    </div>
  )
}

/** The exam entry in the floor list and its status line. */
export function examStatus(exam: Exam, completed: Record<string, unknown>, bossWins: Record<string, unknown>, rec?: { passedAt: number; best: number; total: number }) {
  if (rec?.passedAt) return { open: true, label: `Passed · best ${rec.best}/${rec.total}` }
  if (examUnlocked(exam, completed, bossWins)) return { open: true, label: 'Ready' }
  const boss = WORLDS[exam.world].boss
  return { open: false, label: boss ? `Clear the lessons and ${BOSSES[boss].title} first` : 'Clear the floor first' }
}
