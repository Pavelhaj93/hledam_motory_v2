import {Link} from '@/i18n/navigation'
import {DEFAULT_PHONE, fillSettings} from '@/app/lib/siteDefaults'
import type {CallBandBlock} from './types'

/** Red band: call now (phone + opening hours from settings) or send an inquiry. */
export default function CallBand({block}: {block: CallBandBlock}) {
  const settings = block.settings ?? null
  const phone = settings?.phone || DEFAULT_PHONE
  const sub = fillSettings(block.subheading, settings ?? {}).replace(/^·\s*/, '')

  return (
    <section className="bg-red-600 px-4 py-12 text-white lg:py-20">
      <div className="mx-auto flex max-w-[1248px] flex-wrap items-center justify-between gap-6">
        <div>
          {block.heading && (
            <h2 className="mb-1.5 text-[26px] font-extrabold lg:text-[34px]">{block.heading}</h2>
          )}
          {sub && <p className="text-red-100">{sub}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`tel:${phone.replace(/\s/g, '')}`}
            className="inline-flex h-14 items-center rounded-xl bg-white px-6 text-[19px] font-extrabold text-red-700 transition-colors hover:bg-red-50"
          >
            {phone}
          </a>
          <Link
            href="/kontakt"
            className="inline-flex h-14 items-center rounded-xl border-2 border-white px-6 text-[17px] font-bold text-white transition-colors hover:bg-white/10"
          >
            {block.buttonText}
          </Link>
        </div>
      </div>
    </section>
  )
}
