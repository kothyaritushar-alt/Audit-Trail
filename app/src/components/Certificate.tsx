import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { EXAM_BY_ID } from '../content/exams'
import { OFFER } from '../content/offer'
import { useGame } from '../state/store'
import { sound } from '../audio/sound'

/** The Pro edition is a separate private build with VITE_EDITION=pro. */
export const PRO = import.meta.env.VITE_EDITION === 'pro'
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

export function CertificateSheet({ examId, name, preview }: { examId: string; name: string; preview: boolean }) {
  const exam = EXAM_BY_ID[examId]
  const rec = useGame((s) => s.exams?.[examId])
  if (!exam || !rec?.passedAt) return null
  const pct = Math.round((rec.passScore / rec.total) * 100)
  return (
    <div className={`cert-sheet${preview ? ' is-preview' : ''}`}>
      <div className="cert-frame">
        <div className="cert-inner">
          <div className="cert-brand">Audit <b>Trail</b></div>
          <h2 className="cert-title">Certificate of Completion</h2>
          <p className="cert-line">This confirms that</p>
          <p className="cert-name">{name || 'Your name'}</p>
          <p className="cert-line">passed the</p>
          <p className="cert-exam">{exam.title}</p>
          <p className="cert-detail">
            on Floor {exam.floor} of Audit Trail, a governance, risk and compliance learning game, with a score of {rec.passScore} out of {rec.total} ({pct}%). The pass mark is {exam.passPct}%.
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
          <p className="cert-ref">Reference {rec.ref}</p>
          <p className="cert-disclaimer">Audit Trail is a learning game. This certificate records a completed in-game exam. It is not an ISO or IEC certification or an accredited professional credential, and Audit Trail is not affiliated with or endorsed by ISO or IEC.</p>
        </div>
      </div>
      {preview && <div className="cert-watermark" aria-hidden="true" />}
      {preview && <span className="cert-preview-tag">Preview</span>}
    </div>
  )
}

/** Prints the certificate on its own A4 landscape page (Pro only). */
export function printCertificate(examId: string, name: string) {
  const host = document.createElement('div')
  host.className = 'print-root cert-print'
  document.body.appendChild(host)
  const root = createRoot(host)
  root.render(<CertificateSheet examId={examId} name={name} preview={false} />)
  const cleanup = () => {
    window.removeEventListener('afterprint', cleanup)
    setTimeout(() => { root.unmount(); host.remove() }, 0)
  }
  window.addEventListener('afterprint', cleanup)
  const title = document.title
  document.title = `Audit Trail certificate - ${EXAM_BY_ID[examId]?.short ?? ''}`
  setTimeout(() => { window.print(); document.title = title }, 300)
}

export function CertificateViewer({ examId, onClose }: { examId: string; onClose: () => void }) {
  const rec = useGame((s) => s.exams?.[examId])
  const setCertName = useGame((s) => s.setCertName)
  const [name, setName] = useState(rec?.certName || useGame.getState().playerName)
  useEffect(() => {
    void sound.play('reward', 0.5)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const print = () => {
    setCertName(examId, name)
    printCertificate(examId, name)
  }
  if (!rec?.passedAt) return null
  return createPortal(
    <>
      <div className="scrim is-top" onClick={onClose} />
      <div className="modal is-top cert-modal" role="dialog" aria-modal="true" aria-label="Your certificate">
        <button type="button" className="btn btn-quiet jm-close" onClick={onClose} aria-label="Close">✕</button>
        <CertificateSheet examId={examId} name={PRO ? name : rec.certName || useGame.getState().playerName} preview={!PRO} />
        {PRO ? (
          <div className="cert-actions">
            <label className="cert-name-field">
              <span>Name on the certificate</span>
              <input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} onBlur={() => setCertName(examId, name)} />
            </label>
            <button type="button" className="btn btn-primary btn-lg" onClick={print}>Print or save as PDF</button>
          </div>
        ) : (
          <div className="cert-upsell">
            <div>
              <b>Your certificate is ready. The printable version is part of Pro.</b>
              <p>Pro removes the preview mark and lets you set the name and print it or save it as a PDF. Founding members get a full year of Pro from the day Floor 6 opens to them: ₹{OFFER.price} once, {OFFER.seats} seats.</p>
            </div>
            <a className="btn btn-primary btn-lg" href={OFFER.url}>See the founding offer</a>
          </div>
        )}
      </div>
    </>,
    document.body,
  )
}
