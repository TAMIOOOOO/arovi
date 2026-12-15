// The page Arovi opens from the "confirm this schedule" link.
// GET shows the request and a Confirm button; only the POST from that button confirms,
// so email link scanners that open links can't confirm a meeting by accident.
import { verify, load, confirm, describeRecord } from './meetings.js'

const COMPANY = () => process.env.COMPANY_NAME || 'Arovi Engineering'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function page(title, body) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(title)}</title>
<style>
  body { margin: 0; font: 16px/1.55 system-ui, sans-serif; background: #f4f5f7; color: #1d2433; }
  main { max-width: 520px; margin: 48px auto; padding: 28px; background: #fff; border-radius: 14px; box-shadow: 0 2px 12px rgb(0 0 0 / .08); }
  h1 { margin: 0 0 16px; font-size: 1.35rem; }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0 0 20px; }
  dt { color: #5b6478; } dd { margin: 0; }
  .details { white-space: pre-wrap; padding: 12px; background: #f4f5f7; border-radius: 8px; margin: 0 0 20px; }
  button { padding: 12px 22px; font: inherit; font-weight: 600; color: #fff; background: #1d4ed8; border: 0; border-radius: 999px; cursor: pointer; }
  .note { color: #5b6478; font-size: .92rem; }
</style></head><body><main>${body}</main></body></html>`
}

function summary(record) {
  const d = describeRecord(record)
  return `<dl>
  <dt>Customer</dt><dd>${esc(d.name)}</dd>
  <dt>Email</dt><dd>${esc(record.data.email)}</dd>
  <dt>Phone</dt><dd>${esc(record.data.phone)}</dd>
  <dt>Service</dt><dd>${esc(d.service)}</dd>
  <dt>Schedule</dt><dd>${esc(d.schedule)} (Philippine time)</dd>
  <dt>Meeting</dt><dd>${esc(d.meeting)}</dd>
</dl>
<div class="details">${esc(d.details)}</div>`
}

// returns { status, html }
export async function handleConfirmPage(method, id, sig) {
  if (!verify(id, sig)) {
    return { status: 403, html: page('Invalid link', '<h1>This link is not valid</h1><p>Use the link from the request email exactly as it was sent.</p>') }
  }

  const record = await load(id)
  if (!record) {
    return { status: 404, html: page('Not found', '<h1>Request not found</h1><p>It may be older than a day after its meeting time, which is when requests are deleted.</p>') }
  }

  if (method === 'POST') {
    try {
      const result = await confirm(id)
      if (!result.ok && result.reason === 'past') {
        return { status: 410, html: page('Too late', `<h1>This meeting time has passed</h1>${summary(record)}<p>Reply to the customer to arrange a new time.</p>`) }
      }
      const msg = result.already ? 'This meeting was already confirmed.' : `Confirmed. ${esc(record.data.firstName)} has been emailed, and will get a reminder about 2 hours before.`
      return { status: 200, html: page('Confirmed', `<h1>✅ Meeting confirmed</h1>${summary(record)}<p>${msg}</p>`) }
    } catch (err) {
      console.error('[confirm] failed:', err.message)
      return { status: 502, html: page('Error', `<h1>Could not confirm</h1><p>The confirmation email could not be sent, so the meeting was not confirmed. Please try again.</p><form method="post"><button>Try again</button></form>`) }
    }
  }

  if (record.status === 'confirmed') {
    return { status: 200, html: page('Already confirmed', `<h1>✅ Already confirmed</h1>${summary(record)}`) }
  }
  return {
    status: 200,
    html: page(`Confirm meeting with ${record.data.firstName}`, `<h1>Confirm this consultation?</h1>${summary(record)}
<form method="post"><button>Confirm schedule</button></form>
<p class="note">Confirming emails the customer that the meeting is confirmed, and sends them a reminder about 2 hours before. To suggest another time instead, reply to the request email. ${esc(COMPANY())}</p>`),
  }
}
