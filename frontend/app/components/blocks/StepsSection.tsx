import {fillSettings} from '@/app/lib/siteDefaults'
import type {StepsBlock} from './types'

/** Numbered steps; anchored as #jak-to-funguje for the header link. */
export default function StepsSection({block}: {block: StepsBlock}) {
  const fill = (text?: string | null) => fillSettings(text, block.settings ?? {})
  const steps = block.steps ?? []
  return (
    <section id="jak-to-funguje" className="scroll-mt-28 bg-white px-4 py-12 lg:py-20">
      <div className="mx-auto max-w-[1248px]">
        {block.heading && (
          <h2 className="mb-2 text-center text-[26px] font-extrabold tracking-tight text-gray-900 lg:text-[34px]">
            {block.heading}
          </h2>
        )}
        {block.lead && <p className="mx-auto mb-9 max-w-[560px] text-center text-gray-600">{fill(block.lead)}</p>}
        <ol className="grid gap-5 lg:grid-cols-3">
          {steps.map((step, i) => (
            <li key={step._key} className="rounded-2xl bg-gray-50 p-7">
              <div className="mb-4 flex size-10 items-center justify-center rounded-full bg-red-600 font-extrabold text-white">
                {i + 1}
              </div>
              <h3 className="mb-2 text-[19px] font-bold text-gray-900">{fill(step.title)}</h3>
              {step.text && <p className="text-gray-600">{fill(step.text)}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
