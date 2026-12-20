import { useEffect, useRef, useState } from 'react'

/**
 * Animated number that counts up the first time it becomes visible.
 * Also triggers when the user jumps straight past it (anchor link or a
 * fast scroll), so it can never sit stuck at 0.
 */
export default function Counter({
  value,
  suffix = '',
  duration = 1800,
  className = '',
}: {
  value: string
  suffix?: string
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [started, setStarted] = useState(false)
  const [n, setN] = useState(0)
  const target = parseInt(value.replace(/[^0-9]/g, ''), 10) || 0

  useEffect(() => {
    const el = ref.current
    if (!el || started) return
    const check = () => {
      const rect = el.getBoundingClientRect()
      // Visible, or already scrolled past: either way, run the count.
      if (rect.top < window.innerHeight - 40) setStarted(true)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [started])

  useEffect(() => {
    if (!started) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setN(target)
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setN(p >= 1 ? target : Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [started, target, duration])

  return (
    <span ref={ref} className={className}>
      {n}
      {suffix}
    </span>
  )
}
