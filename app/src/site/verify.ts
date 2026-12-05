// Public certificate check page (Pro edition). It reads the record from Audit Trail's server
// and shows it as text, so nothing on the page can be faked by editing a printed copy.
import './site'
import './pro-pages.css'

interface Record { ref: string; name: string; exam: string; floor: number; score: number; total: number; passPct: number; publishedAt: number }

const $ = (id: string) => document.getElementById(id)!
const REF = /^AT-[0-9A-Z]{5}-[0-9A-Z]{5}$/
const clean = (s: string) => s.trim().toUpperCase().replace(/\s+/g, '')
const longDate = (ms: number) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })

function fromPath() {
  const m = location.pathname.match(/\/verify\/([^/]+)$/)
  return m ? clean(decodeURIComponent(m[1])) : clean(new URLSearchParams(location.search).get('ref') ?? '')
}

function show(state: 'found' | 'missing' | 'empty' | 'error', rec?: Record, ref = '') {
  const title = $('v-title'), lede = $('v-lede'), stamp = $('v-stamp')
  $('v-record').hidden = state !== 'found'
  $('v-meaning').hidden = state !== 'found'
  stamp.hidden = state !== 'found' && state !== 'missing'
  stamp.classList.toggle('is-red', state === 'missing')
  if (state === 'found' && rec) {
    title.textContent = 'This certificate is on record'
    lede.textContent = 'Audit Trail’s records match these details.'
    stamp.innerHTML = '<small>Audit Trail</small><b>On record</b>'
    $('v-name').textContent = rec.name
    $('v-exam').textContent = `${rec.exam}, Floor ${rec.floor}`
    $('v-score').textContent = `${rec.score} out of ${rec.total} (${Math.round((rec.score / rec.total) * 100)}%). The pass mark is ${rec.passPct}%.`
    $('v-date').textContent = longDate(rec.publishedAt)
    $('v-ref').textContent = rec.ref
    document.title = `${rec.name}: certificate check, Audit Trail`
  } else if (state === 'missing') {
    title.textContent = 'No certificate with this reference'
    lede.textContent = `There is no published certificate with the reference ${ref}. Check it was typed exactly as printed. If it was, the owner may have withdrawn it, or the certificate isn’t genuine.`
    stamp.innerHTML = '<small>Not on</small><b>Record</b>'
  } else if (state === 'error') {
    title.textContent = 'We couldn’t check right now'
    lede.textContent = 'Audit Trail’s records didn’t answer. Check your internet connection and try again in a minute.'
  } else {
    title.textContent = 'Check a certificate'
    lede.textContent = 'Type the reference printed at the bottom of an Audit Trail certificate, or scan its QR code.'
  }
}

async function check(ref: string) {
  if (!ref) return show('empty')
  ;($('v-input') as HTMLInputElement).value = ref
  if (!REF.test(ref)) return show('missing', undefined, ref)
  try {
    const res = await fetch(`/api/verify/${encodeURIComponent(ref)}`, { headers: { accept: 'application/json' } })
    if (res.status === 404) return show('missing', undefined, ref)
    if (!res.ok) return show('error')
    show('found', (await res.json()) as Record)
  } catch {
    show('error')
  }
}

$('v-form').addEventListener('submit', (e) => {
  e.preventDefault()
  const ref = clean(($('v-input') as HTMLInputElement).value)
  if (!ref) return
  history.pushState(null, '', `/verify/${encodeURIComponent(ref)}`)
  void check(ref)
})
window.addEventListener('popstate', () => void check(fromPath()))
void check(fromPath())
