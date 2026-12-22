import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, ChevronRight } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'
import ServiceCard from '../components/ServiceCard'
import usePageMeta from '../lib/usePageMeta'
import { getService, services } from '../data/services'
import { projects } from '../data/projects'
import { Icon } from '../lib/icons'
import NotFound from './NotFound'

export default function ServiceDetail() {
  const { slug } = useParams()
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const service = slug ? getService(slug) : undefined

  usePageMeta(
    service ? `${service.title[lang]} — ${t('page.servicesTitle')}` : t('page.servicesTitle'),
    service ? service.blurb[lang] : t('page.servicesDesc'),
  )

  if (!service) return <NotFound />

  const related = service.related.map(getService).filter(Boolean)
  const relatedProjects = projects.filter((p) => p.services.includes(service.slug)).slice(0, 3)

  return (
    <>
      {/* Hero */}
      <section className="on-dark relative overflow-hidden bg-navy">
        <div className="absolute inset-0">
          <img src={service.image} alt="" className="h-full w-full object-cover opacity-40" loading="eager" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-navy/50" />
        </div>
        <div className="container-x relative py-16 sm:py-24">
          <Reveal>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <Link to="/" className="hover:text-gold">{t('nav.home')}</Link><ChevronRight size={14} className="rtl:rotate-180" />
              <Link to="/services" className="hover:text-gold">{t('nav.services')}</Link><ChevronRight size={14} className="rtl:rotate-180" />
              <span className="text-gold">{service.title[lang]}</span>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-gold text-navy shadow-lg">
                <Icon name={service.icon} size={32} />
              </span>
              <h1 className="text-3xl font-extrabold text-white sm:text-5xl">{service.title[lang]}</h1>
            </div>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{service.description[lang]}</p>
            <Link to="/quote" className="btn-gold mt-8">
              {t('nav.quote')}<ArrowRight size={18} className="rtl:rotate-180" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Scope + capabilities */}
      <section className="bg-cream section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading title={t('service.scopeTitle')} />
            <ul className="mt-6 space-y-3">
              {service.scope[lang].map((item, idx) => (
                <Reveal as="li" key={idx} delay={idx} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-sand p-4">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-white"><Check size={14} /></span>
                  <span className="font-medium text-ink">{item}</span>
                </Reveal>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading title={t('service.capabilitiesTitle')} />
            <ul className="mt-6 space-y-3">
              {service.capabilities[lang].map((item, idx) => (
                <Reveal as="li" key={idx} delay={idx} className="flex items-start gap-3 rounded-xl border border-slate-100 bg-sand p-4">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-gold"><Check size={14} /></span>
                  <span className="font-medium text-ink">{item}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Gallery: three photographs for this discipline */}
      <section className="bg-cream pb-16 sm:pb-20">
        <div className="container-x">
          <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0">
            {[1, 2, 3].map((n) => (
              <li key={n} className="w-[82%] shrink-0 snap-center sm:w-auto">
                <img
                  src={service.gallery?.[n - 1] ?? `/img/svc-${service.slug}-${n}.webp`}
                  alt={`${service.title[lang]} ${n}`}
                  loading="lazy"
                  onError={(e) => { (e.currentTarget.closest('li') as HTMLElement | null)?.style.setProperty('display', 'none') }}
                  className="aspect-[4/3] w-full rounded-2xl object-cover shadow-card"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Related projects */}
      {relatedProjects.length > 0 && (
        <section className="bg-cream section">
          <div className="container-x">
            <SectionHeading title={t('page.projectsTitle')} />
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProjects.map((p, idx) => (
                <Reveal key={p.slug} delay={idx}>
                  <Link to={`/projects/${p.slug}`} className="group block overflow-hidden rounded-2xl bg-white shadow-card transition-all hover:-translate-y-1">
                    <div className="h-44 overflow-hidden">
                      <img src={p.image} alt={p.title[lang]} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-navy group-hover:text-gold">{p.title[lang]}</h3>
                      <p className="mt-1 text-sm text-muted">{p.sector[lang]}</p>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related services */}
      <section className="bg-cream section">
        <div className="container-x">
          <SectionHeading title={t('service.related')} />
          <ul className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:grid lg:snap-none lg:grid-cols-3 lg:overflow-visible lg:pb-0">
            {related.map((s, idx) => s && <ServiceCard key={s.slug} service={s} index={idx} />)}
          </ul>
        </div>
      </section>
    </>
  )
}
