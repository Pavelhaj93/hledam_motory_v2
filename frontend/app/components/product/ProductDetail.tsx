import Image from 'next/image'
import {getFormatter, getTranslations} from 'next-intl/server'
import {Check, RotateCcw, ShieldCheck, Truck} from 'lucide-react'
import {Link} from '@/i18n/navigation'
import {urlForImage} from '@/sanity/lib/utils'
import type {BlockContent, RelatedProductsQueryResult} from '@/sanity.types'
import CustomPortableText from '@/app/components/PortableText'
import ImageGallery from '@/app/components/ImageGallery'
import MissingImage from '@/app/components/MissingImage'
import RelatedProducts from '@/app/components/RelatedProducts'
import CatalogNotFoundBanner from '@/app/components/CatalogNotFoundBanner'
import QuickInquiryForm from '@/app/components/QuickInquiryForm'
import {categoryPath, type CategoryKey} from '@/app/lib/categories'
import {DEFAULT_PHONE, DEFAULT_WARRANTY_MONTHS, INQUIRY_ANCHOR} from '@/app/lib/siteDefaults'
import type {Locale} from '@/app/lib/i18n'

/** The fields the detail template uses; every category query result fits this shape. */
export type DetailProduct = {
  _id: string
  name: string | null
  brand?: {name?: string | null; slug?: string | null} | null
  engineCodes?: string[] | null
  displacement?: string | null
  power?: string | null
  fuelType?: string | null
  description?: BlockContent | null
  images?: Array<{asset?: {_ref: string}; alt?: string | null}> | null
  mainImage?: {asset?: {_ref: string}; alt?: string | null} | null
  price?: number | null
  inStock?: boolean | null
  specifications?: Array<{label: string | null; value: string | null}> | null
  compatibility?: string[] | null
  warrantyPeriod?: string | null
  mileage?: string | null
  year?: string | number | null
  damageDescription?: string | null
  turboCode?: string | null
  valveCount?: number | string | null
  relatedTurbochargers?: Array<{
    _id: string
    name: string | null
    slug: string | null
    brand: string | null
    mainImage: {asset?: {_ref: string}; alt?: string | null} | null
    price: number | null
    inStock: boolean | null
    turboCode: string | null
  }> | null
}

type SiteSettings = {
  phone?: string | null
  warrantyMonths?: number | null
  deliveryTime?: string | null
  responseTime?: string | null
  refurbIncluded?: string[] | null
} | null

type Props = {
  product: DetailProduct
  category: CategoryKey
  locale: Locale
  settings: SiteSettings
  related: RelatedProductsQueryResult
}

const CATEGORY_HREFS = {
  'repasovane-motory': '/katalog/repasovane-motory',
  'nove-motory': '/katalog/nove-motory',
  'stare-motory': '/katalog/stare-motory',
  'turbodmychadla': '/katalog/turbodmychadla',
  'motorove-hlavy': '/katalog/motorove-hlavy',
} as const

/**
 * Product detail (2026-12 redesign, „Návrh · Detail produktu“), shared by all five catalog
 * categories: gallery, price box with promises, inquiry form on the page, fits / included /
 * specs, description, similar products.
 */
