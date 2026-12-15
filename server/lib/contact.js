// The whole contact-form flow. Used by the Netlify function and by the local Express server.
import { validateContact } from './validate.js'
import { generateConfirmation, AppError } from './gemini.js'
import { fallbackMessage } from './message.js'
import { notifyOwner, sendAcknowledgment } from './mailer.js'
import { savePending, confirmUrl } from './meetings.js'

// body: the parsed JSON from the form. options.geminiTimeoutMs / geminiAttempts keep
// the whole request inside Netlify's ~10 s function limit. options.siteUrl builds the confirm link.
// Returns { status, body } for the caller to send.
export async function handleContact(body, options = {}) {
  // honeypot: a hidden field real people never fill in. Bots get a fake success.
  if (body && typeof body === 'object' && body.website) {
    console.warn('[contact] honeypot filled, ignoring')
    return { status: 200, body: { message: 'Thank you. We received your request.', source: 'template', emailSent: false } }
  }

  const result = validateContact(body)
  if (!result.ok) {
    return { status: 400, body: { error: 'Please check the form and try again.', fields: result.errors } }
  }
  const data = result.data

  // 1. the business must get the request; if this fails, the customer is told to try again.
  //    Requests with a date and time are saved so Arovi can confirm them with one click.
  try {
    let link = null
    if (options.siteUrl) {
      try {
        const id = await savePending(data)
        if (id) link = confirmUrl(options.siteUrl, id)
      } catch (err) {
        console.error('[meetings] could not save request, sending without confirm link:', err.message)
      }
    }
    await notifyOwner(data, link)
  } catch (err) {
    console.error('[mail] owner notification failed:', err.message)
    return { status: 502, body: { error: 'We could not send your request right now. Please try again.' } }
  }

  // 2. write the acknowledgment; if Gemini is down or slow, the plain template is used instead
  let message, source
  try {
    ({ message, source } = await generateConfirmation(data, options))
  } catch (err) {
    console.error('[gemini] using template:', err instanceof AppError ? err.publicMessage : err)
    message = fallbackMessage(data)
    source = 'template'
  }

  // 3. email the acknowledgment to the customer (best effort: the request is already delivered)
  let emailSent = false
  try {
    await sendAcknowledgment(data, message)
    emailSent = true
  } catch (err) {
    console.error('[mail] customer email failed:', err.message)
  }

  return { status: 200, body: { message, source, emailSent, sentTo: emailSent ? data.email : null } }
}
