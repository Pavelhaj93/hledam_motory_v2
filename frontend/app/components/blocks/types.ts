import type {
  BrandGrid,
  CallBand,
  FaqSection,
  HeroInquiry,
  LatestInStock,
  RefurbIncludedSection,
  ReviewsSection,
  SanityImageCrop,
  SanityImageHotspot,
  StepsSection,
  TrustStrip,
} from '@/sanity.types'

/**
 * Props of the 2026-12 redesign blocks: the schema type plus the data projected next to it in
 * `homepageQuery` / `getPageQuery` (see `redesignBlocks` in sanity/lib/queries.ts).
 */

export type BlockSettings = {
  phone?: string | null
  warrantyMonths?: number | null
  openingHours?: string | null
  responseTime?: string | null
  deliveryTime?: string | null
  refurbIncluded?: string[] | null
} | null

export type SanityImage = {
  asset?: {_ref: string}
  hotspot?: SanityImageHotspot
  crop?: SanityImageCrop
  alt?: string
} | null

type Keyed<T> = T & {_key: string}

export type HeroInquiryBlock = Keyed<HeroInquiry> & {settings?: BlockSettings}
export type TrustStripBlock = Keyed<TrustStrip> & {settings?: BlockSettings}
export type CallBandBlock = Keyed<CallBand> & {settings?: BlockSettings}
export type RefurbIncludedBlock = Keyed<RefurbIncludedSection> & {
  settings?: BlockSettings
  fallbackImage?: SanityImage
}
export type StepsBlock = Keyed<StepsSection> & {settings?: BlockSettings}
export type ReviewsBlock = Keyed<ReviewsSection>
export type FaqBlock = Keyed<FaqSection> & {settings?: BlockSettings}

export type BrandGridBlock = Keyed<BrandGrid> & {
  brands?: Array<{_id: string; name: string; slug: string; logo: SanityImage; count: number}> | null
  counts?: Record<'repasovanyMotor' | 'novyMotor' | 'staryMotor' | 'turbodmychadlo' | 'motorovaHlava', number> | null
}

export type LatestInStockBlock = Keyed<LatestInStock> & {
  products?: Array<{
    _id: string
    name: string
    slug: string
    engineCodes: string[] | null
    power: string | null
    compatibility: string[] | null
    price: number | null
    image: SanityImage
  }> | null
  total?: number | null
}
