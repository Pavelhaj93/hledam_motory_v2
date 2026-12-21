import {revalidateTag} from 'next/cache'
import {type NextRequest, NextResponse} from 'next/server'
import {parseBody} from 'next-sanity/webhook'

type WebhookPayload = {_id?: string; _type?: string}

/**
 * Sanity GROQ webhook → purge every `sanityFetch` result.
 *
 * Pages are prerendered and `defineLive` caches data with `revalidate: false`. `<SanityLive />`
 * only revalidates while a visitor has the site open, so changes published with nobody on the
 * site stayed stale. Every `sanityFetch` call carries the `sanity` tag (next-sanity v10 README,
 * "Revalidating content changes from automations"), so one `revalidateTag('sanity')` refreshes
 * both domains: they share one deployment and one cache.
 *
 * The webhook (sanity.io/manage → API → Webhooks) fires on create/update/delete of published
 * documents and signs the request with SANITY_REVALIDATE_SECRET.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET
  if (!secret) {
    return new Response('Missing environment variable SANITY_REVALIDATE_SECRET', {status: 500})
  }

  try {
    // `true` waits until the change has reached the Sanity API CDN (the client uses useCdn),
    // otherwise the re-render could fetch the old content again.
    const {isValidSignature, body} = await parseBody<WebhookPayload>(req, secret, true)

    if (!isValidSignature) {
      return NextResponse.json({message: 'Invalid signature'}, {status: 401})
    }

    revalidateTag('sanity')
    return NextResponse.json({revalidated: true, _type: body?._type ?? null, _id: body?._id ?? null})
  } catch (err) {
    console.error('[revalidate]', err)
    return new Response('Revalidation failed', {status: 500})
  }
}
