/* End-of-floor exams. Each attempt draws a set number of questions per topic from the pool,
   so a retake is never the same paper twice.

   Every answer here restates a fact already taught (and source-checked) on the floor, or a
   rule checked against the source listed with the question. Sources are ids in sources.ts.
   The exam is a learning check inside a game: it is not an ISO, IEC or accredited exam. */

import type { MultiQ, SingleQ } from './types'
import { PRO_EXAMS } from './pro'

export interface ExamQ {
  id: string
  topic: string
  q: SingleQ | MultiQ
  /** set on a drawn paper: order[i] is the pool index of the option shown in position i */
  order?: number[]
}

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

export const NIST_EXAM: Exam = {
  id: 'nist',
  floor: 4,
  world: 3,
  title: 'NIST Frameworks Essentials exam',
  short: 'NIST Frameworks Essentials',
  minutes: 30,
  passPct: 85,
  topics: [
    { id: 'nist', name: 'NIST and the CSF 2.0', draw: 3 },
    { id: 'core', name: 'Functions, categories and Govern', draw: 3 },
    { id: 'profiles', name: 'Profiles and Tiers', draw: 3 },
    { id: 'controls', name: 'SP 800-53 controls and baselines', draw: 3 },
    { id: 'fips', name: 'FIPS 199 and the high-water mark', draw: 3 },
    { id: 'rmf', name: 'The Risk Management Framework', draw: 3 },
    { id: 'cross', name: 'Crosswalks', draw: 2 },
  ],
  pool: [
    { id: 'n1', topic: 'nist', q: single('What kind of organisation is NIST?',
      ['A non-regulatory US federal agency whose publications are free', 'An international standards body that sells its standards', 'A US regulator that fines companies', 'A certification body'], 0,
      'NIST, the National Institute of Standards and Technology, is a non-regulatory agency of the US Department of Commerce. Its publications are free to download.', ['nist-about']) },
    { id: 'n2', topic: 'nist', q: single('Who has to use the NIST CSF 2.0?',
      ['It’s voluntary for most organisations, though US federal agencies must use it', 'Every company in the world, by law', 'Only banks', 'Only companies NIST has certified'], 0,
      'The CSF is voluntary for most organisations. US federal agencies are required to use it.', ['nist-csf-2', 'nist-csf-faq']) },
    { id: 'n3', topic: 'nist', q: single('Can a company be certified against the NIST CSF by NIST?',
      ['No: NIST doesn’t certify organisations against the CSF', 'Yes, NIST issues CSF certificates', 'Yes, after a NIST audit', 'Only US federal agencies can be certified'], 0,
      'NIST doesn’t certify anyone against the CSF. It’s a framework to manage cybersecurity risk, not a certification scheme.', ['nist-csf-faq']) },
    { id: 'n4', topic: 'nist', q: single('When was CSF 2.0 published?',
      ['26 February 2024', '25 October 2022', '12 February 2014', '1 January 2026'], 0,
      'NIST published CSF 2.0 on 26 February 2024. (12 February 2014 was version 1.0, and 25 October 2022 was ISO/IEC 27001:2022.)', ['nist-csf-release']) },
    { id: 'n5', topic: 'nist', q: single('What are the three main parts of CSF 2.0?',
      ['The Core, Organizational Profiles and Tiers', 'Plan, Do, Check and Act', 'Clauses, Annex A and the Statement of Applicability', 'Prepare, Assess and Authorize'], 0,
      'The Core holds the outcomes, Organizational Profiles describe where you are and where you want to be, and Tiers describe how rigorous your risk practices are.', ['nist-csf-2']) },
    { id: 'n6', topic: 'nist', q: single('Does the CSF tell you exactly how to achieve each outcome?',
      ['No: it describes outcomes to aim for, not how to achieve them', 'Yes, step by step', 'Yes, it names the products to buy', 'Only for the Protect function'], 0,
      'The CSF is outcome-based. Organisations choose how to reach each outcome; NIST’s online resources and other frameworks such as SP 800-53 help with the how.', ['nist-csf-2']) },

    { id: 'c1', topic: 'core', q: single('Which list gives the six CSF 2.0 Functions?',
      ['Govern, Identify, Protect, Detect, Respond, Recover', 'Identify, Protect, Detect, Respond, Recover, Report', 'Plan, Build, Run, Monitor, Fix, Improve', 'Govern, Risk, Compliance, Audit, Detect, Recover'], 0,
      'CSF 2.0 has six Functions: Govern, Identify, Protect, Detect, Respond and Recover.', ['nist-csf-2']) },
    { id: 'c2', topic: 'core', q: single('Which Function is new in CSF 2.0?',
      ['Govern', 'Identify', 'Detect', 'Recover'], 0,
      'Govern is new in 2.0. It sits at the centre of the CSF wheel and includes cybersecurity supply chain risk management.', ['nist-csf-2']) },
    { id: 'c3', topic: 'core', q: single('How many Categories and Subcategories does the CSF 2.0 Core have?',
      ['22 Categories and 106 Subcategories', '23 Categories and 108 Subcategories', '14 Categories and 114 Subcategories', '20 Categories and 93 Subcategories'], 0,
      'Six Functions break down into 22 Categories and 106 Subcategories.', ['nist-csf-2']) },
    { id: 'c4', topic: 'core', q: single('In the CSF identifier PR.AA-01, what does “PR” stand for?',
      ['The Protect Function', 'Profile', 'Privacy', 'Procedure'], 0,
      'Read CSF identifiers from left to right: Function (PR, Protect), Category (AA) and the outcome number (01).', ['nist-csf-2']) },
    { id: 'c5', topic: 'core', q: multi('Which of these are Categories in the Govern Function? Choose all that apply.',
      ['Organizational Context', 'Risk Management Strategy', 'Cybersecurity Supply Chain Risk Management', 'Asset Management'], [0, 1, 2],
      'Govern’s six Categories are Organizational Context; Risk Management Strategy; Roles, Responsibilities, and Authorities; Policy; Oversight; and Cybersecurity Supply Chain Risk Management. Asset Management belongs to Identify.', ['nist-csf-2']) },
    { id: 'c6', topic: 'core', q: single('Are the six Functions meant to be done one after another?',
      ['No: they aren’t a sequence. Four run continuously, and Respond and Recover stay ready for incidents', 'Yes, always in order from Govern to Recover', 'Yes, one Function per year', 'Only Govern runs continuously'], 0,
      'The Functions describe outcomes that run together. Govern, Identify, Protect and Detect are continuous; Respond and Recover kick in when an incident happens and are kept ready.', ['nist-csf-2']) },

    { id: 'p1', topic: 'profiles', q: single('What does a Target Profile describe?',
      ['The cybersecurity outcomes you want to reach', 'Your cybersecurity outcomes today', 'A list of products to buy', 'Your certification score'], 0,
      'A Current Profile is where you are today; a Target Profile is where you want to be.', ['nist-csf-2', 'nist-csf-profiles-qsg']) },
    { id: 'p2', topic: 'profiles', q: single('What do you do with the gap between your Current and Target Profiles?',
      ['Turn it into an action plan', 'Ignore it until an audit', 'Send it to NIST for approval', 'Use it to set your Tier automatically'], 0,
      'Comparing the two Profiles shows the gaps, and closing them becomes your prioritised action plan.', ['nist-csf-profiles-qsg']) },
    { id: 'p3', topic: 'profiles', q: single('What is a Community Profile?',
      ['A shared starting point for a sector or a common problem', 'A profile of your staff', 'A social network for security teams', 'A certificate from NIST'], 0,
      'Community Profiles are baselines written for a sector, technology or threat, which organisations can use as a starting point for their own Target Profile.', ['nist-csf-2', 'nist-csf-profiles-qsg']) },
    { id: 'p4', topic: 'profiles', q: single('Which list gives the four CSF Tiers in order?',
      ['Partial, Risk Informed, Repeatable, Adaptive', 'Initial, Managed, Defined, Optimizing', 'Low, Moderate, High, Critical', 'Basic, Standard, Advanced, Expert'], 0,
      'Tier 1 Partial, Tier 2 Risk Informed, Tier 3 Repeatable, Tier 4 Adaptive.', ['nist-csf-2', 'nist-csf-tiers-qsg']) },
    { id: 'p5', topic: 'profiles', q: single('At which Tier are risk practices formally approved, set as policy and applied consistently?',
      ['Tier 3, Repeatable', 'Tier 1, Partial', 'Tier 2, Risk Informed', 'Tier 4, Adaptive'], 0,
      'At Tier 2 practices are approved by management but may not be organisation-wide policy. Tier 3 makes them formal policy, applied consistently.', ['nist-csf-2', 'nist-csf-tiers-qsg']) },
    { id: 'p6', topic: 'profiles', q: single('How should an organisation choose the Tier it aims for?',
      ['By its risk, requirements and resources', 'Always Tier 4, the highest', 'Always Tier 1, to save money', 'NIST assigns it'], 0,
      'Tiers aren’t a race to Tier 4. Organisations pick the Tier that fits their risks, their legal and business requirements and the resources they have.', ['nist-csf-tiers-qsg']) },

    { id: 'k1', topic: 'controls', q: single('What is NIST SP 800-53 Revision 5?',
      ['A catalog of security and privacy controls', 'A law with fines', 'A certification scheme', 'An incident response guide'], 0,
      'SP 800-53 Rev. 5 is a catalog of security and privacy controls for information systems and organisations.', ['nist-sp800-53']) },
    { id: 'k2', topic: 'controls', q: single('How many control families does SP 800-53 Rev. 5 have?',
      ['20', '14', '18', '22'], 0,
      'The controls are grouped into 20 families, each with a two-letter ID, such as AC for Access Control and IR for Incident Response.', ['nist-sp800-53']) },
    { id: 'k3', topic: 'controls', q: single('What is AC-2(1)?',
      ['An enhancement of control AC-2', 'A separate control family', 'A baseline', 'A CSF Profile'], 0,
      'AC-2 is a control (Account Management); AC-2(1) adds an enhancement to it.', ['nist-sp800-53']) },
    { id: 'k4', topic: 'controls', q: single('What are the SP 800-53B baselines?',
      ['Starting sets of controls for Low, Moderate and High systems, plus a privacy baseline, that you tailor', 'Final lists that can never be changed', 'CSF Profiles for each sector', 'The FIPS 199 ratings'], 0,
      'Baselines are starting points. Organisations tailor them to the system and its risks.', ['nist-sp800-53b']) },
    { id: 'k5', topic: 'controls', q: single('For which systems is SP 800-53 mandatory?',
      ['US federal information systems (national security systems follow related CNSS rules)', 'Every company in India', 'All EU banks', 'None: it is always optional'], 0,
      'Its use is mandatory for US federal information systems, and many other organisations adopt it voluntarily.', ['nist-sp800-53']) },
    { id: 'k6', topic: 'controls', q: single('Which two-letter ID is the Incident Response family?',
      ['IR', 'IN', 'RE', 'IC'], 0,
      'IR is Incident Response, just as AC is Access Control.', ['nist-sp800-53']) },

    { id: 'f1', topic: 'fips', q: single('FIPS 199 asks you to rate the potential impact on which three security objectives?',
      ['Confidentiality, integrity and availability', 'Identify, protect and detect', 'People, process and technology', 'Risk, cost and time'], 0,
      'FIPS 199 rates the potential impact on confidentiality, integrity and availability as Low, Moderate or High.', ['fips-199']) },
    { id: 'f2', topic: 'fips', q: single('Under FIPS 199, what does a High impact rating mean?',
      ['A severe or catastrophic adverse effect', 'A limited adverse effect', 'A serious adverse effect', 'No adverse effect'], 0,
      'Low means a limited adverse effect, Moderate a serious one, and High a severe or catastrophic one.', ['fips-199']) },
    { id: 'f3', topic: 'fips', q: single('A system is rated Moderate for confidentiality, Low for integrity and High for availability. What is its overall level?',
      ['High', 'Moderate', 'Low', 'Moderate, the average'], 0,
      'Under the high-water mark (FIPS 200), the highest rating sets the system’s overall level.', ['fips-200']) },
    { id: 'f4', topic: 'fips', q: single('What does a Moderate impact rating mean under FIPS 199?',
      ['A serious adverse effect', 'A limited adverse effect', 'A severe or catastrophic adverse effect', 'No effect at all'], 0,
      'Moderate is a serious adverse effect on operations, assets or individuals.', ['fips-199']) },
    { id: 'f5', topic: 'fips', q: single('What does a system’s overall impact level decide?',
      ['Which SP 800-53B baseline it starts from', 'Its purchase price', 'Its CSF Tier', 'Which certification body audits it'], 0,
      'The overall level picks the starting baseline (Low, Moderate or High), which is then tailored.', ['fips-200', 'nist-sp800-53b']) },

    { id: 'r1', topic: 'rmf', q: single('Which list gives the seven RMF steps in order?',
      ['Prepare, Categorize, Select, Implement, Assess, Authorize, Monitor', 'Identify, Protect, Detect, Respond, Recover, Govern, Report', 'Plan, Do, Check, Act, Review, Approve, Retire', 'Categorize, Select, Implement, Assess, Authorize, Monitor, Retire'], 0,
      'NIST SP 800-37 Rev. 2 sets out seven steps: Prepare, Categorize, Select, Implement, Assess, Authorize and Monitor.', ['nist-sp800-37', 'nist-rmf-about']) },
    { id: 'r2', topic: 'rmf', q: single('Which RMF step was added in SP 800-37 Revision 2?',
      ['Prepare', 'Monitor', 'Assess', 'Select'], 0,
      'Revision 2 (December 2018) added the Prepare step, making seven steps.', ['nist-sp800-37']) },
    { id: 'r3', topic: 'rmf', q: single('Who decides whether a system’s remaining risk is acceptable, and accepts it?',
      ['The authorizing official', 'The control assessor', 'The system administrator', 'NIST'], 0,
      'In the Authorize step, a senior official, the authorizing official, decides whether the risk is acceptable and takes responsibility for it.', ['nist-rmf-about', 'nist-sp800-37-pdf']) },
    { id: 'r4', topic: 'rmf', q: single('Which three documents make up the authorization package?',
      ['System security plan, assessment report, and plan of action and milestones (POA&M)', 'Statement of Applicability, risk register and policy', 'CSF Profile, Tier and baseline', 'Contract, invoice and certificate'], 0,
      'The system security plan describes the system and its controls, the assessment report records what the assessor found, and the POA&M lists the open weaknesses.', ['nist-sp800-37-pdf']) },
    { id: 'r5', topic: 'rmf', q: single('What happens after a system is authorized?',
      ['Its controls and risks are monitored continuously', 'Nothing until the next audit', 'It is switched off', 'NIST certifies it'], 0,
      'Monitor is the last step and it never stops: controls and risks are watched continuously.', ['nist-rmf-about']) },
    { id: 'r6', topic: 'rmf', q: single('What does a plan of action and milestones (POA&M) list?',
      ['Weaknesses that are still open, with owners and dates', 'Every control that passed', 'The names of all staff', 'The project budget'], 0,
      'The POA&M tracks the weaknesses still to fix, who owns each one and when it’s due.', ['nist-sp800-37-pdf']) },

    { id: 'x1', topic: 'cross', q: single('What does a crosswalk between frameworks let you do?',
      ['Use one real control, with its evidence, to answer several frameworks', 'Skip collecting evidence', 'Treat all frameworks as the same', 'Avoid assessments'], 0,
      'Crosswalks map related requirements so one control can answer several frameworks at once.', ['nist-olir', 'nist-csf-2']) },
    { id: 'x2', topic: 'cross', q: single('A mapping links a CSF Subcategory to an ISO/IEC 27001 control. What does that tell you?',
      ['They cover related ground, not exactly the same thing: check the scope and keep evidence for each', 'They are identical', 'You can drop one of them', 'Auditors must accept it without checking'], 0,
      'Mappings show related coverage, not sameness. Check what each requirement actually asks and keep evidence for each.', ['nist-olir']) },
    { id: 'x3', topic: 'cross', q: single('Where does NIST publish mappings between the CSF and other documents?',
      ['The Online Informative References (OLIR) program', 'ISO’s website', 'CERT-In’s website', 'Inside FIPS 199'], 0,
      'NIST’s National Online Informative References (OLIR) program hosts mappings between NIST publications and other frameworks.', ['nist-olir']) },
  ],
}

