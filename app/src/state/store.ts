import { BOSSES } from '../content/boss'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { LESSON_BY_ID, WORLDS } from '../content/worlds'

export type Screen =
  | { name: 'title' }
  | { name: 'hub' }
  | { name: 'lesson'; id: string }
  | { name: 'boss'; id: string }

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

export const RANKS = [
  { title: 'Intern', xp: 0 },
  { title: 'GRC Analyst', xp: 300 },
  { title: 'Senior Analyst', xp: 900 },
  { title: 'Lead Auditor', xp: 2000 },
  { title: 'GRC Manager', xp: 3500 },
  { title: 'CISO', xp: 5500 },
]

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

export interface Toast { id: number; text: string; kind: 'xp' | 'codex' | 'info' }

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
  // session
  screen: Screen
  panel: Panel
  toasts: Toast[]
  rankUp: string | null
  hoverFloor: number | null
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
        set({ study: {
          days: { ...st.days, [day]: (st.days[day] ?? 0) + seconds },
          lessons: { ...st.lessons, [lessonId]: (st.lessons[lessonId] ?? 0) + seconds },
        } })
      },
      resetAll: () => set({ ...initial, register: SAMPLE_REGISTER, soa: SAMPLE_SOA, screen: { name: 'title' }, panel: null }),
      importSave: (data) => {
        if (!data || typeof data !== 'object') return false
        const d = data as Partial<typeof initial>
        if (typeof d.xp !== 'number' || !d.completed) return false
        set({ ...initial, ...d, settings: { ...initial.settings, ...(d.settings ?? {}) } })
        return true
      },
    }),
    {
      name: 'audit-trail-save-v1',
      partialize: (s) => ({
        playerName: s.playerName, xp: s.xp, trust: s.trust, completed: s.completed, bossWins: s.bossWins,
        answered: s.answered, vault: s.vault, codex: s.codex, trail: s.trail, register: s.register, soa: s.soa,
        forgeUnlocked: s.forgeUnlocked, seenTips: s.seenTips, settings: s.settings, study: s.study,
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
  if (worldIndex === 0) return true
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
  for (let w = 0; w < WORLDS.length; w++) {
    const world = WORLDS[w]
    if (!world.open) break
    for (const id of world.lessons) if (!completed[id]) return { kind: 'lesson', id, world: w }
    if (world.boss && !bossWins[world.boss]) return { kind: 'boss', id: world.boss, world: w }
  }
  return { kind: 'done' }
}

export function fill(text: string, name: string) {
  return text.replaceAll('{name}', name || 'there')
}


/* ------------------------------------------------------------ learning time */
export function dayKey(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** A day counts towards a streak once it has at least a minute of active learning. */
const COUNTS = 60

export function studyStats(study: { days: Record<string, number> } | undefined, now = new Date()) {
  const days = study?.days ?? {}
  const total = Object.values(days).reduce((a, b) => a + b, 0)
  const today = days[dayKey(now)] ?? 0
  // last 7 days, oldest first
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now); d.setDate(now.getDate() - (6 - i))
    return { key: dayKey(d), label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), seconds: days[dayKey(d)] ?? 0 }
  })
  // current streak: counts today if learned today, otherwise ends yesterday
  let streak = 0
  const cur = new Date(now)
  if ((days[dayKey(cur)] ?? 0) < COUNTS) cur.setDate(cur.getDate() - 1)
  while ((days[dayKey(cur)] ?? 0) >= COUNTS) { streak++; cur.setDate(cur.getDate() - 1) }
  // longest streak ever
  const keys = Object.keys(days).filter((k) => days[k] >= COUNTS).sort()
  let best = 0, run = 0, prev: Date | null = null
  for (const k of keys) {
    const [y, m, dd] = k.split('-').map(Number)
    const d = new Date(y, m - 1, dd)
    run = prev && Math.round((d.getTime() - prev.getTime()) / DAY) === 1 ? run + 1 : 1
    best = Math.max(best, run); prev = d
  }
  return { total, today, week, streak, best }
}

export function fmtDuration(seconds: number) {
  const m = Math.floor(seconds / 60)
  if (m < 1) return 'under a minute'
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${h} h ${r} min` : `${h} h`
}
