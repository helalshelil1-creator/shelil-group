import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ArrowRight, Mouse } from 'lucide-react'

const SLIDES = [
  { image: '/img/hero.webp', alt: 'Construction site with tower crane and city skyline at dusk' },
  { image: '/img/hero2.webp', alt: 'Modern highway interchange with traffic and road signs' },
  { image: '/img/hero3.webp', alt: 'Engineers in safety helmets reviewing construction plans at site' },
  { image: '/img/hero4.webp', alt: 'SHLIL GROUP promotional banner — Building a Greater Tomorrow' },
  { image: '/img/mmt-vehicle.webp', alt: 'SHLIL GROUP MMT mobile maintenance vehicle on site' },
  { image: '/img/execution-site.webp', alt: 'Construction site operations with equipment and crews' },
  { image: '/img/ind-infrastructure.webp', alt: 'Infrastructure and highway interchange works' },
]

const AUTOPLAY_MS = 6000

/** 800px variant for phones (…-800.webp) next to the 1600px one. */
const small = (src: string) => src.replace(/\.webp$/, '-800.webp')

// Pause before the hero headline starts typing itself out.
const TYPE_START_MS = 400

/** Headline that types itself letter by letter. Mounted fresh on every slide change, so it
 *  re-types per slide. The untyped rest stays laid out (invisible), so nothing moves while
 *  it types, and the typed part is one plain substring, so Arabic letters keep joining. */
type Heading = { title1: string; title2: string }

/** Blinking caret at the typing point. Zero width, so it never pushes the text around, and
 *  inset-inline-start puts it on the side the next letter appears on (the left in RTL). */
const caret = (
  <span aria-hidden="true" className="relative inline-block h-[0.85em] w-0 align-[-0.08em]">
    <span
      className="animate-blink absolute inset-y-0 w-[3px] rounded-full bg-[#E3C567]"
      style={{ insetInlineStart: '0.07em', animationDuration: '0.9s' }}
    />
  </span>
)

function TypedH1({ all, active }: { all: Heading[]; active: number }) {
  const cur = all[active]
  const reduceMotion = useReducedMotion()
  const c1 = Array.from(cur.title1)
  const c2 = Array.from(cur.title2)
  const total = c1.length + c2.length
  const [n, setN] = useState(0)
  const shown = reduceMotion ? total : n

  useEffect(() => {
    if (reduceMotion) return
    const a = Array.from(cur.title1)
    const b = Array.from(cur.title2)
    const tot = a.length + b.length
    setN(0)
    // Speed scales with length, so typing always finishes well before the slide changes.
    const charMs = Math.max(26, Math.min(48, Math.round(2400 / Math.max(tot, 1))))
    let count = 0
    let timer = 0
    const tick = () => {
      count += 1
      setN(count)
      if (count >= tot) return
      const justTyped = count <= a.length ? a[count - 1] : b[count - a.length - 1]
      const pause = count === a.length ? charMs * 8 : justTyped === '.' || justTyped === ',' ? charMs * 6 : charMs
      timer = window.setTimeout(tick, pause)
    }
    timer = window.setTimeout(tick, TYPE_START_MS)
    return () => window.clearTimeout(timer)
  }, [cur.title1, cur.title2, reduceMotion])

  const line = (chars: string[], off: number, gold: boolean) => {
    const count = Math.max(0, Math.min(shown - off, chars.length))
    const caretHere =
      !reduceMotion && shown >= off && (shown < off + chars.length || (gold && shown === total))
    return (
      <span>
        <span className={gold ? 'text-gradient-gold' : undefined}>{chars.slice(0, count).join('')}</span>
        {caretHere ? caret : null}
        <span aria-hidden="true" className={gold ? 'invisible text-gradient-gold' : 'invisible'}>
          {chars.slice(count).join('')}
        </span>
      </span>
    )
  }
  // All headlines share one grid cell, so the block is always as tall as the longest one and nothing moves between slides.
  return (
    <div className="grid lg:mt-[70px]">
      {all.map((h, k) =>
        k === active ? (
          <h1 key={k} aria-label={cur.title1 + ' ' + cur.title2} className="hero-h1 text-[1.7rem] font-bold leading-[1.12] text-white sm:text-4xl xl:text-5xl [grid-area:1/1]">
            {line(c1, 0, false)}
            <br />
            {line(c2, c1.length, true)}
          </h1>
        ) : (
          <div key={k} aria-hidden="true" className="hero-h1 invisible select-none text-[1.7rem] font-bold leading-[1.12] sm:text-4xl xl:text-5xl [grid-area:1/1]">
            {h.title1}
            <br />
            {h.title2}
          </div>
        )
      )}
    </div>
  )
}

