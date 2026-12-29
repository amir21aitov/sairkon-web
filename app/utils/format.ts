export function toNum(v: string | number | null | undefined): number {
  if (v == null) return 0
  const n = typeof v === 'number' ? v : parseFloat(v)
  return Number.isFinite(n) ? n : 0
}

export function fmtInt(v: string | number | null | undefined): string {
  return Math.round(toNum(v)).toLocaleString('ru-RU')
}

export function fmtMoney(v: string | number | null | undefined): string {
  return `${fmtInt(v)} сум`
}

/** '2026-12-23 22:36:58+05' -> Date */
export function parseApiDate(s: string | null | undefined): Date | null {
  if (!s) return null
  const iso = s.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

export function fmtTime(s: string | null | undefined): string {
  const d = parseApiDate(s)
  return d ? d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : '—'
}

export function fmtDate(s: string | null | undefined): string {
  const d = parseApiDate(s)
  return d ? d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
}

export function fmtDateTime(s: string | null | undefined): string {
  const d = parseApiDate(s)
  if (!d) return '—'
  return `${d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}, ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
}
