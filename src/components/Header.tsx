import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Menu, X, Globe, ArrowRight, Search } from 'lucide-react'
import { OPEN_SEARCH_EVENT } from './SearchPalette'
import { company } from '../data/site'
import { services } from '../data/services'
import { pickLoc } from '../lib/useLoc'

const NAV = [
  { to: '/', key: 'home' },
  { to: '/about', key: 'about' },
  { to: '/services', key: 'services' },
  { to: '/projects', key: 'projects' },
  { to: '/planner', key: 'planner' },
  { to: '/careers', key: 'careers' },
  { to: '/contact', key: 'contact' },
]

const NAV_OVER = '!text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] hover:!text-gold'

export default function Header() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [svcOpen, setSvcOpen] = useState(false)
  const [mobileSvcOpen, setMobileSvcOpen] = useState(false)
  const location = useLocation()
  const svcRef = useRef<HTMLDivElement>(null)
  const isHome = location.pathname === '/'
  // Over the home photo the header is see-through; links go light so they read on the photo.
  const over = isHome && !scrolled

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setSvcOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (svcRef.current && !svcRef.current.contains(e.target as Node)) setSvcOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const toggleLang = () => i18n.changeLanguage(lang === 'en' ? 'ar' : 'en')

  return (
    <>
      <header
        className={`${over || scrolled ? 'on-dark' : ''} ${isHome ? 'fixed inset-x-0' : 'sticky'} top-0 z-50 w-full transition-all duration-300 ${
          scrolled
            ? 'bg-navy-950/95 shadow-[0_6px_24px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl'
            : over
              ? 'bg-transparent'
              : 'border-b border-navy/10 bg-cream/95 backdrop-blur-xl'
        }`}
      >
        {/* gold accent line that appears on scroll */}
        <div
          className={`h-[2px] bg-gradient-to-r from-gold/0 via-gold to-gold/0 transition-opacity duration-500 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />
        <div className="container-x flex items-center justify-between gap-4 py-2 sm:py-3">
          {/* Logo */}
          <Link to="/" className="flex shrink-0 items-center" aria-label={company.name}>
            {/* No plate behind the lockup: the PNG's own transparency sits on whatever the header is. */}
            <span
              className="logo-shimmer relative inline-flex items-center"
              style={{ ['--logo-mask' as string]: `url(${over || scrolled ? company.logoHeaderLight : company.logoHeader})` } as CSSProperties}
            >
              <img
                src={over || scrolled ? company.logoHeaderLight : company.logoHeader}
                alt={`${company.name} — ${company.nameAr}`}
                className="relative h-10 w-auto object-contain transition-all duration-300 sm:h-12 lg:h-16"
                width={256}
                height={128}
              />
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-3 xl:flex 2xl:gap-6 max-xl:!hidden" aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary'}>
            {NAV.map((item) =>
              item.key === 'services' ? (
                <div key={item.key} className="relative" ref={svcRef}
                  onMouseEnter={() => setSvcOpen(true)}
                  onMouseLeave={() => setSvcOpen(false)}
                >
                  <NavLink
                    to="/services"
                    className={({ isActive }) => `nav-link flex items-center gap-1 ${isActive ? 'active' : ''} ${over ? NAV_OVER : ''}`}
                  >
                    {t('nav.services')}
                    <ChevronDown size={15} className={`transition-transform ${svcOpen ? 'rotate-180' : ''}`} />
                  </NavLink>
                  <AnimatePresence>
                    {svcOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.18 }}
                        className="absolute start-0 top-full mt-2 w-72 overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-lift"
                      >
                        {services.map((s) => (
                          <Link
                            key={s.slug}
                            to={`/services/${s.slug}`}
                            className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sand"
                          >
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-navy/5 text-gold transition-colors group-hover:bg-navy">
                              <ArrowRight size={15} />
                            </span>
                            <span className="text-sm font-semibold text-ink group-hover:text-navy">
                              {pickLoc(s.title, lang)}
                            </span>
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink key={item.key} to={item.to} end={item.to === '/'}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''} ${over ? NAV_OVER : ''}`}
                >
                  {t(`nav.${item.key}`)}
                </NavLink>
              )
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))}
              className={`grid h-10 w-10 place-items-center rounded-full border transition-colors ${over ? 'border-white/70 text-white hover:bg-white/15' : 'border-slate-200 text-navy hover:border-navy hover:bg-sand'}`}
              aria-label={lang === 'ar' ? 'بحث' : 'Search'}
              data-testid="open-search"
            >
              <Search size={17} />
            </button>
            <button
              onClick={toggleLang}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-2 text-sm font-semibold transition-colors sm:px-3 ${over ? 'border-white/70 text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.5)] hover:bg-white/15' : 'border-slate-200 text-navy hover:border-navy hover:bg-sand'}`}
              aria-label={lang === 'ar' ? 'التبديل إلى الإنجليزية' : 'Switch to Arabic'}
            >
              <Globe size={16} />
              {lang === 'en' ? 'العربية' : 'EN'}
            </button>
            <Link to="/quote" className="btn-navy hidden whitespace-nowrap text-sm sm:inline-flex sm:px-4 sm:py-2">
              {t('nav.quote')}
            </Link>
            <button
              className="grid h-11 w-11 place-items-center rounded-xl bg-navy text-white xl:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label={lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-[60] xl:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
            <motion.aside
              className="absolute inset-y-0 end-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="relative overflow-hidden bg-navy px-5 py-5">
                <div className="bg-grid-dark absolute inset-0 opacity-30" aria-hidden="true" />
                <div className="relative flex items-center justify-between">
                  <img src={company.logoHeader} alt={company.name} className="h-10 w-auto rounded-lg bg-cream px-2 py-1" />
                  <button className="grid h-10 w-10 place-items-center rounded-lg bg-white/10 text-white transition-colors hover:bg-gold hover:text-navy"
                    onClick={() => setMobileOpen(false)} aria-label={lang === 'ar' ? 'إغلاق القائمة' : 'Close menu'}>
                    <X size={20} />
                  </button>
                </div>
                <p className="relative mt-4 text-xs font-bold uppercase tracking-[0.2em] text-gold">
                  {t('hero.eyebrow')}
                </p>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {NAV.map((item) =>
                  item.key === 'services' ? (
                    <div key={item.key} className="border-b border-slate-50">
                      <button
                        className="flex w-full items-center justify-between px-3 py-3 text-start text-base font-semibold text-ink"
                        onClick={() => setMobileSvcOpen((v) => !v)}
                      >
                        {t('nav.services')}
                        <ChevronDown size={18} className={`transition-transform ${mobileSvcOpen ? 'rotate-180' : ''}`} />
                      </button>
                      <AnimatePresence>
                        {mobileSvcOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden ps-3"
                          >
                            {services.map((s) => (
                              <Link key={s.slug} to={`/services/${s.slug}`}
                                className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-sand hover:text-navy">
                                {pickLoc(s.title, lang)}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <NavLink key={item.key} to={item.to} end={item.to === '/'}
                      className={({ isActive }) =>
                        `block border-b border-slate-50 px-3 py-3 text-base font-semibold ${
                          isActive ? 'text-gold' : 'text-ink'}`}>
                      {t(`nav.${item.key}`)}
                    </NavLink>
                  )
                )}
              </nav>
              <div className="space-y-3 border-t border-slate-100 p-5">
                <button onClick={toggleLang}
                  className="btn w-full border border-slate-200 py-3 text-navy">
                  <Globe size={18} /> {lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English'}
                </button>
                <Link to="/quote" className="btn-gold w-full py-3">{t('nav.quote')}</Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
