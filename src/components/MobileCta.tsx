import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Phone } from 'lucide-react'
import WhatsAppIcon from './WhatsAppIcon'
import { contact, isPersonal } from '../data/site'

/**
 * Sticky action bar for small screens — keeps the two highest-value actions
 * (call / WhatsApp / quote) reachable without scrolling.
 */
export default function MobileCta() {
  const { t, i18n } = useTranslation()
  const wa = contact.whatsapp.replace(/[^0-9]/g, '')

  return (
    <div className="fixed inset-x-3 bottom-3 z-40 rounded-full border border-white/15 bg-navy/80 px-3 py-2.5 shadow-[0_10px_30px_rgba(4,31,59,0.35)] backdrop-blur-xl sm:hidden">
      <div className="flex items-center gap-3">
        {!isPersonal && <a
          href={`https://wa.me/${wa}`}
          target="_blank"
          rel="noreferrer"
          aria-label={i18n.language === 'ar' ? 'واتساب' : 'WhatsApp'}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#25D366] text-white transition-transform active:scale-95"
        >
          <WhatsAppIcon size={22} />
        </a>}
        <Link to="/quote" className="btn-gold flex-1 py-3 text-sm">
          {t('nav.quote')}
        </Link>
      </div>
    </div>
  )
}
