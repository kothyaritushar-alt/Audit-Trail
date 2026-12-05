/* Pro-only floors (Floor 6 onwards). The free edition ships with none.
   The Pro edition is built from a private repository that replaces this file with the real
   content, so paid floors never appear in the open-source code. Everything that reads floors,
   lessons, bosses, Codex terms, sources and exams merges these lists in. */

import type { Boss, Lesson, Source, Term } from './types'
import type { Exam } from './exams'

export interface ProFloor {
  /** world index (Floor 6 = 5) */
  world: number
  lessons: Lesson[]
  boss?: Boss
}

export const PRO_FLOORS: ProFloor[] = []
export const PRO_TERMS: Term[] = []
export const PRO_SOURCES: Record<string, Source> = {}
export const PRO_EXAMS: Exam[] = []
