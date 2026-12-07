import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const GOOGLE_ENABLED = true

export default function Login({ admin = false }) {
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const { data, error } = admin || mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password: pw })
      : await supabase.auth.signUp({ email, password: pw })
    if (error) {
      setMsg(admin && error.message === 'Invalid login credentials'
        ? 'Email atau password salah, atau akun belum terdaftar. Buat akun lewat halaman pengguna terlebih dahulu.'
        : error.message)
    }
    else if (!admin && mode === 'up' && !data.session) setMsg('Cek email kamu untuk konfirmasi, lalu login.')
    setBusy(false)
  }

  async function google() {
    setBusy(true)
    setMsg('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/` },
    })
    if (error) {
      setMsg(error.message)
      setBusy(false)
    }
  }

  const input = 'w-full px-4 py-3 rounded-xl bg-midnight border border-white/10 focus:border-lavender outline-none'

  return (
    <div className="min-h-screen bg-midnight text-white font-sans grid place-items-center p-5">
      <div className="w-full max-w-sm bg-card-bg rounded-3xl p-7 shadow-[0_0_40px_rgba(179,157,219,0.25)]">
        <img src="/dreamly-logo.jpg" alt="Dreamly" className="mx-auto mb-3 h-28 w-28 rounded-2xl object-cover shadow-[0_0_24px_rgba(130,232,214,0.2)]" />
        <h1 className="text-2xl font-extrabold text-center">{admin ? 'Admin Dreamly' : 'Dreamly'}</h1>
        <p className="text-center text-white/60 text-sm mb-6">
          {admin ? 'Masuk ke panel pengelolaan' : 'Kenali pola tidurmu 🌙'}
        </p>
        {admin && (
          <p className="mb-4 text-center text-xs leading-relaxed text-white/45">
            Gunakan akun yang sudah terdaftar dan memiliki role admin.
          </p>
        )}

        <form onSubmit={submit} className="space-y-3">
          <input className={input} type="email" placeholder="Email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <input className={input} type="password" placeholder="Password (min. 6 karakter)" required minLength={6}
            value={pw} onChange={(e) => setPw(e.target.value)} />
          <button disabled={busy}
            className="w-full py-3 rounded-xl bg-lavender text-midnight font-bold disabled:opacity-60">
            {busy ? 'Tunggu…' : admin ? 'Masuk sebagai admin' : mode === 'in' ? 'Masuk' : 'Daftar'}
          </button>
        </form>

        {msg && <p className="mt-3 text-sm text-peach">{msg}</p>}

        {!admin && (
          <>
            <button type="button" onClick={google} disabled={!GOOGLE_ENABLED || busy}
              className="mt-4 w-full py-3 rounded-xl border border-white/20 disabled:opacity-40">
              {busy ? 'Menghubungkan ke Google…' : 'Lanjut dengan Google'}
            </button>

            <button onClick={() => setMode(mode === 'in' ? 'up' : 'in')}
              className="mt-4 w-full text-sm text-mint">
              {mode === 'in' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
            </button>
          </>
        )}

        <a href={admin ? '/' : '/admin'} className="mt-4 block text-center text-sm text-mint">
          {admin ? 'Masuk sebagai pengguna' : 'Login khusus admin'}
        </a>
      </div>
    </div>
  )
}
