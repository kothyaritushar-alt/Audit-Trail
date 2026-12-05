import { BOSSES } from '../content/boss'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'
import { CAREERS } from '../content/careers'

export type Screen =
  | { name: 'title' }
  | { name: 'hub' }
  | { name: 'lesson'; id: string }
  | { name: 'boss'; id: string }
  | { name: 'exam'; id: string }
  | { name: 'office' }

export type Panel = null | 'codex' | 'trail' | 'vault' | 'forge' | 'settings' | 'career'

export interface TrailEntry { t: number; text: string; kind: 'decision' | 'lesson' | 'rank' | 'system' }

export interface RiskRow {
  id: string
  risk: string
  category: string
  likelihood: number
  impact: number
  response: 'Mitigate' | 'Avoid' | 'Transfer' | 'Accept' | ''
  plan: string
  owner: string
  status: 'Open' | 'In progress' | 'Closed'
}

export interface SoaRow {
  applicable: 'Yes' | 'No' | ''
  why: string
  status: 'Implemented' | 'Partially implemented' | 'Planned' | 'Not implemented' | ''
}

/* A worked example for the fictional Novaterra case. Every other control starts undecided. */
export const SAMPLE_SOA: Record<string, SoaRow> = {
  '5.1': { applicable: 'Yes', why: 'Clause 5.2 requires an information security policy; Indus Ledger’s contract asks for documented policies.', status: 'Implemented' },
  '5.15': { applicable: 'Yes', why: 'R-01: staff access to the payout console must be limited to those who need it.', status: 'Implemented' },
  '5.17': { applicable: 'Yes', why: 'R-01: a phished staff password started the breach.', status: 'Implemented' },
  '5.18': { applicable: 'Yes', why: 'R-01: quarterly privileged access reviews (Q3 was late; corrective action recorded).', status: 'Implemented' },
  '5.23': { applicable: 'Yes', why: 'R-02: the payments platform runs on a cloud provider; storage settings need rules.', status: 'Partially implemented' },
  '5.26': { applicable: 'Yes', why: 'The breach showed we need a tested incident response process.', status: 'Implemented' },
  '5.28': { applicable: 'Yes', why: 'Breach investigations need intact logs kept as evidence.', status: 'Implemented' },
  '5.30': { applicable: 'Yes', why: 'R-03: the payout service runs in a single data centre.', status: 'Planned' },
  '6.3': { applicable: 'Yes', why: 'R-01: phishing awareness training for all staff.', status: 'Implemented' },
  '8.5': { applicable: 'Yes', why: 'R-01: multi-factor authentication for all staff logins.', status: 'Implemented' },
  '8.9': { applicable: 'Yes', why: 'R-02: a misconfigured storage bucket could expose merchant data.', status: 'Planned' },
  '8.13': { applicable: 'Yes', why: 'R-03: payout data must be recoverable after an outage.', status: 'Implemented' },
  '8.16': { applicable: 'Yes', why: 'Unusual-login alerts need someone watching and acting on them.', status: 'Partially implemented' },
  '8.30': { applicable: 'No', why: 'All software is built in-house; no development is outsourced (checked against the supplier list in March).', status: '' },
}

export interface Settings {
  sfx: number
  ambience: number
  muted: boolean
  motion: 'system' | 'reduce' | 'full'
  textSize: 'standard' | 'large'
  quality: 'auto' | 'high' | 'low'
}

export const RANKS = CAREERS.map((c) => ({ title: c.title, xp: c.xp }))

/** The player's character image for a rank (index 0 to 5). */
export function avatarSrc(look: 'a' | 'b', rank: number, kind: 'full' | 'bust' | 'face' = 'full') {
  return `${import.meta.env.BASE_URL}art/you/you-${look}-${rank + 1}${kind === 'full' ? '' : `-${kind}`}.webp`
}

