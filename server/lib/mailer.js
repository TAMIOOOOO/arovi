// Sends emails through a Gmail account (Nodemailer + Gmail app password), read from .env.
import nodemailer from 'nodemailer'
import { describe } from './message.js'

let transport

function getTransport() {
  // MAIL_DRY_RUN=1: build the emails but don't send them (for testing)
  if (process.env.MAIL_DRY_RUN) return (transport ??= nodemailer.createTransport({ jsonTransport: true }))
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '') // Google shows it with spaces
  if (!user || !pass) throw new Error('GMAIL_USER or GMAIL_APP_PASSWORD is missing')
  transport ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  return transport
}

const COMPANY = () => process.env.COMPANY_NAME || 'Arovi Engineering'
const FROM = () => `"${COMPANY()}" <${process.env.GMAIL_USER}>`
const OWNER = () => process.env.OWNER_EMAIL || process.env.GMAIL_USER
const ownerReplyTo = () => OWNER()?.split(',')[0].trim() || undefined

const send = (email) => getTransport().sendMail({ from: FROM(), ...email })

export const mailConfigured = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)

// the new request, sent to the business. Reply goes straight to the customer.
export function notifyOwner(data, confirmLink) {
  const d = describe(data)
  const confirmPart = confirmLink
    ? `To confirm this schedule (the customer is emailed, and reminded 2 hours before), open:
${confirmLink}

To propose another time instead, just reply to this email.`
    : `No date and time were given, so there is nothing to confirm online. Reply to this email to arrange a schedule.`
  return send({
    to: OWNER(),
    replyTo: data.email,
    subject: `New consultation request: ${d.name} (${d.service})`,
    text: `New consultation request from the website.

Name: ${d.name}
Email: ${data.email}
Phone: ${data.phone}
Service: ${d.service}
Preferred schedule: ${d.schedule}
Meeting preference: ${d.meeting}

Project details:
${d.details}

${confirmPart}`,
  })
}

const signature = () => `Warm regards,
The ${COMPANY()} Team`

const meetingLines = (d) => `Date and time: ${d.schedule} (Philippine time)
Meeting type: ${d.meeting}`

// sent when Arovi clicks "confirm"
export function sendMeetingConfirmed(data) {
  const d = describe(data)
  return send({
    to: data.email,
    replyTo: ownerReplyTo(),
    subject: `Your consultation is confirmed: ${d.schedule}`,
    text: `Dear ${d.firstName},

Good news: your consultation with ${COMPANY()} for ${d.service} is now confirmed.

${meetingLines(d)}

We will send you a reminder about 2 hours before the meeting. If you need to change the schedule, just reply to this email.

${signature()}`,
  })
}

// sent about 2 hours before a confirmed meeting
export function sendMeetingReminder(data) {
  const d = describe(data)
  return send({
    to: data.email,
    replyTo: ownerReplyTo(),
    subject: `Reminder: your consultation with ${COMPANY()} is in about 2 hours`,
    text: `Dear ${d.firstName},

This is a friendly reminder that your consultation with ${COMPANY()} for ${d.service} starts in about 2 hours.

${meetingLines(d)}

If something has come up, please reply to this email as soon as possible.

${signature()}`,
  })
}

// the acknowledgment message, sent to the customer
export function sendAcknowledgment(data, message) {
  return send({
    to: data.email,
    replyTo: ownerReplyTo(),
    subject: 'We received your consultation request',
    text: message,
  })
}
