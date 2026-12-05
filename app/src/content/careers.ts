/* The job ladder in Audit Trail, with the market pay each title reports.

   Every pay figure is copied from the named page as it read on CHECKED. India and the
   United States use different sources, so the two figures are never converted into each
   other. For India we show the headline salary range on each AmbitionBox page (some pages
   list a different highest figure in their FAQ; we use the headline range). For the US we
   show Salary.com's middle half of salaries (25th to 75th percentile). Update the
   numbers and dates together, and record the change in docs/VERIFICATION.md. */

export const PAY_CHECKED = '5 December 2026'

export interface Pay {
  /** what the player sees, already formatted */
  range: string
  per: 'a year' | 'a month' | 'an hour'
  /** what the range measures */
  measure: string
  source: string
  url: string
  /** the date the source gives for its data */
  asOf: string
  note?: string
}

export interface Career {
  title: string
  xp: number
  /** one line on what people in this job do */
  does: string
  india: Pay
  us: Pay
}

const AB = 'AmbitionBox'
const SC = 'Salary.com'
const MID = 'middle half of salaries (25th to 75th percentile)'

export const CAREERS: Career[] = [
  {
    title: 'GRC Intern',
    xp: 0,
    does: 'Helps collect evidence, update policy documents and track audit actions while learning the frameworks.',
    india: {
      range: '₹9,856 – ₹57,108', per: 'a month', measure: 'typical range for all internships in India',
      source: 'Indeed India', url: 'https://in.indeed.com/career/intern/salaries', asOf: '25 September 2026',
      note: 'Covers interns in every field, not only GRC. Average ₹23,724 a month, from 268 salaries in job posts over 36 months.',
    },
    us: {
      range: '$14.42 – $19.23', per: 'an hour', measure: 'range most GRC interns earn',
      source: 'ZipRecruiter', url: 'https://www.ziprecruiter.com/Jobs/Grc-Intern', asOf: '12 June 2026',
      note: 'Average $17.04 an hour.',
    },
  },
  {
    title: 'GRC Analyst',
    xp: 300,
    does: 'Runs risk assessments, tests controls, keeps the risk register current and prepares evidence for audits.',
    india: {
      range: '₹3.2 lakh – ₹18.4 lakh', per: 'a year', measure: '255 reported salaries, 1 to 8 years of experience',
      source: AB, url: 'https://ambitionbox.com/profile/grc-analyst-salary', asOf: '10 March 2025',
    },
    us: {
      range: '$63,576 – $85,920', per: 'a year', measure: MID,
      source: SC, url: 'https://www.salary.com/research/salary/position/grc-analyst-salary', asOf: '1 December 2026',
      note: 'Average $77,489.',
    },
  },
  {
    title: 'GRC Consultant',
    xp: 900,
    does: 'Leads assessments for clients or business units, maps controls across frameworks and gets teams ready for certification.',
    india: {
      range: '₹3.5 lakh – ₹24.9 lakh', per: 'a year', measure: '225 reported salaries, 1 to 14 years of experience',
      source: AB, url: 'https://ambitionbox.com/profile/grc-consultant-salary', asOf: '28 December 2024',
    },
    us: {
      range: '$90,049 – $111,900', per: 'a year', measure: MID,
      source: SC, url: 'https://www.salary.com/research/salary/position/grc-consultant-salary', asOf: '1 December 2026',
      note: 'Average $100,778.',
    },
  },
  {
    title: 'GRC Manager',
    xp: 2000,
    does: 'Owns the GRC programme: policies, the audit calendar, the risk reporting and a small team.',
    india: {
      range: '₹6.5 lakh – ₹40 lakh', per: 'a year', measure: '106 reported salaries, 4 to 18 years of experience',
      source: AB, url: 'https://ambitionbox.com/profile/grc-manager-salary', asOf: '30 December 2024',
    },
    us: {
      range: '$151,212 – $172,887', per: 'a year', measure: MID,
      source: SC, url: 'https://www.salary.com/research/salary/opening/governance-risk-and-compliance-manager-salary', asOf: '1 December 2026',
      note: 'Average $160,323. Salary.com job title: Governance, Risk, and Compliance Manager.',
    },
  },
  {
    title: 'Director of Information Security',
    xp: 3500,
    does: 'Leads the security teams and programmes, owns a budget and reports risk to senior leaders, often to the CISO.',
    india: {
      range: '₹16.8 lakh – ₹95 lakh', per: 'a year', measure: '99 reported salaries, 10 to 21 years of experience',
      source: AB, url: 'https://ambitionbox.com/profile/director-information-security-salary', asOf: '16 December 2024',
    },
    us: {
      range: '$172,636 – $198,091', per: 'a year', measure: MID,
      source: SC, url: 'https://www.salary.com/research/salary/position/director-of-information-security-salary', asOf: '1 December 2026',
      note: 'Average $183,703.',
    },
  },
  {
    title: 'CISO',
    xp: 5500,
    does: 'The Chief Information Security Officer leads security for the whole organisation and reports cyber risk to top leadership and the board.',
    india: {
      range: '₹16.8 lakh – ₹1 crore', per: 'a year', measure: '126 reported salaries, 10 to 24 years of experience',
      source: AB, url: 'https://ambitionbox.com/profile/ciso-salary', asOf: '8 March 2025',
    },
    us: {
      range: '$349,351 – $431,101', per: 'a year', measure: MID,
      source: SC, url: 'https://www.salary.com/research/salary/benchmark/chief-information-security-officer-salary', asOf: '1 December 2026',
      note: 'Average $386,199. Other trackers report lower figures for the same title.',
    },
  },
]

export const PAY_DISCLAIMER =
  'Market figures for each job title, for motivation and planning only. Real offers depend on city, company, experience and certifications, and salary sites often disagree. Playing Audit Trail doesn’t guarantee a job or a salary.'
