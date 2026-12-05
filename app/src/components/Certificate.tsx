import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { EXAM_BY_ID } from '../content/exams'
import { OFFER } from '../content/offer'
import { useGame, type ExamRecord } from '../state/store'
import { PRO, checkUrl, publishCertificate, withdrawCertificate } from '../state/pro'
import { sound } from '../audio/sound'

const OPERATOR = String(import.meta.env.VITE_OPERATOR ?? '')

const longDate = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

function Seal({ floor }: { floor: number }) {
  const uid = useId().replace(/:/g, '')
  const teeth = 36
  const pts = Array.from({ length: teeth * 2 }, (_, k) => {
    const a = (k / (teeth * 2)) * Math.PI * 2
    const r = k % 2 ? 46 : 50
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`
  }).join(' ')
  return (
    <svg className="cert-seal" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id={`foil${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe08a" /><stop offset="0.45" stopColor="#f5a524" /><stop offset="0.7" stopColor="#b8730f" /><stop offset="1" stopColor="#ffd36b" />
        </linearGradient>
        <path id={`ring${uid}`} d="M50,50 m-34,0 a34,34 0 1,1 68,0 a34,34 0 1,1 -68,0" />
      </defs>
      <polygon points={pts} fill={`url(#foil${uid})`} />
      <circle cx="50" cy="50" r="41" fill="none" stroke="#7a4a06" strokeWidth="0.8" opacity="0.6" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="#7a4a06" strokeWidth="0.8" opacity="0.6" />
      <text fontSize="6.4" fontWeight="700" letterSpacing="1.6" fill="#5a3604"><textPath href={`#ring${uid}`}>{`AUDIT TRAIL · FLOOR ${floor} EXAM · PASSED ·`}</textPath></text>
      {/* the tower */}
      <g fill="#5a3604">
        <rect x="45" y="30" width="10" height="34" rx="1" />
        <rect x="47" y="25" width="6" height="6" rx="1" />
        <rect x="49.4" y="18" width="1.2" height="8" />
        <rect x="40" y="64" width="20" height="3" rx="1" />
      </g>
      <g fill="#ffe08a">{Array.from({ length: 6 }, (_, k) => <rect key={k} x="47" y={33 + k * 5} width="6" height="1.4" />)}</g>
    </svg>
  )
}

/** A QR code as one SVG path, so it prints sharp at any size. Pro only: the library is loaded on demand. */
export interface Qr { d: string; n: number }
async function makeQr(text: string): Promise<Qr> {
  const { default: qrcode } = await import('qrcode-generator')
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  const n = qr.getModuleCount()
  let d = ''
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`
  return { d, n }
}

const hostOf = (url: string) => url.replace(/^https?:\/\//, '')

export function CertificateSheet({ examId, name, preview, qr }: { examId: string; name: string; preview: boolean; qr?: Qr | null }) {
  const exam = EXAM_BY_ID[examId]
  const rec = useGame((s) => s.exams?.[examId])
  if (!exam || !rec?.passedAt) return null
  const pub = PRO ? rec.published : undefined
  // a published certificate shows the score the server worked out from the answers
  const score = pub ? pub.score : rec.passScore
  const total = pub ? pub.total : rec.total
  const pct = Math.round((score / total) * 100)
  return (
    <div className={`cert-sheet${preview ? ' is-preview' : ''}`}>
      <div className="cert-frame">
        <div className="cert-inner">
          {pub && (
            <div className="cert-qr-box">
              {qr ? (
                <svg className="cert-qr" viewBox={`-1 -1 ${qr.n + 2} ${qr.n + 2}`} shapeRendering="crispEdges" role="img" aria-label="QR code that opens the check page">
                  <rect x="-1" y="-1" width={qr.n + 2} height={qr.n + 2} fill="#fff" />
                  <path d={qr.d} fill="#17204a" />
                </svg>
              ) : <span className="cert-qr is-empty" />}
              <span>Scan to check</span>
            </div>
          )}
          <div className="cert-brand">Audit <b>Trail</b></div>
          <h2 className="cert-title">Certificate of Completion</h2>
          <p className="cert-line">This confirms that</p>
          <p className="cert-name">{(pub ? pub.name : name) || 'Your name'}</p>
          <p className="cert-line">passed the</p>
          <p className="cert-exam">{exam.title}</p>
          <p className="cert-detail">
            on Floor {exam.floor} of Audit Trail, a governance, risk and compliance learning game, with a score of {score} out of {total} ({pct}%). The pass mark is {exam.passPct}%.
          </p>
          <p className="cert-topics">{exam.topics.map((t) => t.name).join(' · ')}</p>
          <div className="cert-foot">
            <div className="cert-sign">
              <span className="cert-date">{longDate(rec.passedAt)}</span>
              <span className="cert-rule" />
              <span>Date passed</span>
            </div>
            <Seal floor={exam.floor} />
            <div className="cert-sign">
              <span className="cert-script">{OPERATOR || 'Audit Trail'}</span>
              <span className="cert-rule" />
              <span>{OPERATOR ? 'CEO & Founder, Audit Trail' : 'Audit Trail'}</span>
            </div>
          </div>
          {pub
            ? <p className="cert-ref">Check this certificate at <b>{hostOf(checkUrl(pub.ref))}</b> · Reference {pub.ref}</p>
            : <p className="cert-ref">Reference {rec.ref}</p>}
          <p className="cert-disclaimer">Audit Trail is a learning game. This certificate records a completed in-game exam. It is not an ISO or IEC certification or an accredited professional credential, and Audit Trail is not affiliated with or endorsed by ISO or IEC.</p>
        </div>
      </div>
      {preview && <div className="cert-watermark" aria-hidden="true" />}
      {preview && <span className="cert-preview-tag">Preview</span>}
    </div>
  )
}

/** Prints the certificate on its own A4 landscape page (Pro only). */
export function printCertificate(examId: string, name: string, qr?: Qr | null) {
  const host = document.createElement('div')
  host.className = 'print-root cert-print'
  document.body.appendChild(host)
  const root = createRoot(host)
  root.render(<CertificateSheet examId={examId} name={name} preview={false} qr={qr} />)
  const cleanup = () => {
    window.removeEventListener('afterprint', cleanup)
    setTimeout(() => { root.unmount(); host.remove() }, 0)
  }
  window.addEventListener('afterprint', cleanup)
  const title = document.title
  document.title = `Audit Trail certificate - ${EXAM_BY_ID[examId]?.short ?? ''}`
  setTimeout(() => { window.print(); document.title = title }, 300)
}

/** Pro: publish a check page employers can open, or withdraw it. Off until the player chooses. */
function CheckPage({ examId, rec, name }: { examId: string; rec: ExamRecord; name: string }) {
  const setPublished = useGame((s) => s.setPublished)
  const toast = useGame((s) => s.toast)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const pub = rec.published

  const publish = async () => {
    const clean = name.trim()
    if (clean.length < 2) { setError('Type the name you want on the certificate first.'); return }
    if (!rec.proof) return
    setBusy(true)
    setError('')
    try {
      const res = await publishCertificate(examId, clean, rec.proof)
      setPublished(examId, res)
      void sound.play('reward', 0.6)
      toast('Check page published', 'info')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const withdraw = async () => {
    if (!pub) return
    setBusy(true)
    setError('')
    try {
      await withdrawCertificate(pub.ref)
      setPublished(examId, null)
      setConfirm(false)
      toast('Check page withdrawn', 'info')
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const copy = async () => {
    if (!pub) return
    try {
      await navigator.clipboard.writeText(checkUrl(pub.ref))
      toast('Link copied', 'info')
    } catch {
      setError('Your browser didn’t allow copying. Select the link and copy it yourself.')
    }
  }

  if (pub) {
    return (
      <section className="cert-check is-live" aria-label="Check page">
        <div className="cc-head">
          <span className="cc-tick" aria-hidden="true">✓</span>
          <div>
            <b>Employers can check this certificate</b>
            <p>Published {longDate(pub.at)}. The page shows the name on it, the exam, your score and the date it was published.</p>
          </div>
        </div>
        <div className="cc-link">
          <a href={checkUrl(pub.ref)} target="_blank" rel="noopener">{hostOf(checkUrl(pub.ref))}</a>
          <button type="button" className="btn btn-ghost" onClick={() => void copy()}>Copy link</button>
        </div>
        {confirm ? (
          <div className="cc-confirm" role="alert">
            <p>Withdraw the check page? It stops working straight away, including the link and QR code on any copies you’ve already printed.</p>
            <div>
              <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void withdraw()}>{busy ? 'Withdrawing…' : 'Withdraw it'}</button>
              <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => setConfirm(false)}>Keep it</button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn btn-quiet cc-withdraw" onClick={() => setConfirm(true)}>Withdraw the check page</button>
        )}
        {error && <p className="cc-error" role="alert">{error}</p>}
      </section>
    )
  }

  return (
    <section className="cert-check" aria-label="Check page">
      <div className="cc-head">
        <span className="cc-tick is-off" aria-hidden="true">?</span>
        <div>
          <b>Let employers check it</b>
          {rec.proof ? (
            <p>Publish a check page and your certificate gets its own link and QR code. Anyone who opens it sees the name on the certificate, the exam, your score and the date you published. Our server works out the score from your answers itself. Nothing is published until you choose, and you can withdraw it any time.</p>
          ) : (
            <p>To publish a check page, pass this exam once more. The check page needs the answers from a passing attempt, and this pass was saved before the game kept them.</p>
          )}
        </div>
      </div>
      {rec.proof && (
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void publish()}>
          {busy ? 'Publishing…' : `Publish check page as “${name.trim() || 'your name'}”`}
        </button>
      )}
      {error && <p className="cc-error" role="alert">{error}</p>}
    </section>
  )
}

export function CertificateViewer({ examId, onClose }: { examId: string; onClose: () => void }) {
  const rec = useGame((s) => s.exams?.[examId])
  const setCertName = useGame((s) => s.setCertName)
  const [name, setName] = useState(rec?.certName || useGame.getState().playerName)
  const [made, setMade] = useState<{ ref: string; qr: Qr } | null>(null)
  const ref = PRO ? rec?.published?.ref : undefined
  const qr = made && made.ref === ref ? made.qr : null
  useEffect(() => {
    void sound.play('reward', 0.5)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  useEffect(() => {
    if (!ref) return
    let live = true
    void makeQr(checkUrl(ref)).then((q) => { if (live) setMade({ ref, qr: q }) })
    return () => { live = false }
  }, [ref])
  const print = () => {
    if (!rec?.published) setCertName(examId, name)
    printCertificate(examId, name, qr)
  }
  if (!rec?.passedAt) return null
  const locked = !!rec.published
  return createPortal(
    <>
      <div className="scrim is-top" onClick={onClose} />
      <div className="modal is-top cert-modal" role="dialog" aria-modal="true" aria-label="Your certificate">
        <button type="button" className="btn btn-quiet jm-close" onClick={onClose} aria-label="Close">✕</button>
        <CertificateSheet examId={examId} name={PRO ? name : rec.certName || useGame.getState().playerName} preview={!PRO} qr={qr} />
        {PRO ? (
          <>
            <div className="cert-actions">
              <label className="cert-name-field">
                <span>Name on the certificate</span>
                <input value={locked ? rec.published!.name : name} maxLength={60} disabled={locked} onChange={(e) => setName(e.target.value)} onBlur={() => setCertName(examId, name)} />
                {locked && <small>The name matches the check page. To change it, withdraw the check page first.</small>}
              </label>
              <button type="button" className="btn btn-primary btn-lg" onClick={print} disabled={locked && !qr}>Print or save as PDF</button>
            </div>
            <CheckPage examId={examId} rec={rec} name={name} />
          </>
        ) : (
          <div className="cert-upsell">
            <div>
              <b>Your certificate is ready. The printable version is part of Pro.</b>
              <p>Pro removes the preview mark, lets you set the name and print it or save it as a PDF, and gives it a check page with a QR code that employers can open. Founding members get a full year of Pro from the day Floor 6 opens to them: ₹{OFFER.price} once, {OFFER.seats} seats.</p>
            </div>
            <a className="btn btn-primary btn-lg" href={OFFER.url}>See the founding offer</a>
          </div>
        )}
      </div>
    </>,
    document.body,
  )
}
