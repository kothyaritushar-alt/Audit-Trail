import type { Boss } from './types'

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
}
