import type { Source } from './types'

/** Date every source below was opened and checked against the lesson text. */
export const CHECKED_ON = '3 December 2026'

export const SOURCES: Record<string, Source> = {
  'oceg-grc': {
    title: 'What is GRC (Governance, Risk, and Compliance)?',
    publisher: 'OCEG (Open Compliance and Ethics Group)',
    url: 'https://oceg.org/about/what-is-grc/',
  },
  'nist-confidentiality': {
    title: 'Glossary: confidentiality',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/confidentiality',
    note: 'Definition from US federal law (44 U.S.C.), used in FIPS 200 and NIST SP 800-53.',
  },
  'nist-integrity': {
    title: 'Glossary: integrity',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/integrity',
  },
  'nist-availability': {
    title: 'Glossary: availability',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/availability',
  },
  'nist-security-control': {
    title: 'Glossary: security control',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/security_control',
  },
  'nist-infosec-policy': {
    title: 'Glossary: information security policy',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/information_security_policy',
  },
  'isaca-glossary': {
    title: 'ISACA interactive glossary (policy, procedure)',
    publisher: 'ISACA',
    url: 'https://www.isaca.org/resources/glossary',
  },
  'scf-policy-standard': {
    title: 'Words matter: policies, control objectives, standards, guidelines and procedures',
    publisher: 'Secure Controls Framework (SCF)',
    url: 'https://securecontrolsframework.com/blog/words-matter-understanding-policies-control-objectives-standards-guidelines-procedures',
  },
  'levelblue-27002': {
    title: 'ISO 27002 2013 to 2022 mapping',
    publisher: 'LevelBlue',
    url: 'https://www.levelblue.com/blogs/levelblue-blog/iso-27002-2013-to-2022-mapping',
    note: 'Lists the 93 controls of ISO/IEC 27002:2022 in four themes: organizational (37), people (8), physical (14), technological (34). ISO/IEC 27001:2022 Annex A uses the same control set.',
  },
  'ey-27002': {
    title: 'What does the updated ISO 27002:2022 mean for you?',
    publisher: 'EY',
    url: 'https://www.ey.com/en_be/technical/financial-services/financial-services-alerts/what-does-the-updated-iso-27002-2022-mean-for-you',
    note: 'Describes the new control attributes, including control type: preventive, detective, corrective.',
  },
  'iso-27001': {
    title: 'ISO/IEC 27001:2022 Information security management systems',
    publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/27001',
    note: 'The standard itself is a paid document. Lessons explain it in their own words.',
  },
  'iso-31000-news': {
    title: 'The new ISO 31000 keeps risk management simple',
    publisher: 'ISO',
    url: 'https://www.iso.org/news/ref2263.html',
    note: 'ISO 31000:2018 defines risk as the "effect of uncertainty on objectives".',
  },
  'nist-risk': {
    title: 'Glossary: risk',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/risk',
  },
  'nist-sp800-30': {
    title: 'SP 800-30 Rev. 1, Guide for Conducting Risk Assessments',
    publisher: 'NIST',
    url: 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-30r1.pdf',
  },
  'nist-threat': {
    title: 'Glossary: threat',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/threat',
  },
  'nist-vulnerability': {
    title: 'Glossary: vulnerability',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/vulnerability',
  },
  'nist-likelihood': {
    title: 'Glossary: likelihood of occurrence',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/likelihood_of_occurrence',
  },
  'nist-inherent': {
    title: 'Glossary: inherent risk',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/inherent_risk',
  },
  'nist-residual': {
    title: 'Glossary: residual risk',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/residual_risk',
  },
  'nist-appetite': {
    title: 'Glossary: risk appetite',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/risk_appetite',
  },
  'nist-tolerance': {
    title: 'Glossary: risk tolerance',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/risk_tolerance',
  },
  'nist-ir-8286a': {
    title: 'NIST IR 8286A Rev. 1, Identifying and Estimating Cybersecurity Risk for ERM (December 2025)',
    publisher: 'NIST',
    url: 'https://nvlpubs.nist.gov/nistpubs/ir/2025/NIST.IR.8286Ar1.pdf',
  },
  'nist-ir-8286b': {
    title: 'NIST IR 8286B-upd1, Prioritizing Cybersecurity Risk for ERM',
    publisher: 'NIST',
    url: 'https://csrc.nist.gov/pubs/ir/8286/b/upd1/final',
  },
  'nist-risk-response': {
    title: 'Glossary: risk response',
    publisher: 'NIST Computer Security Resource Center',
    url: 'https://csrc.nist.gov/glossary/term/risk_response',
  },
  'ega-27005': {
    title: 'Risk treatment and security controls (ISO/IEC 27005:2018 options)',
    publisher: 'e-Governance Academy (Estonia)',
    url: 'https://tonga.ega.ee/Risk-Treatment.html',
  },
  'iso-27005': {
    title: 'ISO/IEC 27005:2022 Guidance on managing information security risks',
    publisher: 'ISO',
    url: 'https://www.iso.org/standard/80585.html',
  },
  'advisera-risk-owner': {
    title: 'ISO 27001 risk assessment, treatment and management: the complete guide',
    publisher: 'Advisera 27001Academy',
    url: 'https://advisera.com/27001academy/?p=78079',
    note: 'Explains clause 6.1.2: define how to identify risk owners. Notes that ISO 27001:2022 does not prescribe one risk methodology.',
  },
  'advisera-6-1': {
    title: 'ISO 27001 clause 6.1: actions to address risks and opportunities',
    publisher: 'Advisera',
    url: 'https://advisera.com/iso27001/clause-6-1-actions-to-address-risks-and-opportunities/',
    note: 'Each risk has an owner listed; the risk treatment plan must be approved by the risk owners, who accept the residual risks.',
  },
  'era-31000': {
    title: 'Railway terminology collection: risk (quoting ISO 31000:2018)',
    publisher: 'European Union Agency for Railways',
    url: 'https://www.era.europa.eu/era-railway-terminology-collection/risk/term_2/sms_safety_culture_human_and_organisational_factor',
    note: 'Quotes ISO 31000:2018, including the note that an effect can be positive, negative or both.',
  },
  'cedarville-ale': {
    title: 'Invitation to Cybersecurity, chapter 5: cyber risk management',
    publisher: 'Cedarville University (open textbook)',
    url: 'https://publications.cedarville.edu/cedrus_press/invitation_to_cybersecurity/109/',
    note: 'Gives SLE = asset value × exposure factor and ALE = SLE × annualized rate of occurrence.',
  },
  'fair-standard': {
    title: 'Factor Analysis of Information Risk (FAIR) Standard v3.0, January 2025 (PDF)',
    publisher: 'FAIR Institute',
    url: 'https://www.fairinstitute.org/hubfs/Standards%20Artifacts/Factor%20Analysis%20of%20Information%20Risk%20(FAIR)%20Standard%20v3.0%20(January%202025).pdf',
  },
}
