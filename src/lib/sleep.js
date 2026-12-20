export const MOODS = [
  { emoji: '😄', label: 'Senang' },
  { emoji: '🙂', label: 'Cukup baik' },
  { emoji: '😐', label: 'Biasa saja' },
  { emoji: '😴', label: 'Mengantuk' },
  { emoji: '😫', label: 'Lelah' },
  { emoji: '😍', label: 'Bahagia banget' },
  { emoji: '😌', label: 'Tenang' },
  { emoji: '🤩', label: 'Bersemangat' },
  { emoji: '😕', label: 'Kurang baik' },
  { emoji: '😟', label: 'Cemas' },
  { emoji: '😢', label: 'Sedih' },
]
export const TAGS = ['Tugas/Laprak', 'Game', 'Sosial Media', 'Overthinking', 'Lainnya']

const toMin = (t) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// Menangani tidur melewati tengah malam (23:00 -> 06:00 = 420 menit)
export const calcDuration = (sleep, wake) => (toMin(wake) - toMin(sleep) + 1440) % 1440

// Aturan if-else, target dewasa 7-9 jam (indikator aplikasi, bukan diagnosis medis)
export function calcScore(min) {
  const h = min / 60
  if (h >= 7 && h <= 9) return 100
  if ((h >= 6 && h < 7) || (h > 9 && h <= 10)) return 80
  if (h >= 5 && h < 6) return 60
  if (h >= 4 && h < 5) return 40
  return 20
}

export const scoreLabel = (s) =>
  s >= 90 ? 'Optimal' : s >= 70 ? 'Cukup' : s >= 50 ? 'Kurang' : 'Sangat kurang'

export const fmt = (min) => `${Math.floor(min / 60)}j ${min % 60}m`

export function streak(logs) {
  const days = [...new Set(logs.map((l) => l.log_date))].sort().reverse()
  let n = days.length ? 1 : 0
  for (let i = 1; i < days.length; i++) {
    if ((new Date(days[i - 1]) - new Date(days[i])) / 86400000 === 1) n++
    else break
  }
  return n
}

export function badges(logs) {
  const recordedNights = new Set(logs.map((log) => log.log_date))
  const sufficientSleepNights = new Set(
    logs
      .filter((log) => log.duration_min >= 420 && log.duration_min <= 540)
      .map((log) => log.log_date),
  )
  return [
    { name: 'Pemula', desc: 'Catat tidur pertamamu', cur: Math.min(recordedNights.size, 1), max: 1 },
    { name: 'Streak 3', desc: '3 hari pencatatan berturut-turut', cur: Math.min(streak(logs), 3), max: 3 },
    { name: 'Tidur Cukup', desc: '5 malam tidur 7–9 jam', cur: Math.min(sufficientSleepNights.size, 5), max: 5 },
  ]
}
