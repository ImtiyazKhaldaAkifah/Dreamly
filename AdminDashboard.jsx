import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { TAGS } from '../lib/sleep'

const card = 'bg-card-bg rounded-2xl p-5'
const field = 'w-full px-3 py-2 rounded-lg bg-midnight border border-white/10 focus:border-lavender outline-none'

export default function AdminDashboard() {
  const [sum, setSum] = useState(null)
  const [stats, setStats] = useState([])
  const [users, setUsers] = useState([])
  const [tips, setTips] = useState([])
  const [t, setT] = useState({ tag: TAGS[0], title: '', body: '', source: '' })
  const [err, setErr] = useState('')

  async function load() {
    const [a, b, c, d] = await Promise.all([
      supabase.rpc('campus_summary'),
      supabase.rpc('campus_tag_stats'),
      supabase.from('profiles').select('*').eq('role', 'mahasiswa').order('created_at', { ascending: false }),
      supabase.from('tips').select('*').order('created_at', { ascending: false }),
    ])
    setSum(a.data?.[0] ?? null)
    setStats(b.data ?? [])
    setUsers(c.data ?? [])
    setTips(d.data ?? [])
  }
  useEffect(() => {
    load()
  }, [])

  async function addTip(e) {
    e.preventDefault()
    setErr('')
    const { error } = await supabase.from('tips').insert(t)
    if (error) return setErr(error.message)
    setT({ ...t, title: '', body: '', source: '' })
    load()
  }
  const delTip = async (id) => { await supabase.from('tips').delete().eq('id', id); load() }
  const verify = async (u) => { await supabase.from('profiles').update({ verified: !u.verified }).eq('id', u.id); load() }

  const max = stats[0]?.total || 1

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold">Dashboard Admin</h2>
      <p className="text-sm text-white/50">Hanya data agregat. Catatan dan skor individual mahasiswa tidak dapat diakses (dijaga RLS).</p>

      <div className="grid sm:grid-cols-4 gap-4">
        <Stat title="Mahasiswa" value={sum?.users ?? 0} />
        <Stat title="Total catatan" value={sum?.logs ?? 0} />
        <Stat title="Rata-rata skor" value={sum?.avg_score ?? '–'} />
        <Stat title="Rata-rata tidur (jam)" value={sum?.avg_hours ?? '–'} />
      </div>

      <div className={card}>
        <h3 className="font-bold text-lg mb-3">Penyebab begadang (kampus)</h3>
        {stats.length === 0 ? <p className="text-sm text-white/50">Belum ada data.</p> : stats.map((s) => (
          <div key={s.tag} className="flex items-center gap-2 text-sm mb-2">
            <span className="w-28 shrink-0">{s.tag}</span>
            <div className="flex-1 h-3 rounded-full bg-midnight">
              <div className="h-3 rounded-full bg-peach" style={{ width: `${(s.total / max) * 100}%` }} />
            </div>
            <span className="w-8 text-right">{s.total}</span>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className={card}>
          <h3 className="font-bold text-lg mb-3">Verifikasi pengguna</h3>
          <div className="space-y-2 max-h-80 overflow-auto">
            {users.length === 0 && <p className="text-sm text-white/50">Belum ada mahasiswa.</p>}
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between bg-midnight rounded-xl px-3 py-2 text-sm">
                <span className="truncate">{u.email}</span>
                <button onClick={() => verify(u)}
                  className={`px-3 py-1 rounded-lg ${u.verified ? 'bg-mint text-midnight' : 'bg-card-bg'}`}>
                  {u.verified ? 'Terverifikasi' : 'Verifikasi'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={addTip} className={`${card} space-y-2`}>
          <h3 className="font-bold text-lg">Tambah tips kesehatan</h3>
          <select className={field} value={t.tag} onChange={(e) => setT({ ...t, tag: e.target.value })}>
            {TAGS.map((x) => <option key={x}>{x}</option>)}
          </select>
          <input className={field} placeholder="Judul" required value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} />
          <textarea className={field} rows={3} placeholder="Isi tips" required value={t.body} onChange={(e) => setT({ ...t, body: e.target.value })} />
          <input className={field} placeholder="Sumber (mis. Kemenkes RI)" value={t.source} onChange={(e) => setT({ ...t, source: e.target.value })} />
          {err && <p className="text-sm text-peach">{err}</p>}
          <button className="w-full py-2.5 rounded-xl bg-lavender text-midnight font-bold">Simpan tips</button>
        </form>
      </div>

      <div className={card}>
        <h3 className="font-bold text-lg mb-3">Daftar tips</h3>
        <div className="space-y-2">
          {tips.map((x) => (
            <div key={x.id} className="flex items-start justify-between bg-midnight rounded-xl px-4 py-3 text-sm">
              <div>
                <p><span className="text-mint">[{x.tag}]</span> <b>{x.title}</b></p>
                <p className="text-white/60">{x.body}</p>
              </div>
              <button onClick={() => delTip(x.id)} className="text-peach ml-3">Hapus</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const Stat = ({ title, value }) => (
  <div className={card}>
    <p className="text-sm text-white/60">{title}</p>
    <p className="text-3xl font-extrabold text-lavender">{value}</p>
  </div>
)
