import {person} from './documents/person'
import {page} from './documents/page'
import {post} from './documents/post'
import brand from './documents/brand'
import {repasovaneMotory} from './documents/repasovaneMotory'
import {stareMotory} from './documents/stareMotory'
import {motoroveHlavy} from './documents/motoroveHlavy'
import {noveMotory} from './documents/noveMotory'
import {turbodmychadla} from './documents/turbodmychadla'
import {callToAction} from './objects/callToAction'
import {infoSection} from './objects/infoSection'
import {heroSection} from './objects/heroSection'
import heroSectionCarousel from './objects/heroSectionCarousel'
import {productShowcase} from './objects/productShowcase'
import {contactSection} from './objects/contactSection'
import {richTextSection} from './objects/richTextSection'
import {howItWorksSection} from './objects/howItWorksSection'
import {homepageTeaserSection} from './objects/homepageTeaserSection'
import benefitsSection from './objects/benefitsSection'
import {categoryGrid} from './objects/categoryGrid'
import {featureGrid} from './objects/featureGrid'
import {ctaBanner} from './objects/ctaBanner'
import {cookieSettingsButton} from './objects/cookieSettingsButton'
import {homeBlocks, faqItem, brandLandingCopy} from './objects/homeBlocks'
import {settings} from './singletons/settings'
import {homepage} from './singletons/homepage'
import {link} from './objects/link'
import {blockContent} from './objects/blockContent'

// Export an array of all the schema types.  This is used in the Sanity Studio configuration. https://www.sanity.io/docs/schema-types

export const schemaTypes = [
  // Singletons
  settings,
  homepage,
  // Documents
  page,
  post,
  person,
  brand,
  // Category-specific documents
  repasovaneMotory,
  noveMotory,
  stareMotory,
  motoroveHlavy,
  turbodmychadla,
  // Objects
  blockContent,
  infoSection,
  callToAction,
  heroSection,
  heroSectionCarousel,
  productShowcase,
  contactSection,
  richTextSection,
  howItWorksSection,
  homepageTeaserSection,
  benefitsSection,
  categoryGrid,
  featureGrid,
  ctaBanner,
  cookieSettingsButton,
  ...homeBlocks,
  faqItem,
  brandLandingCopy,
  link,
]
