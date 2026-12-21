import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowLeft, Check, Sparkles, FileDown, Send, RotateCcw, ClipboardCheck } from 'lucide-react'
import PageHero from '../components/PageHero'
import WhatsAppIcon from '../components/WhatsAppIcon'
import usePageMeta from '../lib/usePageMeta'
import { services } from '../data/services'
import { industries } from '../data/industries'
import { contact, company } from '../data/site'
import { buildRequestPdf, shareOrDownload } from '../lib/pdfShare'

type L = { en: string; ar: string }
const stages: { key: string; label: L; hint: L; phases: L[] }[] = [
  { key: 'new', label: { en: 'New build', ar: 'مشروع جديد' }, hint: { en: 'Design and install from scratch', ar: 'تصميم وتنفيذ من الصفر' },
    phases: [
      { en: 'Study and engineering design', ar: 'الدراسة والتصميم الهندسي' },
      { en: 'Shop drawings, approvals and procurement', ar: 'المخططات التنفيذية والاعتمادات والتوريد' },
      { en: 'Installation on site, coordinated between trades', ar: 'التركيب في الموقع مع تنسيق بين التخصصات' },
      { en: 'Testing, commissioning and handover', ar: 'الاختبار والتشغيل والتسليم' },
    ] },
  { key: 'retrofit', label: { en: 'Upgrade / retrofit', ar: 'تجديد / ترقية' }, hint: { en: 'Existing building, systems to replace or extend', ar: 'مبنى قائم وأنظمة للاستبدال أو التوسعة' },
    phases: [
      { en: 'Site survey and as-built check', ar: 'معاينة الموقع ومطابقة الواقع' },
      { en: 'Design of the changes and phasing plan', ar: 'تصميم التعديلات وخطة المراحل' },
      { en: 'Phased works that limit downtime', ar: 'تنفيذ على مراحل يقلل التوقف' },
      { en: 'Testing and handover with updated drawings', ar: 'الاختبار والتسليم مع مخططات محدّثة' },
    ] },
  { key: 'maintenance', label: { en: 'Maintenance / repair', ar: 'صيانة / إصلاح' }, hint: { en: 'Faults, inspection or a service contract', ar: 'أعطال أو فحص أو عقد صيانة' },
    phases: [
      { en: 'Inspection and fault diagnosis', ar: 'الفحص وتشخيص الأعطال' },
      { en: 'Repair or replacement of parts', ar: 'الإصلاح أو استبدال القطع' },
      { en: 'Testing after repair', ar: 'الاختبار بعد الإصلاح' },
      { en: 'Preventive maintenance plan', ar: 'خطة صيانة وقائية' },
    ] },
  { key: 'consultation', label: { en: 'Consultation', ar: 'استشارة' }, hint: { en: 'Technical opinion or design review', ar: 'رأي فني أو مراجعة تصميم' },
    phases: [
      { en: 'Review of your drawings and requirements', ar: 'مراجعة مخططاتك ومتطلباتك' },
      { en: 'Technical recommendations', ar: 'توصيات فنية' },
      { en: 'Written findings you can use with any contractor', ar: 'نتائج مكتوبة تصلح للتعامل مع أي مقاول' },
    ] },
]
const sizes: { key: string; label: L }[] = [
  { key: 'small', label: { en: 'Small (under 500 m²)', ar: 'صغير (أقل من 500 م²)' } },
  { key: 'medium', label: { en: 'Medium (500 to 5,000 m²)', ar: 'متوسط (500 إلى 5,000 م²)' } },
  { key: 'large', label: { en: 'Large (5,000 to 20,000 m²)', ar: 'كبير (5,000 إلى 20,000 م²)' } },
  { key: 'major', label: { en: 'Major (over 20,000 m²)', ar: 'ضخم (أكثر من 20,000 م²)' } },
  { key: 'unknown', label: { en: 'Not sure yet', ar: 'لم يتحدد بعد' } },
]
const timelines: { key: string; label: L }[] = [
  { key: 'urgent', label: { en: 'Urgent (within a month)', ar: 'عاجل (خلال شهر)' } },
  { key: 'soon', label: { en: '1 to 3 months', ar: 'من 1 إلى 3 شهور' } },
  { key: 'planned', label: { en: '3 to 6 months', ar: 'من 3 إلى 6 شهور' } },
  { key: 'flexible', label: { en: 'Flexible', ar: 'مرن' } },
]
const recommended: Record<string, string[]> = {
  'commercial-buildings': ['electrical-works', 'hvac-systems', 'fire-fighting-fire-alarm', 'elv-smart-systems'],
  'residential-developments': ['electrical-works', 'mechanical-works', 'fire-fighting-fire-alarm', 'elv-smart-systems'],
  'industrial-facilities': ['electrical-works', 'mechanical-works', 'control-panels', 'fire-fighting-fire-alarm', 'maintenance-testing'],
  'healthcare-facilities': ['electrical-works', 'hvac-systems', 'fire-fighting-fire-alarm', 'elv-smart-systems'],
  'educational-buildings': ['electrical-works', 'hvac-systems', 'fire-fighting-fire-alarm', 'elv-smart-systems'],
  hospitality: ['electrical-works', 'hvac-systems', 'mechanical-works', 'fire-fighting-fire-alarm', 'elv-smart-systems'],
  infrastructure: ['electrical-works', 'mechanical-works', 'control-panels', 'fire-fighting-fire-alarm'],
  'government-institutional': ['electrical-works', 'hvac-systems', 'fire-fighting-fire-alarm', 'maintenance-testing'],
}
const docs: Record<string, L> = {
  'electrical-works': { en: 'Architectural plans and a list of expected electrical loads', ar: 'المخططات المعمارية وقائمة بالأحمال الكهربائية المتوقعة' },
  'mechanical-works': { en: 'Water, drainage and pump requirements, plant room layout', ar: 'متطلبات المياه والصرف والمضخات وتخطيط غرفة المعدات' },
  'hvac-systems': { en: 'Floor plans, room usage and any cooling-load assumptions', ar: 'مساقط الأدوار واستخدام الغرف وأي افتراضات لأحمال التبريد' },
  'fire-fighting-fire-alarm': { en: 'Building classification and civil defense requirements', ar: 'تصنيف المبنى ومتطلبات الدفاع المدني' },
  'control-panels': { en: 'Process description, motor list and I/O requirements', ar: 'وصف العملية وقائمة المحركات ومتطلبات المدخلات والمخرجات' },
  'elv-smart-systems': { en: 'List of systems wanted: CCTV, access control, BMS, network', ar: 'قائمة الأنظمة المطلوبة: كاميرات وتحكم دخول وBMS وشبكات' },
  'maintenance-testing': { en: 'Equipment list, past fault history, existing contracts', ar: 'قائمة المعدات وسجل الأعطال السابقة والعقود الحالية' },
}

