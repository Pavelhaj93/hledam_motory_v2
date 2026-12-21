import {defineArrayMember, defineField, defineType} from 'sanity'
import {
  BlockElementIcon,
  CheckmarkCircleIcon,
  CommentIcon,
  DocumentsIcon,
  HelpCircleIcon,
  ImageIcon,
  OlistIcon,
  StarIcon,
  TagIcon,
} from '@sanity/icons'

/**
 * Homepage blocks from the 2026-12 redesign (Claude Design canvas, „Návrh · Homepage“).
 * Shared values (warranty, phone, opening hours, refurb checklist) live in `settings`, so the
 * blocks only hold section copy. Everything is per-locale because the `page` is translated.
 */

const TRUST_ICONS = [
  {title: 'Štít (záruka)', value: 'shield'},
  {title: 'Klíč (dílna)', value: 'wrench'},
  {title: 'Dodávka (doprava)', value: 'truck'},
  {title: 'Hvězda (hodnocení)', value: 'star'},
  {title: 'Hledání (VIN)', value: 'search'},
  {title: 'Telefon', value: 'phone'},
]

export const heroInquiry = defineType({
  name: 'heroInquiry',
  title: 'Hero s vyhledáváním a VIN poptávkou',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'badge',
      title: 'Štítek nad nadpisem',
      type: 'string',
      initialValue: 'Vlastní repasovna · 30+ let praxe',
    }),
    defineField({
      name: 'heading',
      title: 'Nadpis (H1)',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Hlavní nadpis stránky. Text {zaruka} se nahradí počtem měsíců záruky z Nastavení.',
      initialValue: 'Repasované motory se zárukou {zaruka} měsíců',
    }),
    defineField({
      name: 'lead',
      title: 'Perex',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'bullets',
      title: 'Odrážky se zaškrtnutím',
      type: 'array',
      of: [defineArrayMember({type: 'string'})],
      description: 'Krátké výhody pod perexem. {zaruka} = měsíce záruky, {dodani} = dodací lhůta z Nastavení.',
      validation: (Rule) => Rule.max(4),
    }),
    defineField({
      name: 'ctaText',
      title: 'Text hlavního tlačítka',
      type: 'string',
      initialValue: 'Poptat motor',
    }),
    defineField({
      name: 'image',
      title: 'Obrázek na pozadí',
      type: 'image',
      options: {hotspot: true},
      description: 'Ztmavený obrázek za textem. Když chybí, pozadí je tmavé.',
    }),
    defineField({
      name: 'searchHeading',
      title: 'Karta: nadpis vyhledávání',
      type: 'string',
      initialValue: 'Najděte svůj motor',
    }),
    defineField({
      name: 'searchHelp',
      title: 'Karta: popisek vyhledávání',
      type: 'string',
      initialValue: 'Podle kódu motoru, značky nebo modelu vozu',
    }),
    defineField({
      name: 'vinHeading',
      title: 'Karta: nadpis VIN formuláře',
      type: 'string',
      initialValue: 'Nevíte kód? Pošlete VIN, ověříme za vás.',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Hero', subtitle: 'Hero s vyhledáváním a VIN poptávkou'}),
  },
})

export const trustStrip = defineType({
  name: 'trustStrip',
  title: 'Pruh důvěry',
  type: 'object',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: 'items',
      title: 'Položky',
      type: 'array',
      validation: (Rule) => Rule.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'trustItem',
          fields: [
            defineField({name: 'icon', title: 'Ikona', type: 'string', options: {list: TRUST_ICONS}}),
            defineField({
              name: 'title',
              title: 'Nadpis',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: '{zaruka} = měsíce záruky z Nastavení',
            }),
            defineField({
              name: 'subtitle',
              title: 'Podtitul',
              type: 'string',
              description: '{dodani} = dodací lhůta z Nastavení',
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'subtitle'}},
        }),
      ],
    }),
  ],
  preview: {prepare: () => ({title: 'Pruh důvěry'})},
})