export function rankFor(xp: number) {
  let i = 0
  RANKS.forEach((r, k) => { if (xp >= r.xp) i = k })
  const next = RANKS[i + 1]
  const pct = next ? (xp - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1
  return { index: i, ...RANKS[i], next, pct }
}

export const SAMPLE_REGISTER: RiskRow[] = [
  { id: 'R-01', risk: 'A fraudster (threat) uses a phished staff password to change merchant payout bank details (asset), because changes need no second approval (vulnerability), sending payouts to the wrong accounts (impact).', category: 'Fraud', likelihood: 4, impact: 5, response: 'Mitigate', plan: 'Mandatory MFA for staff; second approval for any bank-detail change; alert on changes.', owner: 'Head of Payouts', status: 'In progress' },
  { id: 'R-02', risk: 'An outsider scanning the internet (threat) finds a cloud storage bucket left open to the public (vulnerability) and downloads merchant names and phone numbers (asset), causing a data breach (impact).', category: 'Data protection', likelihood: 2, impact: 4, response: 'Mitigate', plan: 'Block public access by default; weekly configuration scan.', owner: 'Head of Engineering', status: 'Open' },
  { id: 'R-03', risk: 'A data-centre power failure (threat) takes the payout service (asset) offline because it runs in a single data centre (vulnerability), so merchants can’t be paid at peak hours (impact).', category: 'Availability', likelihood: 2, impact: 3, response: 'Mitigate', plan: 'Move the payout service to the hosting provider’s multi-zone setup and test failover every quarter.', owner: 'Head of Infrastructure', status: 'Open' },
]

export interface Toast { id: number; text: string; kind: 'xp' | 'codex' | 'info' | 'streak' | 'freeze' }

export type Experience = 'new' | 'it' | 'cyber'

export interface ExamRecord {
  attempts: number
  best: number
  total: number
  lastScore: number
  lastAt: number
  /** first pass (ms), 0 = not passed yet */
  passedAt: number
  /** score and date of the first pass, shown on the certificate */
  passScore: number
  /** certificate reference, made on the first pass */
  ref: string
  /** name to print on the certificate (Pro), defaults to the player name */
  certName: string
  /** the answers from a passing attempt, so the Pro server can check the score before publishing */
  proof?: ExamProof
  /** set when the player has published a check page for this certificate (Pro, opt-in) */
  published?: PublishedCert
}

/** One answered question: [question id, option order shown, answer picked (in shown positions)] */
export type ProofItem = [string, number[], number | number[] | null]
export interface ExamProof { score: number; items: ProofItem[] }
export interface PublishedCert { ref: string; name: string; score: number; total: number; at: number }

export interface StreakData {
  /** days (YYYY-MM-DD) covered by a streak freeze */
  frozen: string[]
  /** streak milestones already rewarded */
  claimed: number[]
  /** last day the freeze check ran */
  checked: string
}

interface State {
  // persisted
  playerName: string
  xp: number
  trust: number
  completed: Record<string, { at: number; correct: number; total: number }>
  bossWins: Record<string, number>
  answered: Record<string, boolean>
  vault: Record<string, { box: number; due: number }>
  codex: string[]
  trail: TrailEntry[]
  register: RiskRow[]
  soa: Record<string, SoaRow>
  forgeUnlocked: boolean
  seenTips: string[]
  settings: Settings
  /** seconds of active learning, per local day (YYYY-MM-DD) and per lesson; stays on this device */
  study: { days: Record<string, number>; lessons: Record<string, number> }
  experience: Experience | null
  /** floors passed with a placement check (world indexes) */
  testedOut: number[]
  streak: StreakData
  /** when the player last saved a backup (ms), 0 = never */
  lastBackup: number
  /** founding-pass reveals already shown, and when the last one was (ms); stays on this device */
  founder: { shown: string[]; last: number }
  exams: Record<string, ExamRecord>
  /** which of the two character looks the player picked */
  look: 'a' | 'b'
  // session
  screen: Screen
  panel: Panel
  toasts: Toast[]
  rankUp: string | null
  hoverFloor: number | null
  milestone: number | null
  // actions
  setName: (n: string) => void
  go: (s: Screen) => void
  open: (p: Panel) => void
  addXp: (n: number) => void
  addTrust: (n: number) => void
  log: (text: string, kind?: TrailEntry['kind']) => void
  unlockTerms: (ids: string[]) => void
  recordAnswer: (qid: string, right: boolean) => void
  reviewAnswer: (qid: string, right: boolean) => void
  completeLesson: (id: string, correct: number, total: number) => void
  winBoss: (id: string) => void
  setRegister: (rows: RiskRow[]) => void
  setSoa: (id: string, patch: Partial<SoaRow>) => void
  resetSoa: () => void
  toast: (text: string, kind?: Toast['kind']) => void
  dismissRankUp: () => void
  seeTip: (id: string) => void
  setSettings: (s: Partial<Settings>) => void
  setHoverFloor: (f: number | null) => void
  addStudy: (lessonId: string, seconds: number) => void
  setExperience: (e: Experience) => void
  passPlacement: (world: number) => void
  checkStreak: () => void
  dismissMilestone: () => void
  markBackup: () => void
  markFounder: (reason: string) => void
  recordExam: (id: string, title: string, score: number, total: number, passMark: number, proof?: ExamProof) => boolean
  setPublished: (id: string, pub: PublishedCert | null) => void
  setCertName: (id: string, name: string) => void
  setLook: (l: 'a' | 'b') => void
  resetAll: () => void
  importSave: (data: unknown) => boolean
}

const DAY = 24 * 60 * 60 * 1000
const BOX_DAYS = [0, 1, 3, 7, 16]
let toastId = 1

const initial = {
  playerName: '',
  xp: 0,
  trust: 50,
  completed: {},
  bossWins: {},
  answered: {},
  vault: {},
  codex: [] as string[],
  trail: [] as TrailEntry[],
  register: SAMPLE_REGISTER,
  soa: SAMPLE_SOA,
  forgeUnlocked: false,
  seenTips: [] as string[],
  study: { days: {}, lessons: {} } as { days: Record<string, number>; lessons: Record<string, number> },
  experience: null as Experience | null,
  testedOut: [] as number[],
  streak: { frozen: [], claimed: [], checked: '' } as StreakData,
  lastBackup: 0,
  founder: { shown: [], last: 0 } as { shown: string[]; last: number },
  exams: {} as Record<string, ExamRecord>,
  look: 'a' as 'a' | 'b',
  settings: { sfx: 0.8, ambience: 0.45, muted: false, motion: 'system', textSize: 'standard', quality: 'auto' } as Settings,
}

export const useGame = create<State>()(
  persist(
    (set, get) => ({
      ...initial,
      screen: { name: 'title' },
      panel: null,
      toasts: [],
      rankUp: null,
      hoverFloor: null,
      milestone: null,

      setName: (n) => set({ playerName: n.trim().slice(0, 24) }),
      go: (s) => set({ screen: s, panel: null }),
      open: (p) => set({ panel: p }),
      addXp: (n) => {
        const before = rankFor(get().xp)
        const xp = get().xp + n
        const after = rankFor(xp)
        set({ xp })
        get().toast(`+${n} XP`, 'xp')
        if (after.index > before.index) {
          set({ rankUp: after.title })
          get().log(`Promoted to ${after.title}.`, 'rank')
        }
      },
      addTrust: (n) => set({ trust: Math.max(0, Math.min(100, get().trust + n)) }),
      log: (text, kind = 'system') => set({ trail: [{ t: Date.now(), text, kind }, ...get().trail].slice(0, 300) }),
      unlockTerms: (ids) => {
        const have = new Set(get().codex)
        const fresh = ids.filter((i) => !have.has(i))
        if (!fresh.length) return
        set({ codex: [...get().codex, ...fresh] })
        get().toast(`${fresh.length} new ${fresh.length === 1 ? 'term' : 'terms'} in your Codex`, 'codex')
      },
      recordAnswer: (qid, right) => {
        const answered = { ...get().answered }
        const firstTime = !(qid in answered)
        answered[qid] = right
        const vault = { ...get().vault }
        if (!right) vault[qid] = { box: 0, due: Date.now() }
        set({ answered, vault })
        if (firstTime) get().addXp(right ? 20 : 5)
      },
      reviewAnswer: (qid, right) => {
        const vault = { ...get().vault }
        const cur = vault[qid] ?? { box: 0, due: Date.now() }
        if (right) {
          const box = cur.box + 1
          if (box >= BOX_DAYS.length) delete vault[qid]
          else vault[qid] = { box, due: Date.now() + BOX_DAYS[box] * DAY }
          get().addXp(10)
        } else {
          vault[qid] = { box: 0, due: Date.now() + 10 * 60 * 1000 }
        }
        set({ vault })
      },
      completeLesson: (id, correct, total) => {
        const first = !get().completed[id]
        set({ completed: { ...get().completed, [id]: { at: Date.now(), correct, total } } })
        const l = LESSON_BY_ID[id]
        if (first) {
          get().addXp(50)
          get().log(`Completed “${l?.title ?? id}” (${correct}/${total} correct first try).`, 'lesson')
          if (l?.unlocksForge && !get().forgeUnlocked) {
            set({ forgeUnlocked: true })
            get().log('Portfolio Forge unlocked.', 'system')
          }
        }
      },
      winBoss: (id) => {
        const first = !get().bossWins[id]
        set({ bossWins: { ...get().bossWins, [id]: Date.now() } })
        if (first) {
          get().addXp(200)
          get().log(BOSSES[id]?.winLog ?? 'Won a boss battle.', 'decision')
        }
      },
      setRegister: (rows) => set({ register: rows }),
      setSoa: (id, patch) => {
        const cur = get().soa[id] ?? { applicable: '', why: '', status: '' }
        set({ soa: { ...get().soa, [id]: { ...cur, ...patch } } })
      },
      resetSoa: () => set({ soa: SAMPLE_SOA }),
      toast: (text, kind = 'info') => {
        const id = toastId++
        set({ toasts: [...get().toasts, { id, text, kind }] })
        setTimeout(() => set({ toasts: get().toasts.filter((t) => t.id !== id) }), 2700)
      },
      dismissRankUp: () => set({ rankUp: null }),
      seeTip: (id) => set({ seenTips: [...get().seenTips, id] }),
      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      setHoverFloor: (f) => set({ hoverFloor: f }),
      addStudy: (lessonId, seconds) => {
        const st = get().study ?? { days: {}, lessons: {} }
        const day = dayKey()
        const before = st.days[day] ?? 0
        const study = {
          days: { ...st.days, [day]: before + seconds },
          lessons: { ...st.lessons, [lessonId]: (st.lessons[lessonId] ?? 0) + seconds },
        }
        set({ study })
        if (before < GOAL_SECONDS && before + seconds >= GOAL_SECONDS) {
          const stats = studyStats(study, get().streak)
          get().toast(stats.streak > 1 ? `Today’s 10 minutes done · ${stats.streak}-day streak` : 'Today’s 10 minutes done · streak started', 'streak')
          get().log(`Daily goal met: ${stats.streak}-day streak.`, 'system')
          const m = MILESTONES.find((x) => x.days === stats.streak)
          const sd = get().streak
          if (m && !sd.claimed.includes(m.days)) {
            set({ streak: { ...sd, claimed: [...sd.claimed, m.days] }, milestone: m.days })
            get().log(`Streak reward: ${m.name} (${m.days} days).`, 'rank')
            get().addXp(m.xp)
          }
        }
      },
      setExperience: (e) => set({ experience: e }),
      passPlacement: (world) => {
        if (get().testedOut.includes(world)) return
        set({ testedOut: [...get().testedOut, world] })
        get().log(`Passed the placement check for Floor ${WORLDS[world].floor}. Floor ${WORLDS[world + 1]?.floor ?? ''} is open.`, 'system')
      },
      checkStreak: () => {
        const today = dayKey()
        const sd = get().streak ?? { frozen: [], claimed: [], checked: '' }
        if (sd.checked === today) return
        const used = freezeGap(get().study, sd, new Date())
        set({ streak: { ...sd, frozen: [...sd.frozen, ...used], checked: today } })
        if (used.length) {
          get().toast(used.length === 1 ? 'A streak freeze covered the day you missed' : `${used.length} streak freezes covered the days you missed`, 'freeze')
          get().log(`Streak freeze used for ${used.join(', ')}.`, 'system')
        }
      },
      dismissMilestone: () => set({ milestone: null }),
      markBackup: () => set({ lastBackup: Date.now() }),
      recordExam: (id, title, score, total, passMark, proof) => {
        const prev = get().exams?.[id]
        const passed = score >= passMark
        const first = passed && !prev?.passedAt
        const now = Date.now()
        const ref = prev?.ref || (first ? `AT-${id.toUpperCase()}-${now.toString(36).toUpperCase().slice(-5)}-${Math.random().toString(36).slice(2, 6).toUpperCase()}` : '')
        const rec: ExamRecord = {
          attempts: (prev?.attempts ?? 0) + 1,
          best: Math.max(prev?.best ?? 0, score),
          total,
          lastScore: score,
          lastAt: now,
          passedAt: prev?.passedAt || (passed ? now : 0),
          passScore: prev?.passScore || (passed ? score : 0),
          ref,
          certName: prev?.certName || get().playerName,
          // keep the first passing paper; a save from before this was kept gets the next passing one
          proof: prev?.proof || (passed && proof ? proof : undefined),
          published: prev?.published,
        }
        set({ exams: { ...get().exams, [id]: rec } })
        get().log(`${title}: ${score} of ${total}${passed ? ', passed' : ''}.`, passed ? 'rank' : 'system')
        if (first) get().addXp(150)
        return first
      },
      setLook: (l) => set({ look: l }),
      setPublished: (id, pub) => {
        const rec = get().exams?.[id]
        if (!rec) return
        const next: ExamRecord = { ...rec, published: pub ?? undefined }
        if (pub) next.certName = pub.name
        set({ exams: { ...get().exams, [id]: next } })
      },
      setCertName: (id, name) => {
        const rec = get().exams?.[id]
        if (rec) set({ exams: { ...get().exams, [id]: { ...rec, certName: name.slice(0, 60) } } })
      },
      markFounder: (reason) => {
        const f = get().founder ?? { shown: [], last: 0 }
        set({ founder: { shown: f.shown.includes(reason) ? f.shown : [...f.shown, reason], last: Date.now() } })
      },
      resetAll: () => set({ ...initial, register: SAMPLE_REGISTER, soa: SAMPLE_SOA, screen: { name: 'title' }, panel: null }),
      importSave: (data) => {
        if (!data || typeof data !== 'object') return false
        const d = data as Partial<typeof initial>
        if (typeof d.xp !== 'number' || !d.completed) return false
        set({ ...initial, ...d, settings: { ...initial.settings, ...(d.settings ?? {}) }, streak: { ...initial.streak, ...(d.streak ?? {}), checked: '' } })
        return true
      },
    }),
    {
      name: 'audit-trail-save-v1',
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>
        return { ...current, ...p, streak: { ...initial.streak, ...(p.streak ?? {}) }, testedOut: p.testedOut ?? [], experience: p.experience ?? null, founder: { ...initial.founder, ...(p.founder ?? {}) }, exams: p.exams ?? {}, look: p.look === 'b' ? 'b' : 'a' }
      },
      partialize: (s) => ({
        playerName: s.playerName, xp: s.xp, trust: s.trust, completed: s.completed, bossWins: s.bossWins,
        answered: s.answered, vault: s.vault, codex: s.codex, trail: s.trail, register: s.register, soa: s.soa,
        forgeUnlocked: s.forgeUnlocked, seenTips: s.seenTips, settings: s.settings, study: s.study,
        experience: s.experience, testedOut: s.testedOut, streak: s.streak, lastBackup: s.lastBackup, founder: s.founder, exams: s.exams, look: s.look,
      }),
    },
  ),
)