export const BRIEF_KEY = 'shelil.brief'

export default function Planner() {
  const { i18n } = useTranslation()
  const lang = i18n.language === 'ar' ? 'ar' : 'en'
  const ar = lang === 'ar'
  const nav = useNavigate()
  const [step, setStep] = useState(0)
  const [sector, setSector] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [stage, setStage] = useState('')
  const [size, setSize] = useState('')
  const [timeline, setTimeline] = useState('')
  const [city, setCity] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  usePageMeta(ar ? 'المخطط الذكي للمشروع' : 'Smart Project Planner', ar ? 'جهّز ملخص مشروعك الهندسي في 4 خطوات وأرسله كطلب عرض سعر أو على واتساب.' : 'Build your engineering project brief in four steps, then send it as a quote request or on WhatsApp.')

  const rec = recommended[sector] ?? []
  const svcName = (slug: string) => services.find((s) => s.slug === slug)?.title[lang] ?? slug
  const stageObj = stages.find((s) => s.key === stage)
  const sectorObj = industries.find((i) => i.slug === sector)
  const canNext = [!!sector, picked.length > 0, !!stage && !!size && !!timeline, true][step]

  const toggle = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((x) => x !== slug) : [...p, slug]))
  const pickSector = (slug: string) => { setSector(slug); setPicked((p) => (p.length ? p : recommended[slug] ?? [])) }

  const rows = useMemo<[string, string][]>(() => [
    [ar ? 'القطاع' : 'Sector', sectorObj?.title[lang] ?? ''],
    [ar ? 'الخدمات المطلوبة' : 'Services needed', picked.map(svcName).join(ar ? '، ' : ', ')],
    [ar ? 'نوع المشروع' : 'Project type', stageObj?.label[lang] ?? ''],
    [ar ? 'حجم المشروع' : 'Project size', sizes.find((s) => s.key === size)?.label[lang] ?? ''],
    [ar ? 'الإطار الزمني' : 'Timeline', timelines.find((s) => s.key === timeline)?.label[lang] ?? ''],
    [ar ? 'المدينة / الموقع' : 'Location', city.trim()],
  ], [sector, picked, stage, size, timeline, city, lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const text = `${ar ? 'ملخص مشروع من موقع شليل جروب' : 'Project brief from the SHLIL GROUP website'}\n` + rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n')

  const toQuote = () => {
    const [first, ...others] = picked
    try {
      sessionStorage.setItem(BRIEF_KEY, JSON.stringify({
        service: first, moreServices: others.join(','), projectType: stage === 'consultation' || stage === 'maintenance' || stage === 'retrofit' || stage === 'new' ? stage : '',
        location: city.trim(), description: text,
      }))
    } catch { /* ignore */ }
    nav('/quote')
  }
  const wa = `https://wa.me/${contact.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`
  const pdf = async () => {
    setBusy(true); setMsg('')
    try {
      const blob = await buildRequestPdf({ title: ar ? 'ملخص المشروع | شليل جروب' : 'Project Brief | SHLIL GROUP', rows, lang, footer: company.name })
      await shareOrDownload(blob, 'shelil-project-brief.pdf', text)
    } catch { setMsg(ar ? 'تعذّر إنشاء الملف. استخدم واتساب أو طلب عرض السعر.' : 'Could not create the PDF. Use WhatsApp or the quote form instead.') }
    setBusy(false)
  }
  const reset = () => { setStep(0); setSector(''); setPicked([]); setStage(''); setSize(''); setTimeline(''); setCity(''); setMsg('') }

  const titles: L[] = [
    { en: 'What kind of building is it?', ar: 'ما نوع المبنى؟' },
    { en: 'Which services do you need?', ar: 'ما الخدمات التي تحتاجها؟' },
    { en: 'Tell us about the work', ar: 'حدّثنا عن العمل المطلوب' },
    { en: 'Your project brief', ar: 'ملخص مشروعك' },
  ]
  const chip = (on: boolean) => `flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition-all ${on ? 'border-gold bg-gold/10 shadow-card' : 'border-slate-200 bg-white hover:border-navy/40'}`
  const Back = ar ? ArrowRight : ArrowLeft
  const Fwd = ar ? ArrowLeft : ArrowRight

  return (
    <>
      <PageHero eyebrow={ar ? 'أداة ذكية' : 'Smart tool'} title={ar ? 'المخطط الذكي للمشروع' : 'Smart Project Planner'}
        description={ar ? 'أربع خطوات قصيرة تنتهي بملخص جاهز لمشروعك. أرسله كطلب عرض سعر أو على واتساب أو نزّله PDF.' : 'Four short steps give you a ready project brief. Send it as a quote request, on WhatsApp, or download it as a PDF.'}
        crumb="Home" image="/img/hero3.webp" />
      <section className="bg-cream py-12 sm:py-16">
        <div className="container-x">
          <div className="mx-auto max-w-4xl rounded-2xl bg-white p-5 shadow-lift sm:p-9">
            {/* progress */}
            <ol className="mb-8 flex items-center gap-2" aria-label={ar ? 'التقدم' : 'Progress'}>
              {titles.map((_, i) => (
                <li key={i} className="flex flex-1 items-center gap-2">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-bold ${i < step ? 'bg-gold text-navy' : i === step ? 'bg-navy text-white' : 'bg-slate-100 text-muted'}`}>
                    {i < step ? <Check size={15} /> : i + 1}
                  </span>
                  <span className={`h-1 flex-1 rounded-full ${i < step ? 'bg-gold' : 'bg-slate-100'} ${i === 3 ? 'hidden' : ''}`} />
                </li>
              ))}
            </ol>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl" data-testid="planner-title">{titles[step][lang]}</h2>

            {step === 0 && (
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {industries.map((i) => (
                  <button key={i.slug} type="button" aria-pressed={sector === i.slug} onClick={() => pickSector(i.slug)} className={chip(sector === i.slug)}>
                    <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${sector === i.slug ? 'border-gold bg-gold text-navy' : 'border-slate-300'}`}>{sector === i.slug && <Check size={12} />}</span>
                    <span><span className="block font-bold text-ink">{i.title[lang]}</span><span className="mt-0.5 block text-xs text-muted">{i.solutions[lang].slice(0, 3).join(' · ')}</span></span>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="mt-6">
                <p className="flex items-center gap-2 text-sm text-muted"><Sparkles size={16} className="text-gold" />{ar ? `رشّحنا الخدمات الأنسب لـ ${sectorObj?.title.ar}. عدّل الاختيار كما تريد.` : `We pre-selected what ${sectorObj?.title.en} projects usually need. Change it as you like.`}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {services.map((s) => {
                    const on = picked.includes(s.slug)
                    return (
                      <button key={s.slug} type="button" aria-pressed={on} onClick={() => toggle(s.slug)} className={chip(on)}>
                        <span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${on ? 'border-gold bg-gold text-navy' : 'border-slate-300'}`}>{on && <Check size={12} />}</span>
                        <span><span className="block font-bold text-ink">{s.title[lang]}{rec.includes(s.slug) && <span className="ms-2 rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-gold">{ar ? 'مرشّح' : 'Suggested'}</span>}</span><span className="mt-0.5 block text-xs text-muted">{s.blurb[lang]}</span></span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-6 space-y-7">
                <div>
                  <p className="field-label">{ar ? 'نوع المشروع' : 'Project type'}</p>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {stages.map((s) => (
                      <button key={s.key} type="button" aria-pressed={stage === s.key} onClick={() => setStage(s.key)} className={chip(stage === s.key)}>
                        <span><span className="block font-bold text-ink">{s.label[lang]}</span><span className="mt-0.5 block text-xs text-muted">{s.hint[lang]}</span></span>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="field-label" htmlFor="pl-size">{ar ? 'الحجم التقريبي' : 'Approximate size'}</label>
                    <select id="pl-size" value={size} onChange={(e) => setSize(e.target.value)} className="field mt-2 w-full">
                      <option value="">{ar ? 'اختر' : 'Choose'}</option>
                      {sizes.map((s) => <option key={s.key} value={s.key}>{s.label[lang]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label" htmlFor="pl-time">{ar ? 'الإطار الزمني' : 'Timeline'}</label>
                    <select id="pl-time" value={timeline} onChange={(e) => setTimeline(e.target.value)} className="field mt-2 w-full">
                      <option value="">{ar ? 'اختر' : 'Choose'}</option>
                      {timelines.map((s) => <option key={s.key} value={s.key}>{s.label[lang]}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="field-label" htmlFor="pl-city">{ar ? 'المدينة أو الموقع (اختياري)' : 'City or location (optional)'}</label>
                    <input id="pl-city" value={city} onChange={(e) => setCity(e.target.value)} className="field mt-2 w-full" placeholder={ar ? 'مثال: السادس من أكتوبر' : 'e.g. 6th of October City'} />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="mt-6 space-y-6" data-testid="planner-result">
                <dl className="grid gap-px overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 sm:grid-cols-2">
                  {rows.filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="bg-white p-4"><dt className="text-xs font-bold uppercase tracking-wider text-gold-600">{k}</dt><dd className="mt-1 font-semibold text-ink">{v}</dd></div>
                  ))}
                </dl>
                <div>
                  <h3 className="flex items-center gap-2 font-bold text-navy"><ClipboardCheck size={18} className="text-gold" />{ar ? 'مسار التنفيذ المقترح' : 'Suggested delivery path'}</h3>
                  <ol className="mt-3 space-y-2">
                    {stageObj?.phases.map((p, i) => (
                      <li key={i} className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm text-ink"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-navy text-xs font-bold text-gold">{i + 1}</span>{p[lang]}</li>
                    ))}
                  </ol>
                </div>
                <div>
                  <h3 className="font-bold text-navy">{ar ? 'جهّز هذه المستندات إن توفرت' : 'Have these ready if you can'}</h3>
                  <ul className="mt-3 space-y-2 text-sm text-muted">
                    {picked.map((s) => docs[s] && <li key={s} className="flex gap-2"><Check size={16} className="mt-0.5 shrink-0 text-gold" /><span><b className="text-ink">{svcName(s)}:</b> {docs[s][lang]}</span></li>)}
                  </ul>
                  <p className="mt-3 text-xs text-muted">{ar ? 'هذا الملخص لتنظيم طلبك فقط. لا يتضمن أسعارًا. نرد بعد دراسة المتطلبات.' : 'This brief organizes your request only. It carries no prices. We reply after reviewing the requirements.'}</p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                  <button type="button" onClick={toQuote} className="btn-gold justify-center"><Send size={18} />{ar ? 'أرسله كطلب عرض سعر' : 'Send as quote request'}</button>
                  <a href={wa} target="_blank" rel="noreferrer" className="btn justify-center bg-[#25D366] text-white hover:brightness-95"><WhatsAppIcon size={18} />{ar ? 'أرسله على واتساب' : 'Send on WhatsApp'}</a>
                  <button type="button" onClick={pdf} disabled={busy} className="btn-navy justify-center"><FileDown size={18} />{busy ? (ar ? 'جارٍ الإنشاء...' : 'Creating...') : ar ? 'نزّل PDF' : 'Download PDF'}</button>
                </div>
                {msg && <p role="alert" className="text-sm text-red-600">{msg}</p>}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between gap-3 border-t border-slate-100 pt-6">
              {step > 0 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="btn border border-slate-200 text-navy"><Back size={16} />{ar ? 'السابق' : 'Back'}</button>
              ) : <Link to="/services" className="text-sm font-semibold text-muted hover:text-navy">{ar ? 'تصفح الخدمات' : 'Browse services'}</Link>}
              {step < 3 ? (
                <button type="button" disabled={!canNext} onClick={() => setStep(step + 1)} className="btn-navy disabled:cursor-not-allowed disabled:opacity-40">{step === 2 ? (ar ? 'أنشئ الملخص' : 'Create brief') : ar ? 'التالي' : 'Next'}<Fwd size={16} /></button>
              ) : (
                <button type="button" onClick={reset} className="btn border border-slate-200 text-navy"><RotateCcw size={16} />{ar ? 'ابدأ من جديد' : 'Start over'}</button>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
