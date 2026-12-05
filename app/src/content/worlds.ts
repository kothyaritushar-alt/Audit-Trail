import type { Lesson, World } from './types'
import { W0 } from './world0'
import { W1 } from './world1'
import { W2 } from './world2'
import { W3 } from './world3'
import { W4 } from './world4'
import { PRO_FLOORS } from './pro'

export const LESSONS: Lesson[] = [...W0, ...W1, ...W2, ...W3, ...W4, ...PRO_FLOORS.flatMap((f) => f.lessons)]
export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(LESSONS.map((l) => [l.id, l]))

/** Floor index in the tower = world index (0 = Floor 1). */
export const WORLDS: World[] = [
  { floor: 1, title: 'Day Zero', tagline: 'The morning after the breach', topics: 'What GRC is, the CIA triad, policies and controls', lessons: W0.map((l) => l.id), open: true },
  { floor: 2, title: 'The Risk Engine', tagline: 'Launch in 14 days, or not?', topics: 'Risk assessment, heat maps, ALE, FAIR, appetite, the risk register, risk responses', lessons: W1.map((l) => l.id), boss: 'b1-launch', open: true },
  { floor: 3, title: 'The Certification Siege', tagline: 'Six months to ISO certification', topics: 'ISO/IEC 27001:2022 clauses 4–10, Annex A, Statement of Applicability, evidence, internal audit, certification audits', lessons: W2.map((l) => l.id), boss: 'b2-stage2', open: true },
  { floor: 4, title: 'The Federal Grid', tagline: 'A US client asks for NIST', topics: 'NIST CSF 2.0 functions, core, profiles and tiers, SP 800-53 and its baselines, FIPS 199, the Risk Management Framework, crosswalks', lessons: W3.map((l) => l.id), boss: 'b3-ato', open: true },
  { floor: 5, title: 'The Six-Hour Clock', tagline: '1:20 a.m., the timer starts', topics: 'Incident response, CERT-In Directions, breach notification across laws', lessons: W4.map((l) => l.id), boss: 'b4-clock', open: true },
  { floor: 6, title: 'Bharat Data Vault', tagline: 'A consumer app for India', topics: 'DPDP Act 2023 and Rules 2025, RBI and SEBI cyber frameworks', lessons: [], open: false },
  { floor: 7, title: 'Borderless', tagline: 'Expanding to Europe', topics: 'GDPR, DPIAs, privacy by design, cross-border transfers', lessons: [], open: false },
  { floor: 8, title: 'The Hospital Contract', tagline: 'A US health client', topics: 'HIPAA Privacy, Security and Breach Notification Rules', lessons: [], open: false },
  { floor: 9, title: 'The Payment Gateway', tagline: 'Cards go live', topics: 'PCI DSS v4.0.1: scoping, requirements, SAQ vs RoC', lessons: [], open: false },
  { floor: 10, title: 'Chain of Trust', tagline: 'A vendor gets breached', topics: 'Third-party risk, SOC 2, business continuity', lessons: [], open: false },
  { floor: 11, title: 'The Auditor’s Gauntlet', tagline: 'Face the external auditor', topics: 'Audit evidence, sampling, ITGCs, COBIT, the Three Lines Model', lessons: [], open: false },
  { floor: 12, title: 'The Machine Mind', tagline: 'ARIA goes rogue', topics: 'NIST AI RMF, ISO/IEC 42001, EU AI Act, OWASP Top 10 for LLM apps', lessons: [], open: false },
  { floor: 13, title: 'The Boardroom', tagline: 'Report to the board', topics: 'KRIs, board reporting, control crosswalks, compliance as code', lessons: [], open: false },
]

// Pro floors (only in the Pro edition): fill in their lessons and boss and open them.
// They're open to founders straight away; Floors 1 to 5 help but aren't required.
for (const f of PRO_FLOORS) {
  const w = WORLDS[f.world]
  if (!w) continue
  w.lessons = f.lessons.map((l) => l.id)
  w.boss = f.boss?.id
  w.open = true
  w.pro = true
}

export const ALL_QUESTION_IDS: string[] = LESSONS.flatMap((l) => l.beats.filter((b) => b.kind === 'question').map((b) => b.id))
