import { useState } from 'react';import { useTranslation } from 'react-i18next'
import { ShieldCheck, Award, Truck, RefreshCcw } from 'lucide-react'
import PageHero from '../components/PageHero'
import ServiceCard from '../components/ServiceCard'
import CtaBand from '../components/CtaBand'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'
import usePageMeta from '../lib/usePageMeta'
import { services } from '../data/services'

export default function Services() {
  const { t, i18n } = useTranslation()   const [q, setQ] = useState('')   const kw: Record<string,string> = { electrical:'كهرباء كهربائية electrical', mechanical:'ميكانيكا ميكانيكية mechanical', hvac:'تكييف hvac', 'fire-fighting':'حريق مكافحة إنذار fire', 'control-panels':'لوحات تحكم control panels', 'smart-low-voltage':'ذكية منخفضة الجهد smart low voltage', 'maintenance-testing':'صيانة اختبار maintenance testing', 'solar-energy':'طاقة شمسية solar energy' }   const list = services.filter((s) => (s.slug + ' ' + (kw[s.slug] || '')).toLowerCase().includes(q.trim().toLowerCase()))
  usePageMeta(t('page.servicesTitle'), t('page.servicesDesc'))

  return (
    <>
      <PageHero eyebrow={t('page.servicesEyebrow')} title={t('page.servicesTitle')}
        description={t('page.servicesDesc')} crumb="Home" image="/img/svc-electrical.webp" />

      <section className="bg-cream section">
        <div className="container-x">
          <h2 className="sr-only">{t('page.servicesTitle')}</h2>           <div className="mx-auto mb-10 max-w-xl px-4"><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={i18n.language.startsWith('ar') ? 'ابحث في الخدمات…' : 'Search services…'} className="min-h-[52px] w-full rounded-full border border-gold/60 bg-white/90 px-6 text-navy shadow-lg outline-none focus:border-gold" /></div>
          <ul className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:snap-none lg:grid-cols-4 lg:overflow-visible lg:pb-0">
            {list.map((s, idx) => (
              <ServiceCard key={s.slug} service={s} index={idx} />
            ))}
          </ul>          {list.length === 0 && <p className="py-10 text-center font-semibold text-navy">{i18n.language.startsWith('ar') ? 'لا توجد نتائج مطابقة' : 'No matching services'}</p>}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-cream section">
        <div className="container-x">
          <SectionHeading center title={t('service.whyTitle')} subtitle={t('service.whyDesc')} />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldCheck, title: t('service.why1Title'), desc: t('service.why1Desc') },
              { icon: Award, title: t('service.why2Title'), desc: t('service.why2Desc') },
              { icon: Truck, title: t('service.why3Title'), desc: t('service.why3Desc') },
              { icon: RefreshCcw, title: t('service.why4Title'), desc: t('service.why4Desc') },
            ].map((f, idx) => (
              <Reveal key={f.title} delay={idx} className="group rounded-2xl border border-slate-100 bg-sand p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lift">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-navy">
                  <f.icon size={26} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-navy">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
