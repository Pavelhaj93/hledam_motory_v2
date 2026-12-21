/**
 * Fallbacks for values that normally come from Sanity `settings`, used until an editor fills
 * them in. Keep in sync with the `initialValue`s in studio/src/schemaTypes/singletons/settings.tsx.
 */

/** Warranty on refurbished engines in months (decided 2026-12-21: 6 months). */
export const DEFAULT_WARRANTY_MONTHS = 6

/** Anchor id of the inquiry form on a page (homepage hero, product detail); the mobile bar scrolls to it. */
export const INQUIRY_ANCHOR = 'poptavka'

/** Phone shown when settings have none. */
export const DEFAULT_PHONE = '+420 724 704 764'

/** Fill `{zaruka}`, `{dodani}` and `{hodiny}` placeholders in CMS copy with settings values. */
export function fillSettings(
  text: string | null | undefined,
  values: {warrantyMonths?: number | null; deliveryTime?: string | null; openingHours?: string | null},
): string {
  if (!text) return ''
  return text
    .replaceAll('{zaruka}', String(values.warrantyMonths ?? DEFAULT_WARRANTY_MONTHS))
    .replaceAll('{dodani}', values.deliveryTime ?? '')
    .replaceAll('{hodiny}', values.openingHours ?? '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}
