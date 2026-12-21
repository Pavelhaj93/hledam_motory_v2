import Image from 'next/image'
import {useTranslations} from 'next-intl'
import {Link} from '@/i18n/navigation'
import {urlForImage} from '@/sanity/lib/utils'
import type {BrandGridBlock} from './types'

const CATEGORIES = [
  {key: 'repasovane-motory', type: 'repasovanyMotor', href: '/katalog/repasovane-motory'},
  {key: 'nove-motory', type: 'novyMotor', href: '/katalog/nove-motory'},
  {key: 'stare-motory', type: 'staryMotor', href: '/katalog/stare-motory'},
  {key: 'turbodmychadla', type: 'turbodmychadlo', href: '/katalog/turbodmychadla'},
  {key: 'motorove-hlavy', type: 'motorovaHlava', href: '/katalog/motorove-hlavy'},
] as const

/** Brand tiles (→ brand landing pages) and category tiles with product counts. */
export default function BrandGrid({block}: {block: BrandGridBlock}) {
  const t = useTranslations('Home')
  const tCat = useTranslations('Categories')
  const brands = block.brands ?? []

  return (
    <section className="bg-white px-4 py-12 lg:py-20">
      <div className="mx-auto max-w-[1248px]">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            {block.heading && (
              <h2 className="mb-1.5 text-[26px] font-extrabold tracking-tight text-gray-900 lg:text-[34px]">
                {block.heading}
              </h2>
            )}
            {block.subheading && <p className="text-gray-600">{block.subheading}</p>}
          </div>
          <Link href="/katalog" className="font-semibold text-red-600 hover:text-red-700">
            {t('allCatalog')}
          </Link>
        </div>

        {brands.length > 0 && (
          <ul className="grid grid-cols-3 gap-3 lg:grid-cols-9">
            {brands.map((b) => {
              const logo = b.logo ? urlForImage(b.logo)?.height(104).fit('max').url() : null
              return (
                <li key={b._id}>
                  <Link
                    href={{pathname: '/motory/[brand]', params: {brand: b.slug}}}
                    className="flex h-[104px] flex-col items-center justify-center gap-2.5 rounded-[14px] border-[1.5px] border-gray-200 bg-white p-3 shadow-sm transition hover:border-red-600 lg:h-32"
                  >
                    {logo && (
                      <Image
                        src={logo}
                        alt=""
                        width={104}
                        height={52}
                        className="h-10 w-auto max-w-full object-contain lg:h-[52px]"
                      />
                    )}
                    <span className="text-sm font-bold text-gray-900">{b.name}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}

        {block.showCategories !== false && (
          <ul className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
            {CATEGORIES.map((c) => {
              const count = block.counts?.[c.type] ?? 0
              return (
                <li key={c.key}>
                  <Link
                    href={c.href}
                    className="block h-full rounded-[14px] bg-gray-50 p-[18px] transition hover:bg-gray-100"
                  >
                    <div className="font-bold text-gray-900">{tCat(c.key)}</div>
                    <div className="mt-0.5 text-[13px] text-gray-600">
                      {count > 0 ? t('itemCount', {count}) : t('onRequest')}
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