export default async function ProductDetail({product, category, locale, settings, related}: Props) {
  const t = await getTranslations('ProductDetail')
  const tProduct = await getTranslations('Product')
  const tCommon = await getTranslations('Common')
  const tCat = await getTranslations('Categories')
  const tFuel = await getTranslations('Catalog.fuel')
  const format = await getFormatter()

  const phone = settings?.phone || DEFAULT_PHONE
  const name = product.name ?? ''
  const fuelLabel =
    product.fuelType && ['benzin', 'diesel', 'hybrid', 'elektro'].includes(product.fuelType)
      ? tFuel(product.fuelType as 'benzin' | 'diesel' | 'hybrid' | 'elektro')
      : null
  const codes = product.engineCodes?.filter(Boolean) ?? []

  // Warranty: the product's own value, else the site default for refurbished engines only
  // (used engines, turbos and heads have no general warranty promise).
  const warranty =
    product.warrantyPeriod ||
    (category === 'repasovane-motory'
      ? t('warrantyMonths', {months: settings?.warrantyMonths ?? DEFAULT_WARRANTY_MONTHS})
      : null)

  // Technical facts: Sanity `specifications` first, then known fields not already listed there.
  const specs = (product.specifications ?? []).filter((s) => s.label && s.value) as Array<{
    label: string
    value: string
  }>
  const listed = new Set(specs.map((s) => s.label.toLowerCase()))
  const extra: Array<{label: string; value: string | number | null | undefined}> = [
    {label: t('engineCode'), value: codes.join(', ')},
    {label: tProduct('turboCode'), value: product.turboCode},
    {label: tProduct('power'), value: product.power},
    {label: tProduct('displacement'), value: product.displacement},
    {label: tProduct('fuelType'), value: fuelLabel},
    {label: tProduct('valveCount'), value: product.valveCount},
    {label: tProduct('mileage'), value: product.mileage ? `${product.mileage} km` : null},
    {label: tProduct('year'), value: product.year},
  ]
  const facts = [
    ...extra
      .filter((f) => f.value !== null && f.value !== undefined && f.value !== '')
      .filter((f) => !listed.has(f.label.toLowerCase()))
      .map((f) => ({label: f.label, value: String(f.value)})),
    ...specs,
  ]

  const included = category === 'repasovane-motory' ? (settings?.refurbIncluded ?? []) : []
  const compatibility = product.compatibility?.filter(Boolean) ?? []
  const subtitle = [codes.length ? `${t('engineCode')} ${codes.join(', ')}` : null, fuelLabel, product.displacement]
    .filter(Boolean)
    .join(' · ')
  const turboPath = categoryPath('turbodmychadla', locale)

  return (
    <div>
      <div className="container pt-5">
        <nav aria-label={t('breadcrumb')} className="text-[13px] text-gray-500">
          <Link href="/" className="hover:text-gray-900">
            {tCommon('home')}
          </Link>
          {' / '}
          <Link href={CATEGORY_HREFS[category]} className="hover:text-gray-900">
            {tCat(category)}
          </Link>
          {product.brand?.slug && product.brand.name && (
            <>
              {' / '}
              <Link
                href={{pathname: '/motory/[brand]', params: {brand: product.brand.slug}}}
                className="hover:text-gray-900"
              >
                {product.brand.name}
              </Link>
            </>
          )}
          {' / '}
          <span className="text-gray-900">{name}</span>
        </nav>
      </div>

      <div className="container grid items-start gap-10 pb-12 pt-5 lg:grid-cols-2">
        <div className="lg:sticky lg:top-36">
          {product.images && product.images.length > 0 ? (
            <ImageGallery images={product.images} productName={name} />
          ) : product.mainImage ? (
            <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gray-100">
              <Image
                src={urlForImage(product.mainImage)?.width(700).height(700).url() || ''}
                alt={product.mainImage.alt || name}
                width={700}
                height={700}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div className="aspect-square w-full overflow-hidden rounded-2xl bg-gray-100">
              <MissingImage label={tProduct('noImage')} />
            </div>
          )}
        </div>

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[13px] font-bold text-red-700">
              {t(`badge.${category}`)}
            </span>
            {product.inStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[13px] font-bold text-green-700">
                <span className="size-2 rounded-full bg-green-500" />
                {tProduct('inStock')}
              </span>
            ) : (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[13px] font-bold text-gray-600">
                {tProduct('outOfStock')}
              </span>
            )}
          </div>
          <h1 className="mb-2 text-[28px] font-extrabold leading-tight tracking-tight text-gray-900 lg:text-4xl">
            {name}
          </h1>
          {(subtitle || product.brand?.name) && (
            <p className="mb-5 text-gray-600">
              {product.brand?.name && <span className="font-semibold text-red-600">{product.brand.name}</span>}
              {product.brand?.name && subtitle ? ' · ' : null}
              {subtitle}
            </p>
          )}

          <div className="mb-5 rounded-2xl bg-gray-50 p-5">
            <div className="text-4xl font-extrabold tracking-tight text-gray-900">
              {product.price ? format.number(product.price, 'price') : t('priceOnRequest')}
            </div>
            <p className="mt-1 text-sm text-gray-700">{t('priceNote')}</p>
            <ul className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
              {warranty && (
                <li className="flex items-start gap-2">
                  <ShieldCheck className="size-[18px] shrink-0 text-red-600" aria-hidden />
                  <span>
                    <strong>{t('uspWarranty', {value: warranty})}</strong>
                    <br />
                    {t('uspWarrantySub')}
                  </span>
                </li>
              )}
              <li className="flex items-start gap-2">
                <Truck className="size-[18px] shrink-0 text-red-600" aria-hidden />
                <span>
                  <strong>{t('uspDelivery')}</strong>
                  <br />
                  {t('uspDeliverySub', {time: settings?.deliveryTime || t('deliveryDefault')})}
                </span>
              </li>
              <li className="flex items-start gap-2">
                <RotateCcw className="size-[18px] shrink-0 text-red-600" aria-hidden />
                <span>
                  <strong>{t('uspVin')}</strong>
                  <br />
                  {t('uspVinSub')}
                </span>
              </li>
            </ul>
          </div>

          <div id={INQUIRY_ANCHOR} className="scroll-mt-36 rounded-2xl border-2 border-gray-900 p-5">
            <h2 className="mb-1 text-xl font-extrabold text-gray-900">{t('formHeading')}</h2>
            <p className="mb-3.5 text-sm text-gray-600">{t('formLead')}</p>
            <QuickInquiryForm
              source="product-detail"
              product={name}
              phone={phone}
              responseTime={settings?.responseTime}
              inline
            />
          </div>
        </div>
      </div>

      {(compatibility.length > 0 || included.length > 0 || facts.length > 0) && (
        <section className="bg-gray-50 px-4 py-10 lg:py-16">
          <div className="mx-auto grid max-w-[1248px] gap-10 lg:grid-cols-2">
            <div>
              {compatibility.length > 0 && (
                <>
                  <h2 className="mb-1.5 text-2xl font-extrabold text-gray-900">{t('fitsHeading')}</h2>
                  <p className="mb-4 text-[15px] text-gray-600">
                    {t.rich('fitsHelp', {
                      link: (chunks) => (
                        <a href={`#${INQUIRY_ANCHOR}`} className="font-semibold text-red-600 hover:text-red-700">
                          {chunks}
                        </a>
                      ),
                    })}
                  </p>
                  <div className="mb-8 overflow-hidden rounded-[14px] border border-gray-200 bg-white">
                    <div className="bg-gray-950 px-4 py-3 text-[13px] font-semibold text-white">{t('fitsColumn')}</div>
                    <ul>
                      {compatibility.map((car) => (
                        <li key={car} className="border-t border-gray-100 px-4 py-3 text-sm font-semibold text-gray-900">
                          {car}
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
              {facts.length > 0 && compatibility.length === 0 && <FactsTable heading={tProduct('specs')} facts={facts} />}
            </div>
            <div>
              {included.length > 0 && (
                <>
                  <h2 className="mb-4 text-2xl font-extrabold text-gray-900">{t('includedHeading')}</h2>
                  <ul className="mb-7 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[15px]">
                    {included.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check className="mt-0.5 size-[18px] shrink-0 text-green-600" strokeWidth={2.5} aria-hidden />
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {facts.length > 0 && compatibility.length > 0 && <FactsTable heading={tProduct('specs')} facts={facts} />}
            </div>
          </div>
        </section>
      )}

      {Boolean(product.description?.length || product.damageDescription || product.relatedTurbochargers?.length) && (
        <section className="px-4 py-10 lg:py-16">
          <div className="mx-auto grid max-w-[1248px] gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div>
              {product.description && product.description.length > 0 && (
                <>
                  <h2 className="mb-3 text-2xl font-extrabold text-gray-900">{tProduct('description')}</h2>
                  <div className="prose prose-sm max-w-none text-gray-600">
                    <CustomPortableText value={product.description as any} />
                  </div>
                </>
              )}
              {product.damageDescription && (
                <>
                  <h2 className="mb-3 mt-8 text-xl font-extrabold text-gray-900">{tProduct('damageDescription')}</h2>
                  <p className="text-gray-600">{product.damageDescription}</p>
                </>
              )}
            </div>
            {product.relatedTurbochargers && product.relatedTurbochargers.length > 0 && (
              <div>
                <h2 className="mb-1.5 text-xl font-extrabold text-gray-900">{tProduct('relatedTurbos')}</h2>
                <p className="mb-4 text-sm text-gray-600">{tProduct('relatedTurbosHelp')}</p>
                <ul className="flex flex-col gap-3">
                  {product.relatedTurbochargers.map((turbo) => (
                    <li key={turbo._id}>
                      <a
                        href={`/${turboPath}/${turbo.slug}`}
                        className="flex items-start gap-3 rounded-xl border border-gray-200 p-4 transition-shadow hover:shadow-md"
                      >
                        {turbo.mainImage && (
                          <Image
                            src={urlForImage(turbo.mainImage)?.width(64).height(64).url() || ''}
                            alt={turbo.mainImage.alt || turbo.name || ''}
                            width={64}
                            height={64}
                            className="size-16 shrink-0 rounded-lg object-cover"
                          />
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-semibold text-gray-900">{turbo.name}</span>
                          {turbo.turboCode && <span className="block text-xs text-gray-500">{turbo.turboCode}</span>}
                          <span className="mt-1 block font-bold text-red-600">
                            {turbo.price ? format.number(turbo.price, 'price') : null}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <div className="container pb-12">
        <RelatedProducts
          products={related}
          categoryHref={`/${categoryPath(category, locale)}`}
          categoryLabel={tCat(category)}
          heading={t('similarHeading')}
          locale={locale}
        />
        <CatalogNotFoundBanner />
      </div>
    </div>
  )
}

function FactsTable({heading, facts}: {heading: string; facts: Array<{label: string; value: string}>}) {
  return (
    <>
      <h2 className="mb-3 text-xl font-extrabold text-gray-900">{heading}</h2>
      <dl className="rounded-[14px] border border-gray-200 bg-white text-sm">
        {facts.map((f, i) => (
          <div key={`${f.label}-${i}`} className={`flex justify-between gap-4 px-4 py-3 ${i ? 'border-t border-gray-100' : ''}`}>
            <dt className="text-gray-600">{f.label}</dt>
            <dd className="text-right font-bold text-gray-900">{f.value}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
