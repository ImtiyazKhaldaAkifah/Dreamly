import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { MOODS, TAGS, calcDuration, calcScore, scoreLabel, fmt, streak, badges } from '../lib/sleep'

const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10)
const card = 'bg-card-bg rounded-2xl p-5'
const field = 'w-full px-3 py-2 rounded-lg bg-midnight border border-white/10 focus:border-lavender outline-none'

export default function Dashboard({ profile }) {
  const [logs, setLogs] = useState([])
  const [tips, setTips] = useState([])
  const [err, setErr] = useState('')
  const [f, setF] = useState({ date: today(), sleep: '23:00', wake: '06:00', mood: MOODS[1], tags: [], note: '' })

  async function reload() {
    const { data } = await supabase.from('sleep_logs').select('*').order('log_date', { ascending: false })
    setLogs(data ?? [])
  }
  useEffect(() => {
    reload()
    supabase.from('tips').select('*').then(({ data }) => setTips(data ?? []))
  }, [])

  async function save(e) {
    e.preventDefault()
    setErr('')
    const d = calcDuration(f.sleep, f.wake)
    if (d === 0) return setErr('Jam tidur dan jam bangun tidak boleh sama.')
    const { error } = await supabase.from('sleep_logs').insert({
      log_date: f.date, sleep_time: f.sleep, wake_time: f.wake,
      duration_min: d, score: calcScore(d), mood: f.mood, tags: f.tags, note: f.note || null,
    })
    if (error) return setErr(error.message)
    setF({ ...f, tags: [], note: '' })
    reload()
  }

  async function remove(id) {
    await supabase.from('sleep_logs').delete().eq('id', id)
    reload()
  }

  const toggleTag = (t) =>
    setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] })

  const avg = logs.length ? Math.round(logs.reduce((a, l) => a + l.duration_min, 0) / logs.length) : 0
  const last = logs[0]
  const tagCount = useMemo(() => {
    const c = {}
    logs.forEach((l) => l.tags?.forEach((t) => (c[t] = (c[t] || 0) + 1)))
    return Object.entries(c).sort((a, b) => b[1] - a[1])
  }, [logs])
  const top = tagCount[0]?.[0]
  const myTips = tips.filter((t) => t.tag === top)
  const maxTag = tagCount[0]?.[1] || 1

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">Halo, {profile.full_name} 👋</h2>

      <div className="grid sm:grid-cols-3 gap-4">
        <Stat title="Skor terakhir" value={last ? last.score : '–'} sub={last ? scoreLabel(last.score) : 'Belum ada data'} color="text-mint" />
        <Stat title="Rata-rata tidur" value={logs.length ? fmt(avg) : '–'} sub="Target 7–9 jam" color="text-lavender" />
        <Stat title="Streak" value={`${streak(logs)} hari`} sub="Pencatatan berturut-turut" color="text-peach" />
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <form onSubmit={save} className={`${card} space-y-3`}>
          <h3 className="font-bold text-lg">Catat tidur</h3>
          <div className="grid grid-cols-3 gap-2">
            <label className="text-xs text-white/60">Tanggal
              <input type="date" className={field} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} required /></label>
            <label className="text-xs text-white/60">Tidur
              <input type="time" className={field} value={f.sleep} onChange={(e) => setF({ ...f, sleep: e.target.value })} required /></label>
            <label className="text-xs text-white/60">Bangun
              <input type="time" className={field} value={f.wake} onChange={(e) => setF({ ...f, wake: e.target.value })} required /></label>
          </div>
          <div>
            <p className="text-xs text-white/60 mb-1">Mood</p>
            <div className="flex gap-2">
              {MOODS.map((m) => (
                <button type="button" key={m} onClick={() => setF({ ...f, mood: m })}
                  className={`text-2xl p-2 rounded-xl ${f.mood === m ? 'bg-lavender/30 ring-2 ring-lavender' : 'bg-midnight'}`}>{m}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-white/60 mb-1">Penyebab begadang (kalau ada)</p>
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => (
                <button type="button" key={t} onClick={() => toggleTag(t)}
                  className={`px-3 py-1 rounded-full text-sm ${f.tags.includes(t) ? 'bg-mint text-midnight' : 'bg-midnight'}`}>{t}</button>
              ))}
            </div>
          </div>
          <textarea className={field} rows={2} placeholder="Catatan kendala (opsional)" value={f.note}
            onChange={(e) => setF({ ...f, note: e.target.value })} />
          {err && <p className="text-sm text-peach">{err}</p>}
          <button className="w-full py-2.5 rounded-xl bg-lavender text-midnight font-bold">Simpan</button>
        </form>

        <div className="space-y-5">
          <div className={card}>
            <h3 className="font-bold text-lg mb-3">Lencana</h3>
            <div className="space-y-3">
              {badges(logs).map((b) => (
                <div key={b.name}>
                  <div className="flex justify-between text-sm">
                    <span>{b.cur === b.max ? '🏅' : '🔒'} {b.name} <span className="text-white/50">· {b.desc}</span></span>
                    <span>{b.cur}/{b.max}</span>
                  </div>
                  <div className="h-2 rounded-full bg-midnight mt-1">
                    <div className="h-2 rounded-full bg-mint" style={{ width: `${(b.cur / b.max) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={card}>
            <h3 className="font-bold text-lg mb-3">Penyebab begadang</h3>
            {tagCount.length === 0 ? <p className="text-white/50 text-sm">Belum ada tag tercatat.</p> : (
              <div className="space-y-2">
                {tagCount.map(([t, n]) => (
                  <div key={t} className="flex items-center gap-2 text-sm">
                    <span className="w-28 shrink-0">{t}</span>
                    <div className="flex-1 h-3 rounded-full bg-midnight">
                      <div className="h-3 rounded-full bg-peach" style={{ width: `${(n / maxTag) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right">{n}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {top && (
        <div className={card}>
          <h3 className="font-bold text-lg mb-1">💡 Insight & tips</h3>
          <p className="text-sm text-white/70 mb-3">Penyebab paling sering: <b className="text-peach">{top}</b></p>
          {myTips.length === 0 ? <p className="text-sm text-white/50">Belum ada tips untuk kategori ini.</p> :
            myTips.map((t) => (
              <div key={t.id} className="mb-2">
                <p className="font-semibold">{t.title}</p>
                <p className="text-sm text-white/70">{t.body}</p>
                {t.source && <p className="text-xs text-white/40">Sumber: {t.source}</p>}
              </div>
            ))}
        </div>
      )}

      <div className={card}>
        <h3 className="font-bold text-lg mb-3">Riwayat</h3>
        {logs.length === 0 ? <p className="text-white/50 text-sm">Belum ada catatan. Mulai catat tidurmu malam ini!</p> : (
          <div className="space-y-2">
            {logs.map((l) => (
              <div key={l.id} className="flex items-center justify-between bg-midnight rounded-xl px-4 py-3 text-sm">
                <div>
                  <p>{l.mood} {l.log_date} · {l.sleep_time.slice(0, 5)} → {l.wake_time.slice(0, 5)} ({fmt(l.duration_min)})</p>
                  <p className="text-white/50">{l.tags?.join(', ')} {l.note && `· ${l.note}`}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-mint">{l.score}</span>
                  <button onClick={() => remove(l.id)} className="text-peach">Hapus</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="text-xs text-white/40 mt-3">Skor adalah indikator aplikasi untuk evaluasi kebiasaan, bukan diagnosis medis.</p>
      </div>
    </div>
  )
}

const Stat = ({ title, value, sub, color }) => (
  <div className={card}>
    <p className="text-sm text-white/60">{title}</p>
    <p className={`text-4xl font-extrabold ${color}`}>{value}</p>
    <p className="text-sm text-white/50">{sub}</p>
  </div>
)
