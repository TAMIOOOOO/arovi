// Sends emails through a Gmail account (Nodemailer + Gmail app password), read from .env.
import nodemailer from 'nodemailer'
import { describe } from './message.js'

let transport

function getTransport() {
  const user = process.env.GMAIL_USER
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '') // Google shows it with spaces
  if (!user || !pass) throw new Error('GMAIL_USER or GMAIL_APP_PASSWORD is missing')
  transport ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  return transport
}

const COMPANY = () => process.env.COMPANY_NAME || 'Arovi Engineering'
const FROM = () => `"${COMPANY()}" <${process.env.GMAIL_USER}>`
const OWNER = () => process.env.OWNER_EMAIL || process.env.GMAIL_USER

const send = (email) => getTransport().sendMail({ from: FROM(), ...email })

export const mailConfigured = () => Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)

// the new request, sent to the business. Reply goes straight to the customer.
export function notifyOwner(data) {
  const d = describe(data)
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

Reply to this email to answer the customer directly.`,
  })
}

// the acknowledgment message, sent to the customer
export function sendAcknowledgment(data, message) {
  return send({
    to: data.email,
    replyTo: OWNER().split(',')[0].trim(),
    subject: 'We received your consultation request',
    text: message,
  })
}
