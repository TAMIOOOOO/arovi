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
  const { status, body } = await handleContact(req.body)
  res.status(status).json(body)
})

app.listen(PORT, () => {
  console.log(`Arovi server running on http://localhost:${PORT}`)
  if (!process.env.GEMINI_API_KEY) console.warn('GEMINI_API_KEY is missing. Add it to server/.env')
  if (!mailConfigured()) console.warn('GMAIL_USER or GMAIL_APP_PASSWORD is missing. Form requests will fail until both are in server/.env')
})