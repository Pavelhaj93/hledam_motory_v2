'use client'

import {useId, useState, type FormEvent} from 'react'
import {useLocale, useTranslations} from 'next-intl'
import {CheckCircle2} from 'lucide-react'
import {Link} from '@/i18n/navigation'
import {trackEvent} from '@/app/lib/analytics'

export type QuickInquirySource = 'home-hero' | 'product-detail' | 'brand'

type Props = {
  source: QuickInquirySource
  /** Product the inquiry is about (detail page). Sent with the e-mail and shown above the fields. */
  product?: string | null
  /** Context sent with the e-mail but not shown (e.g. the brand on a brand page). */
  context?: string | null
  /** Text under the form, from settings.responseTime. */
  responseTime?: string | null
  /** Phone shown as an alternative under the submit button (detail page). */
  phone?: string | null
  /** Two columns for phone + VIN (wide layouts). */
  inline?: boolean
}

const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/

const inputClass =
  'h-12 w-full rounded-md border-[1.5px] border-gray-300 bg-white px-3 text-base text-gray-900 placeholder:text-gray-400 focus:border-gray-900 focus:outline-none aria-[invalid=true]:border-red-600'

/**
 * Short inquiry form: phone (required) + VIN (optional). No e-mail and no licence plate (SPZ):
 * the team calls back. Posts to /api/contact with `kind: 'quick'`.
 */
export default function QuickInquiryForm({source, product, context, responseTime, phone, inline}: Props) {
  const t = useTranslations('QuickInquiry')
  const locale = useLocale()
  const id = useId()
  const [phoneValue, setPhoneValue] = useState('')
  const [vin, setVin] = useState('')
  const [website, setWebsite] = useState('')
  const [errors, setErrors] = useState<{phone?: string; vin?: string}>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const normalizedVin = vin.toUpperCase().replace(/\s+/g, '')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!PHONE_RE.test(phoneValue.trim())) next.phone = t('errPhone')
    if (normalizedVin && !VIN_RE.test(normalizedVin)) next.vin = t('errVin')
    setErrors(next)
    if (Object.keys(next).length) return

    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          kind: 'quick',
          phone: phoneValue.trim(),
          vin: normalizedVin,
          product: product || context || '',
          productUrl: product || context ? window.location.href : '',
          source,
          locale,
          website,
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
      trackEvent('generate_lead', {form_location: source, has_vin: Boolean(normalizedVin)})
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="rounded-xl bg-green-50 p-5 text-gray-900">
        <div className="flex items-center gap-2 font-bold">
          <CheckCircle2 className="size-5 text-green-600" aria-hidden />
          {t('successTitle')}
        </div>
        <p className="mt-2 text-sm text-gray-600">{t('successText')}</p>
        {responseTime && <p className="mt-1 text-sm text-gray-600">{responseTime}</p>}
      </div>
    )
  }

  const isProduct = source === 'product-detail'

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3">
      {product && (
        <div className="inline-flex self-start items-center gap-2 rounded-md bg-gray-50 px-3 py-1.5 text-sm">
          <span className="text-gray-500">{t('productLabel')}</span>
          <strong className="text-gray-900">{product}</strong>
        </div>
      )}
      <div className={inline ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-col gap-3'}>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-gray-700" htmlFor={`${id}-phone`}>
          <span>
            {t('phoneLabel')} <span aria-hidden>*</span>
          </span>
          <input
            id={`${id}-phone`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder={locale === 'de-AT' ? '+43' : '+420'}
            value={phoneValue}
            onChange={(e) => setPhoneValue(e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${id}-phone-err` : undefined}
            required
            className={inputClass}
          />
          {errors.phone && (
            <span id={`${id}-phone-err`} className="text-sm font-normal text-red-600">
              {errors.phone}
            </span>
          )}
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-gray-700" htmlFor={`${id}-vin`}>
          <span>
            {t('vinLabel')} <span className="font-normal text-gray-500">{t('optional')}</span>
          </span>
          <input
            id={`${id}-vin`}
            type="text"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={20}
            placeholder={isProduct ? t('vinPlaceholderProduct') : t('vinPlaceholder')}
            value={vin}
            onChange={(e) => setVin(e.target.value)}
            aria-invalid={Boolean(errors.vin)}
            aria-describedby={errors.vin ? `${id}-vin-err` : undefined}
            className={`${inputClass} uppercase placeholder:normal-case`}
          />
          {errors.vin && (
            <span id={`${id}-vin-err`} className="text-sm font-normal text-red-600">
              {errors.vin}
            </span>
          )}
        </label>
      </div>
      {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      <button
        type="submit"
        disabled={status === 'sending'}
        className="h-[52px] w-full rounded-md bg-primary text-base font-bold text-white transition-colors hover:bg-red-700 disabled:cursor-wait disabled:opacity-70"
      >
        {status === 'sending' ? t('submitting') : isProduct ? t('submitProduct') : t('submitHero')}
      </button>
      {status === 'error' && (
        <p role="alert" className="text-sm text-red-600">
          {t('error')}
        </p>
      )}
      <div className="flex flex-wrap justify-between gap-2 text-[13px] text-gray-500">
        <span>
          {t.rich('consent', {
            link: (chunks) => (
              <Link href="/ochrana-osobnich-udaju" className="underline hover:text-gray-900">
                {chunks}
              </Link>
            ),
          })}
        </span>
        {phone ? (
          <a href={`tel:${phone.replace(/\s/g, '')}`} className="font-bold text-red-600 hover:text-red-700">
            {t('orCall', {phone})}
          </a>
        ) : (
          <span>{responseTime || t('responseDefault')}</span>
        )}
      </div>
    </form>
  )
}
