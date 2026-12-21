import Image from 'next/image'
import {useFormatter, useTranslations} from 'next-intl'
import {Link} from '@/i18n/navigation'
import {urlForImage} from '@/sanity/lib/utils'
import MissingImage from '@/app/components/MissingImage'
import type {LatestInStockBlock} from './types'

/** Newest refurbished engines in stock (by date added; there is no demand data). */
export default function LatestInStock({block}: {block: LatestInStockBlock}) {
  const t = useTranslations('Home')
  const format = useFormatter()
  const products = (block.products ?? []).slice(0, block.limit ?? 4)
  if (!products.length) return null

  return (
    <section className="bg-gray-50 px-4 py-12 lg:py-20">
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
          <Link href="/katalog/repasovane-motory" className="font-semibold text-red-600 hover:text-red-700">
            {t('allRefurb', {count: block.total ?? products.length})}
          </Link>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => {
            const href = {pathname: '/katalog/repasovane-motory/[slug]', params: {slug: p.slug}} as const
            const img = p.image ? urlForImage(p.image)?.width(600).height(450).fit('crop').url() : null
            return (
              <li key={p._id} className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <Link href={href} className="relative block aspect-[4/3] bg-gray-100">
                  {img ? (
                    <Image
                      src={img}
                      alt={p.image?.alt || p.name}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <MissingImage />
                  )}
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-green-700">
                    <span className="size-2 rounded-full bg-green-500" />
                    {t('inStock')}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col gap-2.5 p-4">
                  <Link href={href} className="text-[17px] font-bold leading-snug text-gray-900 hover:text-red-600">
                    {p.name}
                  </Link>
                  {(p.engineCodes?.length || p.power) && (
                    <div className="text-[13px] text-gray-600">
                      {p.engineCodes?.length ? (
                        <>
                          {t('code')}: <strong className="text-gray-900">{p.engineCodes.join(', ')}</strong>
                        </>
                      ) : null}
                      {p.engineCodes?.length && p.power ? ' · ' : null}
                      {p.power}
                    </div>
                  )}
                  {p.compatibility && p.compatibility.length > 0 && (
                    <div className="text-[13px] text-gray-600">
                      {t('forCars')}: {p.compatibility.slice(0, 4).join(', ')}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
                    <div className="text-xl font-extrabold text-gray-900">
                      {p.price ? format.number(p.price, 'price') : null}
                    </div>
                    <Link
                      href={href}
                      className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-red-700"
                    >
                      {t('inquire')}
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
