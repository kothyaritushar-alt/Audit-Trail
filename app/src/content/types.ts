export type SpeakerId = 'meera' | 'kabir' | 'aria' | 'farah' | 'ruth' | 'you' | 'narrator'

export type SfxId =
  | 'ui-click' | 'ui-select' | 'correct' | 'wrong' | 'xp' | 'rank-up' | 'stamp' | 'paper'
  | 'message' | 'alarm' | 'elevator' | 'typing' | 'boss-hit' | 'unlock'
  | 'ui-hover' | 'panel-open' | 'panel-close' | 'streak' | 'reward' | 'freeze' | 'blip' | 'save'

export type AmbienceId = 'amb-night' | 'amb-tension' | 'amb-office' | 'amb-clock'

export type VisualId = 'grc' | 'cia' | 'docs' | 'controls' | 'themes' | 'risk' | 'heatmap' | 'ale' | 'appetite' | 'treat' | 'register'
  | 'certchain' | 'clauses' | 'scope' | 'newcontrols' | 'soa' | 'evidence' | 'checkloop' | 'stages'
  | 'csfwheel' | 'csfcore' | 'profilegap' | 'tiers' | 'control' | 'fips199' | 'rmf' | 'crosswalk'
  | 'irmodel' | 'containment' | 'custody' | 'certin' | 'clocks' | 'lessons'

export interface Line {
  who: SpeakerId
  text: string
  glitch?: boolean
}

export interface SingleQ {
  type: 'single'
  prompt: string
  options: string[]
  answer: number
  explain: string
  sources?: string[]
}
export interface MultiQ {
  type: 'multi'
  prompt: string
  options: string[]
  answers: number[]
  explain: string
  sources?: string[]
}
export interface OrderQ {
  type: 'order'
  prompt: string
  /** items in the correct order */
  items: string[]
  explain: string
  sources?: string[]
}
export interface SortQ {
  type: 'sort'
  prompt: string
  buckets: string[]
  items: { text: string; bucket: number }[]
  explain: string
  sources?: string[]
}
export interface NumberQ {
  type: 'number'
  prompt: string
  answer: number
  tolerance?: number
  prefix?: string
  unit?: string
  hint?: string
  explain: string
  sources?: string[]
}
export interface GridQ {
  type: 'grid'
  prompt: string
  /** [likelihood, impact], each 1..5 */
  answer: [number, number]
  explain: string
  sources?: string[]
}
/** Find the flawed line in a short document (audit-style). */
export interface SpotQ {
  type: 'spot'
  prompt: string
  doc: { title: string; meta?: string; lines: string[] }
  answer: number
  explain: string
  sources?: string[]
}
/** Spin-the-wheel sorter: one card at a time, tap the NIST CSF function it belongs to.
    Functions: 0 Govern (centre), 1 Identify, 2 Protect, 3 Detect, 4 Respond, 5 Recover. */
export interface WheelQ {
  type: 'wheel'
  prompt: string
  items: { text: string; fn: number; why: string }[]
  explain: string
  sources?: string[]
}
/** Memory match: flip two cards at a time to pair each left item with its right item. */
export interface PairsQ {
  type: 'pairs'
  prompt: string
  pairs: [string, string][]
  explain: string
  sources?: string[]
}
/** Pick one option on every row (e.g. rate confidentiality, integrity and availability). */
export interface RowsQ {
  type: 'rows'
  prompt: string
  options: string[]
  rows: { label: string; detail?: string; answer: number }[]
  explain: string
  sources?: string[]
}
export type Question = SingleQ | MultiQ | OrderQ | SortQ | NumberQ | GridQ | SpotQ | WheelQ | PairsQ | RowsQ

export interface SceneBeat {
  kind: 'scene'
  id: string
  setting?: string
  lines: Line[]
  sfx?: SfxId
  ambience?: AmbienceId
}
export interface ConceptBeat {
  kind: 'concept'
  id: string
  title: string
  plain: string
  detail?: string
  example?: string
  formal?: { text: string; source: string; label: string }
  visual?: VisualId
  sources: string[]
  terms?: string[]
}
export interface QuestionBeat {
  kind: 'question'
  id: string
  q: Question
}
export interface ChoiceBeat {
  kind: 'choice'
  id: string
  who: SpeakerId
  prompt: string
  options: { text: string; outcome: string; trust: number; trail: string; good: boolean }[]
}
export interface RecapBeat {
  kind: 'recap'
  id: string
  points: string[]
}
export type Beat = SceneBeat | ConceptBeat | QuestionBeat | ChoiceBeat | RecapBeat

export interface Lesson {
  id: string
  world: number
  title: string
  summary: string
  minutes: number
  beats: Beat[]
  unlocksForge?: boolean
}

export interface BossRound {
  claim: string
  /** evidence mode: what kind of evidence each option is (Record, Policy, Promise…) */
  options: { text: string; good: boolean; reply: string; why: string; kind?: string; /** clock mode: minutes this choice costs */ cost?: number }[]
}
export interface Boss {
  id: string
  world: number
  title: string
  opponent: SpeakerId
  setting: string
  intro: Line[]
  rounds: BossRound[]
  start: number
  goal: number
  win: Line[]
  lose: Line[]
  sources: string[]
  /** 'debate' (default): answer a claim. 'evidence': pick the evidence that proves it. 'clock': every choice costs time against a deadline. */
  mode?: 'debate' | 'evidence' | 'clock'
  /** clock mode: minutes available and what the deadline is */
  clock?: { minutes: number; label: string; startAt: string }
  meterLabel?: string
  badge: string
  /** shown on the Next up card */
  pitch: string
  enterLabel: string
  winLog: string
  loseLog: string
  stamps: { win: [string, string]; lose: [string, string] }
}

export interface World {
  floor: number
  title: string
  tagline: string
  topics: string
  lessons: string[]
  boss?: string
  open: boolean
  /** a Pro floor: open without finishing the floor below */
  pro?: boolean
}

export interface Source {
  title: string
  publisher: string
  url: string
  note?: string
  /** when this source was last opened and checked; defaults to CHECKED_ON */
  checked?: string
}

export interface Term {
  id: string
  term: string
  plain: string
  formal?: { text: string; source: string; label: string }
  sources: string[]
  floor: number
}
