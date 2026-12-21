'use client'

import {useState, useEffect, useRef} from 'react'
import {useLocale, useTranslations} from 'next-intl'
import {Link} from '@/i18n/navigation'
import {Mail, Phone, Menu, X, ChevronDown, Check} from 'lucide-react'
import Image from 'next/image'
import BrandSelector from './BrandSelector'
import LocaleSwitcher from './LocaleSwitcher'
import {AllBrandsWithLogosQueryResult} from '@/sanity.types'
import {Button} from './ui/button'
import {brandName, contactEmail, logoSrc, type Locale} from '@/app/lib/i18n'
import {trackPhoneClick} from '@/app/lib/analytics'
import {DEFAULT_PHONE, DEFAULT_WARRANTY_MONTHS} from '@/app/lib/siteDefaults'

interface HeaderProps {
  settings?: {
    title?: string | null
    phone?: string | null
    warrantyMonths?: number | null
    openingHours?: string | null
  } | null
  brands: AllBrandsWithLogosQueryResult
}

const CATEGORY_KEYS = [
  'repasovane-motory',
  'turbodmychadla',
  'nove-motory',
  'motorove-hlavy',
  'stare-motory',
] as const

// Localized pathnames for the category links (declared in i18n/routing.ts).
const CATEGORY_HREFS = {
  'repasovane-motory': '/katalog/repasovane-motory',
  'turbodmychadla': '/katalog/turbodmychadla',
  'nove-motory': '/katalog/nove-motory',
  'motorove-hlavy': '/katalog/motorove-hlavy',
  'stare-motory': '/katalog/stare-motory',
} as const

