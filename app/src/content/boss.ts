import type { Boss } from './types'
import { PRO_FLOORS } from './pro'

export const BOSSES: Record<string, Boss> = {
  'b1-launch': {
    id: 'b1-launch',
    world: 1,
    title: 'The Launch Committee',
    opponent: 'kabir',
    setting: 'Floor 2 boardroom · 6:30 p.m.',
    badge: 'Risk Whisperer',
    pitch: 'Use everything from this floor to win over the launch committee.',
    enterLabel: 'Enter the boardroom',
    winLog: 'Won the Launch Committee. Instant Payouts approved with conditions.',
    loseLog: 'Lost the Launch Committee vote. Will retry with a better case.',
    stamps: { win: ['Approved', 'with conditions'], lose: ['Adjourned', 'try again'] },
    intro: [
      { who: 'kabir', text: 'Fourteen days. Instant Payouts. Convince me GRC isn’t a speed bump.' },
      { who: 'meera', text: 'Win the room, {name}. Answer with risk, not fear. You need board confidence at 70 or more after five rounds.' },
    ],
    start: 45,
    goal: 70,
    rounds: [
      {
        claim: 'We had never had payout fraud before last night. So the risk is basically zero.',
        options: [
          {
            text: 'Past luck isn’t a control. Last night proved the threat is real, and bank-detail changes still need no second approval, so the likelihood is high.',
            good: true,
            reply: '…Fine. One near miss is one too many.',
            why: 'Likelihood depends on the threat and our weaknesses, not just on whether it has happened before.',
          },
          {
            text: 'You’re right. No history means no risk.',
            good: false,
            reply: 'See? Even the intern agrees.',
            why: 'A risk can be serious even if it has never happened yet. Last night was a warning.',
          },
          {
            text: 'Every risk is high, so we should stop everything.',
            good: false,
            reply: 'Stop everything? Then we have no company.',
            why: 'Calling everything high helps nobody prioritise. Score each risk on its own.',
          },
        ],
      },
      {
        claim: 'Just show me the scariest scenario. Why should I care about likelihood?',
        options: [
          {
            text: 'Because risk is likelihood and impact together. A scary event that’s very unlikely can matter less than a moderate one that happens every month.',
            good: true,
            reply: 'So we rank by both. Got it.',
            why: 'Risk combines how likely an event is with how much harm it would cause.',
          },
          {
            text: 'You’re right. Only impact matters.',
            good: false,
            reply: 'Then let’s worry about meteors.',
            why: 'Ignoring likelihood makes you spend money on rare disasters and miss the everyday ones.',
          },
          {
            text: 'Because auditors like numbers.',
            good: false,
            reply: 'I don’t run the company for auditors.',
            why: 'Likelihood matters for making good decisions, not for pleasing auditors.',
          },
        ],
      },
      {
        claim: 'Fraud costs maybe ₹25 lakh per incident, twice a year. The fix costs ₹15 lakh a year. Too expensive.',
        options: [
          {
            text: 'The ALE is ₹50 lakh a year. If the fix halves it, we save ₹25 lakh for ₹15 lakh. That’s worth it.',
            good: true,
            reply: '₹25 lakh saved for ₹15 lakh spent… The CFO will like that.',
            why: 'ALE = SLE × ARO = ₹25 lakh × 2 = ₹50 lakh. Halving it saves ₹25 lakh, more than the ₹15 lakh cost.',
          },
          {
            text: 'The ALE is ₹25 lakh, so the fix isn’t worth it.',
            good: false,
            reply: 'Exactly what I said.',
            why: 'That forgets the rate of occurrence. Two incidents a year makes the ALE ₹50 lakh.',
          },
          {
            text: 'Money doesn’t matter in security.',
            good: false,
            reply: 'Money always matters.',
            why: 'Comparing the cost of a control with the loss it prevents is central to risk decisions.',
          },
        ],
      },
      {
        claim: 'Fine. I’ll just accept the risk. Done.',
        options: [
          {
            text: 'You can accept risks, if they’re within appetite and documented. But the board set a low appetite for customer money loss, and this one scores 20. It needs mitigating first.',
            good: true,
            reply: 'The board’s own words. Alright.',
            why: 'Acceptance is a legitimate response, but only within the appetite leadership has set.',
          },
          {
            text: 'Only Meera is allowed to accept risks.',
            good: false,
            reply: 'Since when does GRC own my risks?',
            why: 'Acceptance belongs to the accountable risk owner. GRC advises and records the decision.',
          },
          {
            text: 'Accepting a risk is never allowed.',
            good: false,
            reply: 'Never? Then nothing would ever launch.',
            why: 'Every organisation accepts some risk. What matters is that it’s within appetite and documented.',
          },
        ],
      },
      {
        claim: 'Last one. Insurance covers fraud, so we transfer the risk and launch without changes.',
        options: [
          {
            text: 'Insurance can cover some of the money, but merchants would still lose trust in us. Let’s mitigate first with MFA and a second approval, then consider insuring what’s left.',
            good: true,
            reply: 'Mitigate first, insure the rest. Fine.',
            why: 'Transferring passes on part of the money loss. Mitigation brings the risk itself within appetite.',
          },
          {
            text: 'Yes. Insurance removes the risk completely.',
            good: false,
            reply: 'Great, problem solved.',
            why: 'Insurance doesn’t stop fraud or protect your reputation. It only pays for part of the loss.',
          },
          {
            text: 'Let’s avoid the risk by cancelling Instant Payouts for good.',
            good: false,
            reply: 'Cancel the product the merchants want? No.',
            why: 'Avoidance is a valid response, but here mitigation brings the risk within appetite without killing the product.',
          },
        ],
      },
    ],
    win: [
      { who: 'kabir', text: 'Approved, with conditions: MFA and a second approval before launch. Not bad, intern.' },
      { who: 'meera', text: 'Not bad? That was textbook. Floor 3 is next. Its doors open in the next update.' },
    ],
    lose: [
      { who: 'kabir', text: 'Committee adjourned. Come back with a better case.' },
      { who: 'meera', text: 'Shake it off. Every auditor loses a room once. Review the floor and try again.' },
    ],
    sources: ['nist-sp800-30', 'cedarville-ale', 'nist-risk-response', 'nist-ir-8286b', 'advisera-6-1', 'nist-appetite'],
  },

  'b2-stage2': {
    id: 'b2-stage2',
    world: 2,
    title: 'The Stage 2 Audit',
    opponent: 'farah',
    setting: 'Floor 3 audit room · day two of Stage 2',
    mode: 'evidence',
    meterLabel: 'Audit confidence',
    badge: 'Audit Ready',
    pitch: 'Day two of the Stage 2 audit. Bring evidence, not promises, and earn the certificate.',
    enterLabel: 'Enter the audit room',
    winLog: 'Passed the Stage 2 audit. Recommended for ISO/IEC 27001 certification.',
    loseLog: 'The Stage 2 audit raised a major nonconformity. Fixing the causes before trying again.',
    stamps: { win: ['Recommended', 'for certification'], lose: ['Major NC', 'fix and retry'] },
    intro: [
      { who: 'farah', text: 'Day two. I’ll ask, and you show me evidence. I can’t audit words, only records.' },
      { who: 'meera', text: 'Open the evidence locker, {name}. Each time, pick the evidence that actually proves it. Keep audit confidence at 70 or above after five requests.' },
    ],
    start: 45,
    goal: 70,
    rounds: [
      {
        claim: 'Show me that your Statement of Applicability is approved and current.',
        options: [
          {
            text: 'SoA version 1.3, approved by the CISO and risk owners on 2 December, with its change history',
            kind: 'Approved record',
            good: true,
            reply: 'Versioned, approved, recent, and it matches your risk treatment plan. Good.',
            why: 'Documented information has to be reviewed, approved and kept current (clause 7.5). An approved, versioned SoA shows that.',
          },
          {
            text: 'ARIA’s auto-generated SoA draft. Nobody has reviewed it yet',
            kind: 'Unreviewed draft',
            good: false,
            reply: 'A draft that nobody approved isn’t your Statement of Applicability.',
            why: 'An unapproved draft isn’t controlled documented information, and nobody has taken ownership of its decisions.',
          },
          {
            text: 'Kabir: “Trust me, it’s all fine.”',
            kind: 'Verbal promise',
            good: false,
            reply: 'I can’t audit trust.',
            why: 'Auditors need objective evidence. A promise isn’t evidence.',
          },
        ],
      },
      {
        claim: 'Your policy says privileged access is reviewed every quarter. Prove it happened.',
        options: [
          {
            text: 'The access control policy itself. It clearly says “quarterly”',
            kind: 'Policy document',
            good: false,
            reply: 'That tells me what should happen. Show me what did.',
            why: 'A policy is a document, not a record. It can’t prove the reviews took place.',
          },
          {
            text: 'Signed reviews for the last four quarters, including the late Q3 review and the corrective action record that fixed why it was late',
            kind: 'Records + corrective action',
            good: true,
            reply: 'You found your own slip, fixed it, and fixed the cause. That’s a management system working.',
            why: 'Records across the whole period, plus evidence that a nonconformity was corrected at the root (clause 10.2), is what auditors want to see.',
          },
          {
            text: 'A screenshot of today’s admin user list',
            kind: 'Screenshot',
            good: false,
            reply: 'Today isn’t evidence of last quarter.',
            why: 'Evidence has to cover the period being checked. A snapshot of today proves nothing about past reviews.',
          },
        ],
      },
      {
        claim: 'Show me your most recent internal audit, and tell me who carried it out.',
        options: [
          {
            text: 'The payments lead’s self-assessment of his own team',
            kind: 'Self-assessment',
            good: false,
            reply: 'He audited his own work. Where’s the objectivity?',
            why: 'Clause 9.2 requires auditors chosen so the audit is objective and impartial. In practice, people don’t audit their own work.',
          },
          {
            text: 'A calendar invite for an internal audit next month',
            kind: 'Plan only',
            good: false,
            reply: 'Planned isn’t performed.',
            why: 'Stage 1 and Stage 2 both look for internal audits that were actually carried out, with results.',
          },
          {
            text: 'The internal audit report from 12 November: auditor from the risk team, scope, findings, and management’s sign-off',
            kind: 'Audit report',
            good: true,
            reply: 'Independent auditor, defined scope, results reported to management. That’s what clause 9.2 asks for.',
            why: 'An internal audit by someone independent of the area, with results reported to management, is the kind of evidence clause 9.2 asks for.',
          },
        ],
      },
      {
        claim: 'You had a breach this year. Show me what you learned from it.',
        options: [
          {
            text: 'The incident report: root cause (one phished password, and payout bank details changeable with no second approval), the corrective actions (MFA for all staff, two-person approval) and the test results showing they work',
            kind: 'Incident record',
            good: true,
            reply: 'Cause found, causes removed, and tested. Exactly what I hoped to see.',
            why: 'Learning from incidents means finding the cause, acting on it and checking the action worked (Annex A 5.27 and clause 10.2).',
          },
          {
            text: 'The press release: “Security is our top priority”',
            kind: 'Press release',
            good: false,
            reply: 'Nice words. Not evidence.',
            why: 'Public statements aren’t records of what the organisation actually did.',
          },
          {
            text: 'Nothing. The laptop’s logs were deleted to stop people panicking',
            kind: 'Missing evidence',
            good: false,
            reply: 'Then the evidence was destroyed. That’s a problem in itself.',
            why: 'Logs are evidence (Annex A 8.15 logging and 5.28 collection of evidence). Remember Floor 1: you keep them.',
          },
        ],
      },
      {
        claim: 'Last one. Did top management actually review the ISMS?',
        options: [
          {
            text: 'A calendar invite titled “ISMS review”. The CEO declined it',
            kind: 'Declined invite',
            good: false,
            reply: 'A meeting that didn’t happen can’t produce results.',
            why: 'Clause 9.3 requires top management to review the ISMS and keep the results. A declined invite shows the opposite.',
          },
          {
            text: 'Minutes of the 25 November management review: CEO attended, audit results, risks and objectives discussed, decisions and owners recorded',
            kind: 'Meeting minutes',
            good: true,
            reply: 'Top management engaged, inputs covered, decisions recorded. Good.',
            why: 'Management review results are required documented information (clause 9.3), and they show leadership is engaged (clause 5.1).',
          },
          {
            text: 'Kabir’s email: “All good, no need to meet.”',
            kind: 'Email',
            good: false,
            reply: 'Skipping the review isn’t the same as doing it.',
            why: 'Management review has to happen at planned intervals and leave results.',
          },
        ],
      },
    ],
    win: [
      { who: 'farah', text: 'Stage 2 is complete. One minor nonconformity, on a visitor log. No majors.' },
      { who: 'farah', text: 'I’ll recommend certification. The decision itself is made by people at Halden who weren’t on this audit. Send me your plan for the minor within the agreed time.' },
      { who: 'meera', text: '{name}. We did it properly. Indus Ledger gets a certificate that means something.' },
    ],
    lose: [
      { who: 'farah', text: 'I have to raise a major nonconformity. I can’t recommend certification until your corrections and corrective actions are verified.' },
      { who: 'meera', text: 'Painful, but fixable. Fix the causes, not just the symptoms, and we go again.' },
    ],
    sources: ['iso-17021-1', 'iso-27001-toc', 'hightable-10-2', 'schellman-27001'],
  },

  'b3-ato': {
    id: 'b3-ato',
    world: 3,
    title: 'The Authorization Decision',
    opponent: 'ruth',
    setting: 'Floor 4 · authorization call with Washington, D.C.',
    meterLabel: 'Authorizing official’s confidence',
    badge: 'Grid Runner',
    pitch: 'The authorizing official decides whether the grants pilot goes live. Give her the risk picture straight.',
    enterLabel: 'Join the authorization call',
    winLog: 'The authorizing official granted the grants pilot an authorization to operate, with POA&M conditions.',
    loseLog: 'The authorizing official denied authorization. Fixing the gaps before resubmitting.',
    stamps: { win: ['ATO granted', 'with conditions'], lose: ['Denied', 'fix and resubmit'] },
    intro: [
      { who: 'ruth', text: 'I’ve read the package. I have five questions. Answer them straight and we’ll see.' },
      { who: 'meera', text: 'Honest beats impressive with her, {name}. Get her confidence to 70.' },
    ],
    start: 45,
    goal: 70,
    rounds: [
      {
        claim: 'Your assessment report lists 14 open weaknesses. Why should I authorize anything?',
        options: [
          { text: 'They’re minor. You can ignore them.', good: false, reply: 'You don’t get to decide what I ignore.', why: 'The authorizing official needs the full risk picture to decide. Downplaying findings undermines the decision.' },
          { text: 'Every one is in the POA&M with an owner, a fix date and interim measures. The only high-risk finding was fixed and retested.', good: true, reply: 'Tracked, owned, dated, and the worst one is closed. That I can work with.', why: 'Open weaknesses go into the plan of action and milestones so the authorizing official can weigh and track them.' },
          { text: 'We could leave them out of the package to keep it clean.', good: false, reply: 'Then the package is false. Absolutely not.', why: 'The authorization package must reflect the assessment honestly. Hiding findings removes the basis for a risk decision.' },
        ],
      },
      {
        claim: 'You rated integrity High. How do you stop someone changing payout bank accounts?',
        options: [
          { text: 'Two-person approval for every bank-detail change, multi-factor authentication on admin accounts, and alerts on changes. The assessor tested all three.', good: true, reply: 'Layered, and tested by the assessor. Good.', why: 'For a High-integrity system, the controls that protect the critical data need to be implemented and assessed, not just described.' },
          { text: 'We trust our staff.', good: false, reply: 'Trust isn’t a control.', why: 'The breach on Floor 1 started with one phished account. Controls have to assume accounts can be compromised.' },
          { text: 'We review payouts once a month.', good: false, reply: 'By then the money’s gone.', why: 'A monthly review is detective and slow. High integrity needs preventive controls on the change itself.' },
        ],
      },
      {
        claim: 'Your platform runs on a cloud provider. Who secures what?',
        options: [
          { text: 'The cloud provider handles all of it.', good: false, reply: 'Then who manages your accounts and your code?', why: 'Cloud security is shared. The provider secures its part; the customer still owns accounts, configuration, data and application controls.' },
          { text: 'Cloud is out of scope, so it’s not our problem.', good: false, reply: 'It may sit outside your boundary, but your system depends on it. Its risk is part of my decision.', why: 'A cloud provider is usually an external or enabling system outside your authorization boundary. You still inherit its controls, record them in your security plan, and the authorizing official weighs that risk.' },
          { text: 'It’s shared. We inherit the provider’s documented, assessed controls, and our security plan marks every control as common (inherited), hybrid or system-specific.', good: true, reply: 'Clear lines of responsibility. That’s what I need.', why: 'Systems can inherit controls from a provider. The system security plan shows which controls are common (inherited), hybrid or system-specific.' },
        ],
      },
      {
        claim: 'If I sign, who accepts the remaining risk?',
        options: [
          { text: 'The assessor, because they tested it.', good: false, reply: 'The assessor reports. They don’t decide.', why: 'Assessors provide findings. The risk decision belongs to the authorizing official.' },
          { text: 'Nobody. It’s zero risk now.', good: false, reply: 'There’s no such thing.', why: 'Every system carries residual risk. Authorization means accepting it knowingly.' },
          { text: 'You do, as the authorizing official. Our job is to give you an accurate picture so your decision is informed.', good: true, reply: 'Correct. And appreciated.', why: 'The authorizing official is the senior official accountable for accepting the remaining risk of operating the system.' },
        ],
      },
      {
        claim: 'Last question. What happens after I sign?',
        options: [
          { text: 'Continuous monitoring: we track controls, changes and POA&M progress, report on the agreed schedule, and tell you about significant changes.', good: true, reply: 'Then you understand that authorization isn’t the finish line.', why: 'The RMF Monitor step keeps the authorizing official informed so the authorization stays valid as things change.' },
          { text: 'Nothing. We’re authorized until the next audit.', good: false, reply: 'Then I’d be authorizing a system I can’t see.', why: 'Authorization depends on ongoing monitoring, not a one-off check.' },
          { text: 'We stop documenting changes.', good: false, reply: 'That’s how authorizations get pulled.', why: 'Significant changes must be tracked and assessed; they can affect the authorization decision.' },
        ],
      },
    ],
    win: [
      { who: 'ruth', text: 'I’m granting an authorization to operate. The POA&M items are conditions, and I’ll be watching the monthly reports.' },
      { who: 'meera', text: 'The Grid is ours, {name}. Next floor: when things go wrong, fast.' },
    ],
    lose: [
      { who: 'ruth', text: 'Not today. Bring me a package I can trust and we’ll talk again.' },
      { who: 'meera', text: 'She told us exactly what’s missing. Let’s fix it and resubmit.' },
    ],
    sources: ['nist-sp800-37-pdf', 'nist-rmf-about'],
  },

  'b4-clock': {
    id: 'b4-clock',
    world: 4,
    title: 'The Six-Hour Clock',
    opponent: 'aria',
    setting: 'Floor 5 war room · Saturday night, replayed live',
    mode: 'clock',
    clock: { minutes: 360, label: 'until the CERT-In report is due', startAt: '1:20' },
    meterLabel: 'Response quality',
    badge: 'Clock Beater',
    pitch: 'Relive the night. Every decision costs time, and CERT-In’s report is due six hours after you noticed.',
    enterLabel: 'Start the clock',
    winLog: 'Ran the ransomware response: CERT-In report filed inside six hours, evidence intact, partners told.',
    loseLog: 'The incident response replay went wrong. Reviewing the playbook before trying again.',
    stamps: { win: ['Reported', 'inside six hours'], lose: ['Missed', 'try again'] },
    intro: [
      { who: 'aria', text: 'Replaying Saturday, 1:20 a.m. Every choice costs minutes. Choose well and you finish with time to spare.', glitch: true },
      { who: 'meera', text: 'Two things count, {name}: the quality of each call, and beating the clock. Cheap shortcuts save minutes and cost you everywhere else.' },
    ],
    start: 45,
    goal: 70,
    rounds: [
      {
        claim: 'A ransom note on the reconciliation server, and 40 GB of merchant data gone at 1:04. What now?',
        options: [
          { text: 'Wait until morning to be sure it’s real.', good: false, cost: 240, reply: 'Four hours gone. The clock didn’t wait.', why: 'The six hours start when you notice the incident. Waiting for certainty burns the deadline.' },
          { text: 'Declare a high-severity incident, name an incident commander and open the war room.', good: true, cost: 15, reply: 'War room open. Roles assigned in fifteen minutes.', why: 'Declaring the incident and naming one commander turns panic into a coordinated response.' },
          { text: 'Reboot the server to clear the note.', good: false, cost: 30, reply: 'The note is back, and the memory evidence is gone.', why: 'Rebooting destroys volatile evidence and doesn’t remove ransomware.' },
        ],
      },
      {
        claim: 'The attackers are still connected through a vendor’s remote-access account.',
        options: [
          { text: 'Cut the attacker’s live session through the vendor account, block their addresses, and disconnect the server while keeping it powered on.', good: true, cost: 40, reply: 'Connection cut. Evidence intact.', why: 'Containment stops the spread while preserving the machine for forensics.' },
          { text: 'Wipe and rebuild the server right now.', good: false, cost: 90, reply: 'Clean server, but the way in is still open and the evidence is gone.', why: 'Rebuilding before closing the entry point invites re-infection and destroys evidence.' },
          { text: 'Shut down every system in the company.', good: false, cost: 120, reply: 'Every merchant’s payouts stopped, to fix one server.', why: 'Containment should be proportionate. Isolating the affected systems was enough.' },
        ],
      },
      {
        claim: 'What about evidence?',
        options: [
          { text: 'Skip it. We already know it’s ransomware.', good: false, cost: 0, reply: 'No evidence, no root cause, no proof for CERT-In or the insurer.', why: 'Evidence shows how they got in, what they took and whether they’re still inside.' },
          { text: 'Copy whatever looks useful and sort it out later.', good: false, cost: 25, reply: 'Unhashed copies, no record of who took what. A lawyer will tear that apart.', why: 'Evidence needs hashes and a chain of custody, or its integrity can be challenged.' },
          { text: 'Capture memory first, copy the logs, hash everything and start a chain-of-custody record.', good: true, cost: 45, reply: 'Volatile data saved, fingerprints recorded, custody signed.', why: 'Order of volatility, hashing and chain of custody keep evidence trustworthy.' },
        ],
      },
      {
        claim: 'Quick clock check. What about CERT-In?',
        options: [
          { text: 'File the report now with what we know, and send updates as we learn more.', good: true, cost: 30, reply: 'Report filed. Acknowledgement received.', why: 'CERT-In expects reports within six hours of noticing; details can follow as the investigation goes on.' },
          { text: 'Wait until the investigation is complete.', good: false, cost: 300, reply: 'The investigation took days. The deadline didn’t.', why: 'Waiting for a full picture misses the six-hour requirement.' },
          { text: 'Only report if the media finds out.', good: false, cost: 0, reply: 'That’s not how a legal duty works.', why: 'Reporting listed incidents to CERT-In is mandatory, not reputational damage control.' },
        ],
      },
      {
        claim: 'Indus Ledger and Harborline will open their inboxes in a few hours.',
        options: [
          { text: 'Tell them as our contracts require, prepare an honest merchant notice, and use one spokesperson.', good: true, cost: 45, reply: 'Partners informed before they heard it elsewhere. Trust dented, not broken.', why: 'Contracts carry their own notice clocks, and honest, consistent communication protects trust.' },
          { text: 'Post on social media that nothing happened.', good: false, cost: 10, reply: 'Screenshots of the ransom note are already online.', why: 'Never deny or guess publicly during an investigation.' },
          { text: 'Tell nobody until Monday.', good: false, cost: 0, reply: 'Indus Ledger finds out from a journalist. The contract is now in question.', why: 'Silence breaks contractual duties and destroys trust when the news comes out anyway.' },
        ],
      },
      {
        claim: 'Kabir, again: “Pay the ransom. It’s faster.”',
        options: [
          { text: 'Pay it quietly from a personal account.', good: false, cost: 30, reply: 'The data was already copied. Paying didn’t un-steal it.', why: 'Paying doesn’t guarantee recovery, funds criminals, and secret payments create legal risk.' },
          { text: 'Restore from clean, tested backups. Leadership decides on the ransom with legal advice and law enforcement; CISA and the FBI advise against paying.', good: true, cost: 60, reply: 'Reconciliation back from Friday’s clean backup. No payment needed.', why: 'Tested backups are the best answer to ransomware, and payment decisions belong to leadership with legal input.' },
          { text: 'Negotiate yourself on the attackers’ chat site.', good: false, cost: 90, reply: 'Two hours of haggling, and they raised the price.', why: 'Negotiation, if any, needs legal and law-enforcement guidance and specialists.' },
        ],
      },
    ],
    win: [
      { who: 'aria', text: 'Replay complete. CERT-In report filed inside six hours, evidence intact, partners told, service restored.', glitch: true },
      { who: 'meera', text: 'That’s what preparation buys you, {name}: a bad night instead of a disaster.' },
    ],
    lose: [
      { who: 'aria', text: 'Replay failed. Either the clock ran out, or the shortcuts cost too much.', glitch: true },
      { who: 'meera', text: 'Look at which calls ate the time. Then run it again.' },
    ],
    sources: ['certin-directions', 'certin-faq', 'nist-sp800-61r2', 'rfc-3227', 'cisa-ransomware-guide'],
  },
}

for (const f of PRO_FLOORS) if (f.boss) BOSSES[f.boss.id] = f.boss