export const brandGrid = defineType({
  name: 'brandGrid',
  title: 'Motory podle značky + kategorie',
  type: 'object',
  icon: TagIcon,
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', initialValue: 'Motory podle značky'}),
    defineField({
      name: 'subheading',
      title: 'Podnadpis',
      type: 'string',
      initialValue: 'Repasujeme motory těchto značek nejčastěji',
    }),
    defineField({
      name: 'showCategories',
      title: 'Zobrazit dlaždice kategorií',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Značky', subtitle: 'Populární značky a kategorie (načítají se ze Sanity)'}),
  },
})

export const latestInStock = defineType({
  name: 'latestInStock',
  title: 'Nejnovější motory skladem',
  type: 'object',
  icon: DocumentsIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Nadpis',
      type: 'string',
      initialValue: 'Nejnovější motory skladem',
    }),
    defineField({
      name: 'subheading',
      title: 'Podnadpis',
      type: 'string',
      initialValue: 'Naposledy přidané repasované motory, připravené k odeslání',
    }),
    defineField({
      name: 'limit',
      title: 'Počet motorů',
      type: 'number',
      initialValue: 4,
      validation: (Rule) => Rule.min(2).max(12).integer(),
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Nejnovější motory', subtitle: 'Repasované motory skladem podle data přidání'}),
  },
})

export const stepsSection = defineType({
  name: 'stepsSection',
  title: 'Kroky (Jak to funguje)',
  type: 'object',
  icon: OlistIcon,
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', initialValue: 'Motor do 3 kroků'}),
    defineField({name: 'lead', title: 'Perex', type: 'text', rows: 2}),
    defineField({
      name: 'steps',
      title: 'Kroky',
      type: 'array',
      validation: (Rule) => Rule.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'stepItem',
          fields: [
            defineField({name: 'title', title: 'Nadpis kroku', type: 'string', validation: (Rule) => Rule.required()}),
            defineField({
              name: 'text',
              title: 'Popis kroku',
              description: 'Lze použít {zaruka}, {dodani} a {hodiny} z Nastavení webu.',
              type: 'text',
              rows: 3,
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'text'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Kroky', subtitle: 'Sekce s kotvou #jak-to-funguje'}),
  },
})

export const refurbIncludedSection = defineType({
  name: 'refurbIncludedSection',
  title: 'Co je v ceně repase',
  type: 'object',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', initialValue: 'Co je v ceně repase'}),
    defineField({name: 'lead', title: 'Perex', type: 'text', rows: 2}),
    defineField({
      name: 'tradeInTitle',
      title: 'Box: nadpis',
      type: 'string',
      initialValue: 'Starý motor na protiúčet',
    }),
    defineField({name: 'tradeInText', title: 'Box: text', type: 'text', rows: 2}),
    defineField({
      name: 'image',
      title: 'Obrázek',
      type: 'image',
      options: {hotspot: true},
      description: 'Ideálně skutečná fotka z dílny nebo repasovaného motoru.',
      fields: [defineField({name: 'alt', title: 'Alt text', type: 'string'})],
    }),
  ],
  preview: {
    select: {title: 'heading', media: 'image'},
    prepare: ({title, media}) => ({
      title: title || 'Co je v ceně repase',
      subtitle: 'Seznam položek je v Nastavení → Co je v ceně repase',
      media,
    }),
  },
})

export const reviewsSection = defineType({
  name: 'reviewsSection',
  title: 'Recenze zákazníků',
  type: 'object',
  icon: StarIcon,
  description: 'Jen skutečné recenze (např. přepsané z Google nebo Firmy.cz). Bez recenzí se sekce nezobrazí.',
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', initialValue: 'Co říkají zákazníci'}),
    defineField({
      name: 'reviews',
      title: 'Recenze',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'review',
          fields: [
            defineField({name: 'text', title: 'Text recenze', type: 'text', rows: 4, validation: (Rule) => Rule.required()}),
            defineField({name: 'author', title: 'Jméno', type: 'string', validation: (Rule) => Rule.required()}),
            defineField({name: 'place', title: 'Město / firma', type: 'string'}),
            defineField({
              name: 'rating',
              title: 'Počet hvězdiček',
              type: 'number',
              initialValue: 5,
              validation: (Rule) => Rule.min(1).max(5).integer(),
            }),
            defineField({
              name: 'source',
              title: 'Zdroj',
              type: 'string',
              options: {list: ['Google', 'Firmy.cz', 'Facebook', 'E-mail']},
            }),
          ],
          preview: {select: {title: 'author', subtitle: 'text'}},
        }),
      ],
    }),
  ],
  preview: {
    select: {title: 'heading', reviews: 'reviews'},
    prepare: ({title, reviews}) => ({
      title: title || 'Recenze',
      subtitle: reviews?.length ? `${reviews.length} recenzí` : 'Bez recenzí – na webu skryto',
    }),
  },
})

