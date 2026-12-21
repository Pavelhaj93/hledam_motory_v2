import Image from 'next/image'
import {useTranslations} from 'next-intl'
import {Check, Phone} from 'lucide-react'
import {urlForImage} from '@/sanity/lib/utils'
import QuickInquiryForm from '@/app/components/QuickInquiryForm'
import {DEFAULT_PHONE, INQUIRY_ANCHOR, fillSettings} from '@/app/lib/siteDefaults'
import HeroSearch from './HeroSearch'
import type {HeroInquiryBlock} from './types'

/** Homepage hero: offer + promises on the left, search and VIN inquiry card on the right. */
export default function HeroInquiry({block}: {block: HeroInquiryBlock}) {
  const t = useTranslations('Home')
  const settings = block.settings ?? null
  const phone = settings?.phone || DEFAULT_PHONE
  const fill = (text?: string | null) => fillSettings(text, settings ?? {})
  const bgUrl = block.image ? urlForImage(block.image)?.width(1920).height(1080).fit('crop').url() : null

  return (
    <section className="relative overflow-hidden bg-gray-950 text-white">
      {bgUrl && (
        <Image src={bgUrl} alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
      )}
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(90deg,rgba(19,20,27,0.95)_0%,rgba(19,20,27,0.75)_55%,rgba(19,20,27,0.4)_100%)]"
      />
      <div className="container relative grid items-center gap-12 pb-12 pt-10 lg:grid-cols-[1.15fr_0.85fr] lg:pb-[88px] lg:pt-[72px]">
        <div>
          {block.badge && (
            <span className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-600/15 px-3 py-1.5 text-[13px] font-semibold text-red-300">
              {block.badge}
            </span>
          )}
          <h1 className="mb-4 mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight lg:text-[56px]">
            {fill(block.heading)}
          </h1>
          {block.lead && (
            <p className="mb-6 max-w-[560px] text-lg leading-relaxed text-gray-200 lg:text-xl">{fill(block.lead)}</p>
          )}
          {block.bullets && block.bullets.length > 0 && (
            <ul className="mb-8 flex flex-col gap-2.5">
              {block.bullets.map((b) => (
                <li key={b} className="flex items-center gap-2.5">
                  <Check className="size-5 shrink-0 text-green-400" strokeWidth={2.5} aria-hidden />
                  {fill(b)}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-3">
            <a
              href={`#${INQUIRY_ANCHOR}`}
              className="inline-flex h-[52px] flex-1 items-center justify-center rounded-md bg-primary px-7 text-[17px] font-bold text-white transition-colors hover:bg-red-700 sm:flex-none"
            >
              {block.ctaText || t('inquire')}
            </a>
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className="inline-flex h-[52px] flex-1 items-center justify-center gap-2.5 rounded-md border border-white/35 bg-white/10 px-6 text-[17px] font-semibold text-white transition-colors hover:bg-white/20 sm:flex-none"
            >
              <Phone className="size-5" aria-hidden />
              {phone}
            </a>
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 text-gray-900 shadow-2xl lg:p-7">
          <h2 className="mb-1 text-[22px] font-bold">{block.searchHeading}</h2>
          {block.searchHelp && <p className="mb-4 text-sm text-gray-600">{block.searchHelp}</p>}
          <HeroSearch />
          <div className="my-5 flex items-center gap-3 text-[13px] text-gray-400">
            <span className="h-px flex-1 bg-gray-200" />
            {t('orDivider')}
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <div id={INQUIRY_ANCHOR} className="scroll-mt-28">
            {block.vinHeading && <p className="mb-3 text-[15px] font-semibold">{block.vinHeading}</p>}
            <QuickInquiryForm source="home-hero" responseTime={settings?.responseTime} />
          </div>
        </div>
      </div>
    </section>
  )
}
