// Netlify Function for the contact form. Same URL the frontend already uses.
// Keys come from Netlify: Site configuration > Environment variables.
import { handleContact } from '../../server/lib/contact.js'

export const config = { path: '/api/contact/confirmation-message' }

export default async (req, context) => {
  if (req.method !== 'POST') return Response.json({ error: 'Method not allowed' }, { status: 405 })

  const text = await req.text()
  if (text.length > 16_000) return Response.json({ error: 'Request too large.' }, { status: 413 })

  let body
  try {
    body = JSON.parse(text)
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 })
  }

  // Netlify stops functions after ~10 s: one Gemini try of at most 5 s, then the template
  // the confirm link in Arovi's email: the site's real URL in production, this server in `netlify dev`
  const siteUrl = context.deploy?.context === 'dev' ? new URL(req.url).origin : (context.site?.url || new URL(req.url).origin)
  const { status, body: out } = await handleContact(body, { geminiTimeoutMs: 5_000, geminiAttempts: 1, siteUrl })
  return Response.json(out, { status })
}
