/* End-of-floor exams. Each attempt draws a set number of questions per topic from the pool,
   so a retake is never the same paper twice.

   Every answer here restates a fact already taught (and source-checked) on the floor, or a
   rule checked against the source listed with the question. Sources are ids in sources.ts.
   The exam is a learning check inside a game: it is not an ISO, IEC or accredited exam. */

import type { MultiQ, SingleQ } from './types'

export interface ExamQ { id: string; topic: string; q: SingleQ | MultiQ }

export interface Exam {
  id: string
  floor: number
  /** world index whose lessons and boss unlock the exam */
  world: number
  title: string
  short: string
  minutes: number
  passPct: number
  topics: { id: string; name: string; draw: number }[]
  pool: ExamQ[]
}

const single = (prompt: string, options: string[], answer: number, explain: string, sources: string[]): SingleQ =>
  ({ type: 'single', prompt, options, answer, explain, sources })
const multi = (prompt: string, options: string[], answers: number[], explain: string, sources: string[]): MultiQ =>
  ({ type: 'multi', prompt, options, answers, explain, sources })

export const ISO27001_EXAM: Exam = {
  id: 'iso27001',
  floor: 3,
  world: 2,
  title: 'ISO/IEC 27001 Essentials exam',
  short: 'ISO/IEC 27001 Essentials',
  minutes: 30,
  passPct: 85,
  topics: [
    { id: 'certs', name: 'Certification and accreditation', draw: 2 },
    { id: 'clauses', name: 'Clauses 4 to 10', draw: 3 },
    { id: 'context', name: 'Context, scope and leadership', draw: 2 },
    { id: 'annexa', name: 'Annex A controls', draw: 3 },
    { id: 'soa', name: 'Statement of Applicability', draw: 2 },
    { id: 'evidence', name: 'Documented information and evidence', draw: 2 },
    { id: 'check', name: 'Internal audit, review and improvement', draw: 3 },
    { id: 'audit', name: 'Certification audits and findings', draw: 3 },
  ],
  pool: [
    // ---- certification and accreditation
    { id: 'c1', topic: 'certs', q: single('Who issues an ISO/IEC 27001 certificate to a company?',
      ['ISO, the organisation that publishes the standard', 'An independent certification body that audits the company', 'The national accreditation body', 'The company’s own internal auditor'], 1,
      'ISO publishes the standard but doesn’t certify anyone or issue certificates. Independent certification bodies audit the ISMS and issue the certificate.', ['iso-certification']) },
    { id: 'c2', topic: 'certs', q: single('What does it mean when a certificate comes from an accredited certification body?',
      ['ISO itself has approved the company', 'An accreditation body has checked that the certification body is competent and impartial', 'The company can no longer be breached', 'The certificate never expires'], 1,
      'Accreditation bodies check the certification bodies, not the companies. It tells you the body that audited the company was itself checked for competence and impartiality.', ['iso-certification', 'nabcb']) },
    { id: 'c3', topic: 'certs', q: single('In India, which body accredits the certification bodies that certify ISMSs against ISO/IEC 27001?',
      ['CERT-In', 'NABCB, part of the Quality Council of India', 'The Reserve Bank of India', 'MeitY'], 1,
      'The National Accreditation Board for Certification Bodies (NABCB), part of the Quality Council of India, accredits certification bodies in India, including for ISMS certification.', ['nabcb']) },
    { id: 'c4', topic: 'certs', q: single('A website offers an “ISO 27001 certificate” in seven days for a fee, with no audit. What is wrong with it?',
      ['Nothing, as long as the price is fair', 'A certificate is only meaningful if a certification body has audited the ISMS, so this proves nothing', 'Only ISO is allowed to issue certificates that fast', 'Certificates must be issued by the government'], 1,
      'Certification means an independent certification body has audited the ISMS against the standard. A certificate bought without an audit says nothing about your security. Accredited certificates can be checked in IAF CertSearch or with the accreditation body.', ['iso-certification']) },
    { id: 'c5', topic: 'certs', q: single('Since 1 January 2026, which organisation has taken over the roles of IAF and ILAC?',
      ['Global Accreditation Cooperation Incorporated (Global ACI)', 'ENISA', 'NIST', 'The ISO Central Secretariat'], 0,
      'Global ACI began operating on 1 January 2026 and took over the roles of the International Accreditation Forum (IAF) and the International Laboratory Accreditation Cooperation (ILAC).', ['global-aci']) },

    // ---- clauses 4 to 10
    { id: 'k1', topic: 'clauses', q: single('Which part of ISO/IEC 27001 holds the requirements that every ISMS must meet to claim conformity?',
      ['Clauses 0 to 3', 'Clauses 4 to 10', 'Annex A only', 'The bibliography'], 1,
      'Clauses 4 to 10 are the requirements for running the ISMS. Clauses 0 to 3 set the scene (introduction, scope, references, terms), and Annex A is a reference list of controls.', ['iso-27001-toc']) },
    { id: 'k2', topic: 'clauses', q: single('Kabir wants to leave out internal audits (clause 9.2) and still say the ISMS conforms to ISO/IEC 27001. Can he?',
      ['Yes, if he notes it in the Statement of Applicability', 'Yes, small companies may skip it', 'No: excluding any requirement in clauses 4 to 10 isn’t acceptable when claiming conformity', 'Only if the certification body agrees'], 2,
      'The standard itself says that excluding any of the requirements in clauses 4 to 10 isn’t acceptable when claiming conformity. Only Annex A controls can be excluded, with a justification in the SoA.', ['iso-27001-toc']) },
    { id: 'k3', topic: 'clauses', q: single('Which clause covers resources, competence, awareness, communication and documented information?',
      ['Clause 5, Leadership', 'Clause 7, Support', 'Clause 8, Operation', 'Clause 10, Improvement'], 1,
      'Clause 7, Support, covers resources (7.1), competence (7.2), awareness (7.3), communication (7.4) and documented information (7.5).', ['iso-27001-toc']) },
    { id: 'k4', topic: 'clauses', q: single('Which clause was added in the 2022 edition of ISO/IEC 27001?',
      ['6.3 Planning of changes', '9.2 Internal audit', '5.2 Policy', '4.3 Determining the scope'], 0,
      'Clause 6.3, Planning of changes, is new in 2022: changes to the ISMS must be carried out in a planned way. The others were already in the 2013 edition.', ['anab-27001-changes']) },
    { id: 'k5', topic: 'clauses', q: single('What is clause 8, Operation, mainly about?',
      ['Carrying out the plans, including risk assessment and risk treatment', 'Writing the information security policy', 'Choosing the internal auditors', 'Reviewing the ISMS at board level'], 0,
      'Clause 8 is where the plans are put into action: operational planning and control (8.1), information security risk assessment (8.2) and risk treatment (8.3).', ['iso-27001-toc']) },
    { id: 'k6', topic: 'clauses', q: single('Which clause is the ISMS checking itself: measuring, auditing and management review?',
      ['Clause 6, Planning', 'Clause 7, Support', 'Clause 9, Performance evaluation', 'Clause 10, Improvement'], 2,
      'Clause 9, Performance evaluation: monitoring and measurement (9.1), internal audit (9.2) and management review (9.3).', ['iso-27001-toc']) },

    // ---- context, scope and leadership
    { id: 's1', topic: 'context', q: single('Since Amendment 1 (2024), what must an organisation determine under clause 4.1?',
      ['Whether climate change is a relevant issue', 'Its carbon footprint in tonnes', 'A date for reaching net zero', 'How much it spends on energy'], 0,
      'Amendment 1:2024 added that the organisation shall determine whether climate change is a relevant issue. It doesn’t require carbon figures or targets.', ['iso-27001-amd1', 'tuv-amd1']) },
    { id: 's2', topic: 'context', q: multi('When deciding the ISMS scope, what must be considered?',
      ['Internal and external issues', 'Requirements of interested parties', 'Interfaces and dependencies with activities done by others', 'The colour scheme of the office'], [0, 1, 2],
      'Clause 4.3 says to consider the issues from 4.1, the requirements from 4.2, and the interfaces and dependencies between your activities and those done by other organisations, such as a cloud provider.', ['advisera-4-3']) },
    { id: 's3', topic: 'context', q: single('Under clause 5, who must demonstrate leadership and commitment for the ISMS?',
      ['Top management', 'The newest member of the security team', 'The certification body’s auditor', 'The cloud provider'], 0,
      'Clause 5 puts this on top management: making sure the policy and objectives are set and resources are available (5.1), and that roles and responsibilities are assigned (5.3).', ['iso-27001-toc']) },
    { id: 's4', topic: 'context', q: single('Why should the ISMS scope be written carefully with customers in mind?',
      ['The scope of certification appears on the certificate, so customers can see what it covers', 'Customers never see it', 'The scope sets the product’s price', 'ISO publishes every scope online'], 0,
      'Certification documents must identify the scope of certification. A scope that quietly leaves out the service customers rely on will be noticed.', ['iso-17021-1', 'advisera-4-3']) },

    // ---- Annex A
    { id: 'a1', topic: 'annexa', q: single('How many controls does Annex A of ISO/IEC 27001:2022 list?',
      ['114', '93', '35', '133'], 1,
      'The 2022 edition lists 93 controls. The 2013 edition had 114; many were merged and 11 are new.', ['levelblue-27002', 'anab-27001-changes']) },
    { id: 'a2', topic: 'annexa', q: single('What are the four themes that Annex A controls are grouped into?',
      ['Organisational, people, physical and technological', 'Identify, protect, detect and respond', 'Plan, do, check and act', 'Confidentiality, integrity, availability and privacy'], 0,
      'The 93 controls sit in four themes: organisational (37), people (8), physical (14) and technological (34).', ['levelblue-27002']) },
    { id: 'a3', topic: 'annexa', q: single('Which Annex A theme has the most controls?',
      ['Organisational', 'People', 'Physical', 'Technological'], 0,
      'Organisational has 37 controls, technological 34, physical 14 and people 8.', ['levelblue-27002']) },
    { id: 'a4', topic: 'annexa', q: multi('Which of these are new controls in the 2022 edition?',
      ['Threat intelligence', 'Data masking', 'Web filtering', 'Policies for information security'], [0, 1, 2],
      'Threat intelligence (5.7), data masking (8.11) and web filtering (8.23) are among the 11 new controls. Policies for information security already existed in 2013.', ['anab-27001-changes', 'ey-27002']) },
    { id: 'a5', topic: 'annexa', q: single('Does a certified ISMS have to implement every Annex A control?',
      ['Yes, all 93', 'No: controls are chosen to treat the risks, compared against Annex A, and any excluded control is justified in the SoA', 'Only the technological ones', 'Only the ones the auditor asks about'], 1,
      'You choose controls to treat your risks, then compare against Annex A so nothing necessary is missed. The SoA justifies each inclusion and any exclusion.', ['dqs-27001-2022', 'advisera-soa']) },
    { id: 'a6', topic: 'annexa', q: single('Can an ISMS use controls that aren’t in Annex A?',
      ['Yes: Annex A isn’t exhaustive, and controls can come from other sources', 'No, only Annex A controls are allowed', 'Only with written permission from ISO', 'Only for physical security'], 0,
      'Annex A is a reference list, not a complete catalogue. Controls can also come from other sources, such as other frameworks or your own design.', ['dqs-27001-2022']) },

    // ---- Statement of Applicability
    { id: 'p1', topic: 'soa', q: multi('What must the Statement of Applicability contain?',
      ['The necessary controls', 'Why each one is included', 'Whether each one is implemented', 'Why any Annex A control is excluded', 'The cost of each control'], [0, 1, 2, 3],
      'Clause 6.1.3 d) lists four things: the necessary controls, the justification for including them, whether they’re implemented, and the justification for excluding any Annex A control. Cost isn’t required.', ['advisera-soa']) },
    { id: 'p2', topic: 'soa', q: single('Which exclusion is most likely to hold up in an audit?',
      ['“We don’t like this control.”', '“No software development is done in-house or outsourced, confirmed against the supplier list.”', '“Too expensive this year.”', '“The auditor won’t check this one.”'], 1,
      'A good exclusion is a fact the auditor can check. Preferences, budgets and hopes aren’t justifications.', ['advisera-soa']) },
    { id: 'p3', topic: 'soa', q: single('A control has been approved but isn’t in place yet. What should the SoA record?',
      ['“Implemented”, so the SoA looks complete', 'That it isn’t implemented yet, for example “planned” with a target date', 'Remove the control from the SoA', 'Mark it as excluded'], 1,
      'The SoA must say whether each control is implemented. Recording it honestly as planned, with a date, is normal. Claiming it’s implemented when it isn’t is a finding waiting to happen.', ['advisera-soa']) },

    // ---- documented information and evidence
    { id: 'e1', topic: 'evidence', q: single('Which of these is a record rather than a document?',
      ['The information security policy', 'A signed quarterly access review', 'The ISMS scope statement', 'The incident response procedure'], 1,
      'Documents say what should happen; records prove what did happen. A signed access review is a record. ISO/IEC 27001 calls both “documented information”.', ['advisera-mandatory']) },
    { id: 'e2', topic: 'evidence', q: single('Clause 7.5 asks you to control documented information. Which of these is part of that?',
      ['Make sure it’s identified, reviewed and approved, available where needed, and protected', 'Print a paper copy of everything', 'Keep it only in personal email', 'Let anyone edit it so it stays current'], 0,
      'Clause 7.5 covers identifying and approving documented information, keeping it available and suitable where it’s needed, and protecting it.', ['iso-27001-toc', 'advisera-mandatory']) },
    { id: 'e3', topic: 'evidence', q: single('Which is the strongest evidence that the second-quarter access reviews happened?',
      ['The manager says “we always do them”', 'A screenshot of the user list taken today', 'Dated, signed records of each review in that quarter, showing who reviewed what', 'The policy that says reviews happen every quarter'], 2,
      'Strong evidence is specific, dated, attributable and covers the period being checked. A statement isn’t a record, today’s screenshot doesn’t prove last quarter, and a policy only says what should happen.', ['advisera-mandatory']) },

    // ---- internal audit, review and improvement
    { id: 'i1', topic: 'check', q: single('Who should carry out the internal audit of the finance team’s access process?',
      ['The finance manager who runs the process', 'Someone independent of the process, such as an auditor from another team', 'No one: internal audits are optional', 'The software vendor'], 1,
      'Clause 9.2 requires auditors to be chosen so the audit is objective and impartial. In practice, nobody audits their own work.', ['schellman-27001']) },
    { id: 'i2', topic: 'check', q: single('An ex-employee’s account is still active. Which response is a corrective action rather than a correction?',
      ['Disable the account today', 'Link HR leaving dates to automatic account removal so it can’t happen again', 'Delete the employee’s HR record', 'Email the ex-employee to stop logging in'], 1,
      'A correction fixes this instance; a corrective action removes the cause so it doesn’t recur. Clause 10.2 asks for both where needed, then a check that the action worked.', ['hightable-10-2']) },
    { id: 'i3', topic: 'check', q: multi('Which of these are inputs to the management review in clause 9.3?',
      ['Status of actions from previous reviews', 'Changes in external and internal issues', 'Feedback from interested parties', 'Results of risk assessment and status of the risk treatment plan', 'The CEO’s holiday plans'], [0, 1, 2, 3],
      'The management review looks at previous actions, changes in issues and requirements, performance, feedback from interested parties, risk assessment results and the risk treatment plan, and opportunities to improve.', ['hightable-9-3']) },
    { id: 'i4', topic: 'check', q: single('After taking corrective action for a nonconformity, what does clause 10.2 ask you to do next?',
      ['Nothing more', 'Review whether the corrective action was effective', 'Report it to ISO', 'Wait for the next certification audit'], 1,
      'Clause 10.2 steps: react to the nonconformity, evaluate the need to remove its cause, implement the action, review its effectiveness, and change the ISMS if necessary.', ['hightable-10-2']) },

    // ---- certification audits and findings
    { id: 'u1', topic: 'audit', q: single('What does a Stage 1 audit mainly check?',
      ['Readiness: documented information, scope and context, and whether internal audits and management reviews are planned and done', 'That every control has worked for a full year', 'The company’s revenue and profit', 'Physical security only'], 0,
      'Stage 1 checks readiness for Stage 2. Stage 2 then checks that the ISMS is implemented and effective.', ['iso-17021-1']) },
    { id: 'u2', topic: 'audit', q: single('What makes a nonconformity “major”?',
      ['It affects the management system’s ability to achieve its intended results', 'It contains a spelling mistake', 'It was raised by a senior auditor', 'It is an opportunity for improvement'], 0,
      'ISO/IEC 17021-1 defines a major nonconformity as one that affects the capability of the management system to achieve the intended results. A minor one doesn’t.', ['iso-17021-1']) },
    { id: 'u3', topic: 'audit', q: single('Stage 2 finds one major nonconformity. What must happen before the company can be certified?',
      ['Nothing: certification goes ahead', 'The certification body reviews, accepts and verifies the correction and corrective action', 'The company pays a fine to the accreditation body', 'ISO is notified and decides'], 1,
      'Before a certification decision, the certification body must have reviewed, accepted and verified the correction and corrective actions for any major nonconformity.', ['iso-17021-1']) },
    { id: 'u4', topic: 'audit', q: single('The fix for a major nonconformity can’t be verified within six months after the last day of Stage 2. What happens?',
      ['The certificate is issued anyway', 'Another Stage 2 audit is needed before certification is recommended', 'The company is barred for three years', 'The audit is downgraded to Stage 1'], 1,
      'ISO/IEC 17021-1 says that if the certification body can’t verify the correction and corrective action within six months after the last day of Stage 2, it must conduct another Stage 2 before recommending certification.', ['iso-17021-1']) },
    { id: 'u5', topic: 'audit', q: single('After certification, how often must surveillance audits take place?',
      ['At least once a calendar year (except in recertification years), with the first within 12 months of the certification decision', 'Every five years', 'Only after a security incident', 'Every month'], 0,
      'ISO/IEC 17021-1: surveillance audits at least once a calendar year except in recertification years, and the first no more than 12 months from the certification decision date.', ['iso-17021-1']) },
    { id: 'u6', topic: 'audit', q: single('How long is a certification cycle?',
      ['Three years from the certification decision, with a recertification audit in the third year before the certificate expires', 'One year', 'Ten years', 'It never ends once granted'], 0,
      'The first three-year certification cycle begins with the certification decision, and the audit programme includes a recertification audit in the third year, before certification expires.', ['iso-17021-1']) },
    { id: 'u7', topic: 'audit', q: single('What is an opportunity for improvement?',
      ['A note on where something could work better, with no requirement broken. It isn’t a nonconformity.', 'Another name for a minor nonconformity', 'A major nonconformity that was fixed', 'A fine for poor security'], 0,
      'An opportunity for improvement points out where something could work better without any requirement being broken, so it isn’t a nonconformity.', ['ea-findings']) },
  ],
}

export const EXAMS: Exam[] = [ISO27001_EXAM]
export const EXAM_BY_ID: Record<string, Exam> = Object.fromEntries(EXAMS.map((e) => [e.id, e]))

/** Draws one paper: the set number of questions from each topic, shuffled. */
export function drawPaper(exam: Exam, rnd = Math.random): ExamQ[] {
  const shuffle = <T,>(a: T[]) => {
    const b = a.slice()
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
    return b
  }
  return shuffle(exam.topics.flatMap((t) => shuffle(exam.pool.filter((q) => q.topic === t.id)).slice(0, t.draw)))
}

export const paperSize = (exam: Exam) => exam.topics.reduce((a, t) => a + t.draw, 0)
export const passMark = (exam: Exam) => Math.ceil((paperSize(exam) * exam.passPct) / 100)
