import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowUpRight, BarChart3, Check, CloudMoon, LayoutDashboard,
  Lightbulb, LogOut, Plus, Search, ShieldCheck, Trash2, Users, X,
} from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import MovingSky from '../components/MovingSky'
import { TAGS } from '../lib/sleep'
import { isHttpUrl } from '../lib/tips'

const card = 'rounded-[26px] border border-white/10 bg-[#151d36]/80 p-5 shadow-[0_18px_55px_rgba(2,7,24,0.28)] backdrop-blur-xl'
const field = 'w-full rounded-xl border border-white/10 bg-[#0b1229] px-3 py-2.5 text-sm text-white outline-none transition focus:border-[#9b8cff] focus:ring-2 focus:ring-[#9b8cff]/20'
const navItems = [
  { id: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'users', label: 'Pengguna', icon: Users },
  { id: 'tips', label: 'Kelola tips', icon: Lightbulb },
]
const tagColors = ['#b9a1ff', '#75f1d0', '#8ca9ff', '#ff9fbd', '#ffcb8c']

export default function AdminDashboard({ profile }) {
  const [page, setPage] = useState('overview')
  const [summary, setSummary] = useState(null)
  const [stats, setStats] = useState([])
  const [users, setUsers] = useState([])
  const [tips, setTips] = useState([])
  const [form, setForm] = useState({ tag: TAGS[0], title: '', body: '', source: '', sourceUrl: '' })
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      const [summaryResult, statsResult, usersResult, tipsResult] = await Promise.all([
        supabase.rpc('campus_summary'),
        supabase.rpc('campus_tag_stats'),
        supabase.from('profiles').select('*').eq('role', 'mahasiswa').order('created_at', { ascending: false }),
        supabase.from('tips').select('*').order('created_at', { ascending: false }),
      ])
      if (!active) return
      const loadError = summaryResult.error || statsResult.error || usersResult.error || tipsResult.error
      if (loadError) {
        setError(loadError.message)
      } else {
        setSummary(summaryResult.data?.[0] ?? null)
        setStats(statsResult.data ?? [])
        setUsers(usersResult.data ?? [])
        setTips(tipsResult.data ?? [])
      }
      setLoading(false)
    }
    load()
    return () => { active = false }
  }, [])

  async function reload() {
    const [summaryResult, statsResult, usersResult, tipsResult] = await Promise.all([
      supabase.rpc('campus_summary'),
      supabase.rpc('campus_tag_stats'),
      supabase.from('profiles').select('*').eq('role', 'mahasiswa').order('created_at', { ascending: false }),
      supabase.from('tips').select('*').order('created_at', { ascending: false }),
    ])
    const loadError = summaryResult.error || statsResult.error || usersResult.error || tipsResult.error
    if (loadError) {
      setError(loadError.message)
      return false
    }
    setSummary(summaryResult.data?.[0] ?? null)
    setStats(statsResult.data ?? [])
    setUsers(usersResult.data ?? [])
    setTips(tipsResult.data ?? [])
    return true
  }

  async function addTip(e) {
    e.preventDefault()
    setError('')
    setNotice('')
    const sourceUrl = form.sourceUrl.trim()
    if (sourceUrl && !isHttpUrl(sourceUrl)) {
      setError('Link sumber harus berupa alamat http:// atau https:// yang valid.')
      return
    }
    setBusy(true)
    const { error: saveError } = await supabase.from('tips').insert({
      tag: form.tag,
      title: form.title.trim(),
      body: form.body.trim(),
      source: form.source.trim() || null,
      source_url: sourceUrl || null,
    })
    if (saveError) {
      setError(saveError.message)
      setBusy(false)
      return
    }
    setForm((current) => ({ ...current, title: '', body: '', source: '', sourceUrl: '' }))
    setNotice('Tips baru berhasil ditambahkan.')
    await reload()
    setBusy(false)
  }

  async function deleteTip(id) {
    setError('')
    const { error: deleteError } = await supabase.from('tips').delete().eq('id', id)
    if (deleteError) {
      setError(deleteError.message)
      return
    }
    await reload()
  }

  async function toggleVerified(user) {
    setError('')
    setNotice('')
    const { error: updateError } = await supabase.from('profiles').update({ verified: !user.verified }).eq('id', user.id)
    if (updateError) {
      setError(updateError.message)
      return
    }
    setNotice(`${user.full_name || user.email || 'Pengguna'} ${user.verified ? 'ditandai belum terverifikasi' : 'berhasil diverifikasi'}.`)
    await reload()
  }

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID')
    if (!query) return users
    return users.filter((user) => `${user.full_name || ''} ${user.email || ''}`.toLocaleLowerCase('id-ID').includes(query))
  }, [users, search])
  const maxTag = Math.max(1, ...stats.map((stat) => Number(stat.total) || 0))
  const pendingCount = users.filter((user) => !user.verified).length
  const adminName = profile?.full_name || profile?.email?.split('@')[0] || 'Admin'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080e21] text-white">
      <MovingSky />
      <div className="pointer-events-none absolute -right-36 -top-32 h-[480px] w-[480px] rounded-full bg-[#63e9d2]/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-48 left-[-120px] h-[440px] w-[440px] rounded-full bg-[#9c82ff]/15 blur-[130px]" />
      <div className="relative z-10 flex min-h-screen">
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-white/[0.08] bg-[#0d1429]/75 px-5 py-7 backdrop-blur-2xl md:flex">
          <div className="mb-12 flex items-center gap-3 px-2">
            <img src="/dreamly-logo.jpg" alt="" className="h-10 w-10 rounded-2xl object-cover shadow-[0_0_26px_rgba(149,173,255,0.32)]" />
            <span className="text-xl font-extrabold tracking-tight">Dreamly</span>
          </div>
          <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Workspace admin</div>
          <nav className="space-y-2" aria-label="Navigasi admin">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setPage(id)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${
                  page === id
                    ? 'bg-gradient-to-r from-[#9b8cff]/25 to-[#64ffda]/10 text-white ring-1 ring-white/15 shadow-[0_0_24px_rgba(142,126,255,0.17)]'
                    : 'text-white/55 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <Icon size={18} className={page === id ? 'text-[#b9a8ff]' : 'text-white/45 group-hover:text-[#b9a8ff]'} />
                {label}
                {id === 'users' && pendingCount > 0 && <span className="ml-auto rounded-full bg-[#ffb88e]/15 px-2 py-0.5 text-[10px] text-[#ffc79f]">{pendingCount}</span>}
              </button>
            ))}
          </nav>
          <div className="mt-auto space-y-3">
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#ffcfaa] to-[#9b8cff] text-sm font-bold text-[#151a31]">{adminName.slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{adminName}</span>
                <span className="text-xs text-white/45">Administrator</span>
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
            <span className="font-extrabold tracking-tight">Dreamly Admin</span>
          </div>
          <header className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.23em] text-[#86e8d2]/70">Campus wellness</p>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{page === 'overview' ? 'Dashboard admin' : page === 'users' ? 'Pengguna kampus' : 'Kelola tips'}</h1>
              <p className="mt-1 text-sm text-white/55">Pantau kesehatan tidur komunitas Dreamly dengan data agregat.</p>
            </div>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="hidden text-right md:block"><span className="block text-sm font-semibold">{adminName}</span><span className="text-xs text-white/40">Admin Dreamly</span></span>
              <span className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.05] text-[#d9d3ff]"><ShieldCheck size={18} /></span>
            </div>
          </header>

          <nav className="mb-6 flex gap-2 overflow-x-auto pb-1 md:hidden" aria-label="Navigasi admin">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button key={id} type="button" onClick={() => setPage(id)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold ${page === id ? 'bg-[#a999ff]/20 text-white ring-1 ring-white/15' : 'bg-white/[0.04] text-white/55'}`}>
                <Icon size={16} /> {label}
              </button>
            ))}
            <button type="button" onClick={signOut} className="ml-auto flex shrink-0 items-center gap-2 rounded-xl bg-white/[0.04] px-3.5 py-2 text-sm text-white/55"><LogOut size={16} /> Keluar</button>
          </nav>

          {error && <div role="alert" className="mb-5 flex items-start justify-between gap-3 rounded-xl border border-[#ff9fbd]/30 bg-[#ff9fbd]/10 px-4 py-3 text-sm text-[#ffc3d5]"><span>{error}</span><button type="button" onClick={() => setError('')} aria-label="Tutup notifikasi"><X size={16} /></button></div>}
          {notice && <div role="status" className="mb-5 flex items-center gap-2 rounded-xl border border-[#80ead4]/25 bg-[#80ead4]/10 px-4 py-3 text-sm text-[#a2f2e0]"><Check size={16} /> {notice}</div>}

          {page === 'overview' && (
            <Overview
              card={card}
              loading={loading}
              summary={summary}
              stats={stats}
              users={users.slice(0, 5)}
              tips={tips.slice(0, 3)}
              pendingCount={pendingCount}
              maxTag={maxTag}
              onPageChange={setPage}
              onVerify={toggleVerified}
              onDeleteTip={deleteTip}
            />
          )}

          {page === 'users' && (
            <UsersView
              card={card}
              users={filteredUsers}
              totalUsers={users.length}
              verifiedCount={users.filter((user) => user.verified).length}
              loading={loading}
              search={search}
              onSearch={setSearch}
              onVerify={toggleVerified}
            />
          )}

          {page === 'tips' && (
            <TipsView
              card={card}
              field={field}
              tips={tips}
              form={form}
              busy={busy}
              onChange={setForm}
              onSubmit={addTip}
              onDelete={deleteTip}
            />
          )}
        </main>
      </div>
    </div>
  )
}

function Overview({ card, loading, summary, stats, users, tips, pendingCount, maxTag, onPageChange, onVerify, onDeleteTip }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <AdminMetric card={card} title="Mahasiswa terdaftar" value={summary?.users ?? '—'} icon={Users} color="text-[#bbaaff]" note="Komunitas Dreamly" />
        <AdminMetric card={card} title="Total catatan tidur" value={summary?.logs ?? '—'} icon={Activity} color="text-[#80ead4]" note="Data yang tercatat" />
        <AdminMetric card={card} title="Rata-rata skor" value={summary?.avg_score ?? '—'} icon={BarChart3} color="text-[#ffbd9a]" note="Skala 0–100" />
        <AdminMetric card={card} title="Durasi rata-rata" value={summary?.avg_hours ? `${summary.avg_hours} jam` : summary?.avg_hours === 0 ? '0 jam' : '—'} icon={CloudMoon} color="text-[#9db6ff]" note="Target 7–9 jam" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.85fr]">
        <section className={card}>
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/40">Insights kampus</p>
              <h2 className="mt-1 flex items-center gap-2 text-lg font-bold"><BarChart3 size={18} className="text-[#b9a7ff]" /> Faktor yang memengaruhi tidur</h2>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/50">Agregat seluruh pengguna</span>
          </div>
          {loading ? <p className="text-sm text-white/45">Memuat analitik…</p> : stats.length === 0 ? (
            <div className="grid min-h-44 place-items-center rounded-2xl border border-dashed border-white/10 text-sm text-white/40">Belum ada data untuk ditampilkan.</div>
          ) : (
            <div className="space-y-4">
              {stats.slice(0, 6).map((stat, index) => {
                const percent = Math.round((Number(stat.total) / maxTag) * 100)
                return (
                  <div key={stat.tag}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="text-white/70">{stat.tag}</span>
                      <span className="font-semibold text-white/75">{stat.total} catatan</span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.07]">
                      <div className="h-full rounded-full transition-all" style={{ width: `${percent}%`, background: `linear-gradient(90deg, ${tagColors[index % tagColors.length]}, ${tagColors[(index + 1) % tagColors.length]})` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          <p className="mt-5 border-t border-white/[0.07] pt-4 text-xs leading-relaxed text-white/35">Catatan tidur dan skor individual tidak ditampilkan di panel admin. Analitik ini hanya menggunakan data agregat.</p>
        </section>

        <section className={`${card} relative overflow-hidden bg-gradient-to-br from-[#272249]/90 to-[#142c3d]/90`}>
          <div className="absolute -right-8 -top-12 h-44 w-44 rounded-full bg-[#85ead5]/10 blur-3xl" />
          <div className="relative">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#85ead5]/15 text-[#9bf1df]"><ShieldCheck size={22} /></span>
            <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#9cebd9]">Perlu ditinjau</p>
            <h2 className="mt-1 text-3xl font-extrabold">{pendingCount}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/55">akun mahasiswa menunggu verifikasi admin.</p>
            <button type="button" onClick={() => onPageChange('users')} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold transition hover:bg-white/10">
              Tinjau pengguna <ArrowUpRight size={16} />
            </button>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className={card}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Akun terbaru</p><h2 className="mt-1 text-lg font-bold">Verifikasi pengguna</h2></div>
            <button type="button" onClick={() => onPageChange('users')} className="text-xs font-semibold text-[#b8a7ff] hover:text-white">Lihat semua <ArrowUpRight size={14} className="inline" /></button>
          </div>
          {loading ? <p className="text-sm text-white/45">Memuat pengguna…</p> : users.length === 0 ? <p className="text-sm text-white/45">Belum ada mahasiswa.</p> : (
            <div className="space-y-2">
              {users.map((user) => <UserRow key={user.id} user={user} onVerify={onVerify} compact />)}
            </div>
          )}
        </section>
        <section className={card}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Konten Dreamly</p><h2 className="mt-1 text-lg font-bold">Tips kesehatan</h2></div>
            <button type="button" onClick={() => onPageChange('tips')} className="text-xs font-semibold text-[#b8a7ff] hover:text-white">Kelola <ArrowUpRight size={14} className="inline" /></button>
          </div>
          {loading ? <p className="text-sm text-white/45">Memuat tips…</p> : tips.length === 0 ? <p className="text-sm text-white/45">Belum ada tips yang dibuat.</p> : (
            <div className="space-y-2">
              {tips.map((tip) => (
                <div key={tip.id} className="flex items-start gap-3 rounded-2xl bg-[#0b1229]/70 px-3.5 py-3">
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#ffd18b]/10 text-[#ffd18b]"><Lightbulb size={16} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{tip.title}</span>
                    <span className="text-xs text-white/40">{tip.tag}</span>
                  </span>
                  <button type="button" onClick={() => onDeleteTip(tip.id)} aria-label={`Hapus ${tip.title}`} className="rounded-lg p-2 text-white/35 hover:bg-[#ff9fbd]/10 hover:text-[#ffabc2]"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function UsersView({ card, users, totalUsers, verifiedCount, loading, search, onSearch, onVerify }) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <SmallMetric card={card} label="Total mahasiswa" value={totalUsers} />
        <SmallMetric card={card} label="Terverifikasi" value={verifiedCount} />
        <SmallMetric card={card} label="Menunggu verifikasi" value={totalUsers - verifiedCount} />
      </div>
      <section className={card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Manajemen akun</p><h2 className="mt-1 text-lg font-bold">Daftar mahasiswa</h2></div>
          <label className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35" />
            <input value={search} onChange={(event) => onSearch(event.target.value)} className={`${field} pl-9`} placeholder="Cari nama atau email" />
          </label>
        </div>
        <div className="mb-2 hidden grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_140px] gap-3 px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-white/35 sm:grid">
          <span>Mahasiswa</span><span>Email</span><span>Status</span>
        </div>
        {loading ? <p className="py-5 text-sm text-white/45">Memuat daftar mahasiswa…</p> : users.length === 0 ? <p className="py-5 text-sm text-white/45">Tidak ada pengguna yang cocok.</p> : (
          <div className="space-y-2">
            {users.map((user) => <UserRow key={user.id} user={user} onVerify={onVerify} />)}
          </div>
        )}
      </section>
      <p className="text-xs leading-relaxed text-white/35">Status verifikasi di sini adalah penanda internal admin. Catatan tidur pribadi mahasiswa tidak dapat dilihat dari halaman ini.</p>
    </div>
  )
}

function UserRow({ user, onVerify, compact = false }) {
  return (
    <div className={`grid gap-3 rounded-2xl bg-[#0b1229]/70 px-4 py-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_140px] sm:items-center ${compact ? 'sm:grid-cols-[minmax(0,1fr)_130px]' : ''}`}>
      <span className="flex min-w-0 items-center gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#b9a1ff]/35 to-[#75f1d0]/25 text-sm font-bold text-[#ded5ff]">{(user.full_name || user.email || '?').slice(0, 1).toUpperCase()}</span>
        <span className="min-w-0"><span className="block truncate text-sm font-semibold">{user.full_name || 'Mahasiswa'}</span><span className="block truncate text-xs text-white/40 sm:hidden">{user.email || 'Email tidak tersedia'}</span></span>
      </span>
      {!compact && <span className="hidden truncate text-sm text-white/55 sm:block">{user.email || '—'}</span>}
      <button type="button" onClick={() => onVerify(user)} className={`justify-self-start rounded-xl px-3 py-2 text-xs font-bold transition sm:justify-self-start ${user.verified ? 'bg-[#80ead4]/10 text-[#9cebd9] hover:bg-[#ff9fbd]/10 hover:text-[#ffb5cb]' : 'bg-[#ffbe91]/10 text-[#ffca9f] hover:bg-[#80ead4]/10 hover:text-[#9cebd9]'}`}>
        {user.verified ? 'Terverifikasi' : 'Verifikasi'}
      </button>
    </div>
  )
}

function TipsView({ card, field, tips, form, busy, onChange, onSubmit, onDelete }) {
  return (
    <div className="grid items-start gap-4 xl:grid-cols-[0.85fr_1.15fr]">
      <form onSubmit={onSubmit} className={`${card} space-y-4`}>
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-white/40">Konten edukasi</p>
          <h2 className="mt-1 flex items-center gap-2 text-lg font-bold"><Lightbulb size={18} className="text-[#ffd18b]" /> Tambah tips kesehatan</h2>
          <p className="mt-2 text-xs leading-relaxed text-white/45">Tips muncul sesuai kategori atau kata kunci yang cocok. Ringkas sumber dengan kata-katamu sendiri; jangan salin artikel penuh, dan cantumkan rujukannya.</p>
        </div>
        <label className="block space-y-1.5 text-xs text-white/55">Kategori
          <select className={field} value={form.tag} onChange={(event) => onChange({ ...form, tag: event.target.value })}>
            {TAGS.map((tag) => <option key={tag} value={tag}>{tag}</option>)}
          </select>
        </label>
        <label className="block space-y-1.5 text-xs text-white/55">Judul
          <input className={field} placeholder="Contoh: Buat rutinitas sebelum tidur" required value={form.title} onChange={(event) => onChange({ ...form, title: event.target.value })} />
        </label>
        <label className="block space-y-1.5 text-xs text-white/55">Isi tips
          <textarea className={`${field} resize-none`} rows={4} placeholder="Tulis saran sederhana yang bisa dicoba mahasiswa…" required value={form.body} onChange={(event) => onChange({ ...form, body: event.target.value })} />
        </label>
        <label className="block space-y-1.5 text-xs text-white/55">Nama sumber (opsional)
          <input className={field} placeholder="Misalnya: Kemenkes RI — judul artikel" value={form.source} onChange={(event) => onChange({ ...form, source: event.target.value })} />
        </label>
        <label className="block space-y-1.5 text-xs text-white/55">Link artikel (opsional)
          <input className={field} type="url" placeholder="https://..." value={form.sourceUrl} onChange={(event) => onChange({ ...form, sourceUrl: event.target.value })} />
        </label>
        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c4b5fd] to-[#83ecd6] py-3 font-bold text-[#11162c] transition hover:brightness-110 disabled:opacity-60">
          <Plus size={17} /> {busy ? 'Menyimpan…' : 'Terbitkan tips'}
        </button>
      </form>

      <section className={card}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><p className="text-xs uppercase tracking-[0.15em] text-white/40">Library Dreamly</p><h2 className="mt-1 text-lg font-bold">Tips yang tersedia <span className="text-sm font-medium text-white/35">({tips.length})</span></h2></div>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#b49cff]/15 text-[#c7b8ff]"><Lightbulb size={18} /></span>
        </div>
        {tips.length === 0 ? <p className="rounded-2xl bg-white/[0.035] p-4 text-sm text-white/45">Belum ada tips. Tambahkan tips pertama dari formulir.</p> : (
          <div className="space-y-3">
            {tips.map((tip) => (
              <article key={tip.id} className="rounded-2xl border border-white/[0.07] bg-[#0b1229]/70 p-4">
                <div className="flex items-start gap-3">
                  <span className="min-w-0 flex-1">
                    <span className="inline-flex rounded-full bg-[#b39d-db]/15 px-2.5 py-1 text-[10px] font-bold text-[#cabdff]">{tip.tag}</span>
                    <span className="mt-2 block font-semibold">{tip.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-white/55">{tip.body}</span>
                    {tip.source && <span className="mt-2 block text-xs text-white/35">Sumber: {tip.source}</span>}
                    {tip.source_url && isHttpUrl(tip.source_url) && (
                      <a href={tip.source_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs text-[#9cebd9] underline underline-offset-2">
                        Buka referensi <ArrowUpRight size={12} />
                      </a>
                    )}
                  </span>
                  <button type="button" onClick={() => onDelete(tip.id)} aria-label={`Hapus ${tip.title}`} className="rounded-lg p-2 text-white/35 transition hover:bg-[#ff9fbd]/10 hover:text-[#ffabc2]"><Trash2 size={16} /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function AdminMetric({ card, title, value, icon: Icon, color, note }) {
  return (
    <section className={card}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-white/55">{title}</p>
        <Icon size={19} className={color} />
      </div>
      <p className={`mt-4 text-3xl font-extrabold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-white/40">{note}</p>
    </section>
  )
}

function SmallMetric({ card, label, value }) {
  return <section className={card}><p className="text-sm text-white/50">{label}</p><p className="mt-2 text-2xl font-extrabold text-[#bbaaff]">{value}</p></section>
}