export default function Header({settings, brands}: HeaderProps) {
  const t = useTranslations('Common')
  const locale = useLocale() as Locale
  const email = contactEmail[locale]
  const tCat = useTranslations('Categories')
  const tHeader = useTranslations('Header')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const phone = settings?.phone || DEFAULT_PHONE
  const tel = `tel:${phone.replace(/\s/g, '')}`
  const warrantyMonths = settings?.warrantyMonths ?? DEFAULT_WARRANTY_MONTHS

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false)
        setIsMobileMenuOpen(false)
      }
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const usps = [
    tHeader('uspWarranty', {months: warrantyMonths}),
    tHeader('uspVin'),
    tHeader('uspDelivery'),
  ]

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Top bar (desktop): promises, opening hours, language */}
      <div className="hidden bg-gray-950 text-[13px] text-gray-300 lg:block">
        <div className="container flex h-9 items-center justify-between">
          <ul className="flex gap-5">
            {usps.map((usp) => (
              <li key={usp} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-green-400" aria-hidden />
                {usp}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-4">
            {settings?.openingHours && <span>{settings.openingHours}</span>}
            <LocaleSwitcher tone="dark" />
          </div>
        </div>
      </div>

      <div className="border-b-2 border-red-600">
        <div className="container flex h-16 items-center justify-between gap-6 lg:h-20">
          <Link href="/" className="flex shrink-0 items-center">
            <Image
              src={logoSrc[locale]}
              alt={`${brandName[locale]} – ${t('logoTagline')}`}
              width={240}
              height={60}
              priority
              className="h-14 w-auto lg:h-[72px]"
            />
          </Link>

          {/* Navigation (desktop) */}
          <nav className="hidden items-center gap-7 font-semibold text-gray-900 lg:flex">
            <div className="relative group" ref={dropdownRef}>
              <div className="flex items-center gap-1">
                <Link href="/katalog" className="hover:text-red-600">
                  {t('catalog')}
                </Link>
                <button
                  type="button"
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  aria-haspopup="true"
                  aria-expanded={isDropdownOpen}
                  aria-controls="katalog-dropdown"
                  aria-label={tHeader('toggleCatalogMenu')}
                  className="text-gray-500 hover:text-red-600"
                >
                  <ChevronDown className="size-4" />
                </button>
              </div>
              <div
                id="katalog-dropdown"
                className={`absolute left-0 top-full z-50 mt-1 w-56 rounded-md border bg-white shadow-lg transition-all duration-200 ${isDropdownOpen ? 'visible opacity-100' : 'invisible opacity-0 group-hover:visible group-hover:opacity-100'}`}
              >
                <div className="py-2">
                  {CATEGORY_KEYS.map((key) => (
                    <Link
                      key={key}
                      href={CATEGORY_HREFS[key]}
                      className="block px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
                    >
                      {tCat(key)}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <Link href={{pathname: '/', hash: 'jak-to-funguje'}} className="hover:text-red-600">
              {tHeader('howItWorks')}
            </Link>
            <Link href="/o-nas" className="hover:text-red-600">
              {t('about')}
            </Link>
            <Link href="/kontakt" className="hover:text-red-600">
              {t('contact')}
            </Link>
          </nav>

          {/* Phone + inquiry (desktop) */}
          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={tel}
              onClick={() => trackPhoneClick()}
              className="group flex items-center gap-2.5 text-gray-900"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Phone className="size-[18px]" aria-hidden />
              </span>
              <span>
                <span className="block text-xs leading-tight text-gray-500">{tHeader('adviseNow')}</span>
                <span className="block text-[17px] font-extrabold leading-snug group-hover:text-red-600">
                  {phone}
                </span>
              </span>
            </a>
            <Link
              href="/kontakt"
              className="inline-flex h-12 items-center rounded-md bg-primary px-[22px] font-bold text-white transition-colors hover:bg-red-700"
            >
              {tHeader('inquiryCta')}
            </Link>
          </div>

          {/* Mobile: call + menu */}
          <div className="flex items-center gap-2 lg:hidden">
            <a
              href={tel}
              onClick={() => trackPhoneClick()}
              aria-label={tHeader('callAria', {phone})}
              className="flex size-11 items-center justify-center rounded-full border-[1.5px] border-red-600 text-red-600"
            >
              <Phone className="size-5" aria-hidden />
            </a>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMobileMenuOpen ? tHeader('closeMenu') : tHeader('openMenu')}
              className="flex size-11 items-center justify-center text-gray-900 hover:text-red-600"
            >
              {isMobileMenuOpen ? <X className="size-6" /> : <Menu className="size-[26px]" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div id="mobile-menu" className="container border-t border-gray-200 py-4 lg:hidden">
            <div className="space-y-4">
              <Link
                href="/katalog"
                className="block font-medium text-gray-900 hover:text-red-600"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('catalog')}
              </Link>
              <div className="space-y-2 pl-4">
                {CATEGORY_KEYS.map((key) => (
                  <Link
                    key={key}
                    href={CATEGORY_HREFS[key]}
                    className="block text-sm text-gray-600 hover:text-red-600"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {tCat(key)}
                  </Link>
                ))}
              </div>
              <Link
                href={{pathname: '/', hash: 'jak-to-funguje'}}
                className="block font-medium text-gray-900 hover:text-red-600"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {tHeader('howItWorks')}
              </Link>
              <Link
                href="/o-nas"
                className="block font-medium text-gray-900 hover:text-red-600"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {t('about')}
              </Link>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="mb-2 text-sm font-medium text-gray-900">{tHeader('popularBrands')}</h3>
                <BrandSelector
                  brands={brands}
                  layout="compact"
                  showLogos={false}
                  maxBrands={6}
                  className="text-sm"
                />
              </div>

              <div className="space-y-2 border-t border-gray-200 pt-4">
                <a
                  href={tel}
                  onClick={() => trackPhoneClick()}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600"
                >
                  <Phone className="size-4" />
                  <span>{phone}</span>
                </a>
                <a
                  href={`mailto:${email}`}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-red-600"
                >
                  <Mail className="size-4" />
                  <span>{email}</span>
                </a>
                {settings?.openingHours && <p className="text-sm text-gray-500">{settings.openingHours}</p>}
              </div>

              <div className="flex items-center justify-between gap-4">
                <Link href="/kontakt" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button size="lg">{tHeader('inquiryCta')}</Button>
                </Link>
                <LocaleSwitcher />
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
