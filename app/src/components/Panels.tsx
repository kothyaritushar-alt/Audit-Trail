import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { TERMS } from '../content/glossary'
import { SOURCES } from '../content/sources'
import { LESSONS, WORLDS } from '../content/worlds'
import type { QuestionBeat } from '../content/types'
import { RANKS, SAMPLE_REGISTER, avatarSrc, rankFor, studyStats, useGame, type RiskRow, type SoaRow } from '../state/store'
import { ANNEX_A, type AnnexControl, type Theme } from '../content/annexA'
import { sound } from '../audio/sound'
import QuestionCard from './QuestionCard'
import { heatColor } from './ConceptVisual'
import ConceptSheet, { printSheet } from './ConceptSheet'
import { BackupSection, CareerLadder, StreakRewards } from './Journey'
import { EXAMS } from '../content/exams'

function usePanelSound() {
  useEffect(() => {
    void sound.play('panel-open', 0.7)
    return () => { void sound.play('panel-close', 0.6) }
  }, [])
}

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  usePanelSound()
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-quiet" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="drawer-body">{children}</div>
      </aside>
    </>
  )
}

function Modal({ title, onClose, wide, top, children }: { title: string; onClose: () => void; wide?: boolean; top?: boolean; children: ReactNode }) {
  usePanelSound()
  return (
    <>
      <div className={`scrim${top ? ' is-top' : ''}`} onClick={onClose} />
      <div className={`modal${wide ? ' is-wide' : ''}${top ? ' is-top' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <header className="drawer-head">
          <h2>{title}</h2>
          <button type="button" className="btn btn-quiet" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="modal-body">{children}</div>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- Codex */
export function Codex() {
  const { codex, open } = useGame()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'terms' | 'sheets'>('terms')
  const have = new Set(codex)
  const list = TERMS.filter((t) => !q || (t.term + ' ' + t.plain).toLowerCase().includes(q.toLowerCase()))
  return (
    <Drawer title="Codex" onClose={() => open(null)}>
      <div className="tabs" role="tablist" aria-label="Codex sections">
        <button type="button" role="tab" aria-selected={tab === 'terms'} className={`tab${tab === 'terms' ? ' is-on' : ''}`} onClick={() => setTab('terms')}>Terms</button>
        <button type="button" role="tab" aria-selected={tab === 'sheets'} className={`tab${tab === 'sheets' ? ' is-on' : ''}`} onClick={() => setTab('sheets')}>Concept sheets</button>
      </div>
      {tab === 'sheets' ? <SheetBinder /> : <>
      <p className="drawer-intro">Every term you’ve learned, in plain words, with the official wording where one exists. {codex.length} of {TERMS.length} unlocked. Each source shows the date it was last checked.</p>
      <input className="search" type="search" placeholder="Search terms" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search the Codex" />
      {list.map((t) => {
        const unlocked = have.has(t.id)
        return (
          <article key={t.id} className={`term${unlocked ? '' : ' is-locked'}`}>
            <h3>{unlocked ? t.term : '•••••'}</h3>
            {unlocked ? (
              <>
                <p>{t.plain}</p>
                {t.formal && (
                  <div className="formal">
                    <q>{t.formal.text}</q>
                    <span className="meta">{t.formal.label}</span>
                  </div>
                )}
                <p className="src">
                  {t.sources.map((s, i) => (
                    <span key={s}>{i > 0 && ' · '}<a href={SOURCES[s]?.url} target="_blank" rel="noopener noreferrer">{SOURCES[s]?.publisher.split(',')[0]}</a></span>
                  ))}
                </p>
              </>
            ) : (
              <p className="meta">Unlocks on Floor {t.floor}.</p>
            )}
          </article>
        )
      })}
      </>}
    </Drawer>
  )
}

/* ---------------------------------------------------------- Concept sheets */
function SheetBinder() {
  const { completed } = useGame()
  const [openId, setOpenId] = useState<string | null>(null)
  const done = LESSONS.filter((l) => completed[l.id]).length
  return (
    <>
      <p className="drawer-intro">One page per lesson: the big idea, what to remember, the diagram, key terms and a question to test yourself. Finish a lesson to unlock its sheet. {done} of {LESSONS.length} unlocked.</p>
      {WORLDS.filter((w) => w.open).map((w) => (
        <section key={w.floor} className="binder-floor">
          <h3>Floor {w.floor} · {w.title}</h3>
          <ul>
            {w.lessons.map((id, i) => {
              const l = LESSONS.find((x) => x.id === id)!
              const ok = !!completed[id]
              return (
                <li key={id} className={ok ? '' : 'is-locked'}>
                  <span className="binder-n">{i + 1}</span>
                  <span className="binder-t"><b>{l.title}</b><span>{ok ? l.summary : 'Finish this lesson to unlock its sheet'}</span></span>
                  {ok && (
                    <span className="binder-actions">
                      <button type="button" className="btn btn-ghost" onClick={() => setOpenId(id)}>Open</button>
                      <button type="button" className="btn btn-quiet" onClick={() => printSheet(id)} aria-label={`Save ${l.title} as PDF`}>PDF</button>
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {openId && createPortal(
        <Modal title="Concept sheet" wide top onClose={() => setOpenId(null)}>
          <ConceptSheet lessonId={openId} onPrint={() => printSheet(openId)} />
        </Modal>,
        document.body,
      )}
    </>
  )
}

/* ---------------------------------------------------------------- Trail */
export function Trail() {
  const { trail, open } = useGame()
  return (
    <Drawer title="Your audit trail" onClose={() => open(null)}>
      <p className="drawer-intro">Auditors trust what’s recorded. Every decision you make, every lesson you file and every promotion is logged here with the time, just as a real organisation keeps evidence of what it did and why.</p>
      {trail.length === 0 ? (
        <p className="meta">Nothing logged yet. Your first decision will appear here.</p>
      ) : (
        <ol className="trail-list">
          {trail.map((e, i) => (
            <li key={i} className={`k-${e.kind}`}>
              <time dateTime={new Date(e.t).toISOString()}>{new Date(e.t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>
              {e.text}
            </li>
          ))}
        </ol>
      )}
    </Drawer>
  )
}

/* ---------------------------------------------------------------- Vault */
const QUESTIONS: Record<string, QuestionBeat> = Object.fromEntries(
  LESSONS.flatMap((l) => l.beats.filter((b): b is QuestionBeat => b.kind === 'question').map((b) => [b.id, b])),
)

export function Vault() {
  const { vault, reviewAnswer, open } = useGame()
  const [session, setSession] = useState<string[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [done, setDone] = useState<Record<string, boolean>>({})
  const due = Object.entries(vault).filter(([id, v]) => v.due <= Date.now() && QUESTIONS[id]).map(([id]) => id)
  const later = Object.entries(vault).filter(([, v]) => v.due > Date.now()).length

  if (session) {
    const id = session[idx]
    const qb = QUESTIONS[id]
    return (
      <Drawer title="Memory Vault" onClose={() => open(null)}>
        <p className="drawer-intro">Question {idx + 1} of {session.length}.</p>
        <QuestionCard key={id} q={qb.q} qid={id} onResult={(ok) => { setDone({ ...done, [id]: ok }); reviewAnswer(id, ok) }} />
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.6rem' }}>
          {id in done && (idx < session.length - 1
            ? <button className="btn btn-primary" onClick={() => setIdx(idx + 1)}>Next question</button>
            : <button className="btn btn-primary" onClick={() => { setSession(null); setIdx(0); setDone({}) }}>Finish review</button>)}
        </div>
      </Drawer>
    )
  }

  return (
    <Drawer title="Memory Vault" onClose={() => open(null)}>
      <p className="drawer-intro">Questions you miss come back here on a spaced-repetition schedule (the Leitner system): answer right and the gap grows from 1 day to 3, 7 and 16 days, until the question is retired. Answer wrong and it comes back soon.</p>
      {due.length > 0 ? (
        <button className="btn btn-primary btn-lg" onClick={() => { void sound.play('ui-click'); setSession(due) }}>Review {due.length} {due.length === 1 ? 'question' : 'questions'} now</button>
      ) : (
        <p>Nothing to review right now.{later > 0 ? ` ${later} ${later === 1 ? 'question is' : 'questions are'} scheduled for later.` : ' Questions you miss will land here.'}</p>
      )}
    </Drawer>
  )
}

/* ---------------------------------------------------------------- Forge */
function download(name: string, text: string, type: string) {
  const blob = new Blob([text], { type })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`

function RegisterForge() {
  const { register, setRegister, playerName, log, toast } = useGame()
  const rows = register
  const update = (i: number, patch: Partial<RiskRow>) => setRegister(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)))
  const add = () => setRegister([...rows, { id: `R-${String(rows.length + 1).padStart(2, '0')}`, risk: '', category: '', likelihood: 3, impact: 3, response: '', plan: '', owner: '', status: 'Open' }])
  const remove = (i: number) => setRegister(rows.filter((_, k) => k !== i))

  const headers = ['ID', 'Risk description', 'Category', 'Likelihood (1-5)', 'Impact (1-5)', 'Score', 'Response', 'Response plan', 'Owner', 'Status']
  const toCsv = () => [headers.map(csvCell).join(','), ...rows.map((r) => [r.id, r.risk, r.category, r.likelihood, r.impact, r.likelihood * r.impact, r.response, r.plan, r.owner, r.status].map(csvCell).join(','))].join('\n')
  const toMd = () => {
    const esc = (s: string | number) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ')
    return [
      `# Risk register: Novaterra Pay (fictional case study)`,
      ``,
      `Prepared by ${playerName || 'an Audit Trail player'} in Audit Trail. Scores use likelihood × impact on 1–5 scales (bands: 1–4 low, 5–12 medium, 15–25 high).`,
      ``,
      `| ${headers.join(' | ')} |`,
      `| ${headers.map(() => '---').join(' | ')} |`,
      ...rows.map((r) => `| ${[r.id, r.risk, r.category, r.likelihood, r.impact, r.likelihood * r.impact, r.response, r.plan, r.owner, r.status].map(esc).join(' | ')} |`),
      ``,
      `Method notes: risk descriptions name the asset, threat, vulnerability and impact (NIST IR 8286A). Each risk has a named owner, as ISO/IEC 27001:2022 clause 6.1.2 requires.`,
    ].join('\n')
  }
  const missing = rows.filter((r) => !r.risk.trim() || !r.owner.trim() || !r.response).length

  return (
    <>
      <p className="drawer-intro">Your own risk register for Novaterra. Edit the sample risks, add your own, then export it. A Markdown file drops straight into a GitHub repository as a portfolio piece. Scores update as you type.</p>
      <div className="paper on-paper" style={{ padding: '1rem 1rem 1rem 3rem' }}>
        <div className="forge-table-wrap">
          <table className="forge-table">
            <thead>
              <tr>{['ID', 'Risk (asset, threat, vulnerability, impact)', 'Category', 'L', 'I', 'Score', 'Response', 'Response plan', 'Owner', 'Status', ''].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td style={{ width: '4.5rem' }}><input value={r.id} onChange={(e) => update(i, { id: e.target.value })} aria-label="Risk ID" /></td>
                  <td style={{ minWidth: '16rem' }}><textarea value={r.risk} onChange={(e) => update(i, { risk: e.target.value })} aria-label="Risk description" /></td>
                  <td><input value={r.category} onChange={(e) => update(i, { category: e.target.value })} aria-label="Category" /></td>
                  <td style={{ width: '4rem' }}><select value={r.likelihood} onChange={(e) => update(i, { likelihood: Number(e.target.value) })} aria-label="Likelihood">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></td>
                  <td style={{ width: '4rem' }}><select value={r.impact} onChange={(e) => update(i, { impact: Number(e.target.value) })} aria-label="Impact">{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></td>
                  <td><span className="score-pill" style={{ background: heatColor(r.likelihood * r.impact) }}>{r.likelihood * r.impact}</span></td>
                  <td><select value={r.response} onChange={(e) => update(i, { response: e.target.value as RiskRow['response'] })} aria-label="Response"><option value="">Choose</option>{['Mitigate', 'Avoid', 'Transfer', 'Accept'].map((o) => <option key={o}>{o}</option>)}</select></td>
                  <td style={{ minWidth: '13rem' }}><textarea value={r.plan} onChange={(e) => update(i, { plan: e.target.value })} aria-label="Response plan" /></td>
                  <td><input value={r.owner} onChange={(e) => update(i, { owner: e.target.value })} aria-label="Owner" /></td>
                  <td><select value={r.status} onChange={(e) => update(i, { status: e.target.value as RiskRow['status'] })} aria-label="Status">{['Open', 'In progress', 'Closed'].map((o) => <option key={o}>{o}</option>)}</select></td>
                  <td><button className="btn btn-quiet" onClick={() => remove(i)} aria-label={`Delete ${r.id}`}>✕</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && <p className="mute" style={{ margin: '1rem 0 0' }}>No risks yet. Add one, or reset to the sample to see a worked example.</p>}
        {missing > 0 && <p className="note-red">Meera’s check: {missing} {missing === 1 ? 'risk is' : 'risks are'} missing a description, an owner or a response.</p>}
        <div className="forge-actions">
          <button className="btn btn-ghost" onClick={add}>Add a risk</button>
          <button className="btn btn-primary" onClick={() => { download('risk-register.md', toMd(), 'text/markdown'); log('Exported risk register (Markdown).', 'system'); toast('Risk register exported') }}>Export for GitHub (Markdown)</button>
          <button className="btn btn-ghost" onClick={() => { download('risk-register.csv', toCsv(), 'text/csv'); log('Exported risk register (CSV).', 'system'); toast('Risk register exported') }}>Export CSV (Excel, Sheets)</button>
          <button className="btn btn-quiet" onClick={() => setRegister(SAMPLE_REGISTER)}>Reset to the sample</button>
        </div>
      </div>
    </>
  )
}

/* ---------------------------------------------------------------- Forge: Statement of Applicability */
const THEMES: (Theme | 'All')[] = ['All', 'Organizational', 'People', 'Physical', 'Technological']
const STATUSES: SoaRow['status'][] = ['Implemented', 'Partially implemented', 'Planned', 'Not implemented']

function SoaForge() {
  const { soa, setSoa, resetSoa, playerName, log, toast } = useGame()
  const [theme, setTheme] = useState<Theme | 'All'>('All')
  const [q, setQ] = useState('')
  const [onlyOpen, setOnlyOpen] = useState(false)
  const row = (id: string): SoaRow => soa[id] ?? { applicable: '', why: '', status: '' }
  const decided = ANNEX_A.filter((c) => row(c.id).applicable).length
  const needs = ANNEX_A.filter((c) => { const r = row(c.id); return (r.applicable && !r.why.trim()) || (r.applicable === 'Yes' && !r.status) }).length
  const shown = ANNEX_A.filter((c) => (theme === 'All' || c.theme === theme)
    && (!onlyOpen || !row(c.id).applicable)
    && (!q.trim() || `${c.id} ${c.title}`.toLowerCase().includes(q.trim().toLowerCase())))

  const cols = ['Control', 'Title', 'Theme', 'Applicable', 'Justification', 'Implementation status']
  const line = (c: AnnexControl) => { const r = row(c.id); return [`A.${c.id}`, c.title, c.theme, r.applicable || 'Not decided', r.why, r.applicable === 'Yes' ? r.status : r.applicable === 'No' ? 'Not applicable' : ''] }
  const toCsv = () => [cols.map(csvCell).join(','), ...ANNEX_A.map((c) => line(c).map(csvCell).join(','))].join('\n')
  const toMd = () => {
    const esc = (v: string) => v.replace(/\|/g, '\\|').replace(/\n/g, ' ')
    return [
      `# Statement of Applicability: Novaterra Pay (fictional case study)`,
      ``,
      `Prepared by ${playerName || 'an Audit Trail player'} in Audit Trail against ISO/IEC 27001:2022 Annex A. ${decided} of ${ANNEX_A.length} controls decided.`,
      ``,
      `Clause 6.1.3 d) requires the SoA to contain the necessary controls, the justification for including them, whether they are implemented, and the justification for excluding any Annex A control.`,
      ``,
      `| ${cols.join(' | ')} |`,
      `| ${cols.map(() => '---').join(' | ')} |`,
      ...ANNEX_A.map((c) => `| ${line(c).map(esc).join(' | ')} |`),
      ``,
      `Control numbers and titles are from ISO/IEC 27001:2022 Annex A; the control text itself is not reproduced. Risk IDs (R-01 and so on) refer to the accompanying risk register.`,
    ].join('\n')
  }

  return (
    <>
      <p className="drawer-intro">Decide, for every Annex A control, whether Novaterra needs it, why, and whether it’s in place. The sample rows show worked examples; the rest are yours. Export it for GitHub when you’re done.</p>
      <div className="soa-bar">
        <div className="soa-progress" aria-label={`${decided} of ${ANNEX_A.length} controls decided`}>
          <b>{decided}</b> of {ANNEX_A.length} decided
          <span className="soa-track"><i style={{ width: `${(decided / ANNEX_A.length) * 100}%` }} /></span>
        </div>
        <div className="soa-filters" role="group" aria-label="Filter by theme">
          {THEMES.map((t) => (
            <button key={t} type="button" className={`fchip${theme === t ? ' is-on' : ''}`} aria-pressed={theme === t} onClick={() => setTheme(t)}>
              {t}{t !== 'All' && <span> {ANNEX_A.filter((c) => c.theme === t).length}</span>}
            </button>
          ))}
          <label className="fchip fchip-check"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Undecided only</label>
          <input className="soa-search" type="search" placeholder="Search controls" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search controls" />
        </div>
      </div>
      <div className="paper on-paper" style={{ padding: '1rem 1rem 1rem 3rem' }}>
        <div className="forge-table-wrap">
          <table className="forge-table soa-table">
            <thead>
              <tr>{['Control', 'Applicable?', 'Justification', 'Status'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((c) => {
                const r = row(c.id)
                return (
                  <tr key={c.id} className={r.applicable === 'No' ? 'is-excluded' : ''}>
                    <td className="soa-ctl">
                      <b>A.{c.id}</b> {c.title}
                      {c.isNew && <span className="tag-new">new in 2022</span>}
                    </td>
                    <td style={{ width: '7.5rem' }}>
                      <select value={r.applicable} onChange={(e) => setSoa(c.id, { applicable: e.target.value as SoaRow['applicable'], status: e.target.value === 'No' ? '' : r.status })} aria-label={`Is A.${c.id} applicable?`}>
                        <option value="">Not decided</option><option>Yes</option><option>No</option>
                      </select>
                    </td>
                    <td style={{ minWidth: '18rem' }}>
                      <textarea value={r.why} onChange={(e) => setSoa(c.id, { why: e.target.value })} aria-label={`Justification for A.${c.id}`}
                        placeholder={r.applicable === 'No' ? 'A checkable fact that makes it unnecessary' : 'A risk ID, law, contract or business need'} />
                    </td>
                    <td style={{ width: '11rem' }}>
                      <select value={r.status} disabled={r.applicable !== 'Yes'} onChange={(e) => setSoa(c.id, { status: e.target.value as SoaRow['status'] })} aria-label={`Implementation status of A.${c.id}`}>
                        <option value="">{r.applicable === 'No' ? 'Not applicable' : 'Choose'}</option>
                        {STATUSES.map((st) => <option key={st}>{st}</option>)}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && <p className="mute" style={{ margin: '1rem 0 0' }}>No controls match. Clear the search or filters.</p>}
        {needs > 0 && <p className="note-red">Meera’s check: {needs} {needs === 1 ? 'decision needs' : 'decisions need'} a justification or an implementation status.</p>}
        <p className="mute" style={{ fontSize: '0.8rem', margin: '0.8rem 0 0' }}>Control numbers and titles: ISO/IEC 27001:2022 Annex A, © ISO/IEC 2022. The control text itself isn’t reproduced; see the standard for it.</p>
        <div className="forge-actions">
          <button className="btn btn-primary" onClick={() => { download('statement-of-applicability.md', toMd(), 'text/markdown'); log('Exported Statement of Applicability (Markdown).', 'system'); toast('Statement of Applicability exported') }}>Export for GitHub (Markdown)</button>
          <button className="btn btn-ghost" onClick={() => { download('statement-of-applicability.csv', toCsv(), 'text/csv'); log('Exported Statement of Applicability (CSV).', 'system'); toast('Statement of Applicability exported') }}>Export CSV (Excel, Sheets)</button>
          <button className="btn btn-quiet" onClick={resetSoa}>Reset to the sample</button>
        </div>
      </div>
    </>
  )
}

export function Forge() {
  const { open, completed } = useGame()
  const soaOpen = !!completed['w2-l5']
  const [tab, setTab] = useState<'register' | 'soa'>(soaOpen ? 'soa' : 'register')
  return (
    <Modal title="Portfolio Forge" onClose={() => open(null)} wide>
      <div className="tabs" role="tablist" aria-label="Portfolio pieces">
        <button type="button" role="tab" aria-selected={tab === 'register'} className={`tab${tab === 'register' ? ' is-on' : ''}`} onClick={() => setTab('register')}>Risk register</button>
        <button type="button" role="tab" aria-selected={tab === 'soa'} className={`tab${tab === 'soa' ? ' is-on' : ''}`} disabled={!soaOpen} onClick={() => setTab('soa')}
          title={soaOpen ? undefined : 'Unlocks after Floor 3: The Statement of Applicability'}>
          Statement of Applicability{!soaOpen && <span className="mute"> · unlocks on Floor 3</span>}
        </button>
      </div>
      {tab === 'register' ? <RegisterForge /> : <SoaForge />}
    </Modal>
  )
}

/* ---------------------------------------------------------------- Career */
export function Career() {
  const { xp, trust, completed, bossWins, open, codex, playerName, look, setLook } = useGame()
  const r = rankFor(xp)
  const st = studyStats(useGame.getState().study, useGame.getState().streak)
  const badges = [
    { name: 'First Shift', got: !!completed['w0-l1'], how: 'Finish your first lesson' },
    { name: 'Floor 1 Cleared', got: WORLDS[0].lessons.every((id) => completed[id]), how: 'Finish every lesson on Floor 1' },
    { name: 'Risk Whisperer', got: !!bossWins['b1-launch'], how: 'Win the Launch Committee' },
    { name: 'Floor 3 Cleared', got: WORLDS[2].lessons.every((id) => completed[id]), how: 'Finish every lesson on Floor 3' },
    { name: 'Audit Ready', got: !!bossWins['b2-stage2'], how: 'Pass the Stage 2 audit' },
    { name: 'Floor 4 Cleared', got: WORLDS[3].lessons.every((id) => completed[id]), how: 'Finish every lesson on Floor 4' },
    { name: 'Grid Runner', got: !!bossWins['b3-ato'], how: 'Win the authorization to operate' },
    { name: 'Floor 5 Cleared', got: WORLDS[4].lessons.every((id) => completed[id]), how: 'Finish every lesson on Floor 5' },
    { name: 'Clock Beater', got: !!bossWins['b4-clock'], how: 'Beat the six-hour clock' },
    ...EXAMS.map((e) => ({ name: e.short, got: !!useGame.getState().exams?.[e.id]?.passedAt, how: `Pass the Floor ${e.floor} exam` })),
    { name: 'First Hour', got: st.total >= 3600, how: 'Spend an hour learning' },
    { name: 'Five Hours', got: st.total >= 5 * 3600, how: 'Spend five hours learning' },
    { name: '3-Day Streak', got: st.best >= 3, how: 'Learn on three days in a row' },
    { name: '7-Day Streak', got: st.best >= 7, how: 'Learn on seven days in a row' },
    { name: 'Lexicon', got: codex.length >= 20, how: 'Unlock 20 Codex terms' },
    { name: 'Trusted Voice', got: trust >= 70, how: 'Reach 70 company trust' },
  ]
  return (
    <Modal title="Career file" onClose={() => open(null)}>
      <p className="drawer-intro">{playerName || 'You'} · {r.title} · {xp} XP · company trust {trust}</p>
      <section className="char-card" aria-label="Your character">
        <img className={`char-hero tier-${r.index}`} src={avatarSrc(look, r.index)} alt={`Your character as ${r.title}`} />
        <div className="char-side">
          <span className="meta">Your character</span>
          <b className="char-title">{r.title}</b>
          <p>{r.next ? `Earn ${r.next.xp - xp} more XP to become ${r.next.title}: new clothes, a new pose and a brighter projector.` : 'You reached the top of the tower.'}</p>
          <div className="char-strip" aria-label="How your character changes">
            {RANKS.map((k, i) => (
              <span key={k.title} className={`char-step${i <= r.index ? ' is-got' : ''}${i === r.index ? ' is-now' : ''}`} title={i <= r.index ? k.title : `${k.title}: unlocks at ${k.xp} XP`}>
                <img src={avatarSrc(look, i, 'face')} alt="" />
              </span>
            ))}
          </div>
          <div className="seg-ctl char-look" role="radiogroup" aria-label="Character look">
            {(['a', 'b'] as const).map((l, k) => <button key={l} type="button" role="radio" aria-checked={look === l} className={look === l ? 'is-on' : ''} onClick={() => setLook(l)}>Look {k + 1}</button>)}
          </div>
        </div>
      </section>
      <h3 className="h-md" style={{ margin: '1.2rem 0 0.6rem' }}>Your career ladder</h3>
      <p className="meta" style={{ marginBottom: '0.7rem' }}>Earn XP to climb from intern to CISO. Tap a job to see what it does and what it pays in India and the United States.</p>
      <CareerLadder />
      <h3 className="h-md" style={{ margin: '1.4rem 0 0.6rem' }}>Streak rewards</h3>
      <p className="meta" style={{ marginBottom: '0.7rem' }}>10 minutes of learning in a day keeps your streak going. Best streak: {st.best} {st.best === 1 ? 'day' : 'days'}.</p>
      <StreakRewards />
      <h3 className="h-md" style={{ margin: '1.4rem 0 0.6rem' }}>Badges</h3>
      <div className="badges">
        {badges.map((b) => <span key={b.name} className={`badge${b.got ? '' : ' is-locked'}`} title={b.how}>{b.got ? '★ ' : ''}{b.name}{b.got ? '' : ` · ${b.how}`}</span>)}
      </div>
      <p className="meta" style={{ marginTop: '1.2rem' }}>XP: 20 for a right first answer, 5 for a try, 50 for finishing a lesson, 200 for a boss, 10 per Memory Vault review, plus streak rewards.</p>
    </Modal>
  )
}

/* ---------------------------------------------------------------- Settings */
export function SettingsPanel() {
  const { settings, setSettings, open, resetAll } = useGame()
  const [confirm, setConfirm] = useState(false)
  const Seg = <T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) => (
    <div className="seg-ctl" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{l}</button>)}
    </div>
  )
  const quality = useMemo(() => settings.quality, [settings.quality])
  return (
    <Modal title="Settings" onClose={() => open(null)}>
      <div className="setting-row"><div><b>Sound effects</b><p>Clicks, answers, stamps.</p></div><input type="range" min={0} max={1} step={0.05} value={settings.sfx} onChange={(e) => setSettings({ sfx: Number(e.target.value) })} aria-label="Sound effects volume" /></div>
      <div className="setting-row"><div><b>Ambience</b><p>Rain, office hum, tension.</p></div><input type="range" min={0} max={1} step={0.05} value={settings.ambience} onChange={(e) => setSettings({ ambience: Number(e.target.value) })} aria-label="Ambience volume" /></div>
      <div className="setting-row"><div><b>Mute everything</b></div><Seg label="Mute" value={settings.muted ? 'on' : 'off'} options={[['off', 'Sound on'], ['on', 'Muted']]} onChange={(v) => setSettings({ muted: v === 'on' })} /></div>
      <div className="setting-row"><div><b>Motion</b><p>Reduce animation if motion makes you uncomfortable.</p></div><Seg label="Motion" value={settings.motion} options={[['system', 'Follow device'], ['reduce', 'Reduce'], ['full', 'Full']]} onChange={(v) => setSettings({ motion: v })} /></div>
      <div className="setting-row"><div><b>Text size</b></div><Seg label="Text size" value={settings.textSize} options={[['standard', 'Standard'], ['large', 'Large']]} onChange={(v) => setSettings({ textSize: v })} /></div>
      <div className="setting-row"><div><b>3D quality</b><p>Lower it if the tower feels slow on your device.</p></div><Seg label="3D quality" value={quality} options={[['auto', 'Auto'], ['high', 'High'], ['low', 'Low']]} onChange={(v) => setSettings({ quality: v })} /></div>
      <BackupSection />
      <div className="setting-row"><div><b>Start over</b><p>Deletes all progress in this browser.</p></div>
        {confirm
          ? <div style={{ display: 'flex', gap: '0.5rem' }}><button className="btn btn-ghost" onClick={() => setConfirm(false)}>Keep it</button><button className="btn btn-primary" onClick={() => { localStorage.removeItem('audit-trail-save-v1'); resetAll() }}>Delete progress</button></div>
          : <button className="btn btn-ghost" onClick={() => setConfirm(true)}>Reset progress</button>}
      </div>
      <p className="meta" style={{ marginTop: '1rem' }}>Novaterra Pay and its people are fictional. Standards, laws and frameworks are real and linked to their sources. This game is for learning and isn’t legal advice.</p>
    </Modal>
  )
}
