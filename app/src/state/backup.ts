/* Backup codes: the whole save, compressed and written as text the player can paste
   anywhere (notes, email to themselves, a password manager) and paste back later.
   Nothing is uploaded; the code is made and read entirely in the browser. */

import { RANKS, studyStats } from './store'

const KEY = 'audit-trail-save-v1'
const PREFIX = 'ATB1.'
const MAX_BYTES = 2_000_000

function toB64Url(bytes: Uint8Array) {
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromB64Url(text: string) {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4)
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream) {
  const res = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream))
  return new Uint8Array(await res.arrayBuffer())
}

export function rawSave() {
  return localStorage.getItem(KEY) ?? '{}'
}

/** Makes a backup code from the current save. */
export async function makeCode(): Promise<string> {
  const json = new TextEncoder().encode(rawSave())
  if (typeof CompressionStream === 'function') {
    return PREFIX + 'z.' + toB64Url(await pipe(json, new CompressionStream('gzip')))
  }
  return PREFIX + 'p.' + toB64Url(json)
}

export interface BackupPreview {
  state: Record<string, unknown>
  name: string
  xp: number
  rank: string
  lessons: number
  streak: number
}

/** Reads a backup code or a backup file's text. Throws a plain-language error if it can't. */
export async function readBackup(input: string): Promise<BackupPreview> {
  const text = input.trim()
  let json: string
  if (text.startsWith(PREFIX)) {
    const body = text.slice(PREFIX.length).replace(/\s+/g, '')
    const mode = body.slice(0, 2)
    if (mode !== 'z.' && mode !== 'p.') throw new Error('That code is incomplete. Copy the whole code, starting with ATB1.')
    if (body.length > MAX_BYTES * 1.4) throw new Error('That code is too large to be an Audit Trail backup.')
    let bytes: Uint8Array
    try { bytes = fromB64Url(body.slice(2)) } catch { throw new Error('Part of that code is missing or changed. Copy the whole code again.') }
    if (mode === 'z.') {
      if (typeof DecompressionStream !== 'function') throw new Error('This browser can’t read compressed codes. Try the backup file instead.')
      try { json = new TextDecoder().decode(await pipe(bytes, new DecompressionStream('gzip'))) } catch { throw new Error('Part of that code is missing or changed. Copy the whole code again.') }
    } else {
      json = new TextDecoder().decode(bytes)
    }
  } else if (text.startsWith('{')) {
    json = text
  } else {
    throw new Error('That doesn’t look like an Audit Trail backup. Codes start with ATB1.')
  }
  if (json.length > MAX_BYTES) throw new Error('That backup is too large.')
  let parsed: unknown
  try { parsed = JSON.parse(json) } catch { throw new Error('That backup is damaged and can’t be read.') }
  const root = parsed as { state?: unknown }
  const state = (root && typeof root === 'object' && 'state' in root ? root.state : parsed) as Record<string, unknown>
  if (!state || typeof state !== 'object' || typeof state.xp !== 'number' || typeof state.completed !== 'object' || state.completed === null) {
    throw new Error('That backup is missing your progress, so it can’t be restored.')
  }
  const xp = state.xp as number
  let rank = RANKS[0].title
  RANKS.forEach((r) => { if (xp >= r.xp) rank = r.title })
  const st = studyStats(state.study as { days: Record<string, number> } | undefined, state.streak as { frozen: string[] } | undefined)
  return {
    state,
    name: typeof state.playerName === 'string' && state.playerName ? state.playerName : 'Unnamed player',
    xp,
    rank,
    lessons: Object.keys(state.completed as object).length,
    streak: st.streak,
  }
}