/* ---------------------------------------------------------------- progress helpers */
export function worldProgress(worldIndex: number, completed: Record<string, unknown>, bossWins: Record<string, unknown>) {
  const w = WORLDS[worldIndex]
  const done = w.lessons.filter((id) => completed[id]).length
  const bossDone = w.boss ? !!bossWins[w.boss] : true
  const total = w.lessons.length + (w.boss ? 1 : 0)
  const count = done + (w.boss && bossDone ? 1 : 0)
  return { done: count, total, complete: w.open && total > 0 && count === total }
}

export function isWorldUnlocked(worldIndex: number, completed: Record<string, unknown>, bossWins: Record<string, unknown>) {
  if (!WORLDS[worldIndex]?.open) return false
  if (worldIndex === 0 || WORLDS[worldIndex].pro) return true
  if (useGame.getState().testedOut?.includes(worldIndex - 1)) return true
  return worldProgress(worldIndex - 1, completed, bossWins).complete
}

export function isLessonUnlocked(worldIndex: number, lessonIdx: number, completed: Record<string, unknown>, bossWins: Record<string, unknown>) {
  if (!isWorldUnlocked(worldIndex, completed, bossWins)) return false
  if (lessonIdx === 0) return true
  return !!completed[WORLDS[worldIndex].lessons[lessonIdx - 1]]
}