export const faqSection = defineType({
  name: 'faqSection',
  title: 'Časté otázky (FAQ)',
  type: 'object',
  icon: HelpCircleIcon,
  fields: [
    defineField({name: 'heading', title: 'Nadpis', type: 'string', initialValue: 'Časté otázky'}),
    defineField({
      name: 'items',
      title: 'Otázky',
      type: 'array',
      of: [defineArrayMember({type: 'faqItem'})],
    }),
  ],
  preview: {
    select: {title: 'heading', items: 'items'},
    prepare: ({title, items}) => ({title: title || 'FAQ', subtitle: `${items?.length ?? 0} otázek`}),
  },
})

/** One question + answer. Reused by `faqSection` and the brand landing page. */
export const faqItem = defineType({
  name: 'faqItem',
  title: 'Otázka',
  type: 'object',
  icon: CommentIcon,
  fields: [
    defineField({name: 'question', title: 'Otázka', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({
      name: 'answer',
      title: 'Odpověď',
      description: 'Lze použít {zaruka} (měsíce záruky), {dodani} (dodací lhůta) a {hodiny} (provozní doba) z Nastavení webu.',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {select: {title: 'question', subtitle: 'answer'}},
})

export const callBand = defineType({
  name: 'callBand',
  title: 'Červený pruh „Zavolejte“',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Nadpis',
      type: 'string',
      initialValue: 'Motor odešel? Zavolejte, poradíme hned.',
    }),
    defineField({
      name: 'subheading',
      title: 'Podtitul',
      type: 'string',
      description: '{hodiny} = provozní doba z Nastavení',
      initialValue: '{hodiny} · jinak se ozveme co nejdříve',
    }),
    defineField({name: 'buttonText', title: 'Text tlačítka poptávky', type: 'string', initialValue: 'Poslat poptávku'}),
  ],
  preview: {
    select: {title: 'heading'},
    prepare: ({title}) => ({title: title || 'Pruh Zavolejte', subtitle: 'Telefon a provozní doba z Nastavení'}),
  },
})

export const homeBlocks = [
  heroInquiry,
  trustStrip,
  brandGrid,
  latestInStock,
  stepsSection,
  refurbIncludedSection,
  reviewsSection,
  faqSection,
  callBand,
]

/** Per-locale copy of a brand landing page (`brand.landing.cs` / `brand.landing.deAT`). */
export const brandLandingCopy = defineType({
  name: 'brandLandingCopy',
  title: 'Texty stránky značky',
  type: 'object',
  fields: [
    defineField({
      name: 'h1',
      title: 'Nadpis (H1)',
      type: 'string',
      description: 'Výchozí: „Nové i repasované motory {značka}“',
    }),
    defineField({
      name: 'intro',
      title: 'Perex',
      type: 'text',
      rows: 3,
      description: 'Krátký úvod s klíčovými slovy (modely, kódy motorů).',
    }),
    defineField({
      name: 'seoText',
      title: 'Odborný text',
      type: 'blockContent',
      description: '200–300 slov od repasovny: typické závady, repase vs. použitý motor. Pro SEO nejdůležitější část.',
    }),
    defineField({
      name: 'faq',
      title: 'Časté otázky',
      type: 'array',
      of: [defineArrayMember({type: 'faqItem'})],
    }),
  ],
})
