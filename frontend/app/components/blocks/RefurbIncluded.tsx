import Image from 'next/image'
import {Check} from 'lucide-react'
import {urlForImage} from '@/sanity/lib/utils'
import type {RefurbIncludedBlock} from './types'

/**
 * "What the refurbishment includes" on a dark band. The checklist comes from settings
 * (shared with the product detail). Without an own image it shows the newest real engine photo.
 */
export default function RefurbIncluded({block}: {block: RefurbIncludedBlock}) {
  const items = block.settings?.refurbIncluded ?? []
  const image = block.image?.asset ? block.image : block.fallbackImage
  const imgUrl = image ? urlForImage(image)?.width(960).height(720).fit('crop').url() : null

  return (
    <section className="bg-gray-950 px-4 py-12 text-white lg:py-20">
      <div className="mx-auto grid max-w-[1248px] items-center gap-10 lg:grid-cols-2">
        <div>
          {block.heading && (
            <h2 className="mb-2 text-[26px] font-extrabold tracking-tight lg:text-[34px]">{block.heading}</h2>
          )}
          {block.lead && <p className="mb-6 text-gray-300">{block.lead}</p>}
          {items.length > 0 && (
            <ul className="grid grid-cols-2 gap-x-5 gap-y-3 text-[15px]">
              {items.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-[18px] shrink-0 text-green-400" strokeWidth={2.5} aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          )}
          {(block.tradeInTitle || block.tradeInText) && (
            <div className="mt-7 rounded-[14px] border border-white/10 bg-white/5 p-[18px]">
              {block.tradeInTitle && <div className="mb-1 font-bold">{block.tradeInTitle}</div>}
              {block.tradeInText && <div className="text-sm text-gray-300">{block.tradeInText}</div>}
            </div>
          )}
        </div>
        {imgUrl && (
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gray-800">
            <Image
              src={imgUrl}
              alt={image?.alt || ''}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
      </div>
    </section>
  )
}