/** The next thing the player should do. */
export function nextUp(completed: Record<string, unknown>, bossWins: Record<string, unknown>):
  | { kind: 'lesson'; id: string; world: number }
  | { kind: 'boss'; id: string; world: number }
  | { kind: 'done' } {
  const skipped = useGame.getState().testedOut ?? []
  for (let w = 0; w < WORLDS.length; w++) {
    const world = WORLDS[w]
    if (!world.open) break
    if (skipped.includes(w) && !world.lessons.some((id) => completed[id])) continue
    for (const id of world.lessons) if (!completed[id]) return { kind: 'lesson', id, world: w }
    if (world.boss && !bossWins[world.boss]) return { kind: 'boss', id: world.boss, world: w }
  }
  return { kind: 'done' }
}

/** The next lesson or boss on one floor, or null when it's cleared or closed. */
export function nextInWorld(w: number, completed: Record<string, unknown>, bossWins: Record<string, unknown>):
  | { kind: 'lesson' | 'boss'; id: string } | null {
  const world = WORLDS[w]
  if (!world?.open) return null
  for (const id of world.lessons) if (!completed[id]) return { kind: 'lesson', id }
  if (world.boss && !bossWins[world.boss]) return { kind: 'boss', id: world.boss }
  return null
}

export function fill(text: string, name: string) {
  return text.replaceAll('{name}', name || 'there')
}


