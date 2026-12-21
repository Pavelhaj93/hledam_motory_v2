import {NextRequest, NextResponse} from 'next/server'
import {transporter} from '@/lib/nodemailer'
import {contactEmail, localeDomain} from '@/app/lib/i18n'

const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/
const PHONE_RE = /^\+?[\d\s()-]{9,20}$/

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]!))
const oneLine = (value: unknown, max = 200) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim().slice(0, max)

/**
 * Quick inquiry (homepage hero, product detail, brand page): phone + optional VIN, no e-mail.
 * There is no customer e-mail, so no Reply-To; the team calls back.
 */
async function handleQuickInquiry(body: Record<string, unknown>) {
  // Honeypot: real users never see the field. Pretend success so bots don't retry.
  if (oneLine(body.website)) {
    return NextResponse.json({success: true})
  }

  const phone = oneLine(body.phone, 40)
  const vin = oneLine(body.vin, 40).toUpperCase().replace(/\s+/g, '')
  const product = oneLine(body.product)
  const source = oneLine(body.source, 40)
  const isAustrian = body.locale === 'de-AT'

  if (!PHONE_RE.test(phone)) {
    return NextResponse.json({error: 'Invalid phone'}, {status: 400})
  }
  if (vin && !VIN_RE.test(vin)) {
    return NextResponse.json({error: 'Invalid VIN'}, {status: 400})
  }

  // Only link back to our own site.
  const siteHost = (isAustrian ? localeDomain['de-AT'] : localeDomain['cs']).replace(/^www\./, '')
  let productUrl = ''
  try {
    const parsed = new URL(String(body.productUrl ?? ''))
    const bare = (h: string) => h.toLowerCase().replace(/^www\./, '')
    const ownHosts = [bare(localeDomain['cs']), bare(localeDomain['de-AT']), 'localhost']
    const isOwn = ownHosts.includes(bare(parsed.hostname)) || parsed.hostname.endsWith('.vercel.app')
    if (/^https?:$/.test(parsed.protocol) && isOwn) productUrl = parsed.toString()
  } catch {
    // no or invalid URL: leave out
  }

  const recipient = isAustrian ? contactEmail['de-AT'] : contactEmail['cs']
  const subjectWhat = product || (vin ? `VIN ${vin}` : 'rychlá poptávka')
  const sourceLabel: Record<string, string> = {
    'home-hero': 'homepage – ověření podle VIN',
    'product-detail': 'detail produktu',
    'brand': 'stránka značky',
  }

  const marketBadge = isAustrian
    ? `<p style="margin: 0 0 16px; display:inline-block; background:#EF4444; color:#fff; font-size:12px; font-weight:600; padding:3px 10px; border-radius:4px;">🇦🇹 Poptávka z rakouského trhu</p>`
    : ''
  const rows = [
    ['Telefon', `<a href="tel:${escapeHtml(phone.replace(/\s/g, ''))}">${escapeHtml(phone)}</a>`],
    product ? ['Produkt', escapeHtml(product)] : null,
    productUrl ? ['Odkaz', `<a href="${escapeHtml(productUrl)}">${escapeHtml(productUrl)}</a>`] : null,
    ['VIN', vin ? escapeHtml(vin) : '<em>nevyplněno</em>'],
    ['Formulář', escapeHtml(sourceLabel[source] ?? source ?? '')],
  ].filter(Boolean) as Array<[string, string]>

  await transporter.sendMail({
    from: process.env.SMTP_USER || 'info@hledammotory.cz',
    to: recipient,
    subject: `Nová poptávka – ${subjectWhat} – ${phone}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
        <h2 style="color: #EF4444; border-bottom: 2px solid #EF4444; padding-bottom: 10px;">Nová poptávka – zavolat zpět</h2>
        ${marketBadge}
        ${rows.map(([k, v]) => `<p style="margin: 10px 0;"><strong>${k}:</strong> ${v}</p>`).join('')}
        <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;">
        <p style="color: #6B7280; font-size: 12px;">${siteHost}</p>
      </div>
    `,
    text: [
      'Nová poptávka – zavolat zpět',
      isAustrian ? '[Poptávka z rakouského trhu]' : '',
      `Telefon: ${phone}`,
      product ? `Produkt: ${product}` : '',
      productUrl ? `Odkaz: ${productUrl}` : '',
      `VIN: ${vin || 'nevyplněno'}`,
      `Formulář: ${sourceLabel[source] ?? source}`,
      '---',
      siteHost,
    ]
      .filter(Boolean)
      .join('\n'),
  })

  return NextResponse.json({success: true})
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    if (body?.kind === 'quick') {
      return await handleQuickInquiry(body)
    }
    const {name, email, phone, message, locale} = body
    const isAustrian = locale === 'de-AT'
    // Austrian enquiries go to the Motorfinden mailbox; sent through the same SMTP account.
    const recipient = isAustrian ? contactEmail['de-AT'] : contactEmail['cs']
    const siteHost = (isAustrian ? localeDomain['de-AT'] : localeDomain['cs']).replace(/^www\./, '')

    const nameSubject = String(name).replace(/[\r\n]+/g, ' ')
    // Reply-To = the customer, so "Reply" in the mailbox answers them, not our own SMTP sender.
    const replyToEmail = String(email).replace(/[\r\n]+/g, '').trim()
    const nameHtml = escapeHtml(String(name))
    const emailHtml = escapeHtml(String(email))
    const phoneHtml = phone ? escapeHtml(String(phone)) : ''
    const messageHtml = escapeHtml(String(message))
    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json({error: 'Missing required fields'}, {status: 400})
    }

    const marketBadge = isAustrian
      ? `<p style="margin: 0 0 16px; display:inline-block; background:#EF4444; color:#fff; font-size:12px; font-weight:600; padding:3px 10px; border-radius:4px;">🇦🇹 Poptávka z rakouského trhu</p>`
      : ''
    const marketText = isAustrian ? '[Poptávka z rakouského trhu]\n\n' : ''

    console.log('Attempting to send email with config:', {
      host: process.env.SMTP_HOST || 'mailproxy.webglobe.com',
      port: process.env.SMTP_PORT || 587,
      user: process.env.SMTP_USER || 'info@hledammotory.cz',
      from: process.env.SMTP_USER || 'info@hledammotory.cz',
      to: recipient,
    })

    // Send email — always in Czech (email lands with the Czech-based team)
    const info = await transporter.sendMail({
      from: process.env.SMTP_USER || 'info@hledammotory.cz',
      to: recipient,
      replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyToEmail) ? replyToEmail : undefined,
      subject: `Nová poptávka – ${nameSubject}`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #EF4444; border-bottom: 2px solid #EF4444; padding-bottom: 10px;">
            Nová poptávka
          </h2>

          ${marketBadge}

          <div style="margin: 20px 0;">
            <p style="margin: 10px 0;"><strong>Jméno:</strong> ${nameHtml}</p>
            <p style="margin: 10px 0;"><strong>E-mail:</strong> <a href="mailto:${emailHtml}">${emailHtml}</a></p>
            ${phone ? `<p style="margin: 10px 0;"><strong>Telefon:</strong> <a href="tel:${phoneHtml}">${phoneHtml}</a></p>` : ''}
          </div>

          <div style="background-color: #F3F4F6; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #374151;">Zpráva:</h3>
            <p style="white-space: pre-wrap; color: #1F2937;">${messageHtml}</p>
          </div>

          <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 20px 0;">

          <p style="color: #6B7280; font-size: 12px;">
            ${siteHost}
          </p>
        </div>
      `,
      text: `
Nová poptávka
${marketText}
Jméno: ${nameSubject}
E-mail: ${email}
${phone ? `Telefon: ${phone}` : ''}

Zpráva:
${message}

---
${siteHost}
      `,
    })

    console.log('Email sent successfully:', info.messageId)

    return NextResponse.json({success: true, message: 'Email sent successfully'})
  } catch (error) {
    console.error('Error sending email:', error)
    console.error('Error details:', {
      message: (error as any).message,
      code: (error as any).code,
      command: (error as any).command,
      response: (error as any).response,
      responseCode: (error as any).responseCode,
    })

    // Check if it's a country restriction error
    const errorMessage = (error as any).message || ''
    if (errorMessage.includes('country') && errorMessage.includes('not allowed')) {
      return NextResponse.json(
        {
          error: 'Geographic restriction',
          details:
            'Email service is restricted from this location. This will work in production/Czech Republic.',
        },
        {status: 500},
      )
    }

    return NextResponse.json(
      {error: 'Failed to send email', details: (error as any).message},
      {status: 500},
    )
  }
}
