/**
 * GA4 event helper. Sends to every GA tag configured in the layout (gtag queues events until
 * the script loads; consent mode decides whether they carry cookies). No-op on the server.
 *
 * Mark `generate_lead`, `click_phone` and `click_email` as key events in GA4 Admin so they show
 * up as conversions.
 */
type EventParams = Record<string, string | number | boolean | undefined>

export function trackEvent(name: string, params: EventParams = {}): void {
  if (typeof window === 'undefined') return
  const gtag = (window as unknown as {gtag?: (...args: unknown[]) => void}).gtag
  if (typeof gtag === 'function') {
    gtag('event', name, params)
  }
}

/**
 * Sklik phone-call conversion (ID 100221747). GA4 `click_phone` is sent for every tel: link by
 * <ConversionTracking>, so call this only for the Sklik hit.
 */
export function trackPhoneClick(): void {
  if (typeof window === 'undefined') return
  const w = window as unknown as {
    sznIVA?: {IS: {updateIdentities: (v: {eid: null}) => void}}
    rc?: {conversionHit: (v: {id: number; value: null; consent: null}) => void}
  }
  if (w.sznIVA && w.rc) {
    try {
      w.sznIVA.IS.updateIdentities({eid: null})
      w.rc.conversionHit({id: 100221747, value: null, consent: null})
    } catch (e) {
      console.error('Sklik tracking error:', e)
    }
  }
}
