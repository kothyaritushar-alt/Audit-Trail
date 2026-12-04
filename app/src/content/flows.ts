// Animated, step-by-step diagrams for concept cards.
// Every caption restates what the lesson (or its Codex terms) already says and sources,
// so a flow adds motion and order, never new claims.
import type { VisualId } from './types'

export type Tone = 'ink' | 'red' | 'amber' | 'green' | 'mute'

export interface FlowNode {
  id: string
  /** centre point */
  x: number
  y: number
  w: number
  h: number
  label: string
  sub?: string
  tone?: Tone
  /** box (default), pill, dot (circle with the label above), or bare text */
  shape?: 'box' | 'pill' | 'dot' | 'text'
  dashed?: boolean
  /** small badge above the label, e.g. a clause number */
  tag?: string
  /** dots only: put the label under the circle instead of above it */
  below?: boolean
}

export interface FlowEdge {
  id: string
  from?: string
  to?: string
  /** custom path; when set, from/to are ignored */
  d?: string
  label?: string
  /** label position for custom paths */
  lx?: number
  ly?: number
  dashed?: boolean
  tone?: Tone
  arrow?: boolean
}

export interface FlowStep {
  /** node and edge ids revealed at this step */
  show: string[]
  /** node to highlight; defaults to the last node shown */
  focus?: string
  caption: string
}

export interface FlowSpec {
  title: string
  viewBox: [number, number]
  nodes: FlowNode[]
  edges: FlowEdge[]
  steps: FlowStep[]
}

