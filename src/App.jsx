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
  if (!session) return <Login />
  if (profileError) return <Center>{profileError}</Center>
  if (!profile || profile.id !== uid)
    return <Center>Memuat profil… (kalau lama, pastikan schema.sql sudah dijalankan)</Center>

  return profile.role === 'admin'
    ? <AdminDashboard profile={profile} />
    : <Dashboard profile={dashboardProfile} />
}

const Center = ({ children }) => (
  <div className="min-h-screen bg-midnight text-white/70 grid place-items-center">{children}</div>
)
