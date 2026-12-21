'use client'

import {useTranslations} from 'next-intl'
import {Phone} from 'lucide-react'
import {useRouter} from '@/i18n/navigation'
import {trackPhoneClick} from '@/app/lib/analytics'
import {INQUIRY_ANCHOR} from '@/app/lib/siteDefaults'


/**
 * Sticky bottom bar on mobile: Call / Inquire. "Inquire" scrolls to the inquiry form on the page
 * when there is one, otherwise opens /kontakt.
 */
export default function MobileActionBar({phone}: {phone: string}) {
  const t = useTranslations('MobileBar')
  const router = useRouter()

  function onInquire() {
    const form = document.getElementById(INQUIRY_ANCHOR)
    if (form) {
      form.scrollIntoView({behavior: 'smooth', block: 'start'})
      form.querySelector<HTMLInputElement>('input[type="tel"]')?.focus({preventScroll: true})
    } else {
      router.push('/kontakt')
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2.5 border-t border-gray-200 bg-white px-3 pb-[calc(0.875rem+env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] lg:hidden">
      <a
        href={`tel:${phone.replace(/\s/g, '')}`}
        onClick={() => trackPhoneClick()}
        className="flex h-[52px] items-center justify-center gap-2 rounded-xl border-[1.5px] border-gray-900 text-base font-bold text-gray-900"
      >
        <Phone className="size-5" aria-hidden />
        {t('call')}
      </a>
      <button
        type="button"
        onClick={onInquire}
        className="flex h-[52px] items-center justify-center rounded-xl bg-primary text-base font-bold text-white"
      >
        {t('inquire')}
      </button>
    </div>
  )
}