/* ------------------------------------------------------------ learning time */
export function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/* ------------------------------------------------------------ streak rules
   A streak day needs 10 minutes of active learning. Days before RULE_START keep the old
   one-minute rule so nobody loses a streak they earned under it. Five freezes a month cover
   missed days automatically; a frozen day keeps the streak alive but doesn't add to it. */
export const GOAL_SECONDS = 600
export const RULE_START = '2026-12-05'
const OLD_GOAL = 60
export const FREEZES_PER_MONTH = 5

export const MILESTONES = [
  { days: 7, name: 'Week One', xp: 30 },
  { days: 15, name: 'Fortnight Focus', xp: 50 },
  { days: 30, name: 'Monthly Habit', xp: 100 },
  { days: 50, name: 'Fifty Strong', xp: 150 },
  { days: 90, name: 'Quarter Committed', xp: 250 },
  { days: 150, name: 'Unstoppable', xp: 400 },
  { days: 200, name: 'Double Century', xp: 500 },
  { days: 250, name: 'Iron Habit', xp: 600 },
  { days: 300, name: 'Three Hundred', xp: 700 },
  { days: 365, name: 'A Year of GRC', xp: 1000 },
  { days: 500, name: 'Five Hundred', xp: 1200 },
  { days: 730, name: 'Two Years Strong', xp: 1500 },
  { days: 1000, name: 'Thousand-Day Legend', xp: 2000 },
]

