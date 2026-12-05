import { useId } from 'react'

/** The gold Pro seal on the Pro edition's title screen. */
export function ProSeal() {
  const uid = useId().replace(/:/g, '')
  const teeth = 40
  const pts = Array.from({ length: teeth * 2 }, (_, k) => {
    const a = (k / (teeth * 2)) * Math.PI * 2
    const r = k % 2 ? 46.5 : 50
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`
  }).join(' ')
  return (
    <svg className="pro-seal" viewBox="0 0 100 100" role="img" aria-label="Pro edition, founding member">
      <defs>
        <linearGradient id={`pfoil${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff1b8" /><stop offset="0.35" stopColor="#f7c04a" /><stop offset="0.62" stopColor="#b9780f" /><stop offset="1" stopColor="#ffe08a" />
        </linearGradient>
        <path id={`pring${uid}`} d="M50,50 m-35,0 a35,35 0 1,1 70,0 a35,35 0 1,1 -70,0" />
      </defs>
      <polygon points={pts} fill={`url(#pfoil${uid})`} />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#6b4204" strokeWidth="0.9" opacity="0.55" />
      <circle cx="50" cy="50" r="27.5" fill="#1a1206" opacity="0.9" />
      <circle cx="50" cy="50" r="27.5" fill="none" stroke="#ffe08a" strokeWidth="0.8" />
      <text fontSize="6.6" fontWeight="700" letterSpacing="1.4" fill="#4a2c02"><textPath href={`#pring${uid}`}>FOUNDING MEMBER · AUDIT TRAIL · FOUNDING MEMBER · </textPath></text>
      <text x="50" y="56.5" textAnchor="middle" fontSize="17" fontWeight="900" letterSpacing="1" fill={`url(#pfoil${uid})`} style={{ fontFamily: 'var(--font-display)' }}>PRO</text>
    </svg>
  )
}

/** Small gold "Pro" mark that sits beside the wordmark. */
export function ProTag() {
  return <span className="pro-tag" aria-label="Pro edition">Pro</span>
}