export const IR_EXAM: Exam = {
  id: 'ir',
  floor: 5,
  world: 4,
  title: 'Incident Response Essentials exam',
  short: 'Incident Response Essentials',
  minutes: 30,
  passPct: 85,
  topics: [
    { id: 'basics', name: 'Events, incidents and triage', draw: 3 },
    { id: 'prep', name: 'Plans, roles and NIST’s models', draw: 2 },
    { id: 'cer', name: 'Contain, eradicate, recover', draw: 3 },
    { id: 'ransom', name: 'Ransomware decisions', draw: 2 },
    { id: 'evidence', name: 'Evidence and chain of custody', draw: 3 },
    { id: 'certin', name: 'CERT-In Directions', draw: 3 },
    { id: 'clocks', name: 'Breach notification clocks', draw: 2 },
    { id: 'after', name: 'Communication and lessons learned', draw: 2 },
  ],
  pool: [
    { id: 'b1', topic: 'basics', q: single('Which of these is an incident?',
      ['Something that actually or imminently puts the confidentiality, integrity or availability of information at risk without lawful authority, or breaks the law or security policy', 'Any login to any system', 'Any email that arrives', 'Any alert from a security tool'], 0,
      'An event is anything observable; an adverse event has a negative consequence; an incident actually or imminently jeopardises confidentiality, integrity or availability, or breaks the law or security policies.', ['nist-sp800-61r3-pdf', 'nist-sp800-61r2']) },
    { id: 'b2', topic: 'basics', q: single('Which is an event that is not, by itself, an incident?',
      ['A user logging in normally', 'Ransomware encrypting the file servers', 'Customer data copied out by an attacker', 'An attacker using a stolen password'], 0,
      'A normal login is an observable event with no negative consequence. The others put information or systems at risk.', ['nist-sp800-61r2']) },
    { id: 'b3', topic: 'basics', q: single('What is an adverse event?',
      ['An event with a negative consequence', 'Anything observable on a system', 'A breach already reported to a regulator', 'A planned change'], 0,
      'An adverse event is an event with a negative consequence. It becomes an incident if it jeopardises confidentiality, integrity or availability, or breaks law or policy.', ['nist-sp800-61r2']) },
    { id: 'b4', topic: 'basics', q: single('Which three questions does NIST’s classic incident guide use to triage an incident?',
      ['Functional impact, information impact and recoverability', 'Who, what and where', 'Cost, time and scope', 'Likelihood, impact and velocity'], 0,
      'What stops working (functional impact), was data stolen, changed or exposed (information impact), and how long and what resources to recover (recoverability).', ['nist-sp800-61r2']) },
    { id: 'b5', topic: 'basics', q: single('What does the severity from triage decide?',
      ['Who gets called in, and how fast', 'The name of the incident', 'Which law applies', 'Whether to keep logs'], 0,
      'The triage answers set the severity, and the severity decides who gets woken up and how quickly.', ['nist-sp800-61r2']) },
    { id: 'b6', topic: 'basics', q: single('Once an incident is declared, who should be in charge of the response?',
      ['One incident lead, often called the incident commander', 'Everyone, equally', 'Whoever spotted it first', 'The software vendor'], 0,
      'Declaring the incident and putting one incident lead in charge avoids confusion and duplicated or conflicting actions.', ['nist-sp800-61r3-pdf']) },

    { id: 'q1', topic: 'prep', q: single('What does an incident response playbook give responders?',
      ['Step-by-step actions for a particular type of incident', 'The authority to act', 'The list of all staff', 'The security budget'], 0,
      'The policy gives authority, the plan says how the organisation responds, playbooks give step-by-step actions, and people have defined roles.', ['nist-sp800-61r3-pdf', 'nist-sp800-61r2']) },
    { id: 'q2', topic: 'prep', q: single('Which document gives the incident response team its authority?',
      ['The incident response policy', 'A playbook', 'The lessons-learned report', 'The Statement of Applicability'], 0,
      'The policy is where management grants the team its authority; plans and playbooks build on it.', ['nist-sp800-61r2']) },
    { id: 'q3', topic: 'prep', q: single('Which list gives the phases of NIST’s classic incident response cycle (SP 800-61 Rev. 2)?',
      ['Preparation; Detection and Analysis; Containment, Eradication and Recovery; Post-Incident Activity', 'Identify, Protect, Detect, Respond', 'Plan, Do, Check, Act', 'Prepare, Categorize, Select, Authorize'], 0,
      'Rev. 2’s cycle has four phases: Preparation; Detection and Analysis; Containment, Eradication and Recovery; and Post-Incident Activity.', ['nist-sp800-61r2']) },
    { id: 'q4', topic: 'prep', q: single('What does SP 800-61 Revision 3 (April 2025) change?',
      ['It organises incident response around the six CSF 2.0 Functions', 'It removes containment', 'It covers only physical security', 'It replaces the CSF'], 0,
      'Rev. 3 maps incident response onto the CSF 2.0 Functions and supersedes Rev. 2.', ['nist-sp800-61r3']) },
    { id: 'q5', topic: 'prep', q: single('How can a team practise its incident plan without a real incident?',
      ['Run tabletop exercises', 'Wait for a real attack', 'Read the policy once a year', 'Buy more tools'], 0,
      'Tabletop exercises walk the team through a scenario so gaps show up before a real incident.', ['nist-sp800-84']) },

    { id: 'e1', topic: 'cer', q: single('Ransomware is spreading from one laptop. Which is a containment step?',
      ['Isolate the laptop from the network but leave it powered on', 'Wipe the laptop straight away', 'Switch off every server in the building', 'Pay the ransom'], 0,
      'Containment stops the spread: isolate, block and disable. Leaving the machine on preserves memory evidence.', ['nist-sp800-61r2', 'cisa-ransomware-guide']) },
    { id: 'e2', topic: 'cer', q: single('Which of these is eradication?',
      ['Remove the malware, close the way in and reset the stolen credentials', 'Restore files from clean backups', 'Isolate the infected machine', 'Announce the incident to staff'], 0,
      'Eradication removes the attacker’s foothold: the malware, the entry point and compromised credentials.', ['nist-sp800-61r2']) },
    { id: 'e3', topic: 'cer', q: single('Which of these is recovery?',
      ['Restore systems from clean backups, patch them and monitor closely', 'Isolate the infected machine', 'Collect memory from the machine', 'Remove the malware'], 0,
      'Recovery brings systems back safely: restore clean, patch and watch for the attacker coming back.', ['nist-sp800-61r2']) },
    { id: 'e4', topic: 'cer', q: single('What is the real defence against ransomware?',
      ['Offline, tested backups', 'Paying quickly', 'Antivirus on its own', 'Cyber insurance'], 0,
      'Backups kept offline and tested regularly let you restore without paying, which is why CISA’s ransomware guide stresses them.', ['cisa-ransomware-guide']) },

    { id: 'm1', topic: 'ransom', q: single('What do CISA and the FBI advise about paying ransoms?',
      ['They advise against paying', 'Always pay to save time', 'Pay half and negotiate the rest', 'Paying is illegal in every country'], 0,
      'The US cybersecurity agency CISA and the FBI advise against paying ransoms.', ['cisa-ransomware-guide']) },
    { id: 'm2', topic: 'ransom', q: single('Who should decide whether to pay a ransom?',
      ['Leadership, with legal advice and law enforcement', 'The on-call engineer, alone', 'The IT vendor', 'Whoever the attacker contacts'], 0,
      'It’s a decision for leadership with legal advice and law enforcement, never a quiet call by one person in the middle of the night.', ['cisa-ransomware-guide']) },
    { id: 'm3', topic: 'ransom', q: multi('Why doesn’t paying a ransom solve the problem? Choose all that apply.',
      ['It doesn’t guarantee you get your data back', 'It doesn’t stop a stolen copy from being leaked', 'It can carry sanctions risk', 'It guarantees the attackers delete every copy'], [0, 1, 2],
      'Paying doesn’t guarantee recovery, doesn’t stop leaks, can carry sanctions risk and funds future attacks. Nothing guarantees attackers delete their copies.', ['cisa-ransomware-guide', 'cri-ransom-statement']) },

    { id: 'v1', topic: 'evidence', q: single('Following the order of volatility, what do you collect first?',
      ['Memory and running processes', 'Archived logs', 'Backup tapes', 'Printed reports'], 0,
      'Collect the most short-lived evidence first: memory and running processes before files on disk, and disk before archives.', ['rfc-3227', 'nist-sp800-86']) },
    { id: 'v2', topic: 'evidence', q: single('Why shouldn’t you power off a compromised machine straight away?',
      ['Switching it off wipes the evidence held in memory', 'It is illegal', 'It voids the warranty', 'It deletes the hard disk'], 0,
      'Memory is lost when the power goes. Isolate the machine from the network instead, and collect memory first.', ['rfc-3227']) },
    { id: 'v3', topic: 'evidence', q: single('Why record a hash of each evidence copy?',
      ['To prove later that the copy hasn’t changed', 'To encrypt it', 'To make it smaller', 'To delete the original'], 0,
      'A hash is a digital fingerprint. If the hash still matches, anyone can show the copy is unchanged. Investigate the copies, not the originals.', ['nist-sp800-86']) },
    { id: 'v4', topic: 'evidence', q: single('What should a chain of custody record?',
      ['Who handled the evidence, when, how, and every hand-over', 'Only where the evidence ends up', 'The attacker’s name', 'How much the evidence cost'], 0,
      'Every hand-over is recorded. Gaps in the chain weaken the evidence.', ['rfc-3227', 'nist-sp800-86']) },
    { id: 'v5', topic: 'evidence', q: single('Why do accurate, synchronised clocks matter in an investigation?',
      ['They let you put events from different systems in the right order', 'They make log files smaller', 'They stop attacks', 'They replace the chain of custody'], 0,
      'Accurate time across systems ties events together into one reliable timeline. That’s also why CERT-In requires clock synchronisation.', ['rfc-3227', 'certin-directions']) },

    { id: 't1', topic: 'certin', q: single('Under CERT-In’s 2022 Directions, how quickly must listed cyber incidents be reported?',
      ['Within six hours of noticing them or being told about them', 'Within 72 hours', 'Within 24 hours', 'Within seven days'], 0,
      'The headline rule: report the listed incidents to CERT-In within six hours of noticing them, or of being told about them.', ['certin-directions', 'certin-faq']) },
    { id: 't2', topic: 'certin', q: single('Under which law were the CERT-In Directions issued?',
      ['Section 70B(6) of the Information Technology Act, 2000', 'The Digital Personal Data Protection Act, 2023', 'The Reserve Bank of India Act', 'The Companies Act, 2013'], 0,
      'CERT-In issued the Directions on 28 April 2022 under section 70B(6) of the IT Act, 2000.', ['certin-directions']) },
    { id: 't3', topic: 'certin', q: single('How long must ICT system logs be kept under the Directions?',
      ['A rolling 180 days, within India', '30 days', 'One year, anywhere', 'Five years'], 0,
      'Logs of all ICT systems must be kept securely for a rolling 180 days within India and handed over when CERT-In asks.', ['certin-directions', 'certin-faq']) },
    { id: 't4', topic: 'certin', q: single('Which time sources do the Directions say to synchronise system clocks with?',
      ['The NIC or NPL time servers, or ones traceable to them', 'Any public time server', 'GPS only', 'No requirement'], 0,
      'Clocks must be synced to the National Informatics Centre (NIC) or National Physical Laboratory (NPL) servers, or servers traceable to them.', ['certin-directions']) },
    { id: 't5', topic: 'certin', q: single('Who must an organisation name for CERT-In under the Directions?',
      ['A point of contact', 'A Data Protection Officer', 'An external auditor', 'A lawyer'], 0,
      'Organisations must designate a point of contact to interface with CERT-In.', ['certin-directions']) },
    { id: 't6', topic: 'certin', q: single('Should you wait until you know every detail before reporting to CERT-In?',
      ['No: report what you know in time, then send updates', 'Yes, wait for full certainty', 'Report only after the incident is fixed', 'Only report if the press finds out'], 0,
      'The six-hour clock doesn’t wait for certainty. Report what you know on time, then update as you learn more.', ['certin-faq']) },

    { id: 'l1', topic: 'clocks', q: single('Under the GDPR, when must a personal data breach normally be reported to the supervisory authority?',
      ['Without undue delay and, where feasible, within 72 hours of becoming aware', 'Within six hours', 'Within 30 days', 'Within four business days'], 0,
      'The GDPR asks for notice without undue delay and, where feasible, within 72 hours, unless the breach is unlikely to put people’s rights at risk.', ['gdpr']) },
    { id: 'l2', topic: 'clocks', q: single('A US public company decides a cyber incident is material. When must it disclose it on Form 8-K?',
      ['Within four business days of that decision', 'Within 72 hours of the attack', 'Within 60 days', 'In the next annual report'], 0,
      'The SEC rule: disclose on Form 8-K within four business days of determining the incident is material, and don’t unreasonably delay that determination.', ['sec-cyber-rule']) },
    { id: 'l3', topic: 'clocks', q: single('When must a HIPAA covered entity tell affected individuals about a breach?',
      ['Without unreasonable delay, and no later than 60 calendar days after discovering it', 'Within 72 hours', 'Within six hours', 'Within one year'], 0,
      'The HIPAA Breach Notification Rule sets an outer limit of 60 calendar days after discovery.', ['hhs-breach', 'hipaa-164-404']) },
    { id: 'l4', topic: 'clocks', q: single('Under India’s DPDP Rules, 2025 (Rule 7, due to apply from May 2027), what follows a personal data breach?',
      ['Tell affected people and the Data Protection Board without delay, then send the Board a detailed report within 72 hours', 'Nothing until a court asks', 'Report to CERT-In only, within six hours', 'Tell affected people within 30 days'], 0,
      'Rule 7 asks for notice to affected people and the Board without delay, and a detailed report to the Board within 72 hours.', ['dpdp-rules-pib', 'dpdp-rule7-mondaq']) },

    { id: 'a1', topic: 'after', q: single('What should a good update during a crisis say?',
      ['What you know, what you don’t know yet, and when you’ll update next, from one voice', 'That everything is fine', 'Nothing until it’s fixed', 'Who is to blame'], 0,
      'Clear, honest, regular updates from one voice keep staff, customers and regulators aligned.', ['nist-sp800-61r3-pdf']) },
    { id: 'a2', topic: 'after', q: single('What makes a lessons-learned review useful?',
      ['It’s blameless, held soon after, and turns lessons into tracked actions', 'It finds someone to blame', 'It’s skipped once the incident is resolved', 'It’s held a year later'], 0,
      'Hold it soon, keep it blameless, and turn what you learned into tracked changes to risks, controls, playbooks and training.', ['nist-sp800-61r2', 'google-sre-postmortem']) },
    { id: 'a3', topic: 'after', q: single('Which measures show how well incident response is working?',
      ['Time to detect, contain and recover', 'Number of emails sent', 'Lines of code written', 'Office hours worked'], 0,
      'Measuring time to detect, contain and recover shows whether practice and changes are paying off.', ['nist-sp800-61r3-pdf', 'nist-sp800-84']) },
  ],
}

