import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

// Ubah ke true setelah provider Google aktif di Supabase
const GOOGLE_ENABLED = false

export default function Login() {
  const [mode, setMode] = useState('in')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    const { data, error } =
      mode === 'in'
        ? await supabase.auth.signInWithPassword({ email, password: pw })
        : await supabase.auth.signUp({ email, password: pw })
    if (error) setMsg(error.message)
    else if (mode === 'up' && !data.session) setMsg('Cek email kamu untuk konfirmasi, lalu login.')
    setBusy(false)
  }

  const google = () =>
    supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } })

  const input = 'w-full px-4 py-3 rounded-xl bg-midnight border border-white/10 focus:border-lavender outline-none'

  return (
    <div className="min-h-screen bg-midnight text-white font-sans grid place-items-center p-5">
      <div className="w-full max-w-sm bg-card-bg rounded-3xl p-7 shadow-[0_0_40px_rgba(179,157,219,0.25)]">
        <img src="/dreamly-logo.jpg" alt="Dreamly" className="mx-auto mb-3 h-28 w-28 rounded-2xl object-cover shadow-[0_0_24px_rgba(130,232,214,0.2)]" />
        <h1 className="text-2xl font-extrabold text-center">Dreamly</h1>
        <p className="text-center text-white/60 text-sm mb-6">Kenali pola tidurmu 🌙</p>

        <form onSubmit={submit} className="space-y-3">
          <input className={input} type="email" placeholder="Email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <input className={input} type="password" placeholder="Password (min. 6 karakter)" required minLength={6}
            value={pw} onChange={(e) => setPw(e.target.value)} />
          <button disabled={busy}
            className="w-full py-3 rounded-xl bg-lavender text-midnight font-bold disabled:opacity-60">
            {busy ? 'Tunggu…' : mode === 'in' ? 'Masuk' : 'Daftar'}
          </button>
        </form>

        {msg && <p className="mt-3 text-sm text-peach">{msg}</p>}

        <button onClick={google} disabled={!GOOGLE_ENABLED}
          className="mt-4 w-full py-3 rounded-xl border border-white/20 disabled:opacity-40">
          Lanjut dengan Google {!GOOGLE_ENABLED && '(segera)'}
        </button>

        <button onClick={() => setMode(mode === 'in' ? 'up' : 'in')}
          className="mt-4 w-full text-sm text-mint">
          {mode === 'in' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Masuk'}
        </button>
      </div>
    </div>
  )
}
