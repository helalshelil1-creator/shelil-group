import type { Loc } from './services'

export interface Value {
  icon: string
  title: Loc
  text: Loc
}

export const siteOrigin: string = __SITE_ORIGIN__
export const isPersonal: boolean = __EDITION__ === 'personal'
export const siteHost = siteOrigin.replace(/^https?:\/\//, '')

export const values: Value[] = [
  {
    icon: 'ShieldCheck',
    title: { en: 'Quality Assurance', ar: 'ضمان الجودة' },
    text: { en: 'Disciplined quality control at every stage of delivery.', ar: 'ضبط جودة منضبط في كل مرحلة من مراحل التنفيذ.' },
  },
  {
    icon: 'HardHat',
    title: { en: 'Safety First', ar: 'السلامة أولًا' },
    text: { en: 'A strong culture that protects people, assets and sites.', ar: 'ثقافة راسخة تحمي الأشخاص والأصول والمواقع.' },
  },
  {
    icon: 'Handshake',
    title: { en: 'Reliable Partner', ar: 'شريك موثوق' },
    text: { en: 'Accountable delivery and lasting client partnerships.', ar: 'تسليم مسؤول وشراكات عملاء مستدامة.' },
  },
  {
    icon: 'Lightbulb',
    title: { en: 'Innovative Solutions', ar: 'حلول مبتكرة' },
    text: { en: 'Modern, efficient and intelligent building systems.', ar: 'أنظمة مبانٍ حديثة وفعّالة وذكية.' },
  },
]

/** Only the WhatsApp number the owner approved for form handoff. Email, phone, address and hours were unverified and are removed. */
export const contact = {
  verified: true, // whatsapp only
  whatsapp: '+201551405418',
  mapUrl: '',
  social: {
    linkedin: '',
    instagram: '',
    x: '',
    facebook: '',
  },
}

export const company = {
  name: 'SHLIL GROUP',
  nameAr: 'شليل جروب',
  tagline: { en: 'Engineering Excellence & Contracting', ar: 'التميز الهندسي والمقاولات' },
  chairman: {
    name: { en: 'Eng. Helal Shelil', ar: 'المهندس / هلال شليل' },
    role: { en: 'Chairman of the Board of Directors', ar: 'رئيس مجلس الإدارة' },
  },
  logo: '/img/logo-shlil-wide-dark.webp',
  // Header lockup: SHLIL + ENGINEERING CONTRACTING (no BUILD·PLAN·DELIVER line), transparent PNG.
  logoHeader: '/img/logo-shlil-wide-dark.webp',
  // Same lockup in white, for the transparent header over the hero photo and for the navy footer.
  logoHeaderLight: '/img/logo-shlil-wide-light.webp',
  // Figures confirmed by the owner (Eng. Helal Shelil), Dec 2 2026.
  statsVerified: true,
  stats: [
    { icon: 'Building', value: '50+', label: { en: 'Projects Delivered', ar: 'مشروع منفذ' } },
    { icon: 'Users', value: '80+', label: { en: 'Clients Served', ar: 'عميل' } },
    { icon: 'HardHat', value: '50+', label: { en: 'Engineering & Technical Experts', ar: 'خبير هندسي وفني' } },
    { icon: 'CalendarClock', value: '15+', label: { en: 'Years of Experience', ar: 'سنة خبرة' } },
  ],
}
