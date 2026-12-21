import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons'
import {languageField, isUniquePerLanguage} from '../shared/i18n'
import {validateSlug} from '../shared/slug'

/**
 * Page schema.  Define and edit the fields for the 'page' content type.
 * Learn more: https://www.sanity.io/docs/schema-types
 */

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    languageField,
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: validateSlug({allow: ['/']}),
      options: {
        source: 'name',
        maxLength: 96,
        isUnique: isUniquePerLanguage,
      },
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subheading',
      title: 'Subheading',
      type: 'string',
    }),
    defineField({
      name: 'showIntroBanner',
      title: 'Show intro banner',
      description: 'When enabled, renders the page title/breadcrumb hero at the top. Disable for full-width pages like the homepage.',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Page builder',
      type: 'array',
      of: [
        // 2026-12 redesign blocks (homepage)
        {type: 'heroInquiry'},
        {type: 'trustStrip'},
        {type: 'brandGrid'},
        {type: 'latestInStock'},
        {type: 'stepsSection'},
        {type: 'refurbIncludedSection'},
        {type: 'reviewsSection'},
        {type: 'faqSection'},
        {type: 'callBand'},
        {type: 'callToAction'},
        {type: 'infoSection'},
        {type: 'heroSection'},
        {type: 'heroSectionCarousel'},
        {type: 'productShowcase'},
        {type: 'contactSection'},
        {type: 'richTextSection'},
        {type: 'howItWorksSection'},
        {type: 'homepageTeaserSection'},
        {type: 'benefitsSection'},
        {type: 'categoryGrid'},
        {type: 'featureGrid'},
        {type: 'ctaBanner'},
        {type: 'cookieSettingsButton'},
      ],
      options: {
        insertMenu: {
          // Configure the "Add Item" menu to display a thumbnail preview of the content type. https://www.sanity.io/docs/array-type#efb1fe03459d
          views: [
            {
              name: 'grid',
              previewImageUrl: (schemaTypeName) => {
                // Check if SVG exists first, then fallback to WebP
                const svgPath = `/static/page-builder-thumbnails/${schemaTypeName}.svg`
                const webpPath = `/static/page-builder-thumbnails/${schemaTypeName}.webp`
                // Only these two have a WebP thumbnail; newer blocks have none (default tile).
                const hasWebp = schemaTypeName === 'callToAction' || schemaTypeName === 'infoSection'

                // For heroSection, heroSectionCarousel, productShowcase, richTextSection, howItWorksSection, homepageTeaserSection, benefitsSection, categoryGrid, featureGrid, and ctaBanner, use SVG, others use WebP
                if (
                  schemaTypeName === 'heroSection' ||
                  schemaTypeName === 'heroSectionCarousel' ||
                  schemaTypeName === 'productShowcase' ||
                  schemaTypeName === 'richTextSection' ||
                  schemaTypeName === 'howItWorksSection' ||
                  schemaTypeName === 'homepageTeaserSection' ||
                  schemaTypeName === 'benefitsSection' ||
                  schemaTypeName === 'categoryGrid' ||
                  schemaTypeName === 'featureGrid' ||
                  schemaTypeName === 'ctaBanner'
                ) {
                  return svgPath
                }
                return hasWebp ? webpPath : undefined
              },
            },
          ],
        },
      },
    }),
  ],
})
