// Meeting requests: save as pending, confirm through a signed link, remind 2 hours before.
import crypto from 'node:crypto'
import * as store from './store.js'
import { describe } from './message.js'
import { sendMeetingConfirmed, sendMeetingReminder } from './mailer.js'

// customers pick dates and times in Philippine time (UTC+8, no daylight saving)
const UTC_OFFSET = '+08:00'
const REMINDER_BEFORE_MS = 2 * 60 * 60 * 1000
const KEEP_AFTER_MS = 24 * 60 * 60 * 1000 // records are deleted a day after the meeting

export function meetingTimestamp(data) {
  if (!data.meetingDate || !data.meetingTime) return null
  const t = Date.parse(`${data.meetingDate}T${data.meetingTime}:00${UTC_OFFSET}`)
  return Number.isNaN(t) ? null : t
}

// The confirm link is signed so nobody can confirm a meeting by guessing an id.
// CONFIRM_SECRET is optional: without it, a key derived from the Gmail app password is used.
function secret() {
  const s = process.env.CONFIRM_SECRET || process.env.GMAIL_APP_PASSWORD
  if (!s) throw new Error('CONFIRM_SECRET or GMAIL_APP_PASSWORD is needed to sign confirm links')
  return crypto.createHash('sha256').update(`arovi-confirm:${s}`).digest()
}

export function sign(id) {
  return crypto.createHmac('sha256', secret()).update(id).digest('base64url')
}

export function verify(id, sig) {
  if (typeof id !== 'string' || typeof sig !== 'string' || !/^[\w-]{10,64}$/.test(id)) return false
  const expected = Buffer.from(sign(id))
  const given = Buffer.from(sig)
  return expected.length === given.length && crypto.timingSafeEqual(expected, given)
}

export function confirmUrl(siteUrl, id) {
  return `${siteUrl.replace(/\/$/, '')}/api/meeting/confirm?id=${id}&sig=${sign(id)}`
}

// saves a pending request; returns its id, or null if no date and time were given
export async function savePending(data) {
  const meetingAt = meetingTimestamp(data)
  if (!meetingAt || meetingAt <= Date.now()) return null
  const id = crypto.randomUUID()
  await store.put(id, { id, status: 'pending', meetingAt, data, createdAt: Date.now() })
  return id
}

export const load = (id) => store.get(id)

// marks a request confirmed and emails the customer. Returns { ok, record, reason }.
export async function confirm(id) {
  const record = await store.get(id)
  if (!record) return { ok: false, reason: 'not-found' }
  if (record.status === 'confirmed') return { ok: true, record, already: true }
  if (record.meetingAt <= Date.now()) return { ok: false, record, reason: 'past' }

  await sendMeetingConfirmed(record.data)
  record.status = 'confirmed'
  record.confirmedAt = Date.now()
  await store.put(id, record)
  return { ok: true, record }
}

// Run every 15 minutes: sends due reminders and deletes old records.
export async function runReminders(now = Date.now()) {
  let sent = 0
  for (const id of await store.keys()) {
    const record = await store.get(id)
    if (!record) continue

    if (record.meetingAt < now - KEEP_AFTER_MS) {
      await store.remove(id)
      continue
    }

    const due = record.meetingAt - now <= REMINDER_BEFORE_MS && record.meetingAt > now
    if (record.status === 'confirmed' && !record.remindedAt && due) {
      try {
        await sendMeetingReminder(record.data)
        record.remindedAt = now
        await store.put(id, record)
        sent++
      } catch (err) {
        console.error('[reminders] failed for', id, err.message) // retried on the next run
      }
    }
  }
  return sent
}

export const describeRecord = (record) => describe(record.data)
