import type { CSSProperties } from 'react'
import { CHARACTERS } from '../content/characters'
import type { SpeakerId } from '../content/types'

export default function Portrait({ who, glitch, name }: { who: SpeakerId; glitch?: boolean; name?: string }) {
  const c = CHARACTERS[who]
  const style = { '--who': c.color } as CSSProperties
  if (who === 'you') {
    return (
      <div className="portrait is-narrator" style={style} aria-hidden>
        <span className="display" style={{ fontSize: '3.4rem', color: 'var(--text)' }}>{(name || 'You').slice(0, 1).toUpperCase()}</span>
      </div>
    )
  }
  if (!c.img) {
    return (
      <div className={`portrait is-narrator`} style={style} aria-hidden>
        <svg viewBox="0 0 40 60" fill="none" stroke="#a9b1d6" strokeWidth="2">
          <rect x="10" y="4" width="20" height="52" rx="2" />
          {[14, 22, 30, 38, 46].map((y) => <line key={y} x1="10" x2="30" y1={y} y2={y} />)}
        </svg>
      </div>
    )
  }
  return (
    <div className={`portrait${glitch ? ' is-glitch' : ''}`} style={style}>
      <img src={`${import.meta.env.BASE_URL}${c.img}`} alt={`${c.name}, ${c.role}`} />
    </div>
  )
}
