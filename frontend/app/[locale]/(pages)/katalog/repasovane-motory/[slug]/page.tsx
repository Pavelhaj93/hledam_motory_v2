import {Metadata} from 'next'
import {notFound} from 'next/navigation'
import {getTranslations, setRequestLocale} from 'next-intl/server'
import {toPlainText} from 'next-sanity'
import {sanityFetch} from '@/sanity/lib/live'
import {
  repasovanyMotorQuery,
  repasovaneMotoryPagesSlugs,
  settingsQuery,
  relatedProductsQuery,
} from '@/sanity/lib/queries'
import {urlForImage} from '@/sanity/lib/utils'
import ProductDetail from '@/app/components/product/ProductDetail'
import {productJsonLd} from '@/app/lib/jsonld'
import {productAlternates} from '@/app/lib/categoryMeta'
import {productMetaDescription} from '@/app/lib/seo'
import {categoryPath, categoryTypeByKey} from '@/app/lib/categories'
import {ogLocale, type Locale} from '@/app/lib/i18n'

const CATEGORY = 'repasovane-motory' as const
type Props = {params: Promise<{locale: Locale; slug: string}>}

export async function generateStaticParams() {
  const {data} = await sanityFetch({
    query: repasovaneMotoryPagesSlugs,
    perspective: 'published',
    stega: false,
  })
  return data
    .filter((p) => p.slug && p.language)
    .map((p) => ({locale: p.language as Locale, slug: p.slug as string}))
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale, slug} = await params
  const t = await getTranslations({locale, namespace: 'Product'})
  const {data: motor} = await sanityFetch({
    query: repasovanyMotorQuery,
    params: {locale, slug},
    stega: false,
  })
  if (!motor) {
    return {title: t('notFound'), description: t('notFoundDescription')}
  }
  const title = motor.seo?.metaTitle || `${motor.name} | ${motor.brand?.name || ''}`
  const description = motor.seo?.metaDescription ||
    (await productMetaDescription(locale, CATEGORY, motor))
  return {
    title,
    description,
    alternates: productAlternates(locale, CATEGORY, slug, motor.altSlug),
    openGraph: {
      title,
      description,
      type: 'website',
      locale: ogLocale[locale],
      alternateLocale: motor.altSlug?.slug ? [locale === 'cs' ? 'de_AT' : 'cs_CZ'] : [],
      images: motor.mainImage
        ? [
            {
              url: urlForImage(motor.mainImage)?.width(800).height(600).url() || '',
              width: 800,
              height: 600,
              alt: motor.mainImage.alt || motor.name || undefined,
            },
          ]
        : [],
    },
  }
}

export default async function RepasovanyMotorDetailPage({params}: Props) {
  const {locale, slug} = await params
  setRequestLocale(locale)
  const tCommon = await getTranslations('Common')

  const [{data: product}, {data: settings}] = await Promise.all([
    sanityFetch({query: repasovanyMotorQuery, params: {locale, slug}, stega: false}),
    sanityFetch({query: settingsQuery, params: {locale}, stega: false}),
  ])
  if (!product) notFound()
  const {data: relatedProducts} = await sanityFetch({
    query: relatedProductsQuery,
    params: {type: categoryTypeByKey[CATEGORY], locale, skip: product._id},
    stega: false,
  })
  const schemas = productJsonLd({
    name: product.name ?? '',
    description: toPlainText(product.description as any),
    imageUrl: product.mainImage ? urlForImage(product.mainImage)?.width(800).height(600).url() : null,
    brandName: product.brand?.name,
    price: product.price,
    currency: product.currency,
    inStock: product.inStock,
    slug,
    categoryPath: categoryPath(CATEGORY, locale),
    categoryLabel: tCommon('catalog'),
    locale,
    labels: {home: tCommon('home'), catalog: tCommon('catalog')},
  })

  return (
    <>
      {schemas.map((schema, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}}
        />
      ))}
      <ProductDetail
        product={product}
        category={CATEGORY}
        locale={locale}
        settings={settings}
        related={relatedProducts}
      />
    </>
  )
}
