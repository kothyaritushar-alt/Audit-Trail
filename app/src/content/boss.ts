import type { Boss } from './types'

export const BOSSES: Record<string, Boss> = {
  'b1-launch': {
    id: 'b1-launch',
    world: 1,
    title: 'The Launch Committee',
    opponent: 'kabir',
    setting: 'Floor 2 boardroom · 6:30 p.m.',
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
}
