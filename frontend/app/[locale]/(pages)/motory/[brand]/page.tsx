import type {Metadata} from 'next'
import Image from 'next/image'
import {notFound} from 'next/navigation'
import {getFormatter, getTranslations, setRequestLocale} from 'next-intl/server'
import {sanityFetch} from '@/sanity/lib/live'
import {
  brandLandingQuery,
  brandLandingSlugsQuery,
  brandsWithProductsQuery,
  settingsQuery,
} from '@/sanity/lib/queries'
import {urlForImage} from '@/sanity/lib/utils'
import {Link} from '@/i18n/navigation'
import CustomPortableText from '@/app/components/PortableText'
import MissingImage from '@/app/components/MissingImage'
import QuickInquiryForm from '@/app/components/QuickInquiryForm'
import {FaqList} from '@/app/components/blocks/FaqSection'
import {faqJsonLd} from '@/app/lib/jsonld'
import {absoluteUrl, brandLandingPath, homePath, ogLocale, type Locale} from '@/app/lib/i18n'
import {DEFAULT_PHONE, DEFAULT_WARRANTY_MONTHS, INQUIRY_ANCHOR, fillSettings} from '@/app/lib/siteDefaults'

type Props = {params: Promise<{locale: Locale; brand: string}>}

// next-intl pathname of the product detail per Sanity type.
const DETAIL_PATHNAME = {
  repasovanyMotor: '/katalog/repasovane-motory/[slug]',
  novyMotor: '/katalog/nove-motory/[slug]',
  staryMotor: '/katalog/stare-motory/[slug]',
  turbodmychadlo: '/katalog/turbodmychadla/[slug]',
  motorovaHlava: '/katalog/motorove-hlavy/[slug]',
} as const

export async function generateStaticParams() {
  const {data} = await sanityFetch({query: brandLandingSlugsQuery, perspective: 'published', stega: false})
  return data.flatMap((b) => [
    ...(b.cs > 0 ? [{locale: 'cs' as Locale, brand: b.slug}] : []),
    ...(b.deAT > 0 ? [{locale: 'de-AT' as Locale, brand: b.slug}] : []),
  ])
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale, brand} = await params
  const t = await getTranslations({locale, namespace: 'BrandLanding'})
  const format = await getFormatter({locale})
  const [{data}, {data: settings}, {data: slugs}] = await Promise.all([
    sanityFetch({query: brandLandingQuery, params: {brand, locale}, stega: false}),
    sanityFetch({query: settingsQuery, params: {locale}, stega: false}),
    sanityFetch({query: brandLandingSlugsQuery, stega: false}),
  ])
  if (!data || !data.products.length) return {}

  const months = settings?.warrantyMonths ?? DEFAULT_WARRANTY_MONTHS
  const prices = data.products.map((p) => p.price).filter((p): p is number => Boolean(p))
  const title = data.copy?.h1 || t('metaTitle', {brand: data.name})
  const description =
    data.copy?.intro ||
    t('metaDescription', {
      brand: data.name,
      count: data.products.length,
      price: prices.length ? format.number(Math.min(...prices), 'price') : '–',
      months,
    })
  const counts = slugs.find((s) => s.slug === brand)
  const languages: Record<string, string> = {}
  if (counts?.cs) {
    languages['cs'] = absoluteUrl('cs', brandLandingPath('cs', brand))
    languages['x-default'] = languages['cs']
  }
  if (counts?.deAT) languages['de-AT'] = absoluteUrl('de-AT', brandLandingPath('de-AT', brand))

  return {
    title,
    description,
    alternates: {canonical: brandLandingPath(locale, brand), languages},
    openGraph: {title, description, locale: ogLocale[locale], type: 'website'},
  }
}

