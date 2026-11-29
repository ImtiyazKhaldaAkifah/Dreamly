import { useEffect } from 'react'
import MovingSky from './MovingSky'

export default function SplashScreen({ onFinish }) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 4500)
    return () => window.clearTimeout(timer)
  }, [onFinish])

  return (
    <div className="dreamly-splash" role="status" aria-label="Memuat Dreamly">
      <MovingSky />
      <div className="dreamly-splash__glow" aria-hidden="true" />
      <div className="dreamly-splash__brand">
        <img src="/dreamly-logo.jpg" alt="" className="dreamly-splash__logo" />
        <span className="dreamly-splash__wordmark">Dreamly</span>
      </div>
      <span className="sr-only">Memuat Dreamly</span>
    </div>
  )
}
