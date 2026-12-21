import {useTranslations} from 'next-intl'
import type {ReviewsBlock} from './types'

/** Real customer reviews entered in Sanity. Renders nothing until there is at least one. */
export default function ReviewsSection({block}: {block: ReviewsBlock}) {
  const t = useTranslations('Home')
  const reviews = (block.reviews ?? []).filter((r) => r.text && r.author)
  if (!reviews.length) return null

  return (
    <section className="bg-white px-4 py-12 lg:py-20">
      <div className="mx-auto max-w-[1248px]">
        {block.heading && (
          <h2 className="mb-6 text-center text-[26px] font-extrabold tracking-tight text-gray-900 lg:text-[34px]">
            {block.heading}
          </h2>
        )}
        <ul className="grid gap-5 lg:grid-cols-3">
          {reviews.map((r) => {
            const rating = Math.max(1, Math.min(5, r.rating ?? 5))
            return (
              <li key={r._key} className="rounded-2xl border border-gray-200 p-6">
                <div className="mb-2.5 tracking-[2px] text-amber-500" aria-label={t('reviewStars', {rating})}>
                  {'★'.repeat(rating)}
                  <span className="text-gray-300">{'★'.repeat(5 - rating)}</span>
                </div>
                <blockquote className="mb-4 text-gray-900">{r.text}</blockquote>
                <div className="text-sm font-semibold text-gray-900">
                  {r.author}
                  {r.place ? `, ${r.place}` : ''}
                </div>
                {r.source && <div className="text-xs text-gray-500">{r.source}</div>}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
