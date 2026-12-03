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

  // ---------------- Floor 3 (ISO/IEC 27001 certification), checked 3 December 2026
  'iso-27001-toc': {
    title: 'ISO/IEC 27001:2022 preview: table of contents, introduction and scope (PDF)',
    publisher: 'VDE Verlag (official preview of the ISO/IEC standard)',
    url: 'https://assets.vde-verlag.de/iec-normen/preview-pdf/info_isoiec27001%7Bed3.0%7Den.pdf',
    note: 'Shows the clause titles 4 to 10 and Annex A (its table of contents omits 6.3 Planning of changes, which is in the body text). The scope says excluding any requirement in clauses 4 to 10 is not acceptable when claiming conformity.',
  },
  'iso-27001-amd1': {
    title: 'ISO/IEC 27001:2022/Amd 1:2024, Climate action changes',
    publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/standard/88435.html',
  },
  'tuv-amd1': {
    title: 'Climate action changes: Amendment 1 in management system standards',
    publisher: 'TÜV SÜD India',
    url: 'https://www.tuvsud.com/en-in/services/auditing-and-system-certification/climate-action-changes-amendment-1-in-management-system-standards',
    note: 'Clause 4.1 now asks whether climate change is a relevant issue; clause 4.2 gains a note that interested parties can have climate-related requirements.',
  },
  'sgs-transition': {
    title: 'ISO/IEC 27001 transition: what you should know',
    publisher: 'SGS',
    url: 'https://www.sgs.com/en/news/2024/05/iso-iec-27001-transition-what-you-should-know',
    note: 'ISO/IEC 27001:2022 was published on 25 October 2022; certificates to the 2013 edition expired or were withdrawn after 31 October 2025.',
  },
  'iso-certification': {
    title: 'Certification',
    publisher: 'International Organization for Standardization (ISO)',
    url: 'https://www.iso.org/certification/',
    note: 'ISO does not perform certification or issue certificates. Accreditation is not compulsory. Certificates from accredited bodies can be checked in IAF CertSearch.',
  },
  'global-aci': {
    title: 'Global Accreditation Cooperation Incorporated launches as Global ACI',
    publisher: 'UKAS',
    url: 'https://www.ukas.com/resources/latest-news/global-accreditation-cooperation-incorporated-launches-as-global-aci-strengthening-global-alignment-in-accreditation/',
    note: 'Global ACI began operating on 1 January 2026 and took over the roles of IAF and ILAC.',
  },
  'nabcb': {
    title: 'National Accreditation Board for Certification Bodies',
    publisher: 'NABCB, Quality Council of India',
    url: 'https://nabcb.qci.org.in/home-2/',
    note: 'India’s accreditation body for certification bodies, including ISO/IEC 27001 (ISMS) certification.',
  },
  'iso-17021-1': {
    title: 'ISO/IEC 17021-1:2015 Requirements for bodies providing audit and certification of management systems (public copy, PDF)',
    publisher: 'ISO/IEC via Public.Resource.Org',
    url: 'https://law.resource.org/pub/us/cfr/ibr/inc/iec/iec.17021-1.2015.pdf',
    note: 'Incorporated by reference in US regulations. Defines major and minor nonconformities (3.12, 3.13), stage 1 and stage 2 (9.3.1), surveillance and recertification (9.1.3, 9.6).',
  },
  'ea-findings': {
    title: 'FAQ 39.1: Findings classification, nonconformities',
    publisher: 'European co-operation for Accreditation (EA)',
    url: 'https://european-accreditation.org/?p=43072',
  },
  'advisera-soa': {
    title: 'Statement of Applicability in ISO 27001: what is it and why does it matter?',
    publisher: 'Advisera',
    url: 'https://advisera.com/27001academy/knowledgebase/the-importance-of-statement-of-applicability-for-iso-27001/',
    note: 'Lists what clause 6.1.3 d) requires the SoA to contain.',
  },
  'advisera-mandatory': {
    title: 'List of mandatory documents required by ISO 27001 (2022 revision)',
    publisher: 'Advisera',
    url: 'https://advisera.com/27001academy/knowledgebase/list-of-mandatory-documents-required-by-iso-27001-revision/',
  },
  'hightable-10-2': {
    title: 'ISO 27001 clause 10.2 Nonconformity and corrective action: essential guide',
    publisher: 'High Table',
    url: 'https://hightable.io/iso-27001-clause-10-2-nonconformity-and-corrective-action-essential-guide',
    note: 'Sets out the 2022 steps: react (control and correct it, deal with the consequences), evaluate the need to remove the cause and check for similar nonconformities, implement action, review its effectiveness, and change the ISMS if necessary.',
  },
  'hightable-9-3': {
    title: 'ISO 27001 clause 9.3 Management review',
    publisher: 'High Table',
    url: 'https://hightable.io/iso-27001-clause-9-3/',
    note: 'Lists the management review inputs in clause 9.3.2.',
  },
  'advisera-4-3': {
    title: 'ISO 27001 clause 4.3 Determining the scope of the ISMS',
    publisher: 'Advisera',
    url: 'https://advisera.com/iso27001/clause-4-3-determining-the-scope-of-the-information-security-management-system/',
    note: 'When determining the scope, consider external and internal issues, interested parties’ requirements, and interfaces and dependencies with activities performed by other organisations.',
  },
  'anab-27001-changes': {
    title: 'ISO/IEC 27001:2013 vs 2022: what changed',
    publisher: 'ANAB (ANSI National Accreditation Board)',
    url: 'https://blog.ansi.org/anab/iso-iec-27001-2013-2022-comparison/',
    note: 'New clause 6.3 Planning of changes; clauses 10.1 and 10.2 swapped; 93 controls in 2022 against 114 in 2013, with 11 new controls.',
  },
  'anab-27006': {
    title: 'ISO/IEC 27006-1:2024 transition',
    publisher: 'ANAB (ANSI National Accreditation Board)',
    url: 'https://blog.ansi.org/anab/iso-iec-27006-1-2024-transition/',
    note: 'ISO/IEC 27006-1:2024 (published March 2024) sets requirements for bodies certifying information security management systems, including rules for remote audits.',
  },
  'ukas-certsearch': {
    title: 'Activation of CertSearch account',
    publisher: 'UKAS',
    url: 'https://www.ukas.com/resources/technical-bulletins/activation-of-certsearch-account/',
  },
  'schellman-27001': {
    title: 'ISO 27001 requirements, clause by clause',
    publisher: 'Schellman',
    url: 'https://www.schellman.com/blog/iso-certifications/iso-27001-requirements',
    note: 'Clause 9.2.2 b): select auditors and conduct audits that ensure objectivity and impartiality.',
  },
  'dqs-27001-2022': {
    title: 'New ISO 27001:2022: key changes',
    publisher: 'DQS',
    url: 'https://www.dqsglobal.com/blog/new-iso-27001-2022-key-changes',
    note: 'Annex A is a list of possible controls; controls can also come from other sources.',
  },
}
