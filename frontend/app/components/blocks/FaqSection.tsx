import {useLocale} from 'next-intl'
import {Plus} from 'lucide-react'
import {faqJsonLd} from '@/app/lib/jsonld'
import {fillSettings} from '@/app/lib/siteDefaults'
import type {Locale} from '@/app/lib/i18n'
import type {FaqBlock} from './types'

type Item = {_key: string; question?: string | null; answer?: string | null}

/** Accordion of questions (native <details>), shared by the homepage block and brand pages. */
export function FaqList({items, tone = 'card'}: {items: Item[]; tone?: 'card' | 'outline'}) {
  return (
    <div className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <details
          key={item._key}
          open={i === 0}
          className={`group rounded-[14px] px-[22px] py-5 ${tone === 'card' ? 'border border-gray-200 bg-white' : 'border border-gray-200'}`}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-gray-900 [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <Plus className="size-5 shrink-0 text-red-600 transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="mt-2.5 whitespace-pre-line text-gray-600">{item.answer}</p>
        </details>
      ))}
    </div>
  )
}

export default function FaqSection({block}: {block: FaqBlock}) {
  const locale = useLocale() as Locale
  const fill = (text?: string | null) => fillSettings(text, block.settings ?? {})
  const items = (block.items ?? [])
    .filter((i) => i.question && i.answer)
    .map((i) => ({...i, question: fill(i.question), answer: fill(i.answer)}))
  if (!items.length) return null
  const schema = faqJsonLd(items, locale)

  return (
    <section className="bg-gray-50 px-4 py-12 lg:py-20">
      {schema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(schema)}} />
      )}
      <div className="mx-auto max-w-[820px]">
        {block.heading && (
          <h2 className="mb-6 text-center text-[26px] font-extrabold tracking-tight text-gray-900 lg:text-[34px]">
            {block.heading}
          </h2>
        )}
        <FaqList items={items} />
      </div>
    </section>
  )
}
