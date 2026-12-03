import type { VisualId } from '../content/types'

/* Small explanatory diagrams drawn for ledger paper. */

const INK = '#17204a'
const RED = '#d9433b'
const AMBER = '#d98a0b'
const GREEN = '#1f9d63'
const MUTE = '#4b5579'

const T = (p: { x: number; y: number; s?: number; w?: number; c?: string; a?: 'start' | 'middle' | 'end'; rot?: number; children: string }) => (
  <text x={p.x} y={p.y} transform={p.rot ? `rotate(${p.rot} ${p.x} ${p.y})` : undefined} fontSize={p.s ?? 14} fontWeight={p.w ?? 700} fill={p.c ?? INK} textAnchor={p.a ?? 'middle'} fontFamily="Atkinson Hyperlegible Next, sans-serif">
    {p.children}
  </text>
)

export function heatColor(score: number) {
  if (score >= 15) return '#e8786f'
  if (score >= 5) return '#f2c46b'
  return '#8fd3ad'
}

function Heatmap({ mark }: { mark?: [number, number] }) {
  const cells = []
  for (let l = 5; l >= 1; l--) {
    for (let i = 1; i <= 5; i++) {
      const x = 60 + (i - 1) * 44
      const y = 14 + (5 - l) * 34
      cells.push(
        <g key={`${l}-${i}`}>
          <rect x={x} y={y} width={40} height={30} rx={4} fill={heatColor(l * i)} />
          <T x={x + 20} y={y + 20} s={12} c={INK}>{String(l * i)}</T>
        </g>,
      )
    }
  }
  return (
    <svg viewBox="0 0 370 220" role="img" aria-label="Five by five heat map: likelihood up the side, impact along the bottom">
      {cells}
      {mark && <rect x={60 + (mark[1] - 1) * 44 - 2} y={14 + (5 - mark[0]) * 34 - 2} width={44} height={34} rx={6} fill="none" stroke={INK} strokeWidth={3} />}
      <T x={30} y={98} s={12} rot={-90}>Likelihood</T>
      <T x={170} y={206} s={12}>Impact</T>
      {([['15–25 high', 15, 40], ['5–12 medium', 8, 70], ['1–4 low', 2, 100]] as const).map(([label, sc, y]) => (
        <g key={label}>
          <rect x={286} y={y - 12} width={14} height={14} rx={3} fill={heatColor(sc)} />
          <T x={305} y={y} s={11} a="start">{label}</T>
        </g>
      ))}
    </svg>
  )
}

