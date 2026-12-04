import { CsfWheel } from './Games'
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
    case 'certchain': {
      const boxes = [['ISO / IEC', '', 'writes the standard', MUTE], ['Accreditation', 'body', 'e.g. NABCB', AMBER], ['Certification', 'body', 'audits you', INK], ['Novaterra', '', 'gets the certificate', GREEN]] as const
      return (
        <svg viewBox="0 0 420 150" role="img" aria-label="Chain of trust: ISO and IEC write the standard; an accreditation body such as NABCB accredits the certification body; the certification body audits Novaterra, which receives the certificate">
          <defs><marker id="ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={INK} /></marker></defs>
          {boxes.map(([a, a2, b, c], i) => (
            <g key={a}>
              <rect x={6 + i * 104} y={28} width={92} height={68} rx={9} fill="white" stroke={c} strokeWidth={2.4} />
              <T x={52 + i * 104} y={a2 ? 50 : 56} s={11.5}>{a}</T>
              {a2 && <T x={52 + i * 104} y={64} s={11.5}>{a2}</T>}
              <T x={52 + i * 104} y={84} s={9.5} w={400} c={MUTE}>{b}</T>
              {i < 3 && <path d={`M${99 + i * 104} 62 h10`} stroke={INK} strokeWidth={2} markerEnd="url(#ah2)" />}
            </g>
          ))}
          <T x={156} y={20} s={10} w={400} c={MUTE}>accredits</T>
          <T x={262} y={20} s={10} w={400} c={MUTE}>audits and certifies</T>
          <T x={210} y={122} s={11.5} w={400} c={MUTE}>Accreditation bodies cooperate worldwide through Global ACI (since 2026).</T>
          <T x={210} y={140} s={11.5} w={400} c={MUTE}>Check certificates in IAF CertSearch or with the accreditation body.</T>
        </svg>
      )
    }
    case 'clauses': {
      const fl = [['10', 'Improvement'], ['9', 'Performance evaluation'], ['8', 'Operation'], ['7', 'Support'], ['6', 'Planning'], ['5', 'Leadership'], ['4', 'Context']]
      return (
        <svg viewBox="0 0 420 206" role="img" aria-label="Clauses 4 to 10 stacked like floors of a building, with Annex A as a separate reference list of 93 controls">
          <polygon points="20,14 140,2 260,14" fill={INK} />
          {fl.map(([n, name], i) => (
            <g key={n}>
              <rect x={20} y={16 + i * 25} width={240} height={22} rx={3} fill={i % 2 ? 'rgba(23,32,74,.08)' : 'white'} stroke={INK} strokeWidth={1.4} />
              <T x={36} y={31 + i * 25} s={12} c={AMBER}>{n}</T>
              <T x={56} y={31 + i * 25} s={12} a="start">{name}</T>
            </g>
          ))}
          <line x1="20" y1="193" x2="260" y2="193" stroke={INK} strokeWidth="3" />
          <T x={140} y={205} s={10.5} w={400} c={MUTE}>clauses 4 to 10: all mandatory</T>
          <rect x={296} y={58} width={112} height={78} rx={9} fill="white" stroke={RED} strokeWidth={2} strokeDasharray="5 4" />
          <T x={352} y={84} s={13} c={RED}>Annex A</T>
          <T x={352} y={103} s={11} w={400}>93 controls</T>
          <T x={352} y={121} s={10} w={400} c={MUTE}>a reference list</T>
          <path d="M296 128 C 280 140, 272 140, 262 140" stroke={RED} strokeWidth={1.6} fill="none" strokeDasharray="3 3" />
          <T x={352} y={160} s={10} w={400} c={MUTE}>compared against in 6.1.3,</T>
          <T x={352} y={174} s={10} w={400} c={MUTE}>exclusions justified in the SoA</T>
        </svg>
      )
    }
    case 'scope':
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="The ISMS scope drawn around the payments platform, with interfaces to a cloud provider and a card network outside the boundary">
          <rect x={14} y={14} width={262} height={128} rx={16} fill="rgba(31,157,99,.07)" stroke={GREEN} strokeWidth={2.4} strokeDasharray="8 5" />
          <T x={28} y={36} a="start" s={12.5} c={GREEN}>ISMS scope: payments platform</T>
          {['Onboarding', 'Settlement', 'Payouts and bank-detail changes'].map((t, i) => (
            <g key={t}>
              <rect x={30} y={48 + i * 30} width={230} height={24} rx={12} fill="white" stroke={INK} strokeWidth={1.3} />
              <T x={145} y={64 + i * 30} s={11.5}>{t}</T>
            </g>
          ))}
          {[['Cloud provider', 50], ['Card network', 104]].map(([t, y]) => (
            <g key={t as string}>
              <rect x={306} y={y as number} width={104} height={30} rx={8} fill="white" stroke={AMBER} strokeWidth={2} />
              <T x={358} y={(y as number) + 19} s={11}>{t as string}</T>
              <path d={`M276 ${(y as number) + 15} h28`} stroke={AMBER} strokeWidth={2} />
            </g>
          ))}
          <T x={358} y={42} s={10} w={400} c={MUTE}>interfaces</T>
          <T x={210} y={162} s={11.5} w={400} c={MUTE}>The scope is printed on the certificate, so customers read it.</T>
        </svg>
      )
    case 'newcontrols': {
      const nc = [['5.7', 'Threat intelligence', INK], ['5.23', 'Cloud services', INK], ['5.30', 'ICT continuity', INK], ['7.4', 'Physical monitoring', GREEN], ['8.9', 'Configuration', RED], ['8.10', 'Info deletion', RED], ['8.11', 'Data masking', RED], ['8.12', 'Leak prevention', RED], ['8.16', 'Monitoring', RED], ['8.23', 'Web filtering', RED], ['8.28', 'Secure coding', RED]] as const
      return (
        <svg viewBox="0 0 420 176" role="img" aria-label="The 11 controls added in ISO/IEC 27001:2022, by theme">
          {nc.map(([n, t, c], i) => {
            const x = 6 + (i % 4) * 103, y = 8 + Math.floor(i / 4) * 46
            return (
              <g key={n}>
                <rect x={x} y={y} width={97} height={40} rx={7} fill="white" stroke={c} strokeWidth={2} />
                <T x={x + 48} y={y + 17} s={11.5} c={c}>{n}</T>
                <T x={x + 48} y={y + 32} s={9.8} w={400}>{t}</T>
              </g>
            )
          })}
          <g>
            <rect x={315} y={100} width={97} height={40} rx={7} fill="rgba(23,32,74,.06)" stroke={MUTE} strokeDasharray="4 3" />
            <T x={363} y={117} s={10} w={400} c={MUTE}>no new</T>
            <T x={363} y={131} s={10} w={400} c={MUTE}>people controls</T>
          </g>
          <T x={210} y={166} s={11.5} w={400} c={MUTE}>114 controls in 2013 → 93 in 2022: merged, updated, and 11 new</T>
        </svg>
      )
    }
    case 'soa': {
      const rows = [['8.5 Secure authentication', 'Yes', 'R-01 phishing', 'Implemented', GREEN], ['8.28 Secure coding', 'Yes', 'R-04 injection bugs', 'Planned · March', AMBER], ['8.30 Outsourced dev.', 'No', 'none outsourced (checked)', '—', MUTE]] as const
      return (
        <svg viewBox="0 0 420 150" role="img" aria-label="Three example rows of a Statement of Applicability: control, needed or not, justification, implementation status">
          {['Control', 'Needed?', 'Why', 'Status'].map((h, i) => <T key={h} x={[8, 150, 200, 330][i]} y={20} s={10.5} c={MUTE} a="start">{h}</T>)}
          <line x1="6" y1="28" x2="414" y2="28" stroke={INK} strokeWidth="1.6" />
          {rows.map(([c, need, why, st, col], i) => (
            <g key={c}>
              <T x={8} y={52 + i * 32} s={11} a="start">{c}</T>
              <T x={150} y={52 + i * 32} s={11} a="start" c={need === 'Yes' ? GREEN : RED}>{need}</T>
              <T x={200} y={52 + i * 32} s={10.5} a="start" w={400}>{why}</T>
              <rect x={328} y={38 + i * 32} width={86} height={20} rx={10} fill="white" stroke={col} strokeWidth={1.6} />
              <T x={371} y={52 + i * 32} s={10} c={col}>{st}</T>
              <line x1="6" y1={64 + i * 32} x2="414" y2={64 + i * 32} stroke="#c9dcc9" strokeWidth="1" />
            </g>
          ))}
          <T x={210} y={142} s={11.5} w={400} c={MUTE}>needed controls · why · implemented or not · why excluded</T>
        </svg>
      )
    }
    case 'evidence':
      return (
        <svg viewBox="0 0 420 160" role="img" aria-label="A policy document says what should happen; a record shows what did; the auditor compares them and the gap becomes a finding">
          <rect x={14} y={14} width={150} height={112} rx={6} fill="white" stroke={INK} strokeWidth={1.6} />
          <T x={89} y={36} s={12}>Document</T>
          <T x={89} y={54} s={10} w={400} c={MUTE}>says what should happen</T>
          {[0, 1, 2].map((i) => <line key={i} x1={30} y1={74 + i * 14} x2={148} y2={74 + i * 14} stroke="#c9dcc9" strokeWidth={6} strokeLinecap="round" />)}
          <T x={89} y={116} s={10.5} w={400}>“review every quarter”</T>
          <rect x={256} y={14} width={150} height={112} rx={6} fill="white" stroke={INK} strokeWidth={1.6} />
          <T x={331} y={36} s={12}>Record</T>
          <T x={331} y={54} s={10} w={400} c={MUTE}>proves what did</T>
          {[['Q1', '✓', GREEN], ['Q2', '✓', GREEN], ['Q3', '✗', RED], ['Q4', '…', MUTE]].map(([q, m, c], i) => (
            <g key={q}>
              <T x={290} y={74 + i * 15} s={11} a="start">{q}</T>
              <T x={330} y={74 + i * 15} s={12} c={c}>{m}</T>
            </g>
          ))}
          <path d="M170 70 h80" stroke={AMBER} strokeWidth={2} strokeDasharray="4 4" />
          <T x={210} y={62} s={10.5} c={AMBER}>auditor compares</T>
          <circle cx={330} cy={100} r={10} fill="none" stroke={RED} strokeWidth={2} />
          <T x={210} y={150} s={11.5} w={400} c={MUTE}>Findings come from the gap between the two.</T>
        </svg>
      )
    case 'checkloop': {
      const nodes = [['9.1', 'Measure', 80, 40], ['9.2', 'Internal audit', 340, 40], ['9.3', 'Management review', 340, 112], ['10', 'Improve', 80, 112]] as const
      return (
        <svg viewBox="0 0 420 160" role="img" aria-label="A loop: measure, internal audit, management review, improve, and back to measure">
          <defs><marker id="ah3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={INK} /></marker></defs>
          <path d="M150 40 H 266" stroke={INK} strokeWidth={2} markerEnd="url(#ah3)" fill="none" />
          <path d="M340 62 V 90" stroke={INK} strokeWidth={2} markerEnd="url(#ah3)" fill="none" />
          <path d="M266 112 H 150" stroke={INK} strokeWidth={2} markerEnd="url(#ah3)" fill="none" />
          <path d="M80 90 V 62" stroke={INK} strokeWidth={2} markerEnd="url(#ah3)" fill="none" />
          {nodes.map(([n, t, x, y]) => (
            <g key={n}>
              <rect x={x - 70} y={y - 20} width={140} height={40} rx={20} fill="white" stroke={n === '10' ? GREEN : INK} strokeWidth={2} />
              <T x={x} y={y - 3} s={10} c={AMBER}>{n}</T>
              <T x={x} y={y + 12} s={11.5}>{t}</T>
            </g>
          ))}
          <T x={210} y={80} s={11} w={400} c={RED}>objective, impartial auditors</T>
          <T x={210} y={152} s={11.5} w={400} c={MUTE}>The ISMS checks itself before anyone else does.</T>
        </svg>
      )
    }
    case 'stages': {
      const st = [['Stage 1', 'readiness'], ['Stage 2', 'implemented?'], ['Decision', 'cycle starts'], ['Year 1', 'surveillance'], ['Year 2', 'surveillance'], ['Year 3', 'recertify']] as const
      return (
        <svg viewBox="0 0 420 140" role="img" aria-label="Certification cycle: stage 1, stage 2, certification decision, surveillance audits in years one and two, recertification in year three">
          <line x1="24" y1="62" x2="400" y2="62" stroke={INK} strokeWidth="2" />
          <rect x={20} y={46} width={132} height={32} rx={16} fill="rgba(217,138,11,.1)" stroke={AMBER} strokeDasharray="4 3" />
          {st.map(([a, b], i) => {
            const x = 40 + i * 68
            return (
              <g key={a}>
                <circle cx={x} cy={62} r={9} fill={i === 2 ? GREEN : 'white'} stroke={i === 2 ? GREEN : INK} strokeWidth={2} />
                <T x={x} y={34} s={11}>{a}</T>
                <T x={x} y={96} s={9.5} w={400} c={MUTE}>{b}</T>
              </g>
            )
          })}
          <T x={86} y={116} s={10} w={400} c={AMBER}>initial audit</T>
          <T x={278} y={116} s={10} w={400} c={MUTE}>at least once each calendar year</T>
          <T x={210} y={134} s={11.5} w={400} c={MUTE}>A certificate runs on a three-year cycle.</T>
        </svg>
      )
    }
    case 'csfwheel':
      return <div style={{ display: 'grid', placeItems: 'center' }}><CsfWheel size={260} /></div>
    case 'csfcore':
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="The CSF Core as a tree: 6 functions, 22 categories, 106 subcategories, with the example PR, PR.AA and PR.AA-01">
          {[['6', 'Functions', 'PR · Protect', '#7b4fd1'], ['22', 'Categories', 'PR.AA · Identity, authentication, access control', INK], ['106', 'Subcategories', 'PR.AA-01 · identities and credentials managed', GREEN]].map(([n, t, ex, c], i) => (
            <g key={t}>
              <rect x={10 + i * 22} y={12 + i * 48} width={400 - i * 44} height={40} rx={8} fill="white" stroke={c} strokeWidth={2.2} />
              <T x={34 + i * 22} y={38 + i * 48} s={17} c={c}>{n}</T>
              <T x={62 + i * 22} y={30 + i * 48} s={11.5} a="start">{t}</T>
              <T x={62 + i * 22} y={45 + i * 48} s={10} a="start" w={400} c={MUTE}>{ex}</T>
            </g>
          ))}
          <T x={210} y={164} s={11.5} w={400} c={MUTE}>Read an ID left to right: function · category · outcome number</T>
        </svg>
      )
    case 'profilegap': {
      const fns = [['GV', 2, 3], ['ID', 2, 3], ['PR', 2, 3], ['DE', 1, 3], ['RS', 2, 3], ['RC', 1, 2]] as const
      return (
        <svg viewBox="0 0 420 176" role="img" aria-label="Current versus target profile by function, showing the gaps">
          {[1, 2, 3, 4].map((t) => <g key={t}><line x1={40} x2={410} y1={140 - t * 30} y2={140 - t * 30} stroke="#c9dcc9" /><T x={30} y={144 - t * 30} s={9.5} w={400} c={MUTE}>{String(t)}</T></g>)}
          {fns.map(([f, cur, tgt], i) => {
            const x = 58 + i * 60
            return (
              <g key={f}>
                <rect x={x} y={140 - tgt * 30} width={36} height={tgt * 30} rx={4} fill="none" stroke={AMBER} strokeWidth={2} strokeDasharray="5 3" />
                <rect x={x + 4} y={140 - cur * 30} width={28} height={cur * 30} rx={3} fill={INK} />
                {tgt > cur && <T x={x + 18} y={134 - tgt * 30} s={10} c={AMBER}>{`+${tgt - cur}`}</T>}
                <T x={x + 18} y={156} s={11}>{f}</T>
              </g>
            )
          })}
          <T x={14} y={30} s={9.5} w={400} c={MUTE} a="start">Tier</T>
          <rect x={60} y={163} width={12} height={9} fill={INK} /><T x={76} y={171} s={10} a="start" w={400}>Current</T>
          <rect x={140} y={163} width={12} height={9} fill="none" stroke={AMBER} strokeDasharray="3 2" /><T x={156} y={171} s={10} a="start" w={400}>Target</T>
          <T x={330} y={171} s={10} w={400} c={MUTE}>gaps → action plan</T>
        </svg>
      )
    }
    case 'tiers': {
      const tiers = [['1', 'Partial', 'ad hoc'], ['2', 'Risk Informed', 'approved, maybe not policy'], ['3', 'Repeatable', 'formal policy'], ['4', 'Adaptive', 'keeps adapting']]
      return (
        <svg viewBox="0 0 420 176" role="img" aria-label="CSF Tiers as a staircase: 1 Partial, 2 Risk Informed, 3 Repeatable, 4 Adaptive">
          {tiers.map(([n, t, d], i) => (
            <g key={n}>
              <rect x={10 + i * 100} y={124 - i * 30} width={98} height={44 + i * 30} rx={6} fill={i === 2 ? 'rgba(31,157,99,.12)' : 'white'} stroke={i === 2 ? GREEN : INK} strokeWidth={2} />
              <T x={59 + i * 100} y={148 - i * 30} s={18} c={AMBER}>{n}</T>
              <T x={59 + i * 100} y={162 - i * 30} s={9.5} w={400} c={MUTE}>{d}</T>
              <T x={59 + i * 100} y={116 - i * 30} s={11.5}>{t}</T>
            </g>
          ))}
          <T x={110} y={20} s={10.5} w={400} c={MUTE}>Choose targets by risk,</T>
          <T x={110} y={34} s={10.5} w={400} c={MUTE}>requirements and resources</T>
        </svg>
      )
    }
    case 'control':
      return (
        <svg viewBox="0 0 420 150" role="img" aria-label="Anatomy of a control ID: AC is the family, 2 is the control, (1) is the enhancement">
          <T x={210} y={64} s={46} c={INK}>AC-2(1)</T>
          <path d="M120 74 v14 h44 v-14" fill="none" stroke={AMBER} strokeWidth={2} />
          <path d="M198 74 v14 h22 v-14" fill="none" stroke="#7b4fd1" strokeWidth={2} />
          <path d="M240 74 v14 h56 v-14" fill="none" stroke={GREEN} strokeWidth={2} />
          <T x={142} y={106} s={11} c={AMBER}>family</T><T x={142} y={120} s={10} w={400} c={MUTE}>Access Control</T>
          <T x={209} y={106} s={11} c="#7b4fd1">control</T><T x={209} y={120} s={10} w={400} c={MUTE}>Account Management</T>
          <T x={290} y={106} s={11} c={GREEN}>enhancement</T><T x={290} y={120} s={10} w={400} c={MUTE}>automated</T>
          <T x={210} y={144} s={11} w={400} c={MUTE}>20 families · baselines in SP 800-53B</T>
        </svg>
      )
    case 'fips199': {
      const rows = [['Confidentiality', 1], ['Integrity', 2], ['Availability', 0]] as const
      const lv = ['Low', 'Moderate', 'High']
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="FIPS 199 ratings for the grants system: confidentiality Moderate, integrity High, availability Low; overall High by the high-water mark">
          {lv.map((l, i) => <T key={l} x={170 + i * 70} y={18} s={10.5} c={MUTE}>{l}</T>)}
          {rows.map(([r, v], i) => (
            <g key={r}>
              <T x={14} y={46 + i * 34} s={12} a="start">{r}</T>
              {lv.map((_, j) => <rect key={j} x={140 + j * 70} y={30 + i * 34} width={60} height={24} rx={12} fill={j === v ? [GREEN, AMBER, RED][j] : 'white'} stroke="#c9dcc9" />)}
            </g>
          ))}
          <path d="M300 30 v94" stroke={RED} strokeWidth={2} strokeDasharray="4 3" />
          <rect x={120} y={134} width={180} height={28} rx={14} fill={RED} />
          <T x={210} y={153} s={12} c="white">Overall: High</T>
          <T x={360} y={153} s={10} w={400} c={MUTE}>high-water mark</T>
        </svg>
      )
    }
    case 'rmf': {
      const steps = ['Prepare', 'Categorize', 'Select', 'Implement', 'Assess', 'Authorize', 'Monitor']
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="The seven RMF steps as a board-game path: Prepare, Categorize, Select, Implement, Assess, Authorize, Monitor, looping back">
          <defs><marker id="ah4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={MUTE} /></marker></defs>
          {steps.map((st, i) => {
            const top = i < 4, x = top ? 38 + i * 112 : 38 + (6 - i) * 112 + 56, y = top ? 40 : 118
            return (
              <g key={st}>
                <circle cx={x} cy={y} r={24} fill={st === 'Authorize' ? AMBER : st === 'Prepare' ? GREEN : 'white'} stroke={INK} strokeWidth={2} />
                <T x={x} y={y + 6} s={15} c={st === 'Authorize' || st === 'Prepare' ? 'white' : INK}>{String(i + 1)}</T>
                <T x={x} y={top ? y - 30 : y + 40} s={11}>{st}</T>
              </g>
            )
          })}
          {[0, 1, 2].map((i) => <path key={i} d={`M${64 + i * 112} 40 h58`} stroke={MUTE} strokeWidth={2} markerEnd="url(#ah4)" />)}
          <path d="M374 64 C 380 90, 360 104, 348 110" stroke={MUTE} strokeWidth={2} fill="none" markerEnd="url(#ah4)" />
          {[0, 1].map((i) => <path key={i} d={`M${296 - i * 112} 118 h-58`} stroke={MUTE} strokeWidth={2} markerEnd="url(#ah4)" />)}
          <path d="M100 98 C 112 84, 128 74, 138 64" stroke={GREEN} strokeWidth={2} fill="none" strokeDasharray="4 3" markerEnd="url(#ah4)" />
        </svg>
      )
    }
    case 'crosswalk':
      return (
        <svg viewBox="0 0 420 176" role="img" aria-label="Example mapping: one real control, multi-factor authentication, related to ISO/IEC 27001 8.5, CSF PR.AA outcomes, and SP 800-53 IA-2(1) and IA-2(2)">
          <rect x={140} y={58} width={140} height={44} rx={22} fill={INK} />
          <T x={210} y={78} s={12} c="white">Our control</T>
          <T x={210} y={94} s={10.5} c="white" w={400}>MFA for all staff</T>
          {[['ISO/IEC 27001', '8.5 Secure authentication', 70, 22], ['NIST CSF 2.0', 'PR.AA outcomes', 350, 22], ['SP 800-53', 'IA-2(1), IA-2(2) MFA', 210, 138]].map(([a, b, x, y]) => (
            <g key={a as string}>
              <rect x={(x as number) - 66} y={(y as number) - 18} width={132} height={36} rx={8} fill="white" stroke={AMBER} strokeWidth={2} />
              <T x={x as number} y={(y as number) - 3} s={10.5} c={AMBER}>{a as string}</T>
              <T x={x as number} y={(y as number) + 11} s={9.5} w={400}>{b as string}</T>
            </g>
          ))}
          <path d="M140 72 L118 40" stroke={AMBER} strokeWidth={1.6} strokeDasharray="4 3" />
          <path d="M280 72 L302 40" stroke={AMBER} strokeWidth={1.6} strokeDasharray="4 3" />
          <path d="M210 102 L210 120" stroke={AMBER} strokeWidth={1.6} strokeDasharray="4 3" />
          <T x={210} y={172} s={9.5} w={400} c={MUTE}>Our example mapping, not NIST’s official table</T>
        </svg>
      )
    case 'irmodel':
      return (
        <svg viewBox="0 0 420 172" role="img" aria-label="Two models: SP 800-61 Rev. 2's four phases, and Rev. 3 mapping incident response onto the CSF functions">
          <T x={100} y={16} s={11} c={MUTE}>Rev. 2 (2012)</T>
          {['Preparation', 'Detection & Analysis', 'Contain, Eradicate, Recover', 'Post-Incident Activity'].map((t, i) => (
            <g key={t}>
              <rect x={10} y={24 + i * 34} width={180} height={28} rx={14} fill="white" stroke={INK} strokeWidth={1.6} />
              <T x={100} y={42 + i * 34} s={10.5}>{t}</T>
            </g>
          ))}
          <T x={310} y={16} s={11} c={MUTE}>Rev. 3 (2025)</T>
          <rect x={220} y={24} width={190} height={60} rx={10} fill="rgba(217,138,11,.1)" stroke={AMBER} strokeWidth={1.6} />
          <T x={315} y={44} s={10.5} c={AMBER}>Preparation + lessons learned</T>
          <T x={315} y={64} s={11}>Govern · Identify · Protect</T>
          <rect x={220} y={94} width={190} height={60} rx={10} fill="rgba(217,67,59,.08)" stroke={RED} strokeWidth={1.6} />
          <T x={315} y={114} s={10.5} c={RED}>Incident response</T>
          <T x={315} y={134} s={11}>Detect · Respond · Recover</T>
          <T x={210} y={168} s={10} w={400} c={MUTE}>Same work, now part of everyday risk management</T>
        </svg>
      )
    case 'containment': {
      const st = [['Contain', 'isolate (keep it on), block, cut access', RED], ['Eradicate', 'remove, disable accounts, close ways in', AMBER], ['Recover', 'restore clean, patch, monitor', GREEN]] as const
      return (
        <svg viewBox="0 0 420 130" role="img" aria-label="Contain, then eradicate, then recover">
          <defs><marker id="ah5" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={MUTE} /></marker></defs>
          {st.map(([a, b, c], i) => (
            <g key={a}>
              <rect x={8 + i * 140} y={20} width={124} height={80} rx={12} fill="white" stroke={c} strokeWidth={2.4} />
              <T x={70 + i * 140} y={52} s={15} c={c}>{a}</T>
              <foreignObject x={14 + i * 140} y={60} width={112} height={38}><div style={{ font: '400 10px/1.25 Atkinson Hyperlegible Next, sans-serif', color: MUTE, textAlign: 'center' }}>{b}</div></foreignObject>
              {i < 2 && <path d={`M${134 + i * 140} 60 h10`} stroke={MUTE} strokeWidth={2} markerEnd="url(#ah5)" />}
            </g>
          ))}
          <T x={210} y={124} s={10.5} w={400} c={MUTE}>Isolate, but keep machines on (unless you can’t disconnect them)</T>
        </svg>
      )
    }
    case 'custody': {
      const vol = [['Memory, running processes', RED], ['Temporary files', AMBER], ['Disk', INK], ['Remote logs', INK], ['Archives, backups', MUTE]] as const
      return (
        <svg viewBox="0 0 420 170" role="img" aria-label="Order of volatility from memory to archives, and a chain-of-custody log">
          <T x={92} y={14} s={10.5} c={MUTE}>collect first ↓</T>
          {vol.map(([t, c], i) => (
            <g key={t}>
              <rect x={10 + i * 6} y={22 + i * 28} width={164 - i * 12} height={24} rx={6} fill="white" stroke={c} strokeWidth={1.8} />
              <T x={92} y={38 + i * 28} s={10}>{t}</T>
            </g>
          ))}
          <rect x={210} y={22} width={200} height={136} rx={6} fill="white" stroke={INK} strokeWidth={1.6} />
          <T x={310} y={40} s={11}>Chain of custody · E-03</T>
          {[['02:14', 'collected · hash ✓'], ['02:40', 'handed over · signed'], ['04:02', 'to safe · hash ✓']].map(([t, d], i) => (
            <g key={t}>
              <T x={222} y={64 + i * 26} s={10} a="start" c={AMBER}>{t}</T>
              <T x={262} y={64 + i * 26} s={10} a="start" w={400}>{d}</T>
            </g>
          ))}
          <T x={310} y={146} s={9.5} w={400} c={MUTE}>who · when · how · every hand-over</T>
        </svg>
      )
    }
    case 'certin':
      return (
        <svg viewBox="0 0 420 178" role="img" aria-label="CERT-In Directions: report within 6 hours, keep logs 180 days in India, sync clocks to NIC or NPL, name a point of contact">
          <circle cx={84} cy={80} r={66} fill="white" stroke={RED} strokeWidth={3} />
          <path d="M84 80 L84 22 A58 58 0 0 1 84 138 Z" fill="rgba(217,67,59,.15)" />
          {[0, 90, 180, 270].map((d) => <line key={d} x1={84} y1={18} x2={84} y2={26} stroke={INK} strokeWidth={2} transform={`rotate(${d} 84 80)`} />)}
          <line x1={84} y1={80} x2={84} y2={30} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <line x1={84} y1={80} x2={84} y2={130} stroke={RED} strokeWidth={3} strokeLinecap="round" />
          <circle cx={84} cy={80} r={4} fill={INK} />
          <T x={84} y={166} s={11} c={RED}>6 hours from noticing</T>
          {[['180 days', 'logs of all ICT systems, kept in India'], ['NIC / NPL', 'clocks synced to national time servers'], ['1 person', 'point of contact for CERT-In'], ['5 years', 'customer records (cloud, VPN, data centres)']].map(([a, b], i) => (
            <g key={a}>
              <T x={176} y={30 + i * 36} s={13} a="start" c={AMBER}>{a}</T>
              <T x={176} y={46 + i * 36} s={10} a="start" w={400} c={MUTE}>{b}</T>
            </g>
          ))}
        </svg>
      )
    case 'clocks': {
      const c = [['CERT-In', '6 h', 6, RED], ['DPDP Rule 7*', '72 h', 72, AMBER], ['GDPR', '72 h', 72, INK], ['SEC', '4 business days', 96, '#7b4fd1'], ['HIPAA', '≤ 60 days', 1440, GREEN]] as const
      const x = (h: number) => 120 + Math.log10(h) / Math.log10(1440) * 240
      return (
        <svg viewBox="0 0 420 182" role="img" aria-label="Notification deadlines on a log scale: CERT-In 6 hours, DPDP Rule 7 72 hours from May 2027, GDPR 72 hours, SEC four business days, HIPAA up to 60 days">
          <line x1={120} y1={150} x2={364} y2={150} stroke={MUTE} />
          {[[1, '1 h'], [24, '1 day'], [168, '1 week'], [1440, '60 days']].map(([h, l]) => <g key={l as string}><line x1={x(h as number)} x2={x(h as number)} y1={146} y2={154} stroke={MUTE} /><T x={x(h as number)} y={166} s={9} w={400} c={MUTE}>{l as string}</T></g>)}
          {c.map(([n, l, h, col], i) => (
            <g key={n}>
              <T x={10} y={24 + i * 26} s={10.5} a="start">{n}</T>
              <line x1={120} y1={20 + i * 26} x2={x(h)} y2={20 + i * 26} stroke={col} strokeWidth={8} strokeLinecap="round" />
              <T x={x(h) + 8} y={24 + i * 26} s={9.5} a="start" w={400} c={col}>{l}</T>
            </g>
          ))}
          <T x={210} y={178} s={8.5} w={400} c={MUTE}>* due to apply from May 2027 · bars on a log scale</T>
        </svg>
      )
    }
    case 'lessons':
      return (
        <svg viewBox="0 0 420 140" role="img" aria-label="Lessons learned loop: review, decide changes, update controls and playbooks, practise, back to review">
          <defs><marker id="ah6" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10z" fill={MUTE} /></marker></defs>
          {[['Review', 'blameless, soon'], ['Decide', 'what changes'], ['Update', 'risks, controls, playbooks'], ['Practise', 'tabletop exercises']].map(([a, b], i) => (
            <g key={a}>
              <rect x={6 + i * 104} y={30} width={96} height={60} rx={30} fill={i === 0 ? GREEN : 'white'} stroke={i === 0 ? GREEN : INK} strokeWidth={2} />
              <T x={54 + i * 104} y={56} s={12} c={i === 0 ? 'white' : INK}>{a}</T>
              <T x={54 + i * 104} y={73} s={9} w={400} c={i === 0 ? 'white' : MUTE}>{b}</T>
              {i < 3 && <path d={`M${103 + i * 104} 60 h4`} stroke={MUTE} strokeWidth={2} markerEnd="url(#ah6)" />}
            </g>
          ))}
          <path d="M366 92 C 340 130, 80 130, 54 92" stroke={GREEN} strokeWidth={2} fill="none" strokeDasharray="4 3" markerEnd="url(#ah6)" />
          <T x={210} y={18} s={10.5} w={400} c={MUTE}>Measure: time to detect, contain and recover</T>
        </svg>
      )
    default:
      return null
  }
}

export { Heatmap }