export default async function BrandLandingPage({params}: Props) {
  const {locale, brand} = await params
  setRequestLocale(locale)
  const t = await getTranslations('BrandLanding')
  const tCommon = await getTranslations('Common')
  const tProduct = await getTranslations('ProductDetail')
  const format = await getFormatter()

  const [{data}, {data: settings}, {data: allBrands}] = await Promise.all([
    sanityFetch({query: brandLandingQuery, params: {brand, locale}, stega: false}),
    sanityFetch({query: settingsQuery, params: {locale}, stega: false}),
    sanityFetch({query: brandsWithProductsQuery, params: {locale}, stega: false}),
  ])
  if (!data || !data.products.length) notFound()

  const name = data.name
  const phone = settings?.phone || DEFAULT_PHONE
  const months = settings?.warrantyMonths ?? DEFAULT_WARRANTY_MONTHS
  const products = data.products
  const inStock = products.filter((p) => p.inStock).length
  const prices = products.map((p) => p.price).filter((p): p is number => Boolean(p))
  const minPrice = prices.length ? Math.min(...prices) : null
  const fill = (text?: string | null) => fillSettings(text, settings ?? {})
  const faq = (data.copy?.faq ?? [])
    .filter((f) => f.question && f.answer)
    .map((f) => ({...f, question: fill(f.question), answer: fill(f.answer)}))
  const faqSchema = faqJsonLd(faq, locale)
  const otherBrands = allBrands.filter((b) => b.slug !== data.slug)
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      {'@type': 'ListItem', 'position': 1, 'name': tCommon('home'), 'item': absoluteUrl(locale, homePath(locale))},
      {'@type': 'ListItem', 'position': 2, 'name': name, 'item': absoluteUrl(locale, brandLandingPath(locale, brand))},
    ],
  }

  const stats = [
    {value: String(inStock), label: t('statInStock', {count: inStock})},
    ...(minPrice ? [{value: format.number(minPrice, 'price'), label: t('statFrom')}] : []),
    {value: String(months), label: t('statWarranty')},
  ]

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumbSchema)}} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(faqSchema)}} />
      )}

      <section className="border-b border-gray-200 bg-gray-50">
        <div className="container grid items-center gap-10 pb-9 pt-7 lg:grid-cols-[1.4fr_1fr] lg:pb-14 lg:pt-12">
          <div>
            <nav aria-label={tProduct('breadcrumb')} className="mb-4 text-[13px] text-gray-500">
              <Link href="/" className="hover:text-gray-900">
                {tCommon('home')}
              </Link>
              {' / '}
              <Link href="/katalog" className="hover:text-gray-900">
                {tCommon('catalog')}
              </Link>
              {' / '}
              <span className="text-gray-900">{name}</span>
            </nav>
            <h1 className="mb-3.5 text-[32px] font-extrabold leading-[1.1] tracking-tight text-gray-900 lg:text-5xl">
              {data.copy?.h1 || t('h1Default', {brand: name})}
            </h1>
            <p className="mb-6 max-w-[640px] text-[17px] text-gray-700 lg:text-[19px]">
              {data.copy?.intro || t('introDefault', {brand: name, months})}
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={`#${INQUIRY_ANCHOR}`}
                className="inline-flex h-[52px] flex-1 items-center justify-center rounded-md bg-primary px-6 font-bold text-white transition-colors hover:bg-red-700 sm:flex-none"
              >
                {t('inquire', {brand: name})}
              </a>
              <a
                href={`tel:${phone.replace(/\s/g, '')}`}
                className="inline-flex h-[52px] flex-1 items-center justify-center rounded-md border-[1.5px] border-gray-900 px-[22px] font-bold text-gray-900 transition-colors hover:bg-white sm:flex-none"
              >
                {phone}
              </a>
            </div>
          </div>
          <dl className="grid grid-cols-3 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-[14px] border border-gray-200 bg-white px-3 py-3.5 lg:p-[18px]">
                <dd className="whitespace-nowrap text-[22px] font-extrabold text-gray-900 lg:text-[26px]">{s.value}</dd>
                <dt className="text-xs text-gray-600 lg:text-[13px]">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-4 py-10 lg:py-16">
        <div className="mx-auto max-w-[1248px]">
          <h2 className="mb-1.5 text-2xl font-extrabold text-gray-900 lg:text-[30px]">
            {t('tableHeading', {brand: name})}
          </h2>
          <p className="mb-5 text-gray-600">{t('tableHelp')}</p>
          <div className="overflow-hidden rounded-[14px] border border-gray-200">
            <table className="hidden w-full text-left text-[15px] lg:table">
              <thead className="bg-gray-950 text-[13px] font-semibold text-white">
                <tr>
                  <th className="px-[18px] py-3">{t('colCode')}</th>
                  <th className="px-[18px] py-3">{t('colEngine')}</th>
                  <th className="px-[18px] py-3">{t('colPower')}</th>
                  <th className="px-[18px] py-3">{t('colCars')}</th>
                  <th className="px-[18px] py-3">{t('colPrice')}</th>
                  <th className="px-[18px] py-3">
                    <span className="sr-only">{t('detail')}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-t border-gray-100 align-top">
                    <td className="px-[18px] py-3.5 font-bold text-gray-900">{p.engineCodes?.join(', ') || '–'}</td>
                    <td className="px-[18px] py-3.5 text-gray-900">{p.name}</td>
                    <td className="whitespace-nowrap px-[18px] py-3.5 text-gray-600">{p.power || '–'}</td>
                    <td className="px-[18px] py-3.5 text-gray-600">{p.compatibility?.slice(0, 4).join(', ') || '–'}</td>
                    <td className="whitespace-nowrap px-[18px] py-3.5 font-bold text-gray-900">
                      {p.price ? format.number(p.price, 'price') : tProduct('priceOnRequest')}
                    </td>
                    <td className="whitespace-nowrap px-[18px] py-3.5">
                      <Link
                        href={{pathname: DETAIL_PATHNAME[p._type], params: {slug: p.slug}}}
                        className="font-bold text-red-600 hover:text-red-700"
                      >
                        {t('detail')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="lg:hidden">
              {products.map((p, i) => (
                <li key={p._id} className={i ? 'border-t border-gray-100' : ''}>
                  <Link
                    href={{pathname: DETAIL_PATHNAME[p._type], params: {slug: p.slug}}}
                    className="block px-4 py-3.5"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <strong className="text-[15px] text-gray-900">{p.engineCodes?.join(', ') || p.name}</strong>
                      <strong className="whitespace-nowrap text-gray-900">
                        {p.price ? format.number(p.price, 'price') : tProduct('priceOnRequest')}
                      </strong>
                    </span>
                    <span className="mt-0.5 block text-sm text-gray-600">
                      {[p.name, p.power, p.compatibility?.slice(0, 3).join(', ')].filter(Boolean).join(' · ')}
                    </span>
                    <span className="mt-1.5 block text-sm font-bold text-red-600">{t('detail')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="px-4 pb-10 lg:pb-16">
        <ul className="mx-auto grid max-w-[1248px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 6).map((p) => {
            const href = {pathname: DETAIL_PATHNAME[p._type], params: {slug: p.slug}}
            const img = p.image ? urlForImage(p.image)?.width(600).height(450).fit('crop').url() : null
            return (
              <li key={p._id} className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <Link href={href} className="relative block aspect-[4/3] bg-gray-100">
                  {img ? (
                    <Image
                      src={img}
                      alt={p.image?.alt || p.name}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <MissingImage />
                  )}
                </Link>
                <div className="p-4">
                  <Link href={href} className="text-[17px] font-bold text-gray-900 hover:text-red-600">
                    {p.name}
                  </Link>
                  {p.engineCodes?.length ? (
                    <div className="mb-3 mt-1 text-[13px] text-gray-600">
                      {tProduct('engineCode')} {p.engineCodes.join(', ')}
                    </div>
                  ) : (
                    <div className="mb-3" />
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-extrabold text-gray-900">
                      {p.price ? format.number(p.price, 'price') : tProduct('priceOnRequest')}
                    </span>
                    <Link
                      href={href}
                      className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-red-700"
                    >
                      {t('inquireShort')}
                    </Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="px-4 pb-10 lg:pb-16">
        <div
          id={INQUIRY_ANCHOR}
          className="mx-auto grid max-w-[1248px] scroll-mt-36 items-center gap-6 rounded-[18px] bg-gray-950 p-6 text-white lg:grid-cols-2 lg:px-10 lg:py-8"
        >
          <div>
            <h2 className="mb-1.5 text-2xl font-extrabold">{t('ctaHeading')}</h2>
            <p className="text-gray-300">{t('ctaText', {brand: name})}</p>
          </div>
          <div className="rounded-2xl bg-white p-5 text-gray-900">
            <QuickInquiryForm
              source="brand"
              context={name}
              responseTime={settings?.responseTime}
              inline
            />
          </div>
        </div>
      </section>

      {(data.copy?.seoText?.length || faq.length > 0 || otherBrands.length > 0) && (
        <section className="px-4 pb-10 lg:pb-16">
          <div className="mx-auto max-w-[820px]">
            {data.copy?.seoText && data.copy.seoText.length > 0 && (
              <div className="prose mb-8 max-w-none text-gray-700">
                <CustomPortableText value={data.copy.seoText as any} />
              </div>
            )}
            {faq.length > 0 && (
              <>
                <h2 className="mb-3 text-[22px] font-extrabold text-gray-900">{t('faqHeading')}</h2>
                <FaqList items={faq} tone="outline" />
              </>
            )}
            {otherBrands.length > 0 && (
              <div className="mt-7">
                <div className="mb-2.5 font-bold text-gray-900">{t('otherBrands')}</div>
                <ul className="flex flex-wrap gap-2">
                  {otherBrands.map((b) => (
                    <li key={b._id}>
                      <Link
                        href={{pathname: '/motory/[brand]', params: {brand: b.slug}}}
                        className="inline-flex h-10 items-center rounded-md border-[1.5px] border-gray-200 px-3.5 text-sm font-semibold text-gray-900 hover:border-red-600"
                      >
                        {b.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}
