import { useEffect, useMemo, useState } from 'react'
import {
  Award, BarChart3, CalendarDays, Check, Clock3, CloudMoon,
  LayoutDashboard, Lightbulb, LogOut, Moon, Plus, Target, Trash2,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import MovingSky from '../components/MovingSky'
import { MOODS, TAGS, calcDuration, calcScore, scoreLabel, fmt, streak, badges } from '../lib/sleep'

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const card = 'rounded-[26px] border border-white/10 bg-[#151d36]/80 p-5 shadow-[0_18px_55px_rgba(2,7,24,0.28)] backdrop-blur-xl'
const field = 'w-full rounded-xl border border-white/10 bg-[#0b1229] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#9b8cff] focus:ring-2 focus:ring-[#9b8cff]/20'
const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'catat', label: 'Catat tidur', icon: CalendarDays },
  { id: 'statistik', label: 'Statistik', icon: BarChart3 },
  { id: 'tantangan', label: 'Tantangan', icon: Target },
  { id: 'tips', label: 'Tips', icon: Lightbulb },
]
const tagColors = ['#b9a1ff', '#75f1d0', '#8ca9ff', '#ff9fbd', '#ffcb8c']

function dayKey(date) {
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function makeDonut(tags) {
  const total = tags.reduce((sum, [, count]) => sum + count, 0)
  if (!total) return 'conic-gradient(#2c3655 0 100%)'
  let start = 0
  const segments = tags.map(([, count], index) => {
    const end = start + (count / total) * 100
    const segment = `${tagColors[index % tagColors.length]} ${start}% ${end}%`
    start = end
    return segment
  })
  return `conic-gradient(${segments.join(', ')})`
}

export default function Dashboard({ profile }) {
  const [page, setPage] = useState('statistik')
  const [logs, setLogs] = useState([])
  const [tips, setTips] = useState([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({ date: today(), sleep: '23:00', wake: '06:00', mood: MOODS[1], tags: [], note: '' })

  useEffect(() => {
    let active = true
    async function load() {
      const [logsResult, tipsResult] = await Promise.all([
        supabase.from('sleep_logs').select('*').order('created_at', { ascending: false }),
        supabase.from('tips').select('*').order('created_at', { ascending: false }),
      ])
      if (!active) return
      if (logsResult.error || tipsResult.error) {
        setError(logsResult.error?.message || tipsResult.error?.message || 'Data tidak dapat dimuat.')
      } else {
        setLogs(logsResult.data ?? [])
        setTips(tipsResult.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  async function reloadLogs() {
    const { data, error: loadError } = await supabase.from('sleep_logs').select('*').order('created_at', { ascending: false })
    if (loadError) {
      setError(loadError.message)
      return false
    }
    setLogs(data ?? [])
    return true
  }

  async function save(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    const duration = calcDuration(form.sleep, form.wake)
    if (duration === 0) {
      setError('Jam tidur dan jam bangun tidak boleh sama.')
      return
    }
    setBusy(true)
    const sleepLog = {
      log_date: form.date,
      sleep_time: form.sleep,
      wake_time: form.wake,
      duration_min: duration,
      score: calcScore(duration),
      mood: form.mood,
      tags: form.tags,
      note: form.note || null,
    }
    const { data: existing, error: lookupError } = await supabase
      .from('sleep_logs')
      .select('id')
      .eq('log_date', form.date)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (lookupError) {
      setError(lookupError.message)
      setBusy(false)
      return
    }
    const { error: saveError } = existing
      ? await supabase.from('sleep_logs').update(sleepLog).eq('id', existing.id)
      : await supabase.from('sleep_logs').insert(sleepLog)
    if (saveError) {
      setError(saveError.message)
      setBusy(false)
      return
    }
    setForm((current) => ({ ...current, date: today(), tags: [], note: '' }))
    const refreshed = await reloadLogs()
    if (refreshed) setSuccess(existing ? 'Catatan untuk tanggal ini berhasil diperbarui.' : 'Catatan tidur berhasil disimpan.')
    setBusy(false)
  }

  async function remove(id) {
    const { error: removeError } = await supabase.from('sleep_logs').delete().eq('id', id)
    if (removeError) {
      setError(removeError.message)
      return
    }
    await reloadLogs()
  }

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  function toggleTag(tag) {
    setForm((current) => ({
      ...current,
      tags: current.tags.includes(tag) ? current.tags.filter((value) => value !== tag) : [...current.tags, tag],
    }))
  }

  const dailyDurations = useMemo(() => {
    const byDate = new Map()
    logs.forEach((log) => {
      const durations = byDate.get(log.log_date) || []
      durations.push(log.duration_min)
      byDate.set(log.log_date, durations)
    })
    return Array.from(byDate.values(), (durations) => durations.reduce((sum, duration) => sum + duration, 0) / durations.length)
  }, [logs])
  const average = dailyDurations.length
    ? Math.round(dailyDurations.reduce((sum, duration) => sum + duration, 0) / dailyDurations.length)
    : 0
  const latest = logs[0]
  const tagCounts = useMemo(() => {
    const counts = {}
    logs.forEach((log) => log.tags?.forEach((tag) => { counts[tag] = (counts[tag] || 0) + 1 }))
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [logs])
  const latestTags = latest?.tags?.length ? latest.tags : [tagCounts[0]?.[0]].filter(Boolean)
  const topTag = latestTags[0]
  const topTips = tips.filter((tip) => latestTags.includes(tip.tag))
  const week = useMemo(() => {
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    const monday = new Date(now)
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(monday)
      date.setDate(monday.getDate() + index)
      const key = dayKey(date)
      const dayLogs = logs.filter((log) => log.log_date === key)
      const minutes = dayLogs.length
        ? dayLogs.reduce((sum, log) => sum + log.duration_min, 0) / dayLogs.length
        : 0
      return {
        key,
        label: new Intl.DateTimeFormat('id-ID', { weekday: 'short' }).format(date),
        hours: minutes / 60,
      }
    })
  }, [logs])
  const weekEntries = week.filter((day) => day.hours > 0)
  const weekAverage = weekEntries.length
    ? Math.round(weekEntries.reduce((sum, day) => sum + day.hours, 0) / weekEntries.length * 10) / 10
    : 0
  const donut = makeDonut(tagCounts)
  const progressBadges = badges(logs)
  const displayName = profile.full_name || profile.email?.split('@')[0] || 'Teman'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080e21] text-white">
      <MovingSky />
      <div className="pointer-events-none absolute -right-36 -top-32 z-0 h-[480px] w-[480px] rounded-full bg-[#63e9d2]/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-48 left-[-120px] z-0 h-[440px] w-[440px] rounded-full bg-[#9c82ff]/15 blur-[130px]" />

      <div className="relative z-10 flex min-h-screen">
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0d1429]/75 px-5 py-7 backdrop-blur-2xl md:flex">
          <div className="mb-12 flex items-center gap-3 px-2">
            <img src="/dreamly-logo.jpg" alt="" className="h-10 w-10 rounded-2xl object-cover shadow-[0_0_26px_rgba(149,173,255,0.32)]" />
            <span className="text-xl font-extrabold tracking-tight">Dreamly</span>
          </div>
          <nav className="space-y-2" aria-label="Navigasi mahasiswa">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setPage(id)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                  page === id
                    ? 'bg-gradient-to-r from-[#9b8cff]/25 to-[#64ffda]/10 text-white ring-1 ring-white/15 shadow-[0_0_24px_rgba(142,126,255,0.17)]'
                    : 'text-white/55 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon size={18} className={page === id ? 'text-[#b9a8ff]' : 'text-white/45 group-hover:text-[#b9a8ff]'} />
                {label}
              </button>
            ))}
          </nav>
          <div className="mt-auto space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#ffcfaa] to-[#9b8cff] text-sm font-bold text-[#151a31]">
                {displayName.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{displayName}</span>
                <span className="text-xs text-white/45">Mahasiswa</span>
              </span>
            </div>
            <button type="button" onClick={signOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-white/50 transition hover:bg-white/[0.06] hover:text-white">
              <LogOut size={17} /> Keluar
            </button>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-10 pt-5 sm:px-6 lg:px-9 lg:pt-8">
          <div className="mb-5 flex items-center gap-2 md:hidden">
            <img src="/dreamly-logo.jpg" alt="" className="h-8 w-8 rounded-xl object-cover" />
            <span className="font-extrabold tracking-tight">Dreamly</span>
          </div>
          <header className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.23em] text-[#86e8d2]/70">Ruang tidurmu</p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Halo, {displayName}! 🌙</h1>
              <p className="mt-1 text-sm text-white/55">Jangan lupa istirahat yang cukup malam ini.</p>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[#d9d3ff]">
                <Moon size={18} />
              </span>
              <button type="button" onClick={() => { setError(''); setSuccess(''); setPage('catat') }} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c4b5fd] to-[#83ecd6] px-4 py-2.5 text-sm font-bold text-[#11162c] shadow-[0_8px_24px_rgba(120,226,207,0.16)] transition hover:brightness-110">
                <Plus size={17} /> Input tanggal
              </button>
            </div>
          </header>

          <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 md:hidden" aria-label="Navigasi mahasiswa">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setPage(id)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold ${page === id ? 'bg-[#a999ff]/20 text-white ring-1 ring-white/15' : 'bg-white/[0.04] text-white/55'}`}>
                <Icon size={16} /> {label}
              </button>
            ))}
            <button type="button" onClick={signOut} className="ml-auto flex shrink-0 items-center gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2 text-sm text-white/55">
              <LogOut size={16} /> Keluar
            </button>
          </nav>

          <button type="button" onClick={() => { setError(''); setSuccess(''); setPage('catat') }} className="mb-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c4b5fd] to-[#83ecd6] px-4 py-3 text-sm font-bold text-[#11162c] sm:hidden">
            <Plus size={17} /> Input tanggal
          </button>

          {error && <div role="alert" className="mb-5 rounded-xl border border-[#ff9fbd]/30 bg-[#ff9fbd]/10 px-4 py-3 text-sm text-[#ffc3d5]">{error}</div>}
          {success && <div role="status" className="mb-5 rounded-xl border border-[#80ead4]/25 bg-[#80ead4]/10 px-4 py-3 text-sm text-[#a2f2e0]">{success}</div>}

          {page === 'catat' && (
            <SleepEntryView
              card={card}
              field={field}
              form={form}
              setForm={setForm}
              toggleTag={toggleTag}
              onSubmit={save}
              busy={busy}
            />
          )}

          {page === 'statistik' && (
            <StatisticsView
              card={card}
              loading={loading}
              week={week}
              weekAverage={weekAverage}
              topTag={topTag}
              tips={topTips}
              tagCounts={tagCounts}
              donut={donut}
              progressBadges={progressBadges}
              latestLogs={logs.slice(0, 3)}
            />
          )}

          {page === 'dashboard' && (
            <HomeView
              card={card}
              loading={loading}
              latest={latest}
              average={average}
              logs={logs}
              progressBadges={progressBadges}
              onRemove={remove}
            />
          )}

          {page === 'tantangan' && (
            <ChallengesView card={card} loading={loading} progressBadges={progressBadges} currentStreak={streak(logs)} />
          )}

          {page === 'tips' && <TipsView card={card} tips={tips} topTag={topTag} />}
        </main>
      </div>

    </div>
  )
}

function SleepEntryView({ card, field, form, setForm, toggleTag, onSubmit, busy }) {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[1.2fr_0.8fr]">
      <form onSubmit={onSubmit} className={`${card} space-y-5`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#87ead2]">Jurnal malam</p>
          <h2 className="mt-1 text-xl font-extrabold">Catat tanggal tidurmu</h2>
          <p className="mt-2 text-sm text-white/50">Pilih tanggal, lalu isi waktu tidur dan bangunmu.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="space-y-1.5 text-xs font-semibold text-white/60">Tanggal tidur
            <input type="date" className={field} value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
          </label>
          <label className="space-y-1.5 text-xs font-semibold text-white/60">Jam tidur
            <input type="time" className={field} value={form.sleep} onChange={(event) => setForm({ ...form, sleep: event.target.value })} required />
          </label>
          <label className="space-y-1.5 text-xs font-semibold text-white/60">Jam bangun
            <input type="time" className={field} value={form.wake} onChange={(event) => setForm({ ...form, wake: event.target.value })} required />
          </label>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-white/60">Mood saat bangun</p>
          <div className="flex gap-2">
            {MOODS.map((mood) => (
              <button type="button" key={mood} onClick={() => setForm({ ...form, mood })} className={`grid h-11 w-11 place-items-center rounded-xl text-xl transition ${form.mood === mood ? 'bg-[#a896ff]/25 ring-1 ring-[#b8a8ff]' : 'bg-[#0b1229] hover:bg-white/10'}`}>{mood}</button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold text-white/60">Apa yang bikin begadang?</p>
          <div className="flex flex-wrap gap-2">
            {TAGS.map((tag) => (
              <button type="button" key={tag} onClick={() => toggleTag(tag)} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${form.tags.includes(tag) ? 'bg-[#7de8d1] text-[#111a2d]' : 'bg-[#0b1229] text-white/65 hover:bg-white/10'}`}>{tag}</button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-white/40">Pilih kategori agar tipsnya sesuai. Catatan singkat tersimpan terpisah dan tidak otomatis dibaca sebagai kategori.</p>
        </div>
        <textarea className={`${field} resize-none`} rows={3} placeholder="Catatan singkat (opsional)" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} />
        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c4b5fd] to-[#83ecd6] py-3 font-bold text-[#11162c] transition hover:brightness-110 disabled:opacity-60">
          <Check size={17} /> {busy ? 'Menyimpan...' : 'Simpan catatan'}
        </button>
        <p className="text-xs text-white/35">Skor tidur adalah indikator kebiasaan, bukan diagnosis medis.</p>
      </form>
      <aside className={`${card} bg-gradient-to-br from-[#272249]/90 to-[#142c3d]/90`}>
        <span className="text-3xl">🌙</span>
        <h3 className="mt-4 text-lg font-bold">Catatan kecil, kebiasaan lebih baik</h3>
        <p className="mt-2 text-sm leading-relaxed text-white/55">Catat waktu tidur dan bangunmu dengan jujur. Data ini membantu melihat pola istirahatmu dari waktu ke waktu.</p>
        <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-white/40">Tanggal terpilih</p>
          <p className="mt-1 font-semibold text-[#a2f2e0]">{form.date}</p>
        </div>
      </aside>
    </div>
  )
}

function StatisticsView({ card, loading, week, weekAverage, topTag, tips, tagCounts, donut, progressBadges, latestLogs }) {
  const maxHours = Math.max(10, ...week.map((day) => day.hours))
  const totalTags = tagCounts.reduce((sum, [, count]) => sum + count, 0)

  return (
    <div className="space-y-4">
      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.95fr]">
        <section className={`${card} min-h-[290px]`}>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Pola istirahat</p>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-bold"><CalendarDays size={18} className="text-[#b8a7ff]" /> Durasi tidur mingguan</h2>
            </div>
            <span className="rounded-full border border-[#80ead4]/25 bg-[#80ead4]/10 px-3 py-1.5 text-xs font-semibold text-[#9bf1df]">
              Rata-rata: {weekAverage ? `${weekAverage}j ${Math.round((weekAverage % 1) * 60)}m` : '—'}
            </span>
          </div>
          <div className="relative flex h-[195px] gap-3">
            <div className="flex flex-col justify-between pb-6 text-[11px] text-white/35">
              <span>10j</span><span>8j</span><span>6j</span><span>4j</span>
            </div>
            <div className="relative grid flex-1 grid-cols-7 items-end gap-2 border-b border-white/15 pb-0 sm:gap-4">
              {[0, 1, 2, 3].map((line) => (
                <span key={line} className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-white/[0.08]" style={{ bottom: `${26 + line * 22}%` }} />
              ))}
              {week.map((day, index) => (
                <div key={day.key} className="relative z-10 flex h-full flex-col items-center justify-end gap-2">
                  <div className="group relative flex h-[80%] w-full items-end justify-center">
                    {day.hours > 0 && (
                      <div
                        title={`${day.hours.toFixed(1)} jam`}
                        className={`w-full max-w-9 rounded-t-[10px] shadow-[0_0_20px_rgba(133,238,216,0.13)] transition-all duration-500 ${index % 2 ? 'bg-gradient-to-t from-[#a38cff] to-[#d1beff]' : 'bg-gradient-to-t from-[#70d9c6] to-[#a5f3df]'}`}
                        style={{ height: `${Math.max((day.hours / maxHours) * 100, 4)}%` }}
                      />
                    )}
                    {day.hours > 0 && <span className="absolute -top-6 rounded-md bg-[#080e21] px-1.5 py-0.5 text-[10px] text-white/70 opacity-0 transition group-hover:opacity-100">{day.hours.toFixed(1)}j</span>}
                  </div>
                  <span className="text-[11px] text-white/45">{day.label}</span>
                </div>
              ))}
            </div>
          </div>
          {!loading && week.every((day) => day.hours === 0) && <p className="mt-2 text-center text-xs text-white/35">Catatan tidur minggu ini akan muncul di sini.</p>}
        </section>

        <section className={`${card} flex min-h-[290px] flex-col overflow-hidden`}>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Rekomendasi</p>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-bold"><Lightbulb size={18} className="text-[#ffd28c]" /> Tips untukmu</h2>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#a896ff]/15 text-[#cabfff]"><CloudMoon size={20} /></span>
          </div>
          <p className="mt-2 text-xs text-white/45">{topTag ? `Disesuaikan dengan kategori terakhir: ${topTag}` : 'Kebiasaan tidur yang lebih baik dimulai dari langkah kecil.'}</p>
          <div className="mt-4 space-y-3">
            {(tips.length ? tips.slice(0, 2) : []).map((tip, index) => (
              <div key={tip.id} className="flex gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3.5">
                <span className="mt-0.5 text-lg">{index === 0 ? '🌙' : '♫'}</span>
                <div>
                  <p className="text-sm font-semibold text-white/90">{tip.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/55">{tip.body}</p>
                </div>
              </div>
            ))}
            {!tips.length && <p className="rounded-2xl bg-white/[0.035] p-4 text-sm text-white/50">Belum ada tips untuk kategori ini.</p>}
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.95fr]">
        <section className={card}>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Kebiasaanmu</p>
            <h2 className="mt-1 text-lg font-bold">Kendala begadang</h2>
          </div>
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <div className="relative grid h-44 w-44 shrink-0 place-items-center rounded-full p-4" style={{ background: donut }}>
              <div className="grid h-full w-full place-items-center rounded-full border border-white/10 bg-[#151d36] shadow-inner">
                <div className="text-center">
                  <span className="block text-3xl font-extrabold">{totalTags}</span>
                  <span className="text-[11px] text-white/45">catatan tag</span>
                </div>
              </div>
            </div>
            <div className="w-full space-y-3">
              {tagCounts.length ? tagCounts.slice(0, 5).map(([tag, count], index) => (
                <div key={tag} className="flex items-center gap-3 text-sm">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: tagColors[index % tagColors.length], boxShadow: `0 0 12px ${tagColors[index % tagColors.length]}` }} />
                  <span className="min-w-0 flex-1 truncate text-white/70">{tag}</span>
                  <span className="w-12 text-right font-semibold text-white/85">{Math.round((count / totalTags) * 100)}%</span>
                  <span className="w-5 text-right text-xs text-white/35">{count}</span>
                </div>
              )) : <p className="text-sm text-white/45">Tag penyebab begadang akan tampil setelah kamu mencatat tidur.</p>}
            </div>
          </div>
        </section>

        <section className={card}>
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Konsisten itu keren</p>
            <h2 className="mt-1 flex items-center gap-2 text-lg font-bold"><Award size={18} className="text-[#ffd18b]" /> Badge achievements</h2>
          </div>
          <div className="space-y-5">
            {progressBadges.map((badge, index) => {
              const percent = Math.round((badge.cur / badge.max) * 100)
              return (
                <div key={badge.name}>
                  <div className="mb-2 flex items-center gap-3">
                    <span className={`grid h-9 w-9 place-items-center rounded-full ${index === 0 ? 'bg-[#7de8d1]/15 text-[#8cf0db]' : index === 1 ? 'bg-[#b49cff]/15 text-[#c5b3ff]' : 'bg-[#8daaff]/15 text-[#a8bcff]'}`}>
                      {index === 0 ? <Moon size={17} /> : index === 1 ? <Target size={17} /> : <CloudMoon size={17} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{badge.name}</span>
                      <span className="text-[11px] text-white/40">{badge.cur}/{badge.max} · {badge.desc}</span>
                    </span>
                    <span className="text-xs font-bold text-white/55">{percent}%</span>
                  </div>
                  <div className="ml-12 h-2 overflow-hidden rounded-full bg-white/[0.08]">
                    <div className={`h-full rounded-full transition-all ${index === 0 ? 'bg-gradient-to-r from-[#63d5bf] to-[#a1f2d8]' : index === 1 ? 'bg-gradient-to-r from-[#9078e8] to-[#c3b2ff]' : 'bg-gradient-to-r from-[#7392e7] to-[#aac2ff]'}`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {!!latestLogs.length && (
        <section className={card}>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Terakhir dicatat</p>
              <h2 className="mt-1 text-lg font-bold">Riwayat tidur</h2>
            </div>
            <Clock3 size={18} className="text-white/40" />
          </div>
          <div className="space-y-2">
            {latestLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#0b1229]/70 px-4 py-3 text-sm">
                <span className="text-xl">{log.mood}</span>
                <span className="min-w-0 flex-1 text-white/75">
                  <span className="block">{log.log_date} · {log.sleep_time.slice(0, 5)} → {log.wake_time.slice(0, 5)}</span>
                  <span className="block break-words text-xs text-white/40">Kategori: {log.tags?.join(', ') || 'Belum dipilih'}{log.note ? ` · Catatan: ${log.note}` : ''}</span>
                </span>
                <span className="font-semibold text-[#8eead5]">{fmt(log.duration_min)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function HomeView({ card, loading, latest, average, logs, progressBadges, onRemove }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <MetricCard card={card} title="Skor tidur terakhir" value={latest?.score ?? '—'} caption={latest ? scoreLabel(latest.score) : 'Belum ada data'} icon={Moon} tint="text-[#83ead4]" />
        <MetricCard card={card} title="Rata-rata durasi" value={logs.length ? fmt(average) : '—'} caption="Target 7–9 jam" icon={Clock3} tint="text-[#bbaaff]" />
        <MetricCard card={card} title="Streak pencatatan" value={`${streak(logs)} hari`} caption="Tetap konsisten, ya!" icon={Target} tint="text-[#ffbd9a]" />
      </div>
      <section className={card}>
        <div className="mb-4 flex items-center justify-between">
          <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Aktivitas terbarumu</p><h2 className="mt-1 text-lg font-bold">Riwayat tidur</h2></div>
          <CalendarDays size={19} className="text-[#b9a7ff]" />
        </div>
        {loading ? <p className="text-sm text-white/45">Memuat riwayat…</p> : logs.length === 0 ? (
          <p className="rounded-2xl bg-white/[0.035] p-4 text-sm text-white/50">Belum ada catatan. Mulai catat tidurmu malam ini.</p>
        ) : (
          <div className="space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-[#0b1229]/70 px-4 py-3 text-sm">
                <span className="text-xl">{log.mood}</span>
                <span className="min-w-0 flex-1 text-white/75">
                  <span className="block">{log.log_date} · {log.sleep_time.slice(0, 5)} → {log.wake_time.slice(0, 5)}</span>
                  <span className="block break-words text-xs text-white/40">Kategori: {log.tags?.join(', ') || 'Belum dipilih'}{log.note ? ` · Catatan: ${log.note}` : ''}</span>
                </span>
                <span className="font-semibold text-[#8eead5]">{fmt(log.duration_min)}</span>
                <span className="text-xs text-white/40">Skor {log.score}</span>
                <button type="button" onClick={() => onRemove(log.id)} aria-label="Hapus catatan" className="rounded-lg p-2 text-white/35 transition hover:bg-[#ff9fbd]/10 hover:text-[#ffabc2]"><Trash2 size={16} /></button>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className={card}>
        <div className="mb-4 flex items-center justify-between"><div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Pencapaian</p><h2 className="mt-1 text-lg font-bold">Badge kamu</h2></div><Award className="text-[#ffd18b]" /></div>
        <div className="grid gap-3 sm:grid-cols-3">
          {progressBadges.map((badge) => <div key={badge.name} className="rounded-2xl bg-white/[0.035] p-4"><p className="font-semibold">{badge.cur === badge.max ? '🏅' : '🔒'} {badge.name}</p><p className="mt-1 text-xs text-white/45">{badge.cur}/{badge.max} · {badge.desc}</p></div>)}
        </div>
      </section>
    </div>
  )
}

function ChallengesView({ card, loading, progressBadges, currentStreak }) {
  return (
    <div className="space-y-4">
      <section className={`${card} relative overflow-hidden bg-gradient-to-br from-[#29234d]/90 to-[#142c3d]/90`}>
        <div className="absolute -right-8 -top-12 h-52 w-52 rounded-full bg-[#85ead5]/10 blur-3xl" />
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#9cebd9]">Tantangan minggu ini</p>
        <h2 className="mt-2 text-2xl font-extrabold">Bangun ritme tidur sehat</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/60">Catat tidurmu selama tiga malam berturut-turut dan beri tubuh waktu istirahat yang cukup.</p>
        <div className="mt-5 flex items-center gap-3">
          <span className="text-2xl">🔥</span><span className="text-sm font-semibold">{currentStreak} / 3 hari</span>
          <div className="h-2 max-w-xs flex-1 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-[#b8a1ff] to-[#78ead3]" style={{ width: `${Math.min(currentStreak / 3 * 100, 100)}%` }} /></div>
        </div>
      </section>
      <section className={card}>
        <h2 className="mb-4 text-lg font-bold">Badge & target</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {!loading && progressBadges.map((badge, index) => (
            <div key={badge.name} className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
              <span className="text-2xl">{index === 0 ? '🌙' : index === 1 ? '✨' : '☁️'}</span>
              <p className="mt-3 font-bold">{badge.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-white/45">{badge.desc}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-white/55"><span>Progress</span><span>{badge.cur}/{badge.max}</span></div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-[#a995ff] to-[#7de8d1]" style={{ width: `${badge.cur / badge.max * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function TipsView({ card, tips, topTag }) {
  return (
    <section className={card}>
      <div className="mb-5 flex items-center justify-between">
        <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Biar malam lebih tenang</p><h2 className="mt-1 text-xl font-extrabold">Tips tidur untukmu</h2></div>
        <Lightbulb size={22} className="text-[#ffd18b]" />
      </div>
      {topTag && <p className="mb-4 text-sm text-white/55">Rekomendasi mengikuti kategori terakhir: <span className="font-semibold text-[#a5f1de]">{topTag}</span></p>}
      <div className="grid gap-3 md:grid-cols-2">
        {tips.length ? tips.map((tip) => (
          <article key={tip.id} className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-5">
            <span className="inline-flex rounded-full bg-[#b39d-db]/15 px-3 py-1 text-xs font-semibold text-[#cabdff]">{tip.tag}</span>
            <h3 className="mt-3 font-bold">{tip.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/55">{tip.body}</p>
            {tip.source && <p className="mt-3 text-xs text-white/35">Sumber: {tip.source}</p>}
          </article>
        )) : <p className="text-sm text-white/45">Tips belum tersedia. Coba lagi nanti.</p>}
      </div>
    </section>
  )
}

function MetricCard({ card, title, value, caption, icon: Icon, tint }) {
  return (
    <section className={card}>
      <div className="flex items-start justify-between">
        <p className="text-sm text-white/55">{title}</p>
        <Icon size={19} className={tint} />
      </div>
      <p className={`mt-4 text-3xl font-extrabold ${tint}`}>{value}</p>
      <p className="mt-1 text-xs text-white/40">{caption}</p>
    </section>
  )
}
