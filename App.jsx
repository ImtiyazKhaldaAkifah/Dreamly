import { useEffect, useState } from 'react'
import { supabase } from './lib/supabaseClient'
import SplashScreen from './components/SplashScreen'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'

export default function App() {
  const [splash, setSplash] = useState(true)
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const uid = session?.user?.id
  useEffect(() => {
    if (!uid) return
    supabase.from('profiles').select('*').eq('id', uid).single()
      .then(({ data }) => setProfile(data))
  }, [uid])

  if (splash) return <SplashScreen onFinish={() => setSplash(false)} />
  if (session === undefined) return <Center>Memuat…</Center>
  if (!session) return <Login />
  if (!profile || profile.id !== uid)
    return <Center>Memuat profil… (kalau lama, pastikan schema.sql sudah dijalankan)</Center>

  return (
    <div className="min-h-screen bg-midnight text-white font-sans">
      <header className="flex items-center justify-between px-5 py-4 border-b border-white/10">
        <span className="text-xl font-extrabold tracking-wide">Dreamly 🌙</span>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-white/60 hidden sm:inline">
            {profile.full_name} · {profile.role}
          </span>
          <button onClick={() => supabase.auth.signOut()}
            className="px-3 py-1.5 rounded-lg bg-card-bg hover:bg-white/10">Keluar</button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto p-5">
        {profile.role === 'admin' ? <AdminDashboard /> : <Dashboard profile={profile} />}
      </main>
    </div>
  )
}

const Center = ({ children }) => (
  <div className="min-h-screen bg-midnight text-white/70 grid place-items-center">{children}</div>
)
