import {Phone, Search, ShieldCheck, Star, Truck, Wrench, type LucideIcon} from 'lucide-react'
import {fillSettings} from '@/app/lib/siteDefaults'
import type {TrustStripBlock} from './types'

const ICONS: Record<string, LucideIcon> = {
  shield: ShieldCheck,
  wrench: Wrench,
  truck: Truck,
  star: Star,
  search: Search,
  phone: Phone,
}

/** Row of up to four short promises under the hero. */
export default function TrustStrip({block}: {block: TrustStripBlock}) {
  const items = block.items ?? []
  if (!items.length) return null
  const fill = (text?: string | null) => fillSettings(text, block.settings ?? {})

  return (
    <section className="border-b border-gray-200 bg-white">
      <ul className="container grid grid-cols-2 gap-4 py-6 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon ? ICONS[item.icon] : undefined
          return (
            <li key={item._key} className="flex items-center gap-3">
              {Icon && (
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <Icon className="size-[22px]" aria-hidden />
                </span>
              )}
              <div>
                <div className="font-bold text-gray-900">{fill(item.title)}</div>
                {item.subtitle && <div className="text-[13px] text-gray-600">{fill(item.subtitle)}</div>}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
