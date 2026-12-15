import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search, X, CornerDownLeft, Briefcase, Layers, Building2, FileText, Sparkles } from 'lucide-react'
import { services } from '../data/services'
import { projects } from '../data/projects'
import { industries } from '../data/industries'

type Entry = { to: string; kind: 'service' | 'project' | 'industry' | 'page'; en: string; ar: string; hint: { en: string; ar: string }; words: string }

const pages: Entry[] = [
  { to: '/planner', kind: 'page', en: 'Smart Project Planner', ar: 'المخطط الذكي للمشروع', hint: { en: 'Build a project brief in 4 steps', ar: 'جهّز ملخص مشروعك في 4 خطوات' }, words: 'planner brief estimate plan wizard مخطط تخطيط' },
  { to: '/quote', kind: 'page', en: 'Request a Quote', ar: 'طلب عرض سعر', hint: { en: 'Send your requirements', ar: 'أرسل متطلباتك' }, words: 'quote price offer proposal عرض سعر' },
  { to: '/about', kind: 'page', en: 'About Us', ar: 'من نحن', hint: { en: 'Company and chairman', ar: 'الشركة ورئيس مجلس الإدارة' }, words: 'about chairman helal شليل هلال company' },
  { to: '/contact', kind: 'page', en: 'Contact Us', ar: 'اتصل بنا', hint: { en: 'WhatsApp and message form', ar: 'واتساب ونموذج رسالة' }, words: 'contact whatsapp phone call اتصال تواصل' },
  { to: '/careers', kind: 'page', en: 'Careers', ar: 'الوظائف', hint: { en: 'Join the team', ar: 'انضم إلى الفريق' }, words: 'jobs careers hiring وظائف' },
  { to: '/mmt', kind: 'page', en: 'MMT Maintenance Team', ar: 'فريق الصيانة MMT', hint: { en: 'Mobile maintenance team', ar: 'فريق صيانة متنقل' }, words: 'maintenance mobile mmt صيانة' },
  { to: '/technical-office', kind: 'page', en: 'Technical Office', ar: 'المكتب الفني', hint: { en: 'Design and engineering', ar: 'التصميم والهندسة' }, words: 'design drawings technical office مكتب فني تصميم' },
  { to: '/quality', kind: 'page', en: 'Quality & HSE', ar: 'الجودة والسلامة', hint: { en: 'Standards and safety', ar: 'المعايير والسلامة' }, words: 'quality safety hse جودة سلامة' },
  { to: '/projects', kind: 'page', en: 'Projects', ar: 'المشاريع', hint: { en: 'Portfolio', ar: 'معرض الأعمال' }, words: 'projects portfolio work مشاريع' },
  { to: '/industries', kind: 'page', en: 'Industries', ar: 'القطاعات', hint: { en: 'Sectors we serve', ar: 'القطاعات التي نخدمها' }, words: 'industries sectors قطاعات' },
]

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F]/g, '').replace(/[أإآ]/g, 'ا')

export const OPEN_SEARCH_EVENT = 'shelil:open-search'

