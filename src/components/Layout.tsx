import { Suspense } from 'react'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import FloatingActions from './FloatingActions'
import Preloader from './Preloader'
import ScrollProgress from './ScrollProgress'
import MobileCta from './MobileCta'
import SearchPalette from './SearchPalette'; import CtaBand from './CtaBand'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

export default function Layout() {
  const location = useLocation(); const showCta = ['/about', '/projects', '/industries'].includes(location.pathname) || location.pathname.startsWith('/services/') || location.pathname.startsWith('/projects/')
  return (
    <div className="flex min-h-screen flex-col pb-[88px] sm:pb-0">
      <Preloader />
      <ScrollProgress />
      <ScrollToTop />
      <Header />
      <main id="main" className="flex-1">
        {/* key forces a remount per route so the entrance animation replays */}
        <div key={location.pathname} className="page-enter">
          <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}><Outlet /></Suspense>
        </div>
      {showCta && <CtaBand />}</main>
      <Footer />
      <FloatingActions />
      <MobileCta />
      <SearchPalette />
    </div>
  )
}
