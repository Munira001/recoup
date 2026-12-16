const REAL_KEY = 'recoup.claims.v1'
const TRACK_KEY = 'recoup.tracker.v1'
const addDays = (date, days) => new Date(new Date(date).getTime() + days * 86400000).toISOString()
const typeOf = card => card.type === 'flight' ? 'Flight' : card.type === 'invoice' || card.subtype === 'freelance' ? 'Invoice' : card.subtype === 'order' || card.subtype === 'food' ? 'Order' : card.subtype === 'accommodation' ? 'Hotel' : 'Subscription'
const statusOf = card => card.status === 'paid' ? 'Paid' : card.status === 'filed' ? (card.escalated ? 'Escalated' : 'Waiting') : 'Drafted'
const SYMBOLS = [['CA$', 'CAD'], ['A$', 'AUD'], ['NZ$', 'NZD'], ['GH₵', 'GHS'], ['KSh', 'KES'], ['R$', 'BRL'], ['MX$', 'MXN'], ['S$', 'SGD'], ['€', 'EUR'], ['£', 'GBP'], ['$', 'USD'], ['₹', 'INR'], ['₦', 'NGN'], ['¥', 'JPY'], ['R', 'ZAR']]
export function parseLocal(text) {
  const t = String(text || '').trim()
  const code = t.match(/^([\d,.]+)\s+([A-Z]{3})$/)
  if (code) return { amount: Number(code[1].replaceAll(',', '')), currency: code[2] }
  const hit = SYMBOLS.find(([sym]) => t.startsWith(sym))
  const num = hit && Number(t.slice(hit[0].length).trim().replaceAll(',', ''))
  return hit && num > 0 ? { amount: num, currency: hit[1] } : null
}
const isLive = s => s?.card?.claimId && !['not_eligible', 'needs_info'].includes(s.card.status)

export function readStored() {
  try { const all = JSON.parse(localStorage.getItem(REAL_KEY) || '[]'); return Array.isArray(all) ? all : [] } catch { return [] }
}

export function readOverlay() {
  try { const o = JSON.parse(localStorage.getItem(TRACK_KEY) || '{}'); return o && typeof o === 'object' ? o : {} } catch { return {} }
}

export function writeOverlay(claims) {
  try { localStorage.setItem(TRACK_KEY, JSON.stringify(Object.fromEntries(claims.map(c => [c.id, c])))) } catch {}
}

export function authToken() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('sb-') && key.endsWith('-auth-token')) {
        const value = JSON.parse(localStorage.getItem(key))
        return value?.access_token || value?.currentSession?.access_token || null
      }
    }
  } catch {}
  return null
}

export async function fetchRemote() {
  const token = authToken()
  if (!token) return []
  try {
    const res = await fetch('/api/claims', { headers: { Authorization: `Bearer ${token}` } })
    return res.ok ? (await res.json()).claims || [] : []
  } catch { return [] }
}

export function mergeStored(remote) {
  const byId = new Map(readStored().map(c => [c.card.claimId, c]))
  for (const r of remote) {
    const local = byId.get(r.card?.claimId)
    if (r.card?.claimId && (!local || r.updatedAt > local.updatedAt)) byId.set(r.card.claimId, r)
  }
  return [...byId.values()].sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
}

export function toTracker(stored, overlay) {
  const extras = Object.values(overlay).filter(c => c && !c.real)
  const real = stored.filter(isLive).map(({ card, createdAt, updatedAt }) => {
    const changed = updatedAt || createdAt || new Date().toISOString()
    const base = { id: card.claimId, real: true, sourceStatus: card.status, type: typeOf(card), company: String(card.recipient || card.title).replace(/\s+(customer relations|customer service|customer support|support|help ?desk)$/i, ''), title: card.title, ...(parseLocal(card.amountLocal) || { amount: Number(card.amountUsd || 0), currency: 'USD' }), usd: Number(card.amountUsd || 0), date: String(createdAt || changed).slice(0, 10), createdAt, letter: card.letter || null }
    const saved = overlay[card.claimId]
    if (saved && saved.sourceStatus === card.status) return { ...saved, ...base }
    const status = statusOf(card)
    const fresh = { ...base, status, recovered: status === 'Paid' ? base.amount : 0, deadline: ['Waiting', 'Escalated'].includes(status) ? addDays(changed, 14) : null, reminderAt: null, escalatedAt: status === 'Escalated' ? changed : null, rejectedReopened: false, evidence: saved?.evidence || {}, audit: [{ at: new Date(changed).toLocaleString(), from: '', to: status, note: 'Imported from Recoup.' }, ...(saved?.audit || [])] }
    return fresh
  })
  return [...extras, ...real]
}

export function writeBackPaid(id, recoveredUsd) {
  const all = readStored()
  const i = all.findIndex(c => c.card?.claimId === id)
  if (i >= 0) {
    all[i] = { ...all[i], card: { ...all[i].card, status: 'paid' }, updatedAt: new Date().toISOString() }
    try { localStorage.setItem(REAL_KEY, JSON.stringify(all)) } catch {}
  }
  const token = authToken()
  if (token) fetch('/api/claims', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ id, status: 'paid', recoveredUsd }) }).catch(() => {})
}
