// Treat YYYY-MM-DD as a civil date. UTC arithmetic avoids DST and midnight shifts.
export function localToday(now = new Date()) {
  return dateKey(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
}
export function dateKey(time: number) {
  return new Date(time).toISOString().slice(0, 10)
}
export function addDays(key: string, count: number) {
  return dateKey(Date.parse(key) + count * 86400000)
}
export function moveMonth(key: string, delta: number) {
  const date = new Date(key)
  const month = date.getUTCMonth() + delta
  const year = date.getUTCFullYear()
  const last = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return dateKey(Date.UTC(year, month, Math.min(date.getUTCDate(), last)))
}
export function calendarDays(key: string) {
  const first = key.slice(0, 8) + '01'
  const offset = new Date(first).getUTCDay()
  return Array.from({ length: 42 }, (_, i) => addDays(first, i - offset))
}
