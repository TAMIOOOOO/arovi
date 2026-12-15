// "Confirm this schedule" page, opened from the request email sent to Arovi.
import { handleConfirmPage } from '../../server/lib/confirmPage.js'

export const config = { path: '/api/meeting/confirm' }

export default async (req) => {
  if (req.method !== 'GET' && req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  const url = new URL(req.url)
  const { status, html } = await handleConfirmPage(req.method, url.searchParams.get('id'), url.searchParams.get('sig'))
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
