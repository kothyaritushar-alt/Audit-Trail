import { createRoot } from 'react-dom/client'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'
import { TERM_BY_ID } from '../content/glossary'
import { FLOWS } from '../content/flows'
import type { ConceptBeat, QuestionBeat, RecapBeat, VisualId } from '../content/types'
import FlowDiagram from './FlowDiagram'
import ConceptVisual from './ConceptVisual'
import Sources from './Sources'

const unique = <T,>(xs: T[]) => [...new Set(xs)]

/** Everything on a concept sheet comes from the lesson itself, so it carries the same sources. */
export function sheetFor(lessonId: string) {
  const lesson = LESSON_BY_ID[lessonId]
  const world = WORLDS[lesson.world]
  const concepts = lesson.beats.filter((b): b is ConceptBeat => b.kind === 'concept')
  const recap = lesson.beats.find((b): b is RecapBeat => b.kind === 'recap')
  const questions = lesson.beats.filter((b): b is QuestionBeat => b.kind === 'question')
  const quiz = questions.find((b) => b.q.type === 'single' || b.q.type === 'multi') ?? questions[0]
  const visual: VisualId | undefined = concepts.find((c) => c.visual && FLOWS[c.visual])?.visual ?? concepts.find((c) => c.visual)?.visual
  return {
    lesson,
    world,
    number: world.lessons.indexOf(lesson.id) + 1,
    points: recap?.points ?? [],
    terms: unique(concepts.flatMap((c) => c.terms ?? [])).map((id) => TERM_BY_ID[id]).filter(Boolean),
    visual,
    quiz,
    sources: unique(concepts.flatMap((c) => c.sources)),
  }
}

function answerText(q: QuestionBeat['q']) {
  if (q.type === 'single') return q.options[q.answer]
  if (q.type === 'multi') return q.answers.map((i) => q.options[i]).join('; ')
  return null
}

export default function ConceptSheet({ lessonId, onPrint, print = false, children }: { lessonId: string; onPrint?: () => void; print?: boolean; children?: React.ReactNode }) {
  const s = sheetFor(lessonId)
  const flow = s.visual ? FLOWS[s.visual] : undefined
  return (
    <article className="paper sheet on-paper">
      <header className="sheet-head">
        <span className="sheet-kicker">Concept sheet · Floor {s.world.floor}, lesson {s.number}</span>
        {onPrint && (
          <button type="button" className="btn btn-ghost sheet-print" onClick={onPrint}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" /></svg>
            Save as PDF
          </button>
        )}
      </header>
      <h2>{s.lesson.title}</h2>
      <p className="sheet-idea">{s.lesson.summary}</p>
      {children}

      <div className={`sheet-grid${s.visual ? '' : ' is-single'}`}>
        <section>
          <h3>Remember</h3>
          <ol className="sheet-points">{s.points.map((p, i) => <li key={i}>{p}</li>)}</ol>
        </section>
        {s.visual && (
          <section className="sheet-visual">
            <h3>Picture it</h3>
            {flow ? <FlowDiagram spec={flow} still /> : <ConceptVisual id={s.visual} />}
          </section>
        )}
      </div>

      {s.terms.length > 0 && (
        <section>
          <h3>Key terms</h3>
          <dl className="sheet-terms">
            {s.terms.map((t) => (
              <div key={t.id}><dt>{t.term}</dt><dd>{t.plain}</dd></div>
            ))}
          </dl>
        </section>
      )}

      {s.quiz && (
        <section className="sheet-quiz">
          <h3>Test yourself</h3>
          <p className="sheet-q">{s.quiz.q.prompt}</p>
          {print ? (
            <div className="sheet-answer">
              {answerText(s.quiz.q) && <p className="sheet-a"><b>Answer: {answerText(s.quiz.q)}</b></p>}
              <p>{s.quiz.q.explain}</p>
            </div>
          ) : (
            <details>
              <summary>Show the answer</summary>
              {answerText(s.quiz.q) && <p className="sheet-a"><b>{answerText(s.quiz.q)}</b></p>}
              <p>{s.quiz.q.explain}</p>
            </details>
          )}
        </section>
      )}

      <Sources ids={s.sources} />
      {print && <p className="sheet-foot">Audit Trail · kothyaritushar-alt.github.io/Audit-Trail · Novaterra Pay is fictional; the frameworks are real.</p>}
    </article>
  )
}

/** Render one sheet on its own and open the browser's print dialog (choose "Save as PDF"). */
export function printSheet(lessonId: string) {
  const host = document.createElement('div')
  host.className = 'print-root'
  document.body.appendChild(host)
  const root = createRoot(host)
  root.render(<ConceptSheet lessonId={lessonId} print />)
  const cleanup = () => {
    window.removeEventListener('afterprint', cleanup)
    setTimeout(() => { root.unmount(); host.remove() }, 0)
  }
  window.addEventListener('afterprint', cleanup)
  const title = document.title
  document.title = `Audit Trail concept sheet - ${LESSON_BY_ID[lessonId].title}`
  setTimeout(() => {
    window.print()
    document.title = title
  }, 350)
}
