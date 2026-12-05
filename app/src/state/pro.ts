/* The Pro edition: a separate private build (VITE_EDITION=pro) served by Audit Trail's own
   server, which lets founders in with their private link. These calls only exist there:
   the free edition never talks to a server. */

import type { ExamProof, PublishedCert } from './store'

export const PRO = import.meta.env.VITE_EDITION === 'pro'

/** The public page where anyone can check a published certificate. */
export const checkUrl = (ref: string) => `${location.origin}/verify/${ref}`

async function call<T>(path: string, init: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, { credentials: 'same-origin', ...init, headers: { 'content-type': 'application/json', ...(init.headers ?? {}) } })
  } catch {
    throw new Error('Couldn’t reach Audit Trail. Check your internet connection and try again.')
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string } & T
  if (!res.ok) throw new Error(data.error || 'Something went wrong on our side. Try again in a minute.')
  return data
}

/** Publishes a check page. The server works out the score from the answers itself. */
export function publishCertificate(exam: string, name: string, proof: ExamProof) {
  return call<PublishedCert>('/api/certificates', { method: 'POST', body: JSON.stringify({ exam, name, items: proof.items }) })
}

/** Removes a published check page for good. */
export function withdrawCertificate(ref: string) {
  return call<{ ok: true }>(`/api/certificates/${encodeURIComponent(ref)}`, { method: 'DELETE' })
}