export const EXAMS: Exam[] = [ISO27001_EXAM, NIST_EXAM, IR_EXAM, ...PRO_EXAMS]
export const EXAM_BY_ID: Record<string, Exam> = Object.fromEntries(EXAMS.map((e) => [e.id, e]))

/** Draws one paper: the set number of questions from each topic, shuffled. */
export function drawPaper(exam: Exam, rnd = Math.random): ExamQ[] {
  const shuffle = <T,>(a: T[]) => {
    const b = a.slice()
    for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] }
    return b
  }
  // shuffle the answer options too, so the right answer's position changes every attempt
  const mix = (x: ExamQ): ExamQ => {
    const order = shuffle(x.q.options.map((_, i) => i))
    const options = order.map((i) => x.q.options[i])
    const at = (i: number) => order.indexOf(i)
    const q = x.q.type === 'single' ? { ...x.q, options, answer: at(x.q.answer) } : { ...x.q, options, answers: x.q.answers.map(at) }
    return { ...x, q, order }
  }
  return shuffle(exam.topics.flatMap((t) => shuffle(exam.pool.filter((q) => q.topic === t.id)).slice(0, t.draw))).map(mix)
}

export const paperSize = (exam: Exam) => exam.topics.reduce((a, t) => a + t.draw, 0)
export const passMark = (exam: Exam) => Math.ceil((paperSize(exam) * exam.passPct) / 100)