const FLOWS_LIST: [VisualId, FlowSpec][] = [
  // ------------------------------------------------------------ Floor 1
  ['grc', {
    title: 'GRC as a ship: governance sets the course, risk management watches for rocks and storms, compliance follows the rules of the sea',
    viewBox: [420, 206],
    nodes: [
      { id: 'g', x: 210, y: 30, w: 190, h: 50, label: 'Governance', sub: 'where we go, who steers', tone: 'ink' },
      { id: 'r', x: 82, y: 176, w: 156, h: 50, label: 'Risk management', sub: 'rocks and storms', tone: 'red' },
      { id: 'c', x: 338, y: 176, w: 156, h: 50, label: 'Compliance', sub: 'the rules of the sea', tone: 'green' },
      { id: 'grc', x: 210, y: 106, w: 80, h: 34, label: 'GRC', tone: 'amber', shape: 'pill' },
    ],
    edges: [
      { id: 'e1', from: 'grc', to: 'g' },
      { id: 'e2', from: 'grc', to: 'r' },
      { id: 'e3', from: 'grc', to: 'c' },
    ],
    steps: [
      { show: ['g'], caption: 'Think of a company as a ship. Governance decides where the ship goes and who steers: at Novaterra, the board makes security a priority and names who is accountable.' },
      { show: ['r'], caption: 'Risk management watches for rocks and storms, like spotting that more staff could be tricked by fake login pages.' },
      { show: ['c'], caption: 'Compliance makes sure the ship follows the law of the sea and its own rules: the security promises in our contracts and the laws we must follow.' },
      { show: ['grc', 'e1', 'e2', 'e3'], caption: 'The three parts work best together, which is why they share one name: GRC.' },
    ],
  }],
  ['cia', {
    title: 'The CIA triad: confidentiality, integrity and availability of information',
    viewBox: [420, 200],
    nodes: [
      { id: 'info', x: 210, y: 100, w: 120, h: 36, label: 'Information', tone: 'ink', shape: 'pill' },
      { id: 'c', x: 80, y: 36, w: 150, h: 50, label: 'Confidentiality', sub: 'only the right people', tone: 'red' },
      { id: 'i', x: 340, y: 36, w: 150, h: 50, label: 'Integrity', sub: 'stays correct', tone: 'amber' },
      { id: 'a', x: 210, y: 168, w: 150, h: 50, label: 'Availability', sub: 'there when needed', tone: 'green' },
    ],
    edges: [
      { id: 'e1', from: 'info', to: 'c' },
      { id: 'e2', from: 'info', to: 'i' },
      { id: 'e3', from: 'info', to: 'a' },
    ],
    steps: [
      { show: ['info'], caption: 'Security protects three things about information, nicknamed the CIA triad (nothing to do with spies).' },
      { show: ['c', 'e1'], caption: 'Confidentiality: only the right people can see it. Customer details being viewed last night was a confidentiality problem.' },
      { show: ['i', 'e2'], caption: 'Integrity: it stays correct, and nobody changes or destroys it without permission. Merchants’ bank accounts being changed was an integrity problem.' },
      { show: ['a', 'e3'], caption: 'Availability: the people allowed to use it can get to it when they need it. The three-hour payout outage was an availability problem.' },
    ],
  }],
  ['docs', {
    title: 'Rule documents in layers: policy, then standard, then procedure, with guidelines beside them as optional advice',
    viewBox: [420, 214],
    nodes: [
      { id: 'policy', x: 150, y: 36, w: 170, h: 48, label: 'Policy', sub: 'what and why', tone: 'ink' },
      { id: 'standard', x: 150, y: 106, w: 200, h: 48, label: 'Standard', sub: 'specific, mandatory', tone: 'ink' },
      { id: 'procedure', x: 150, y: 176, w: 236, h: 48, label: 'Procedure', sub: 'step by step', tone: 'ink' },
      { id: 'guideline', x: 352, y: 106, w: 112, h: 58, label: 'Guideline', sub: 'advice, optional', tone: 'mute', dashed: true },
    ],
    edges: [
      { id: 'e1', from: 'policy', to: 'standard', arrow: true },
      { id: 'e2', from: 'standard', to: 'procedure', arrow: true },
      { id: 'e3', from: 'guideline', to: 'standard', dashed: true, tone: 'mute' },
    ],
    steps: [
      { show: ['policy'], caption: 'A policy is management’s high-level statement of what must happen and why.' },
      { show: ['standard', 'e1'], caption: 'A standard is a specific, mandatory requirement that supports the policy.' },
      { show: ['procedure', 'e2'], caption: 'A procedure gives step-by-step instructions for doing it.' },
      { show: ['guideline', 'e3'], caption: 'A guideline is helpful advice: recommended, but not mandatory.' },
      { show: [], focus: 'standard', caption: 'At Novaterra, the access standard now makes MFA mandatory, and a new procedure explains how to set it up.' },
    ],
  }],
  ['controls', {
    title: 'Controls on a timeline: preventive before an incident, detective during or after it, corrective after it',
    viewBox: [420, 150],
    nodes: [
      { id: 'incident', x: 210, y: 48, w: 26, h: 26, label: 'incident', tone: 'red', shape: 'dot' },
      { id: 'prev', x: 82, y: 112, w: 132, h: 50, label: 'Preventive', sub: 'before', tone: 'green' },
      { id: 'det', x: 210, y: 112, w: 112, h: 50, label: 'Detective', sub: 'during or after', tone: 'amber' },
      { id: 'corr', x: 338, y: 112, w: 132, h: 50, label: 'Corrective', sub: 'after', tone: 'ink' },
    ],
    edges: [
      { id: 'time', d: 'M16 48 H 404', arrow: true, tone: 'ink', label: 'time', lx: 392, ly: 38 },
    ],
    steps: [
      { show: ['time', 'incident'], caption: 'Controls are often described by when they act. Picture an incident on a timeline.' },
      { show: ['prev'], caption: 'Preventive controls stop something before it happens. MFA would have blocked a login made with only the stolen password.' },
      { show: ['det'], caption: 'Detective controls notice it while it’s happening or afterwards. ARIA’s 2:47 a.m. alert spotted the attack.' },
      { show: ['corr'], caption: 'Corrective controls fix the damage and get things back to normal, like restoring merchants’ real bank details from backup.' },
    ],
  }],

  // ------------------------------------------------------------ Floor 2
  ['risk', {
    title: 'A threat exploits a vulnerability in an asset; likelihood and impact together make the risk',
    viewBox: [420, 206],
    nodes: [
      { id: 'threat', x: 70, y: 34, w: 124, h: 50, label: 'Threat', sub: 'could cause harm', tone: 'red' },
      { id: 'vuln', x: 210, y: 34, w: 124, h: 50, label: 'Vulnerability', sub: 'a weakness', tone: 'amber' },
      { id: 'asset', x: 350, y: 34, w: 124, h: 50, label: 'Asset', sub: 'worth protecting', tone: 'ink' },
      { id: 'like', x: 120, y: 112, w: 150, h: 50, label: 'Likelihood', sub: 'how probable', tone: 'mute' },
      { id: 'imp', x: 300, y: 112, w: 150, h: 50, label: 'Impact', sub: 'how much harm', tone: 'mute' },
      { id: 'risk', x: 210, y: 182, w: 236, h: 40, label: 'Risk = likelihood × impact', tone: 'ink', shape: 'pill' },
    ],
    edges: [
      { id: 'e1', from: 'threat', to: 'vuln', arrow: true },
      { id: 'e2', from: 'vuln', to: 'asset', arrow: true },
      { id: 'e3', from: 'like', to: 'risk', arrow: true },
      { id: 'e4', from: 'imp', to: 'risk', arrow: true },
    ],
    steps: [
      { show: ['threat'], caption: 'A threat is something that could cause harm, such as a criminal, a mistake or a flood.' },
      { show: ['vuln', 'e1'], caption: 'A vulnerability is a weakness that a threat could take advantage of.' },
      { show: ['asset', 'e2'], caption: 'An asset is anything of value worth protecting: data, systems, people, money, reputation.' },
      { show: ['like'], caption: 'Likelihood: how probable it is that a threat will actually cause the event.' },
      { show: ['imp'], caption: 'Impact: how much harm results if it happens, in money, trust, legal trouble or safety.' },
      { show: ['risk', 'e3', 'e4'], caption: 'Together they make the risk: how likely a harmful event is, combined with how much it would hurt.' },
    ],
  }],
  ['treat', {
    title: 'Four responses to a risk: mitigate, avoid, transfer, accept',
    viewBox: [420, 176],
    nodes: [
      { id: 'one', x: 210, y: 30, w: 168, h: 44, label: 'One risk', sub: 'pick a response, name an owner', tone: 'ink', shape: 'pill' },
      { id: 'mit', x: 57, y: 134, w: 96, h: 62, label: 'Mitigate', sub: 'add controls', tone: 'green' },
      { id: 'avo', x: 159, y: 134, w: 96, h: 62, label: 'Avoid', sub: 'stop the activity', tone: 'red' },
      { id: 'tra', x: 261, y: 134, w: 96, h: 62, label: 'Transfer', sub: 'insure or contract', tone: 'amber' },
      { id: 'acc', x: 363, y: 134, w: 96, h: 62, label: 'Accept', sub: 'owner signs off', tone: 'ink' },
    ],
    edges: [
      { id: 'e1', from: 'one', to: 'mit', arrow: true },
      { id: 'e2', from: 'one', to: 'avo', arrow: true },
      { id: 'e3', from: 'one', to: 'tra', arrow: true },
      { id: 'e4', from: 'one', to: 'acc', arrow: true },
    ],
    steps: [
      { show: ['one'], caption: 'Each risk in the register gets a chosen response and an owner.' },
      { show: ['mit', 'e1'], caption: 'Mitigate: add controls that lower the likelihood or the impact.' },
      { show: ['avo', 'e2'], caption: 'Avoid: stop the activity that creates the risk.' },
      { show: ['tra', 'e3'], caption: 'Transfer, or share: pass part of the risk to someone else, through insurance or a contract. Insurance can pay for a loss, but it can’t give back customers’ trust.' },
      { show: ['acc', 'e4'], caption: 'Accept: knowingly live with the risk because it’s within appetite, or fixing it costs more than it saves. It must be a documented decision by someone with authority.' },
    ],
  }],

  // ------------------------------------------------------------ Floor 3
  ['certchain', {
    title: 'Chain of trust: ISO and IEC publish the standard; an accreditation body such as NABCB accredits the certification body; the certification body audits Novaterra and issues the certificate',
    viewBox: [420, 172],
    nodes: [
      { id: 'iso', x: 262, y: 26, w: 176, h: 38, label: 'ISO and IEC', sub: 'publish the standard', tone: 'mute', dashed: true },
      { id: 'ab', x: 72, y: 112, w: 128, h: 62, label: 'Accreditation body', sub: 'e.g. NABCB', tone: 'amber' },
      { id: 'cb', x: 230, y: 112, w: 128, h: 62, label: 'Certification body', sub: 'audits you', tone: 'ink' },
      { id: 'org', x: 362, y: 112, w: 100, h: 62, label: 'Novaterra', sub: 'gets the certificate', tone: 'green' },
    ],
    edges: [
      { id: 'e0', from: 'iso', to: 'cb', dashed: true, tone: 'mute', arrow: true },
      { id: 'e1', from: 'cb', to: 'org', arrow: true, label: 'audits, certifies', lx: 300, ly: 160 },
      { id: 'e2', from: 'ab', to: 'cb', arrow: true, label: 'accredits', lx: 150, ly: 160 },
    ],
    steps: [
      { show: ['iso'], caption: 'ISO and IEC publish the standard, but ISO doesn’t certify anyone or issue certificates.' },
      { show: ['cb', 'org', 'e0', 'e1'], focus: 'cb', caption: 'An independent certification body audits Novaterra and issues the certificate.' },
      { show: ['ab', 'e2'], caption: 'An accreditation body checks that the certification body is competent and impartial. In India, that’s NABCB, part of the Quality Council of India.' },
      { show: [], focus: 'ab', caption: 'Since 1 January 2026, accreditation bodies cooperate worldwide through Global ACI. Accreditation isn’t compulsory, which is why customers write “accredited” into contracts.' },
    ],
  }],
  ['checkloop', {
    title: 'A loop: measure, internal audit, management review, improve, and back to measure',
    viewBox: [420, 170],
    nodes: [
      { id: 'm', x: 82, y: 40, w: 142, h: 46, label: 'Measure', tag: '9.1', tone: 'ink', shape: 'pill' },
      { id: 'ia', x: 338, y: 40, w: 142, h: 46, label: 'Internal audit', tag: '9.2', tone: 'ink', shape: 'pill' },
      { id: 'mr', x: 338, y: 128, w: 160, h: 46, label: 'Management review', tag: '9.3', tone: 'ink', shape: 'pill' },
      { id: 'imp', x: 82, y: 128, w: 142, h: 46, label: 'Improve', tag: '10', tone: 'green', shape: 'pill' },
    ],
    edges: [
      { id: 'e1', from: 'm', to: 'ia', arrow: true },
      { id: 'e2', from: 'ia', to: 'mr', arrow: true },
      { id: 'e3', from: 'mr', to: 'imp', arrow: true },
      { id: 'e4', from: 'imp', to: 'm', arrow: true, tone: 'green' },
    ],
    steps: [
      { show: ['m'], caption: 'Clause 9.1: decide what to measure and how.' },
      { show: ['ia', 'e1'], caption: 'Clause 9.2: run internal audits at planned intervals, with objective, impartial auditors. In practice, nobody audits their own work.' },
      { show: ['mr', 'e2'], caption: 'Clause 9.3: top management reviews the ISMS at planned intervals, looking at performance, audit results, feedback, risks and chances to improve.' },
      { show: ['imp', 'e3'], caption: 'Clause 10: deal with nonconformities and keep improving.' },
      { show: ['e4'], focus: 'm', caption: 'Then the loop starts again. Audits and reviews leave records, and a certification auditor checks both were planned and performed.' },
    ],
  }],
  ['stages', {
    title: 'Certification cycle: stage 1, stage 2, certification decision, surveillance audits in years one and two, recertification in year three',
    viewBox: [420, 140],
    nodes: [
      { id: 's1', x: 40, y: 64, w: 20, h: 20, label: 'Stage 1', sub: 'readiness', tone: 'amber', shape: 'dot' },
      { id: 's2', x: 108, y: 64, w: 20, h: 20, label: 'Stage 2', sub: 'implemented?', tone: 'amber', shape: 'dot' },
      { id: 'dec', x: 176, y: 64, w: 20, h: 20, label: 'Decision', sub: 'cycle starts', tone: 'green', shape: 'dot' },
      { id: 'y1', x: 244, y: 64, w: 20, h: 20, label: 'Year 1', sub: 'surveillance', tone: 'ink', shape: 'dot' },
      { id: 'y2', x: 312, y: 64, w: 20, h: 20, label: 'Year 2', sub: 'surveillance', tone: 'ink', shape: 'dot' },
      { id: 'y3', x: 380, y: 64, w: 20, h: 20, label: 'Year 3', sub: 'recertify', tone: 'ink', shape: 'dot' },
    ],
    edges: [
      { id: 'a1', from: 's1', to: 's2' },
      { id: 'a2', from: 's2', to: 'dec' },
      { id: 'a3', from: 'dec', to: 'y1' },
      { id: 'a4', from: 'y1', to: 'y2' },
      { id: 'a5', from: 'y2', to: 'y3' },
    ],
    steps: [
      { show: ['s1'], caption: 'Stage 1 checks readiness: documents, scope and context, and whether internal audits and management reviews were planned and done.' },
      { show: ['s2', 'a1'], caption: 'Stage 2 checks the ISMS is really implemented and effective against every requirement, usually at your premises.' },
      { show: ['dec', 'a2'], caption: 'After Stage 2, the certification body makes the certification decision.' },
      { show: ['y1', 'y2', 'a3', 'a4'], focus: 'y1', caption: 'Surveillance audits follow, at least once each calendar year.' },
      { show: ['y3', 'a5'], caption: 'In year three comes recertification: a certificate runs on a three-year cycle.' },
    ],
  }],

  // ------------------------------------------------------------ Floor 4
  ['rmf', {
    title: 'The seven RMF steps: Prepare, Categorize, Select, Implement, Assess, Authorize, Monitor, with monitoring feeding back',
    viewBox: [420, 176],
    nodes: [
      { id: 'p', x: 40, y: 46, w: 44, h: 44, label: 'Prepare', tag: '1', tone: 'green', shape: 'dot' },
      { id: 'c', x: 152, y: 46, w: 44, h: 44, label: 'Categorize', tag: '2', tone: 'ink', shape: 'dot' },
      { id: 's', x: 264, y: 46, w: 44, h: 44, label: 'Select', tag: '3', tone: 'ink', shape: 'dot' },
      { id: 'i', x: 376, y: 46, w: 44, h: 44, label: 'Implement', tag: '4', tone: 'ink', shape: 'dot' },
      { id: 'as', x: 320, y: 128, w: 44, h: 44, label: 'Assess', tag: '5', tone: 'ink', shape: 'dot', below: true },
      { id: 'au', x: 208, y: 128, w: 44, h: 44, label: 'Authorize', tag: '6', tone: 'amber', shape: 'dot', below: true },
      { id: 'mo', x: 96, y: 128, w: 44, h: 44, label: 'Monitor', tag: '7', tone: 'ink', shape: 'dot', below: true },
    ],
    edges: [
      { id: 'e1', from: 'p', to: 'c', arrow: true },
      { id: 'e2', from: 'c', to: 's', arrow: true },
      { id: 'e3', from: 's', to: 'i', arrow: true },
      { id: 'e4', from: 'i', to: 'as', arrow: true },
      { id: 'e5', from: 'as', to: 'au', arrow: true },
      { id: 'e6', from: 'au', to: 'mo', arrow: true },
      { id: 'e7', d: 'M 108 106 C 118 88, 130 78, 138 68', dashed: true, tone: 'green', arrow: true },
    ],
    steps: [
      { show: ['p'], caption: 'Prepare the organisation and the system. This step was added in Revision 2, in December 2018.' },
      { show: ['c', 'e1'], caption: 'Categorize the system, using FIPS 199.' },
      { show: ['s', 'e2'], caption: 'Select the controls: an SP 800-53B baseline, tailored.' },
      { show: ['i', 'e3'], caption: 'Implement the controls and document how.' },
      { show: ['as', 'e4'], caption: 'Assess whether the controls work.' },
      { show: ['au', 'e5'], caption: 'Authorize: a senior official decides whether the risk is acceptable.' },
      { show: ['mo', 'e6', 'e7'], caption: 'Monitor the controls and risks continuously. Monitoring feeds back into the earlier steps whenever things change.' },
    ],
  }],

  // ------------------------------------------------------------ Floor 5
  ['irmodel', {
    title: 'Two models: SP 800-61 Rev. 2’s four phases, and Rev. 3 mapping incident response onto the CSF functions',
    viewBox: [420, 186],
    nodes: [
      { id: 'h2', x: 100, y: 14, w: 120, h: 16, label: 'Rev. 2 (2012)', tone: 'mute', shape: 'text' },
      { id: 'prep', x: 100, y: 42, w: 182, h: 28, label: 'Preparation', tone: 'amber', shape: 'pill' },
      { id: 'det', x: 100, y: 82, w: 182, h: 28, label: 'Detection and Analysis', tone: 'red', shape: 'pill' },
      { id: 'con', x: 100, y: 122, w: 182, h: 28, label: 'Contain, Eradicate, Recover', tone: 'red', shape: 'pill' },
      { id: 'post', x: 100, y: 162, w: 182, h: 28, label: 'Post-Incident Activity', tone: 'amber', shape: 'pill' },
      { id: 'h3', x: 318, y: 14, w: 120, h: 16, label: 'Rev. 3 (2025)', tone: 'mute', shape: 'text' },
      { id: 'gip', x: 318, y: 66, w: 190, h: 58, label: 'Govern, Identify, Protect', sub: 'preparation + lessons learned', tone: 'amber' },
      { id: 'drr', x: 318, y: 142, w: 190, h: 58, label: 'Detect, Respond, Recover', sub: 'the incident itself', tone: 'red' },
    ],
    edges: [
      { id: 'a1', from: 'prep', to: 'det', arrow: true },
      { id: 'a2', from: 'det', to: 'con', arrow: true },
      { id: 'a3', from: 'con', to: 'post', arrow: true },
    ],
    steps: [
      { show: ['h2', 'prep', 'det', 'con', 'post', 'a1', 'a2', 'a3'], focus: 'prep', caption: 'For years, NIST SP 800-61 Revision 2 described a four-phase cycle: Preparation; Detection and Analysis; Containment, Eradication and Recovery; and Post-Incident Activity.' },
      { show: ['h3', 'gip'], caption: 'Revision 3 (April 2025) builds on the CSF 2.0 functions. Govern, Identify and Protect cover preparation and lessons learned (the amber phases).' },
      { show: ['drr'], caption: 'Detect, Respond and Recover cover the incident itself (the red phases).' },
      { show: [], focus: 'gip', caption: 'The point: incident response is part of everyday cybersecurity risk management. NIST says organisations can still use whichever model suits them best.' },
    ],
  }],
  ['containment', {
    title: 'Contain, then eradicate, then recover',
    viewBox: [420, 132],
    nodes: [
      { id: 'con', x: 70, y: 56, w: 124, h: 70, label: 'Contain', sub: 'stop the spread', tone: 'red' },
      { id: 'era', x: 210, y: 56, w: 124, h: 70, label: 'Eradicate', sub: 'remove the attacker', tone: 'amber' },
      { id: 'rec', x: 350, y: 56, w: 124, h: 70, label: 'Recover', sub: 'restore service', tone: 'green' },
    ],
    edges: [
      { id: 'e1', from: 'con', to: 'era', arrow: true },
      { id: 'e2', from: 'era', to: 'rec', arrow: true },
    ],
    steps: [
      { show: ['con'], caption: 'Contain: isolate infected machines (keep them on so evidence survives), block the attacker’s addresses and cut off their live access.' },
      { show: ['era', 'e1'], caption: 'Eradicate: delete the malware, disable or reset breached accounts and credentials, and close every way in.' },
      { show: ['rec', 'e2'], caption: 'Recover: rebuild or restore from known-clean backups, patch, and watch closely in case they come back.' },
    ],
  }],
  ['lessons', {
    title: 'Lessons learned loop: review, decide, update, practise, then measure and review again',
    viewBox: [420, 150],
    nodes: [
      { id: 'rev', x: 54, y: 56, w: 96, h: 56, label: 'Review', sub: 'soon after', tone: 'green', shape: 'pill' },
      { id: 'dec', x: 158, y: 56, w: 96, h: 56, label: 'Decide', sub: 'what changes', tone: 'ink', shape: 'pill' },
      { id: 'upd', x: 262, y: 56, w: 96, h: 56, label: 'Update', sub: 'risks, playbooks', tone: 'ink', shape: 'pill' },
      { id: 'pra', x: 366, y: 56, w: 96, h: 56, label: 'Practise', sub: 'tabletop', tone: 'ink', shape: 'pill' },
    ],
    edges: [
      { id: 'e1', from: 'rev', to: 'dec', arrow: true },
      { id: 'e2', from: 'dec', to: 'upd', arrow: true },
      { id: 'e3', from: 'upd', to: 'pra', arrow: true },
      { id: 'e4', d: 'M366 88 C 340 136, 80 136, 54 88', dashed: true, tone: 'green', arrow: true, label: 'measure: time to detect, contain, recover', lx: 210, ly: 144 },
    ],
    steps: [
      { show: ['rev'], caption: 'Soon after an incident, review what happened and when, what worked and what didn’t. Many teams keep it blameless.' },
      { show: ['dec', 'e1'], caption: 'Decide what will change.' },
      { show: ['upd', 'e2'], caption: 'Update the risk register, controls, playbooks and training, and track those actions to done.' },
      { show: ['pra', 'e3'], caption: 'Practise with tabletop exercises, regularly and after big changes.' },
      { show: ['e4'], focus: 'rev', caption: 'Measure how long it took to detect, contain and recover. Shorter times after each exercise show real improvement.' },
    ],
  }],
]

export const FLOWS: Partial<Record<VisualId, FlowSpec>> = Object.fromEntries(FLOWS_LIST)