export default function SearchPalette() {
  const { i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const nav = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const all = useMemo<Entry[]>(() => [
    ...pages,
    ...services.map((s): Entry => ({ to: `/services/${s.slug}`, kind: 'service', en: s.title.en, ar: s.title.ar, hint: s.blurb, words: `${s.scope.en.join(' ')} ${s.scope.ar.join(' ')} ${s.capabilities.en.join(' ')}` })),
    ...projects.map((p): Entry => ({ to: `/projects/${p.slug}`, kind: 'project', en: p.title.en, ar: p.title.ar, hint: p.sector, words: `${p.summary.en} ${p.summary.ar}` })),
    ...industries.map((i): Entry => ({ to: '/industries', kind: 'industry', en: i.title.en, ar: i.title.ar, hint: i.description, words: `${i.solutions.en.join(' ')} ${i.solutions.ar.join(' ')}` })),
  ], [])

  const results = useMemo(() => {
    const terms = norm(q).split(/\s+/).filter(Boolean)
    if (!terms.length) return all.filter((e) => e.kind === 'page').slice(0, 6)
    return all
      .map((e) => {
        const title = norm(`${e.en} ${e.ar}`)
        const rest = norm(`${e.hint.en} ${e.hint.ar} ${e.words}`)
        let score = 0
        for (const t of terms) {
          if (title.includes(t)) score += title.startsWith(t) ? 6 : 4
          else if (rest.includes(t)) score += 1
          else return { e, score: 0 }
        }
        return { e, score }
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((r) => r.e)
  }, [q, all])

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); setOpen((o) => !o) }
      else if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((ev.target as HTMLElement)?.tagName || '')) { ev.preventDefault(); setOpen(true) }
      else if (ev.key === 'Escape') setOpen(false)
    }
    const onOpen = () => setOpen(true)
    window.addEventListener('keydown', onKey)
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener(OPEN_SEARCH_EVENT, onOpen) }
  }, [])

  useEffect(() => { if (open) { setQ(''); setActive(0); setTimeout(() => inputRef.current?.focus(), 30) } }, [open])
  useEffect(() => { setActive(0) }, [q])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' ; return () => { document.body.style.overflow = '' } }, [open])

  const go = (e: Entry) => { setOpen(false); nav(e.to) }
  const icon = (k: Entry['kind']) => k === 'service' ? Layers : k === 'project' ? Briefcase : k === 'industry' ? Building2 : FileText
  const label = { service: { en: 'Service', ar: 'خدمة' }, project: { en: 'Project', ar: 'مشروع' }, industry: { en: 'Industry', ar: 'قطاع' }, page: { en: 'Page', ar: 'صفحة' } }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[10vh]" role="dialog" aria-modal="true" aria-label={lang === 'ar' ? 'بحث في الموقع' : 'Search the site'}>
      <div className="absolute inset-0 bg-navy/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
          <Search size={20} className="text-gold" />
          <input
            ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
              else if (e.key === 'Enter' && results[active]) go(results[active])
            }}
            placeholder={lang === 'ar' ? 'ابحث عن خدمة أو مشروع أو قطاع...' : 'Search services, projects, sectors...'}
            className="min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-muted"
            aria-label={lang === 'ar' ? 'بحث' : 'Search'}
          />
          <button onClick={() => setOpen(false)} aria-label={lang === 'ar' ? 'إغلاق' : 'Close'} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface"><X size={18} /></button>
        </div>
        <ul className="max-h-[55vh] overflow-y-auto p-2" data-testid="search-results">
          {results.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-muted">
              {lang === 'ar' ? 'لا توجد نتائج. جرّب كلمة أخرى أو ' : 'No matches. Try another word or '}
              <button className="font-semibold text-navy underline" onClick={() => { setOpen(false); nav('/planner') }}>{lang === 'ar' ? 'استخدم المخطط الذكي' : 'use the Smart Planner'}</button>
            </li>
          )}
          {results.map((e, i) => {
            const I = icon(e.kind)
            return (
              <li key={e.to + e.en}>
                <button onClick={() => go(e)} onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start transition-colors ${i === active ? 'bg-surface' : ''}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy text-gold">{e.to === '/planner' ? <Sparkles size={18} /> : <I size={18} />}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{e[lang]}</span>
                    <span className="block truncate text-xs text-muted">{e.hint[lang]}</span>
                  </span>
                  <span className="rounded-full bg-gold/15 px-2.5 py-1 text-[11px] font-bold text-gold-600">{label[e.kind][lang]}</span>
                  {i === active && <CornerDownLeft size={14} className="hidden text-muted sm:block" />}
                </button>
              </li>
            )
          })}
        </ul>
        <div className="hidden items-center justify-between border-t border-slate-100 px-5 py-2.5 text-[11px] text-muted sm:flex">
          <span>{lang === 'ar' ? '↑ ↓ للتنقل · Enter للفتح · Esc للإغلاق' : '↑ ↓ to move · Enter to open · Esc to close'}</span>
          <span>Ctrl K</span>
        </div>
      </div>
    </div>
  )
}
