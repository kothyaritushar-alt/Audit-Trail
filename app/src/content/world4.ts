import type { Lesson } from './types'

/* Floor 5 · The Six-Hour Clock — incident response from first alarm to lessons learned:
   events vs incidents and triage, plans and roles, NIST SP 800-61 (Rev. 2 lifecycle and Rev. 3 CSF model),
   containment / eradication / recovery and ransomware decisions, evidence handling, CERT-In's 2022 Directions,
   notification clocks across laws, and post-incident review.
   Story: at 1:20 a.m. a ransom note appears on Novaterra's reconciliation server, after a large export of
   merchant data at 1:04. CERT-In's six-hour clock starts when the incident is noticed. */

export const W4: Lesson[] = [
  // ------------------------------------------------------------------ 1
  {
    id: 'w4-l1',
    world: 4,
    title: '1:20 a.m.',
    summary: 'Events, adverse events and incidents, and how to judge how serious an incident is.',
    minutes: 5,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l1-s1',
        setting: 'Floor 5, the war room · Saturday, 1:20 a.m.',
        ambience: 'amb-tension',
        sfx: 'alarm',
        lines: [
          { who: 'aria', text: 'At 1:20, this appeared on the reconciliation server. And I’ve just checked the logs: at 1:04 a.m., 40 gigabytes of merchant records left for an address I’ve never seen.', glitch: true },
          { who: 'narrator', text: 'The screen fills with red text: YOUR FILES ARE ENCRYPTED. PAY 30 BITCOIN IN 72 HOURS.' },
          { who: 'meera', text: '{name}, wake up properly. A clock just started, and it only has six hours on it.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l1-c1',
        title: 'Event, adverse event, incident',
        plain: 'An event is anything observable on a system or network: a login, a file copy, an email arriving. An adverse event is an event with a negative consequence. An incident is more serious: something that actually or imminently puts the confidentiality, integrity or availability of information or systems at risk without lawful authority, or that breaks the law or your security policies.',
        example: 'One failed login is an event. A ransom note on a server and merchant data leaving for an unknown address is an incident.',
        sources: ['nist-sp800-61r3-pdf', 'nist-sp800-61r2'],
        terms: ['security-event', 'incident'],
      },
      {
        kind: 'concept',
        id: 'w4-l1-c2',
        title: 'How bad is it? Triage',
        plain: 'Not every incident is equal, so responders triage. NIST’s classic incident guide uses three questions: what’s the functional impact (what stops working), what’s the information impact (was data stolen, changed or exposed), and how recoverable is it (how long, and with what resources)? The answers set the severity, and the severity decides who gets woken up.',
        detail: 'Declare the incident formally and put one person in charge. NIST’s classic guide calls this the incident lead; many teams say incident commander. One coordinator means ten people don’t each run their own response.',
        sources: ['nist-sp800-61r2'],
        terms: ['incident-severity', 'incident-commander'],
      },
      {
        kind: 'question',
        id: 'w4-l1-q1',
        q: {
          type: 'sort',
          prompt: 'Event or incident?',
          buckets: ['Event', 'Incident'],
          items: [
            { text: 'A staff member logs in at 9 a.m. from the office', bucket: 0 },
            { text: 'One mistyped password, then a successful login', bucket: 0 },
            { text: 'A ransom note encrypts the reconciliation server', bucket: 1 },
            { text: '40 GB of merchant records sent to an unknown address', bucket: 1 },
            { text: 'A nightly backup job finishes on time', bucket: 0 },
          ],
          explain: 'These events are routine, observable activity. An incident actually or imminently jeopardises confidentiality, integrity or availability, like encryption by ransomware or data leaving without authority.',
          sources: ['nist-sp800-61r3-pdf'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l1-q2',
        q: {
          type: 'multi',
          prompt: 'Which three factors does NIST’s classic guide use to prioritise an incident?',
          options: ['Functional impact', 'Information impact', 'Recoverability', 'The attacker’s country', 'The time of night'],
          answers: [0, 1, 2],
          explain: 'Functional impact, information impact and recoverability. Who the attacker is and what time it is don’t change how much damage needs managing.',
          sources: ['nist-sp800-61r2'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l1-r',
        points: [
          'Event: anything observable. Adverse event: an event with negative consequences. Incident: actually or imminently jeopardises confidentiality, integrity or availability, or breaks law or policy.',
          'Triage by functional impact, information impact and recoverability.',
          'Declare the incident and put one incident lead (incident commander) in charge.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 2
  {
    id: 'w4-l2',
    world: 4,
    title: 'Plans before panic',
    summary: 'Incident response plans, playbooks and roles, and NIST SP 800-61’s old and new models.',
    minutes: 6,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l2-s1',
        setting: 'Floor 5, the war room · 1:31 a.m.',
        ambience: 'amb-tension',
        lines: [
          { who: 'kabir', text: '(on speaker, half asleep) Who do I call? Is there a list? Why is there never a list?' },
          { who: 'meera', text: 'There is a list. Page two of the incident response plan. We rehearsed it in September.' },
          { who: 'meera', text: '{name}, this is why preparation matters. Tonight’s response is only as good as what we set up and rehearsed before it.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l2-c1',
        title: 'Policy, plan, playbooks, people',
        plain: 'The incident response policy says who has authority and what counts as an incident. The plan says how the organisation responds: roles, communication, escalation and contacts (including your CERT-In point of contact). Playbooks are step-by-step guides for specific situations, like ransomware or a leaked database. And people need roles: an incident lead (often called the incident commander), technical staff, legal, communications and leadership, plus someone who records every step with a timestamp.',
        detail: 'Plans only work if they’re practised. A tabletop exercise walks the team through a pretend incident around a table to find the gaps before a real one does.',
        sources: ['nist-sp800-61r3-pdf', 'nist-sp800-61r2', 'nist-sp800-84'],
        terms: ['ir-plan', 'playbook', 'tabletop-exercise'],
      },
      {
        kind: 'concept',
        id: 'w4-l2-c2',
        title: 'NIST’s old and new models',
        plain: 'For years, NIST SP 800-61 Revision 2 described a four-phase cycle: Preparation; Detection and Analysis; Containment, Eradication and Recovery; and Post-Incident Activity. You’ll still hear it in interviews. In April 2025, Revision 3 replaced it with a model built on the CSF 2.0 functions: Govern, Identify and Protect cover preparation and lessons learned, and Detect, Respond and Recover cover the incident itself. NIST says organisations can still use whichever model suits them best.',
        detail: 'The point of Revision 3: incident response is part of everyday cybersecurity risk management, not a separate team you only call in a crisis.',
        visual: 'irmodel',
        sources: ['nist-sp800-61r3', 'nist-ir-project', 'nist-sp800-61r2'],
        terms: ['sp-800-61'],
      },
      {
        kind: 'question',
        id: 'w4-l2-q1',
        q: {
          type: 'order',
          prompt: 'Put the classic four phases (SP 800-61 Rev. 2) in order.',
          items: ['Preparation', 'Detection and Analysis', 'Containment, Eradication and Recovery', 'Post-Incident Activity'],
          explain: 'Prepare, detect and analyse, contain-eradicate-recover, then learn. Revision 3 maps the same work onto the six CSF functions.',
          sources: ['nist-sp800-61r2'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l2-q2',
        q: {
          type: 'wheel',
          prompt: 'SP 800-61 Rev. 3 maps incident response onto the CSF wheel. Tap the function for each activity.',
          items: [
            { text: 'Leadership approves the incident response policy', fn: 0, why: 'Setting policy is Govern.' },
            { text: 'Run a tabletop exercise, then fix the gaps it found', fn: 1, why: 'Improvement from lessons learned sits in Identify (ID.IM).' },
            { text: 'Back up payout data and test that it restores', fn: 2, why: 'Creating, protecting and testing backups is Protect (data security).' },
            { text: 'Analyse a suspicious 40 GB export', fn: 3, why: 'Analysing adverse events is Detect.' },
            { text: 'Isolate the encrypted server', fn: 4, why: 'Mitigating an incident is Respond.' },
            { text: 'Restore reconciliation from clean backups', fn: 5, why: 'Executing the recovery plan is Recover.' },
          ],
          explain: 'Preparation lives in Govern, Identify and Protect; the incident itself in Detect, Respond and Recover; and lessons learned flow back through Identify’s Improvement category.',
          sources: ['nist-sp800-61r3-pdf', 'nist-csf-2'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l2-r',
        points: [
          'Policy (authority), plan (how), playbooks (step by step), people (roles), practised in tabletop exercises.',
          'Classic cycle (Rev. 2): Preparation; Detection and Analysis; Containment, Eradication and Recovery; Post-Incident Activity.',
          'Rev. 3 (April 2025) maps incident response onto the six CSF 2.0 functions.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 3
  {
    id: 'w4-l3',
    world: 4,
    title: 'Stop the bleeding',
    summary: 'Containment, eradication and recovery, and how to think about a ransom demand.',
    minutes: 6,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l3-s1',
        setting: 'Floor 5, the war room · 1:48 a.m.',
        ambience: 'amb-tension',
        lines: [
          { who: 'aria', text: 'The attackers used a support vendor’s remote-access account. It’s still logged in.', glitch: true },
          { who: 'kabir', text: 'Just pay them. Thirty bitcoin and this all goes away, right?' },
          { who: 'meera', text: 'It doesn’t go away. Contain first. Then we talk about money with the people who are allowed to decide.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l3-c1',
        title: 'Contain, eradicate, recover',
        plain: 'Containment stops the damage spreading: isolate infected machines from the network (keep them powered on so evidence survives), block the attacker’s addresses and cut off their live access (for example, the account they’re using right now). Eradication removes the attacker: delete the malware, disable or reset breached accounts and credentials, and close every way in. Recovery restores normal service: rebuild or restore from known-clean backups, patch, and watch closely in case they come back.',
        example: 'Cutting the attacker’s live session through the vendor account and taking the server off the network is containment. Restoring reconciliation from Friday’s clean backup is recovery.',
        visual: 'containment',
        sources: ['nist-sp800-61r2', 'cisa-ransomware-guide', 'cisa-hit-ransomware'],
        terms: ['containment', 'eradication', 'ir-recovery'],
      },
      {
        kind: 'concept',
        id: 'w4-l3-c2',
        title: 'The ransom question',
        plain: 'Paying doesn’t guarantee you get your data back, doesn’t stop the stolen copy being leaked, can carry sanctions risk, and pays for future attacks. The US cybersecurity agency CISA and the FBI advise against paying. Whether to pay is a decision for leadership with legal advice and law enforcement, never a quiet call by one person at 2 a.m.',
        detail: 'Your best answer to ransomware is decided long before the attack: offline, tested backups and a rehearsed recovery plan.',
        sources: ['cisa-ransomware-guide', 'cri-ransom-statement'],
        terms: ['ransomware'],
      },
      {
        kind: 'question',
        id: 'w4-l3-q1',
        q: {
          type: 'order',
          prompt: 'Put the response to the encrypted server in a sensible order.',
          items: [
            'Disconnect it and cut the attacker’s live access through the vendor account, but keep the server powered on',
            'Capture memory and copy the logs as evidence',
            'Find every way in and close it for good (for example, require MFA on vendor remote access)',
            'Remove the malware and reset exposed credentials',
            'Restore from clean backups and monitor closely',
          ],
          explain: 'Cut the attacker off without destroying evidence, preserve the evidence, close every way in, eradicate, then recover and watch for a return.',
          sources: ['nist-sp800-61r2', 'cisa-ransomware-guide'],
        },
      },
      {
        kind: 'choice',
        id: 'w4-l3-ch1',
        who: 'kabir',
        prompt: 'Kabir: “I can buy the bitcoin from my personal account right now. Nobody needs to know.”',
        options: [
          {
            text: 'No. We restore from clean backups, and leadership decides on the ransom with legal advice and law enforcement.',
            outcome: 'Meera exhales. “Thank you. Friday’s backup is clean. We can rebuild by morning.”',
            trust: 10,
            trail: 'Refused a secret ransom payment; escalated the decision to leadership and legal.',
            good: true,
          },
          {
            text: 'Fine, pay quietly. Faster is better.',
            outcome: '“They already copied the data,” Meera says. “Paying won’t un-steal it, and secret payments create legal trouble of their own.”',
            trust: -15,
            trail: 'Agreed to a secret ransom payment.',
            good: false,
          },
          {
            text: 'Let me negotiate with the attackers myself.',
            outcome: '“Not without legal and law enforcement guidance,” Meera says. “Specialists handle that, if anyone does.”',
            trust: -10,
            trail: 'Offered to negotiate with the attackers alone.',
            good: false,
          },
        ],
      },
      {
        kind: 'recap',
        id: 'w4-l3-r',
        points: [
          'Containment: isolate (keep it on), block, disable. Eradication: remove, close the entry, reset credentials. Recovery: restore clean, patch, monitor.',
          'CISA and the FBI advise against paying ransoms. Leadership decides, with legal advice and law enforcement.',
          'Offline, tested backups are the real ransomware defence.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 4
  {
    id: 'w4-l4',
    world: 4,
    title: 'Bag it, tag it',
    summary: 'Evidence handling: order of volatility, hashing, chain of custody and accurate time.',
    minutes: 5,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l4-s1',
        setting: 'Floor 5, the war room · 2:05 a.m.',
        ambience: 'amb-tension',
        lines: [
          { who: 'aria', text: 'Shall I tidy up? There are a lot of messy logs on that server.', glitch: true },
          { who: 'meera', text: 'Don’t touch anything. Remember Floor 1, {name}? Logs are evidence. Tonight we handle them properly.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l4-c1',
        title: 'Collect the fragile things first',
        plain: 'Some evidence vanishes fast. The order of volatility says to collect the most short-lived first: memory and running processes before files on disk, and disk before archived logs. Switching a machine off wipes its memory. Make copies, record a hash (a digital fingerprint) of each one so anyone can prove it hasn’t changed, and investigate the copies, not the originals.',
        visual: 'custody',
        sources: ['rfc-3227', 'nist-sp800-86'],
        terms: ['order-of-volatility', 'hash'],
      },
      {
        kind: 'concept',
        id: 'w4-l4-c2',
        title: 'Chain of custody',
        plain: 'A chain of custody record shows who collected each piece of evidence, when, how, and every person who handled it afterwards. A gap in that chain lets someone argue the evidence was tampered with. Accurate, synchronised clocks matter too: if every system’s time is right, you can line events up across servers.',
        detail: 'This is why CERT-In’s 2022 Directions require organisations to sync system clocks to the national time servers and keep logs for 180 days (next lesson).',
        sources: ['rfc-3227', 'nist-sp800-86', 'certin-directions'],
        terms: ['chain-of-custody'],
      },
      {
        kind: 'question',
        id: 'w4-l4-q1',
        q: {
          type: 'spot',
          prompt: 'Tap the line that breaks the chain of custody.',
          doc: {
            title: 'Chain of custody · item E-03, memory image of the reconciliation server',
            meta: 'SHA-256 recorded at collection: 7c1e…a94f',
            lines: [
              '02:14 · Collected by Priya Nair (IR lead) to encrypted drive D-7. Hash recorded.',
              '02:40 · Handed to Arjun Rao (forensics), signed by both. Hash verified.',
              '03:15 · Drive D-7 left on the war-room table. Picked up “sometime later” by someone from IT.',
              '04:02 · Returned to the evidence safe by Arjun Rao, signed. Hash verified.',
            ],
          },
          answer: 2,
          explain: 'Nobody signed for the drive, the time is vague and the person is unnamed. That gap means you can’t prove who had the evidence, which weakens it, even though the hash still matches later.',
          sources: ['rfc-3227', 'nist-sp800-86'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l4-q2',
        q: {
          type: 'single',
          prompt: 'The encrypted server is still running. What do you collect first?',
          options: ['Archived backup tapes', 'Its memory and running processes', 'Printed policies', 'Last year’s audit report'],
          answer: 1,
          explain: 'Memory is the most volatile: it’s lost the moment the machine powers off. Collect it before disk and archives.',
          sources: ['rfc-3227'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l4-r',
        points: [
          'Order of volatility: memory and processes first, then disk, then archives. Don’t power off.',
          'Copy, hash, and work on the copies.',
          'Chain of custody: who, when, how, and every hand-over. Gaps weaken evidence. Accurate clocks tie events together.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 5
  {
    id: 'w4-l5',
    world: 4,
    title: 'The six-hour clock',
    summary: 'CERT-In’s 2022 Directions: six-hour reporting, logs, clocks and the point of contact.',
    minutes: 6,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l5-s1',
        setting: 'Floor 5, the war room · 2:20 a.m.',
        ambience: 'amb-clock',
        lines: [
          { who: 'kabir', text: 'Can we tell the government on Monday, once we know everything?' },
          { who: 'meera', text: 'Monday is two days too late. We noticed at 1:20. CERT-In needs our report by 7:20 a.m.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l5-c1',
        title: 'CERT-In’s 2022 Directions',
        plain: 'CERT-In, India’s national cyber incident agency, issued Directions on 28 April 2022 under section 70B(6) of the IT Act, 2000. They took effect on 27 June 2022 (25 September 2022 for small businesses and some provider duties) and apply to service providers, intermediaries, data centres, companies (body corporate) and government organisations. The headline rule: report the cyber incidents listed in the Directions to CERT-In within six hours of noticing them, or of being told about them.',
        detail: 'The listed incidents run from targeted scanning of critical systems and website defacement to malicious code such as ransomware, data breaches and leaks, and attacks on digital payment systems. In 2026 CERT-In published new guidance on AI-driven threats, and it repeats the same six-hour rule.',
        visual: 'certin',
        sources: ['certin-directions', 'certin-faq', 'pib-certin-extension', 'linklaters-certin', 'certin-ai-2026', 'certin-ai-blueprint'],
        terms: ['cert-in-directions'],
      },
      {
        kind: 'concept',
        id: 'w4-l5-c2',
        title: 'The other duties',
        plain: 'The Directions also require you to name a point of contact for CERT-In, keep logs of all your ICT systems securely for a rolling 180 days within India and hand them over when asked, and sync your system clocks to the National Informatics Centre (NIC) or National Physical Laboratory (NPL) time servers, or ones traceable to them. Data centres, cloud, VPS and VPN providers must keep accurate customer records for five years (or longer if the law requires) after the customer leaves, and virtual asset providers must keep KYC and transaction records for five years.',
        detail: 'The six hours aren’t for a finished investigation. CERT-In’s FAQs allow you to report what you know and send more details as you learn them. The FAQs also say logs may be kept outside India if you can hand them over within a reasonable time.',
        sources: ['certin-directions', 'certin-faq'],
        terms: ['cert-in-poc'],
      },
      {
        kind: 'question',
        id: 'w4-l5-q1',
        q: {
          type: 'rows',
          prompt: 'Must Novaterra report this to CERT-In within six hours?',
          options: ['Report', 'Not required'],
          rows: [
            { label: 'Ransomware encrypts a server', answer: 0 },
            { label: 'Merchant records leaked to an unknown address', answer: 0 },
            { label: 'The public website is defaced', answer: 0 },
            { label: 'A staff member forgets their password and resets it', answer: 1 },
            { label: 'A planned maintenance window, announced a week ahead', answer: 1 },
          ],
          explain: 'Malicious code like ransomware, data breaches and leaks, and website defacement are on CERT-In’s list. Normal user mistakes and planned maintenance aren’t cyber incidents.',
          sources: ['certin-directions'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l5-q2',
        q: {
          type: 'multi',
          prompt: 'Which are duties under CERT-In’s 2022 Directions?',
          options: [
            'Report listed incidents within 6 hours of noticing them',
            'Keep ICT system logs for a rolling 180 days within India',
            'Sync system clocks to NIC or NPL time servers (or ones traceable to them)',
            'Name a point of contact for CERT-In',
            'Report only after the investigation is finished',
            'Delete logs once an incident is closed',
          ],
          answers: [0, 1, 2, 3],
          explain: 'Six hours, 180-day logs in India, synced clocks and a point of contact. Waiting for a finished investigation would miss the deadline, and deleting logs would break the log rule.',
          sources: ['certin-directions', 'certin-faq'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l5-r',
        points: [
          'CERT-In Directions (28 April 2022, section 70B(6) IT Act): report listed incidents within 6 hours of noticing them.',
          'Also: a point of contact, 180 days of ICT logs ready to hand over, clocks synced to NIC or NPL.',
          'Report what you know in time, then update. Don’t wait for certainty.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 6
  {
    id: 'w4-l6',
    world: 4,
    title: 'Many clocks',
    summary: 'Who else to tell, and how fast: notification deadlines across India, the EU and the US.',
    minutes: 5,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l6-s1',
        setting: 'Floor 5, the war room · 3:10 a.m.',
        ambience: 'amb-clock',
        lines: [
          { who: 'meera', text: 'CERT-In isn’t the only one waiting to hear from us. Indus Ledger’s contract says 24 hours. Harborline’s says “promptly”. And the law has more clocks.' },
          { who: 'aria', text: 'I count at least five legal deadlines in my training data. Shall I play them all at once?', glitch: true },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l6-c1',
        title: 'A wall of clocks',
        plain: 'Different laws start different clocks. India’s CERT-In Directions: 6 hours from noticing a listed cyber incident. India’s DPDP Rules, 2025 (Rule 7, due to apply from May 2027): tell affected people and the Data Protection Board without delay, then send the Board a detailed report within 72 hours. The EU’s GDPR: tell the supervisory authority without undue delay and, where feasible, within 72 hours of becoming aware of a personal data breach, unless it’s unlikely to put people’s rights at risk. US public companies: disclose on Form 8-K within four business days of deciding an incident is material, and that decision mustn’t be unreasonably delayed. US HIPAA covered entities: tell affected individuals without unreasonable delay, and no later than 60 calendar days after discovering the breach.',
        detail: 'Contracts add their own clocks, and customers, insurers and law enforcement may need to hear from you too. Floors 6 to 8 will cover the DPDP Act, GDPR and HIPAA in depth.',
        visual: 'clocks',
        sources: ['certin-directions', 'dpdp-rule7-mondaq', 'dpdp-rules-pib', 'dpdp-rule7-status', 'gdpr', 'sec-cyber-rule', 'sec-cyber-factsheet', 'hhs-breach', 'hipaa-164-404'],
        terms: ['notification-clock'],
      },
      {
        kind: 'concept',
        id: 'w4-l6-c2',
        title: 'Talking during a crisis',
        plain: 'Good incident communication is accurate, timely and consistent. Say what you know, what you don’t know yet, and when you’ll update. Use one spokesperson and one approved message. Never guess publicly, and never say “nothing happened” while you’re still investigating.',
        sources: ['nist-sp800-61r3-pdf', 'nist-sp800-61r2'],
      },
      {
        kind: 'question',
        id: 'w4-l6-q1',
        q: {
          type: 'pairs',
          prompt: 'Memory match: pair each rule with its clock.',
          pairs: [
            ['CERT-In Directions (India)', '6 hours from noticing'],
            ['DPDP Rule 7 (India, from May 2027)', 'Detailed report to the Board in 72 hours'],
            ['GDPR (EU)', '72 hours to the supervisory authority'],
            ['SEC rule (US public companies)', '4 business days after deciding it’s material'],
            ['HIPAA (US health providers and plans)', 'Within 60 calendar days of discovery, to individuals'],
          ],
          explain: 'Five rules, five clocks, and they start from different moments: noticing, becoming aware, or deciding the incident is material.',
          sources: ['certin-directions', 'dpdp-rule7-mondaq', 'gdpr', 'sec-cyber-rule', 'hhs-breach'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l6-q2',
        q: {
          type: 'single',
          prompt: 'Tonight is December 2026. Which Indian legal deadline definitely applies to Novaterra’s incident right now?',
          options: [
            'DPDP Rule 7’s 72-hour report to the Data Protection Board',
            'CERT-In’s six-hour report',
            'GDPR’s 72-hour notice',
            'None until the investigation ends',
          ],
          answer: 1,
          explain: 'CERT-In’s six-hour rule has applied since 2022. DPDP Rule 7 is due to apply from May 2027, so plan for it, but it isn’t yet in force. GDPR isn’t an Indian law; it would apply only if Novaterra’s processing fell within its scope, for example by offering services to people in the EU.',
          sources: ['certin-directions', 'dpdp-rule7-status'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l6-r',
        points: [
          'CERT-In 6 h · DPDP Rule 7 (from May 2027) 72 h to the Board · GDPR 72 h · SEC 4 business days · HIPAA ≤ 60 days.',
          'Contracts add their own deadlines.',
          'Communicate what you know, what you don’t, and when you’ll update. One voice.',
        ],
      },
    ],
  },

  // ------------------------------------------------------------------ 7
  {
    id: 'w4-l7',
    world: 4,
    title: 'After the storm',
    summary: 'Lessons learned, blameless reviews, response metrics and exercises.',
    minutes: 5,
    beats: [
      {
        kind: 'scene',
        id: 'w4-l7-s1',
        setting: 'Floor 5 · Wednesday, 10:00 a.m.',
        ambience: 'amb-office',
        lines: [
          { who: 'kabir', text: 'We survived! Let’s never speak of it again.' },
          { who: 'meera', text: 'We speak of it today, for exactly one hour. That’s how it doesn’t happen twice.' },
        ],
      },
      {
        kind: 'concept',
        id: 'w4-l7-c1',
        title: 'Lessons learned',
        plain: 'Soon after an incident, hold a lessons-learned review: what happened and when, what worked, what didn’t, and what will change. Keep it blameless, as many teams do: the goal is to fix systems and processes, not to punish the person who clicked. Then actually change things: update the risk register, controls, playbooks and training, and track those actions to done.',
        visual: 'lessons',
        sources: ['nist-sp800-61r3-pdf', 'nist-sp800-61r2', 'google-sre-postmortem'],
        terms: ['lessons-learned'],
      },
      {
        kind: 'concept',
        id: 'w4-l7-c2',
        title: 'Measure and practise',
        plain: 'Track a few response measures over time: how long it took to detect the incident, to contain it and to recover. Shorter times after each exercise show real improvement. Practise with tabletop exercises regularly (many organisations aim for at least once a year) and after big changes.',
        example: 'Nobody spotted the 1:04 export until the logs were checked after the 1:20 ransom note. Next goal: alert on unusual exports the moment they start.',
        sources: ['nist-sp800-84', 'nist-sp800-61r3-pdf', 'nist-sp800-61r2'],
      },
      {
        kind: 'question',
        id: 'w4-l7-q1',
        q: {
          type: 'sort',
          prompt: 'Good lessons-learned practice, or not?',
          buckets: ['Good practice', 'Bad practice'],
          items: [
            { text: 'Focus on fixing processes, not blaming the vendor’s engineer', bucket: 0 },
            { text: 'Add an alert for large unusual exports', bucket: 0 },
            { text: 'Skip the review because everything is working again', bucket: 1 },
            { text: 'Update the ransomware playbook with what actually happened', bucket: 0 },
            { text: 'Shred the incident notes so nobody can be blamed', bucket: 1 },
          ],
          explain: 'Blameless, specific, written down and acted on. Skipping the review or destroying notes throws away the lesson and the evidence.',
          sources: ['nist-sp800-61r3-pdf', 'google-sre-postmortem'],
        },
      },
      {
        kind: 'question',
        id: 'w4-l7-q2',
        q: {
          type: 'single',
          prompt: 'The vendor account had no multi-factor authentication. What’s the best lessons-learned action?',
          options: [
            'Fire the vendor’s engineer.',
            'Require MFA on every vendor remote-access account, add it to supplier contracts, and check it in supplier reviews.',
            'Ban all vendors forever.',
            'Nothing. Lightning doesn’t strike twice.',
          ],
          answer: 1,
          explain: 'Fix the cause across the whole class of problem: every vendor account, contracts and ongoing supplier checks (CSF GV.SC).',
          sources: ['nist-sp800-61r3-pdf', 'nist-csf-2'],
        },
      },
      {
        kind: 'recap',
        id: 'w4-l7-r',
        points: [
          'Blameless lessons-learned review soon after: what happened, what worked, what changes.',
          'Turn lessons into tracked actions: risks, controls, playbooks, training.',
          'Measure time to detect, contain and recover. Practise with tabletop exercises.',
          'Next: relive the night against the clock.',
        ],
      },
    ],
  },
]