export default function ConceptVisual({ id }: { id: VisualId }) {
  switch (id) {
    case 'grc':
      return (
        <svg viewBox="0 0 420 150" role="img" aria-label="Governance, risk management and compliance overlap to support the organisation's objectives">
          <circle cx="150" cy="70" r="56" fill="rgba(31,157,99,.16)" stroke={GREEN} strokeWidth="2" />
          <circle cx="210" cy="70" r="56" fill="rgba(217,138,11,.16)" stroke={AMBER} strokeWidth="2" />
          <circle cx="270" cy="70" r="56" fill="rgba(217,67,59,.13)" stroke={RED} strokeWidth="2" />
          <T x={118} y={74}>Governance</T>
          <T x={210} y={46} s={13}>Risk</T>
          <T x={210} y={62} s={13}>management</T>
          <T x={302} y={74}>Compliance</T>
          <T x={210} y={145} s={13} w={400} c={MUTE}>Objectives met, uncertainty handled, integrity kept</T>
        </svg>
      )
    case 'cia':
      return (
        <svg viewBox="0 0 420 180" role="img" aria-label="Triangle with confidentiality, integrity and availability at its corners">
          <polygon points="210,18 90,160 330,160" fill="rgba(23,32,74,.05)" stroke={INK} strokeWidth="2.5" />
          <circle cx="210" cy="18" r="9" fill={RED} />
          <circle cx="90" cy="160" r="9" fill={AMBER} />
          <circle cx="330" cy="160" r="9" fill={GREEN} />
          <T x={210} y={58}>Confidentiality</T>
          <T x={210} y={76} s={12} w={400} c={MUTE}>only the right people see it</T>
          <T x={108} y={128} a="start">Integrity</T>
          <T x={108} y={144} s={12} w={400} c={MUTE} a="start">stays correct</T>
          <T x={312} y={128} a="end">Availability</T>
          <T x={312} y={144} s={12} w={400} c={MUTE} a="end">there when needed</T>
        </svg>
      )
    case 'docs':
      return (
        <svg viewBox="0 0 420 190" role="img" aria-label="Pyramid: policy at the top, then standards, then procedures; guidelines sit beside as advice">
          <polygon points="160,10 205,60 115,60" fill={INK} />
          <T x={160} y={50} c="#e6efe2" s={13}>Policy</T>
          <polygon points="115,64 205,64 245,114 75,114" fill="#3b4680" />
          <T x={160} y={95} c="#e6efe2" s={13}>Standards</T>
          <polygon points="75,118 245,118 285,168 35,168" fill="#6b76ab" />
          <T x={160} y={149} c="#e6efe2" s={13}>Procedures</T>
          <rect x="300" y="64" width="110" height="74" rx="8" fill="none" stroke={MUTE} strokeDasharray="5 4" strokeWidth="2" />
          <T x={355} y={96} s={13}>Guidelines</T>
          <T x={355} y={114} s={12} w={400} c={MUTE}>advice, optional</T>
          <T x={160} y={186} s={12} w={400} c={MUTE}>what and why → exactly how</T>
        </svg>
      )
    case 'controls':
      return (
        <svg viewBox="0 0 420 130" role="img" aria-label="Timeline: preventive controls act before an incident, detective during, corrective after">
          <line x1="20" y1="60" x2="400" y2="60" stroke={INK} strokeWidth="2" />
          <polygon points="400,60 390,54 390,66" fill={INK} />
          <circle cx="210" cy="60" r="12" fill={RED} />
          <T x={210} y={36} s={12} c={RED}>incident</T>
          <rect x="30" y="76" width="120" height="40" rx="8" fill="rgba(31,157,99,.16)" stroke={GREEN} />
          <T x={90} y={101} s={13}>Preventive</T>
          <rect x="160" y="76" width="100" height="40" rx="8" fill="rgba(217,138,11,.16)" stroke={AMBER} />
          <T x={210} y={101} s={13}>Detective</T>
          <rect x="270" y="76" width="120" height="40" rx="8" fill="rgba(23,32,74,.08)" stroke={INK} />
          <T x={330} y={101} s={13}>Corrective</T>
          <T x={90} y={36} s={12} w={400} c={MUTE}>before</T>
          <T x={330} y={36} s={12} w={400} c={MUTE}>after</T>
        </svg>
      )
    case 'themes': {
      const data = [['Organizational', 37], ['People', 8], ['Physical', 14], ['Technological', 34]] as const
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="ISO 27001:2022 Annex A: 37 organizational, 8 people, 14 physical, 34 technological controls">
          {data.map(([name, n], i) => (
            <g key={name}>
              <T x={128} y={30 + i * 36} a="end" s={13}>{name}</T>
              <rect x={140} y={16 + i * 36} width={n * 6.4} height={22} rx={4} fill={[INK, AMBER, GREEN, RED][i]} />
              <T x={148 + n * 6.4} y={32 + i * 36} a="start" s={13}>{String(n)}</T>
            </g>
          ))}
          <T x={210} y={164} s={12} w={400} c={MUTE}>93 controls in Annex A of ISO/IEC 27001:2022</T>
        </svg>
      )
    }
    case 'risk':
      return (
        <svg viewBox="0 0 420 150" role="img" aria-label="A threat exploits a vulnerability in an asset; likelihood and impact together make the risk">
          {[['Threat', RED], ['Vulnerability', AMBER], ['Asset', INK]].map(([label, c], i) => (
            <g key={label}>
              <rect x={14 + i * 136} y={20} width={116} height={42} rx={8} fill="white" stroke={c} strokeWidth={2} />
              <T x={72 + i * 136} y={46} s={13}>{label}</T>
              {i < 2 && <path d={`M${132 + i * 136} 41 h14`} stroke={INK} strokeWidth={2} markerEnd="url(#ah)" />}
            </g>
          ))}
          <defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={INK} /></marker></defs>
          <T x={210} y={98} s={15}>Risk = likelihood × impact</T>
          <T x={210} y={122} s={12} w={400} c={MUTE}>how probable it is, and how much it would hurt</T>
        </svg>
      )
    case 'heatmap':
      return <Heatmap mark={[4, 5]} />
    case 'ale':
      return (
        <svg viewBox="0 0 420 130" role="img" aria-label="SLE equals asset value times exposure factor; ALE equals SLE times annualized rate of occurrence">
          <T x={210} y={36} s={17}>SLE = AV × EF</T>
          <T x={210} y={56} s={12} w={400} c={MUTE}>cost of one incident = asset value × % lost</T>
          <T x={210} y={92} s={17} c={RED}>ALE = SLE × ARO</T>
          <T x={210} y={112} s={12} w={400} c={MUTE}>expected loss per year = one incident × times per year</T>
        </svg>
      )
    case 'appetite':
      return (
        <svg viewBox="0 0 420 140" role="img" aria-label="Appetite is the broad boundary set by leadership; tolerance is a specific measurable limit inside it">
          <rect x="20" y="16" width="380" height="96" rx="14" fill="rgba(31,157,99,.1)" stroke={GREEN} strokeWidth="2" />
          <T x={40} y={40} a="start" s={13}>Risk appetite: broad, set by leadership</T>
          <rect x="60" y="54" width="150" height="44" rx="8" fill="white" stroke={AMBER} strokeWidth="2" />
          <T x={135} y={81} s={12}>Tolerance: payouts</T>
          <rect x="226" y="54" width="150" height="44" rx="8" fill="white" stroke={AMBER} strokeWidth="2" />
          <T x={301} y={81} s={12}>Tolerance: uptime</T>
          <T x={210} y={132} s={12} w={400} c={MUTE}>specific, measurable limits stay inside the appetite</T>
        </svg>
      )
    case 'treat':
      return (
        <svg viewBox="0 0 420 120" role="img" aria-label="Four doors: mitigate, avoid, transfer, accept">
          {[['Mitigate', 'add controls', GREEN], ['Avoid', 'stop the activity', RED], ['Transfer', 'insure or contract', AMBER], ['Accept', 'owner signs off', INK]].map(([a, b, c], i) => (
            <g key={a}>
              <rect x={12 + i * 102} y={14} width={92} height={80} rx={10} fill="white" stroke={c} strokeWidth={2.5} />
              <T x={58 + i * 102} y={50} s={14}>{a}</T>
              <T x={58 + i * 102} y={70} s={11} w={400} c={MUTE}>{b}</T>
            </g>
          ))}
          <T x={210} y={114} s={12} w={400} c={MUTE}>choose one response per risk, then name the owner</T>
        </svg>
      )
    case 'register':
      return (
        <svg viewBox="0 0 420 110" role="img" aria-label="A risk register row with ID, risk, score, response, owner and status">
          {['ID', 'Risk', 'Score', 'Response', 'Owner', 'Status'].map((h, i) => (
            <T key={h} x={[30, 100, 196, 260, 330, 388][i]} y={28} s={11} c={MUTE}>{h}</T>
          ))}
          <line x1="8" y1="38" x2="412" y2="38" stroke={INK} strokeWidth="1.5" />
          <T x={30} y={66} s={12}>R-01</T>
          <T x={100} y={66} s={12} w={400}>Payout takeover</T>
          <rect x="176" y="50" width="40" height="24" rx="5" fill={heatColor(20)} />
          <T x={196} y={67} s={12}>20</T>
          <T x={260} y={66} s={12} w={400}>Mitigate</T>
          <T x={330} y={66} s={12} w={400}>Payouts</T>
          <T x={388} y={66} s={12} w={400}>Open</T>
          <line x1="8" y1="82" x2="412" y2="82" stroke="#c9dcc9" strokeWidth="1" />
        </svg>
      )
    default:
      return null
  }
}

export { Heatmap }