export default function HeroSlider() {
  const { t, i18n } = useTranslation()
  const [i, setI] = useState(0)
  const [dir, setDir] = useState<1 | -1>(1)
  const timer = useRef<number | null>(null)

  const go = useCallback((next: number, d: 1 | -1) => {
    setDir(d)
    setI((next + SLIDES.length) % SLIDES.length)
  }, [])

  const resetAutoplay = useCallback(() => {
    if (timer.current) clearInterval(timer.current)

    timer.current = window.setInterval(() => {
      setI((p) => (p + 1) % SLIDES.length)
      setDir(1)
    }, AUTOPLAY_MS)
  }, [])

  // Warm the next slide so the swap never waits on the network.
  useEffect(() => {
    const n = new Image()
    n.srcset = `${small(SLIDES[(i + 1) % SLIDES.length].image)} 800w, ${SLIDES[(i + 1) % SLIDES.length].image} 1600w`
    n.sizes = '100vw'
    n.src = SLIDES[(i + 1) % SLIDES.length].image
  }, [i])

  const next = () => go(i + 1, 1)
  const prev = () => go(i - 1, -1)

  useEffect(() => {
    resetAutoplay()
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [resetAutoplay])

  const hs = t('hero.slides', { returnObjects: true }) as unknown
  const headings: Heading[] = Array.isArray(hs) && hs.length ? (hs as Heading[]) : [{ title1: t('hero.title1'), title2: t('hero.title2') }]

  return (
    <section className="on-dark relative overflow-hidden bg-black hero-fill hero-sky max-lg:min-h-[calc(100svh+40px)]">
      {/* Background image with slow Ken-Burns drift */}
      <AnimatePresence initial={false}>
        <motion.div
          key={i}
          className="absolute inset-x-0 top-[calc(var(--hh)+100px)] h-[var(--ih)] lg:top-[360px] lg:h-[calc(100%+30px)] max-lg:inset-x-3 max-lg:overflow-hidden max-lg:rounded-2xl max-lg:shadow-none"
          initial={{ opacity: 0, x: dir > 0 ? 72 : -72 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir > 0 ? -72 : 72 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        >
          <img
            src={SLIDES[i].image}
            alt=""
            aria-hidden="true"
            className="hidden lg:hidden"
          />
          <motion.img
            src={SLIDES[i].image}
            srcSet={`${small(SLIDES[i].image)} 800w, ${SLIDES[i].image} 1600w`}
            sizes="100vw"
            width={1600}
            height={900}
            alt=""
            loading="eager"
            decoding="async"
            fetchPriority={i === 0 ? 'high' : 'auto'}
            className="relative h-full w-full object-contain lg:object-cover bg-black"
            initial={{ scale: 1.14 }}
            animate={{ scale: 1 }}
            transition={{ duration: 5, ease: [0.22, 1, 0.36, 1] }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Feathered photo edges: melt into the black hero (strongest at the bottom) */}       <div aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-[calc(var(--hh)+100px)] h-[var(--ih)] max-lg:rounded-2xl lg:inset-x-0 lg:top-[360px] lg:h-[calc(100%+30px)]" style={{ background: 'linear-gradient(to bottom, #000 0%, transparent 16%, transparent 62%, #000 100%), linear-gradient(to right, #000 0%, transparent 8%, transparent 92%, #000 100%)' }} />        {/* Overlays */}
      {/* Phones: the photo is shown whole (16:9, no crop) above the text panel */}
      <div className="absolute inset-x-0 top-[calc(var(--hh)+var(--ih))] h-10 bg-gradient-to-b from-transparent to-black max-lg:hidden" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 bg-gradient-to-b from-black/45 to-transparent lg:hidden" aria-hidden="true" />
      {/* Desktop: the photo is full-bleed; dark gradients keep the header and headline readable on top of it */}
      <div className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(180deg,rgba(0,0,0,0.88)_0%,rgba(0,0,0,0.70)_30%,rgba(0,0,0,0.66)_62%,rgba(0,0,0,0.92)_100%)] lg:block" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_50%_58%,rgba(0,0,0,0.66)_0%,rgba(0,0,0,0.34)_52%,rgba(0,0,0,0)_78%)] lg:block" aria-hidden="true" />
      {/* Pure black hero background — no grid/texture overlay. */}

      {/* Phones: logo on top (above the photo) */}
      <div className="absolute inset-x-0 top-[calc(var(--hh)-var(--lh)*1.25+42px)] z-[6] flex h-[calc(var(--lh)*1.25+18px)] items-end justify-center pb-1 lg:hidden" aria-hidden="true">
        <span className="pointer-events-none absolute inset-x-[-3rem] inset-y-[-2rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.92),rgba(0,0,0,0.45)_45%,rgba(0,0,0,0)_76%)]" />
        <span
          className="logo-shimmer hero-logo relative inline-flex items-center"
          style={{ ['--logo-mask' as string]: 'url(/img/logo-shlil-v11.webp)' } as CSSProperties}
        >
          <img
            src="/img/logo-shlil-v11.webp"
            alt=""
            width={256}
            height={128}
            className="relative h-[calc((var(--lh)+18px)*1.25)] w-auto object-contain"
          />
        </span>
      </div>

      {/* Content */}
      <div className="container-x hero-fill relative z-[2] flex items-start justify-center lg:items-end pt-[calc(var(--hh)+var(--ih)+56px)] lg:pt-[72px]">
        <div className="pointer-events-none absolute inset-y-0 start-0 w-6 bg-gradient-to-r from-black/40 to-transparent hidden" aria-hidden="true" />
        <div className="mx-auto mt-[96px] mb-10 flex w-full max-w-[21rem] flex-col items-center px-5 py-6 text-center sm:max-w-md sm:px-7 lg:mb-0 lg:max-w-5xl lg:mt-0 lg:translate-y-[80px] lg:pb-[30px] [@media(min-width:1024px)_and_(min-height:800px)_and_(max-height:899px)]:translate-y-[108px] [@media(min-width:1024px)_and_(min-height:900px)]:translate-y-[132px] lg:items-stretch lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:pb-6 lg:pt-4 lg:shadow-none xl:px-0">
          {/* Phones: the logo (smaller on short screens) pulses with a moving shine above the headline */}
          <div className="relative hidden lg:mt-[320px] lg:mb-2 lg:block" aria-hidden="true">
            <span className="pointer-events-none absolute inset-x-[-6rem] inset-y-[-2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.92),rgba(0,0,0,0.45)_45%,rgba(0,0,0,0)_76%)]" />
            <span
              className="logo-shimmer hero-logo relative mx-auto block w-fit"
              style={{ ['--logo-mask' as string]: 'url(/img/logo-shlil-v11.webp)' } as CSSProperties}
            >
              <img
                src="/img/logo-shlil-v11.webp"
                alt=""
                width={256}
                height={128}
                className="relative mx-auto h-[210px] w-auto object-contain [@media(min-height:900px)]:h-[245px]"
              />
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              className="flex flex-col justify-start gap-2 lg:block lg:flex-none"
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -18, transition: { duration: 0.3 } }}
              variants={{ show: { transition: { staggerChildren: 0.09 } } }}
            >
              <TypedH1 all={headings} active={i % headings.length} />

              <motion.div
                className="flex flex-wrap items-center justify-center gap-3 lg:mt-[64px] sm:gap-4 max-sm:[&_a]:px-4 max-sm:[&_a]:py-2 max-sm:[&_a]:text-sm"
                variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <Link to="/services" className="btn-gold sheen">
                  {t('common.explore')}
                  <ArrowRight size={18} className="rtl:rotate-180" />
                </Link>
                <Link to="/quote" className="btn-outline">
                  {t('nav.quote')}
                  <ArrowRight size={18} className="rtl:rotate-180" />
                </Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          {/* Scroll indicator */}
          <motion.div
            className="mt-8 hidden items-center justify-center gap-2 text-white/70 [@media(min-width:1024px)_and_(min-height:900px)]:flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
          >
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/25">
              <Mouse size={17} className="animate-float" />
            </span>
            <span className="text-sm">{t('common.scrollDown')}</span>
          </motion.div>
        </div>
      </div>

      {/* Slide counter */}
      <div className="absolute end-6 top-[calc(var(--hh)+var(--ih)/2+40px)] z-10 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex">
        {SLIDES.map((_, idx) => (
          <span
            key={idx}
            className={`text-xs font-bold tabular-nums transition-colors ${
              idx === i ? 'text-gold' : 'text-white/70'
            }`}
          >
            {String(idx + 1).padStart(2, '0')}
          </span>
        ))}
      </div>

      {/* Arrows */}
      <button
        onClick={() => {
          prev()
          resetAutoplay()
        }}
        aria-label={t('hero.prev')}
        className="absolute start-4 top-[calc(var(--hh)+var(--ih)/2+40px)] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:border-gold hover:bg-gold hover:text-navy lg:grid"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        onClick={() => {
          next()
          resetAutoplay()
        }}
        aria-label={t('hero.next')}
        className="absolute end-4 top-[calc(var(--hh)+var(--ih)/2+40px)] z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur transition-all hover:scale-105 hover:border-gold hover:bg-gold hover:text-navy lg:grid"
      >
        <ChevronRight size={22} />
      </button>

      {/* Dots / progress */}
      <div className="absolute top-[calc(var(--hh)+var(--ih)+64px)] start-1/2 z-10  flex -translate-x-1/2 gap-2.5 rtl:translate-x-1/2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              go(idx, idx > i ? 1 : -1)
              resetAutoplay()
            }}
            aria-label={i18n.language === 'ar' ? `الشريحة ${idx + 1}` : `Slide ${idx + 1}`}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              idx === i ? 'w-8 bg-gold' : 'w-2.5 bg-white/40 hover:bg-white/70 max-lg:bg-white/70'
            }`}
          />
        ))}
      </div>
    </section>
  )
}
