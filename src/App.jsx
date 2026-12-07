import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import SplashScreen from './components/SplashScreen'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  const [splash, setSplash] = useState(true)
  const [session, setSession] = useState(undefined)
  const [profileState, setProfileState] = useState({ uid: null, profile: null, error: '' })
  const isAdminLogin = window.location.pathname === '/admin'

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user?.id
  useEffect(() => {
    let cancelled = false
    if (!uid) return () => { cancelled = true }

    supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          setProfileState({ uid, profile: null, error: error.message })
          return
        }
        if (!data) {
          setProfileState({
            uid,
            profile: null,
            error: 'Profil belum ada. Jalankan schema.sql di Supabase, lalu muat ulang.',
          })
          return
        }
        setProfileState({ uid, profile: data, error: '' })
      })

    return () => { cancelled = true }
  }, [uid])

  const profile = profileState.uid === uid ? profileState.profile : null
  const dashboardProfile = profile
    ? { ...profile, preferred_name: session?.user?.user_metadata?.preferred_name || '' }
    : null
  const profileError = profileState.uid === uid ? profileState.error : ''

  if (splash) return <SplashScreen onFinish={() => setSplash(false)} />
  if (session === undefined) return <Center>Memuat…</Center>
  if (!session) return <Login admin={isAdminLogin} />
  if (profileError) return <Center>{profileError}</Center>
  if (!profile || profile.id !== uid)
    return <Center>Memuat profil… (kalau lama, pastikan schema.sql sudah dijalankan)</Center>
  if (isAdminLogin && profile.role !== 'admin') return <AdminAccessDenied />

  return profile.role === 'admin'
    ? <AdminDashboard profile={profile} />
    : <Dashboard profile={dashboardProfile} />
}

function AdminAccessDenied() {
  const [error, setError] = useState('')

  async function signOut() {
    const { error: signOutError } = await supabase.auth.signOut()
    if (signOutError) setError(signOutError.message)
  }

  return (
    <div className="min-h-screen bg-midnight text-white font-sans grid place-items-center p-5">
      <div className="w-full max-w-sm rounded-3xl bg-card-bg p-7 text-center">
        <h1 className="text-2xl font-extrabold">Akses admin ditolak</h1>
        <p className="mt-3 text-sm text-white/60">Akun ini tidak memiliki role admin. Silakan gunakan akun admin atau masuk sebagai pengguna.</p>
        {error && <p role="alert" className="mt-3 text-sm text-peach">{error}</p>}
        <button type="button" onClick={signOut} className="mt-6 w-full rounded-xl bg-lavender py-3 font-bold text-midnight">
          Keluar dari akun ini
        </button>
        <a href="/" className="mt-4 inline-block text-sm text-mint">Kembali ke halaman pengguna</a>
      </div>
    </div>
  )
}

const Center = ({ children }) => (
  <div className="min-h-screen bg-midnight text-white/70 grid place-items-center">{children}</div>
)
