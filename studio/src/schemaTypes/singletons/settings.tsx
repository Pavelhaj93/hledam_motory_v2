import {CogIcon} from '@sanity/icons'
import {defineArrayMember, defineField, defineType} from 'sanity'

import * as demo from '../../lib/initialValues'
import {languageField} from '../shared/i18n'

/**
 * Settings schema Singleton.  Singletons are single documents that are displayed not in a collection, handy for things like site settings and other global configurations.
 * Learn more: https://www.sanity.io/docs/create-a-link-to-a-single-edit-page-in-your-main-document-type-list
 */

export const settings = defineType({
  name: 'settings',
  title: 'Settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    languageField,
    defineField({
      name: 'title',
      description: 'This field is the title of your blog.',
      title: 'Title',
      type: 'string',
      initialValue: demo.title,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'phone',
      title: 'Telefonní číslo',
      description: 'Telefonní číslo pro kontakt na webu (zobrazí se ve footeru, headeru, kontaktech atd.)',
      type: 'string',
      validation: (rule) => rule.required().regex(/^\+?\d[\d\s]{7,}$/),
    }),
    defineField({
      name: 'warrantyMonths',
      title: 'Záruka (měsíce)',
      description:
        'Záruka na repasované motory. Zobrazí se v hlavičce, na homepage, na detailu produktu (pokud produkt nemá vlastní záruku) a na stránkách značek.',
      type: 'number',
      initialValue: 6,
      validation: (rule) => rule.min(1).max(60).integer(),
    }),
    defineField({
      name: 'openingHours',
      title: 'Provozní doba',
      description: 'Krátce, např. „Po–Pá 8–16“. Zobrazí se v hlavičce a v pruhu „Zavolejte“.',
      type: 'string',
    }),
    defineField({
      name: 'responseTime',
      title: 'Kdy se ozveme',
      description: 'Text pod poptávkovým formulářem, např. „Ozveme se co nejdříve.“',
      type: 'string',
    }),
    defineField({
      name: 'deliveryTime',
      title: 'Dodací lhůta',
      description: 'Např. „dle domluvy“ nebo „do 3 dnů“. Zobrazí se u dopravy na homepage a na detailu.',
      type: 'string',
    }),
    defineField({
      name: 'refurbIncluded',
      title: 'Co je v ceně repase',
      description: 'Seznam úkonů a dílů v ceně repasovaného motoru. Zobrazí se na homepage a na detailu repasovaného motoru.',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
    }),
    defineField({
      name: 'dic',
      title: 'DIČ',
      description: 'Daňové identifikační číslo (DIČ) — zobrazí se ve footeru a na kontaktní stránce.',
      type: 'string',
    }),
    defineField({
      name: 'description',
      description: 'Used on the Homepage',
      title: 'Description',
      type: 'array',
      initialValue: demo.description,
      of: [
        // Define a minified block content field for the description. https://www.sanity.io/docs/block-content
        defineArrayMember({
          type: 'block',
          options: {},
          styles: [],
          lists: [],
          marks: {
            decorators: [],
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'Link',
                fields: [
                  defineField({
                    name: 'linkType',
                    title: 'Link Type',
                    type: 'string',
                    initialValue: 'href',
                    options: {
                      list: [
                        {title: 'URL', value: 'href'},
                        {title: 'Page', value: 'page'},
                        {title: 'Post', value: 'post'},
                      ],
                      layout: 'radio',
                    },
                  }),
                  defineField({
                    name: 'href',
                    title: 'URL',
                    type: 'url',
                    hidden: ({parent}) => parent?.linkType !== 'href' && parent?.linkType != null,
                    validation: (Rule) =>
                      Rule.custom((value, context: any) => {
                        if (context.parent?.linkType === 'href' && !value) {
                          return 'URL is required when Link Type is URL'
                        }
                        return true
                      }),
                  }),
                  defineField({
                    name: 'page',
                    title: 'Page',
                    type: 'reference',
                    to: [{type: 'page'}],
                    hidden: ({parent}) => parent?.linkType !== 'page',
                    validation: (Rule) =>
                      Rule.custom((value, context: any) => {
                        if (context.parent?.linkType === 'page' && !value) {
                          return 'Page reference is required when Link Type is Page'
                        }
                        return true
                      }),
                  }),
                  defineField({
                    name: 'post',
                    title: 'Post',
                    type: 'reference',
                    to: [{type: 'post'}],
                    hidden: ({parent}) => parent?.linkType !== 'post',
                    validation: (Rule) =>
                      Rule.custom((value, context: any) => {
                        if (context.parent?.linkType === 'post' && !value) {
                          return 'Post reference is required when Link Type is Post'
                        }
                        return true
                      }),
                  }),
                  defineField({
                    name: 'openInNewTab',
                    title: 'Open in new tab',
                    type: 'boolean',
                    initialValue: false,
                  }),
                ],
              },
            ],
          },
        }),
      ],
    }),
    defineField({
      name: 'ogImage',
      title: 'Open Graph Image',
      type: 'image',
      description: 'Displayed on social cards and search engine results.',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          description: 'Important for accessibility and SEO.',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.ogImage as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        }),
        defineField({
          name: 'metadataBase',
          type: 'url',
          description:
            'Optional base URL for Open Graph images. More info: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase',
        }),
      ],
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Settings',
      }
    },
  },
})
