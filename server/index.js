import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

// always read server/.env, no matter which folder the command is run from
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '.env') })

import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import { handleContact } from './lib/contact.js'
import { mailConfigured } from './lib/mailer.js'
import { handleConfirmPage } from './lib/confirmPage.js'
import { runReminders } from './lib/meetings.js'

const app = express()
const PORT = process.env.PORT || 3001
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(s => s.trim())

app.disable('x-powered-by')
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '16kb' }))

// protects the free-tier quota from spam: 5 messages per minute per IP
const limiter = rateLimit({
  windowMs: 60_000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please wait a minute and try again.' },
})

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, geminiConfigured: Boolean(process.env.GEMINI_API_KEY), mailConfigured: mailConfigured() })
})

app.post('/api/contact/confirmation-message', limiter, async (req, res) => {
  const { status, body } = await handleContact(req.body, { siteUrl: `http://localhost:${PORT}` })
  res.status(status).json(body)
})

// the "confirm this schedule" page linked from Arovi's request email
app.all('/api/meeting/confirm', async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'POST') return res.sendStatus(405)
  const { status, html } = await handleConfirmPage(req.method, req.query.id, req.query.sig)
  res.status(status).set('cache-control', 'no-store').type('html').send(html)
})

// same job as the Netlify scheduled function: reminders every 15 minutes
const checkReminders = () => runReminders().then(n => n && console.log(`[reminders] sent ${n}`)).catch(err => console.error('[reminders]', err.message))
setInterval(checkReminders, 15 * 60_000)

app.listen(PORT, () => {
  console.log(`Arovi server running on http://localhost:${PORT}`)
  if (!process.env.GEMINI_API_KEY) console.warn('GEMINI_API_KEY is missing. Add it to server/.env')
  checkReminders()
  if (!mailConfigured()) console.warn('GMAIL_USER or GMAIL_APP_PASSWORD is missing. Form requests will fail until both are in server/.env')
})