/** Flame colour tier by current streak. */
export function flameTier(streak: number) {
  return streak >= 365 ? 'gold' : streak >= 90 ? 'violet' : streak >= 30 ? 'blue' : streak >= 7 ? 'amber' : 'ember'
}

function parseDay(k: string) {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
function shift(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate() + n); return x }

export function dayCounts(k: string, seconds: number) {
  return seconds >= (k < RULE_START ? OLD_GOAL : GOAL_SECONDS)
}

type StudyLike = { days: Record<string, number> } | undefined
type StreakLike = Pick<StreakData, 'frozen'> | undefined

/** Days that a missed-day gap would need frozen right now, if every one of them can be. */
export function freezeGap(study: StudyLike, sd: StreakLike, now = new Date()): string[] {
  const days = study?.days ?? {}
  const frozen = new Set(sd?.frozen ?? [])
  const on = (k: string) => dayCounts(k, days[k] ?? 0) || frozen.has(k)
  const gap: string[] = []
  let cur = shift(now, -1)
  for (let i = 0; i < 40; i++) {
    const k = dayKey(cur)
    if (on(k)) break
    gap.unshift(k)
    cur = shift(cur, -1)
    if (i === 39) return []          // no streak to protect
  }
  if (!gap.length) return []
  // a streak must exist right before the gap
  const before = dayKey(shift(parseDay(gap[0]), -1))
  if (!dayCounts(before, days[before] ?? 0) && !frozen.has(before)) return []
  const usedBy = (month: string) => [...frozen].filter((k) => k.startsWith(month)).length
  const need: Record<string, number> = {}
  for (const k of gap) need[k.slice(0, 7)] = (need[k.slice(0, 7)] ?? 0) + 1
  for (const [month, n] of Object.entries(need)) if (usedBy(month) + n > FREEZES_PER_MONTH) return []
  return gap
}

