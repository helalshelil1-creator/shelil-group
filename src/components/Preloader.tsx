import { useEffect, useState } from 'react'

/**
 * Branded preloader. Pure CSS exit (see `.preloader` in index.css) so it can
 * never trap the page if framer-motion is slow to hydrate.
 */
export default function Preloader() {
  const [hidden, setHidden] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const duration = 800
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      setProgress(p)
      if (p < 1) raf = requestAnimationFrame(tick)
      else window.setTimeout(() => setHidden(true), 150)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className={`preloader ${hidden ? 'is-done' : ''}`} aria-hidden={hidden} role="status" aria-label={localStorage.getItem('shelil.lang') === 'ar' ? 'جارٍ التحميل' : 'Loading'}>
      <div className="relative flex flex-col items-center gap-6 px-6">
        <div className="relative grid place-items-center">
          <span aria-hidden className="absolute h-60 w-60 rounded-full bg-gold/20 blur-3xl motion-safe:animate-pulse" />
          <span aria-hidden className="absolute h-52 w-52 rounded-full border border-gold/20" />
          <img src="/img/logo-shlil-v11.webp" alt="" className="relative h-auto w-56 max-w-[72vw] object-contain drop-shadow-[0_18px_45px_rgba(201,162,39,0.35)]" />
        </div>

        <div className="text-center">
          <p className="text-xl font-extrabold uppercase tracking-[0.5em] text-white [text-indent:0.5em]">
            SHLIL
          </p>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.7em] text-gold [text-indent:0.7em]">
            GROUP
          </p>
        </div>

        <div className="h-[3px] w-52 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-700 via-gold to-[#E3C567] shadow-[0_0_18px_rgba(201,162,39,0.65)]"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
