'use client'

import {useState, type FormEvent} from 'react'
import {useTranslations} from 'next-intl'
import {Search} from 'lucide-react'
import {useRouter} from '@/i18n/navigation'

/** Search by engine code / brand / model → refurbished engines listing filtered by `?q=`. */
export default function HeroSearch() {
  const t = useTranslations('Home')
  const router = useRouter()
  const [q, setQ] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const query = q.trim()
    router.push(
      query
        ? {pathname: '/katalog/repasovane-motory', query: {q: query}}
        : '/katalog/repasovane-motory',
    )
  }

  return (
    <form role="search" onSubmit={onSubmit} className="flex gap-2">
      <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-md border-[1.5px] border-gray-300 px-3 text-gray-500 focus-within:border-gray-900">
        <Search className="size-[18px] shrink-0" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchAria')}
          className="min-w-0 flex-1 bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-400"
        />
      </label>
      <button
        type="submit"
        className="h-12 rounded-md bg-gray-900 px-[18px] font-semibold text-white transition-colors hover:bg-gray-700"
      >
        {t('searchButton')}
      </button>
    </form>
  )
}