export function studyStats(study: StudyLike, sd?: StreakLike, now = new Date()) {
  const days = study?.days ?? {}
  const frozen = new Set(sd?.frozen ?? [])
  const total = Object.values(days).reduce((a, b) => a + b, 0)
  const todayKey = dayKey(now)
  const today = days[todayKey] ?? 0
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shift(now, -(6 - i))
    const key = dayKey(d)
    return { key, label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), seconds: days[key] ?? 0, frozen: frozen.has(key), counts: dayCounts(key, days[key] ?? 0) }
  })
  const active = (k: string) => dayCounts(k, days[k] ?? 0)
  // current streak: today counts once the goal is met; until then the streak runs to yesterday
  let streak = 0
  let cur = active(todayKey) ? new Date(now) : shift(now, -1)
  for (let i = 0; i < 4000; i++) {
    const k = dayKey(cur)
    if (active(k)) streak++
    else if (!frozen.has(k)) break
    cur = shift(cur, -1)
  }
  // longest streak ever (frozen days bridge gaps but don't add)
  const keys = [...new Set([...Object.keys(days).filter(active), ...frozen])].sort()
  let best = 0, run = 0, prev: Date | null = null
  for (const k of keys) {
    const d = parseDay(k)
    const linked = prev && Math.round((d.getTime() - prev.getTime()) / DAY) === 1
    run = (linked ? run : 0) + (active(k) ? 1 : 0)
    best = Math.max(best, run); prev = d
  }
  best = Math.max(best, streak)
  const month = todayKey.slice(0, 7)
  const freezesLeft = Math.max(0, FREEZES_PER_MONTH - [...frozen].filter((k) => k.startsWith(month)).length)
  const goal = todayKey < RULE_START ? OLD_GOAL : GOAL_SECONDS
  const next = MILESTONES.find((m) => m.days > streak) ?? null
  return { total, today, week, streak, best, freezesLeft, goal, goalDone: today >= goal, next }
}

export function fmtDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  if (m < 1) return 'under a minute'
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} h ${r} min` : `${h} h`
}
