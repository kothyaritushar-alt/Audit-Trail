import type { SpeakerId } from './types'

export interface Character {
  id: SpeakerId
  name: string
  role: string
  color: string
  img?: string
}

export const CHARACTERS: Record<SpeakerId, Character> = {
  meera: { id: 'meera', name: 'Meera Rao', role: 'Head of GRC, your mentor', color: '#2ee69b', img: 'art/meera.webp' },
  kabir: { id: 'kabir', name: 'Kabir Sethi', role: 'Chief Operating Officer', color: '#f5a524', img: 'art/kabir.webp' },
  aria: { id: 'aria', name: 'ARIA', role: 'Novaterra’s in-house AI assistant', color: '#c9d2ff', img: 'art/aria.webp' },
  farah: { id: 'farah', name: 'Farah Siddiqui', role: 'Lead auditor, Halden Certification', color: '#5cc8ff', img: 'art/farah.webp' },
  ruth: { id: 'ruth', name: 'Ruth Calloway', role: 'Authorizing official, US grants pilot', color: '#ff8a65', img: 'art/ruth.webp' },
  you: { id: 'you', name: 'You', role: 'GRC Intern', color: '#eceffb' },
  narrator: { id: 'narrator', name: 'Novaterra Pay', role: '', color: '#a9b1d6' },
}
