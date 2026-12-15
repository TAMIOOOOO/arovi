// The only file that talks to Gemini. The API key is read here, on the server, from .env.
import { GoogleGenAI } from '@google/genai'
import { buildPrompt, claimsConfirmation, fallbackMessage } from './message.js'

export class AppError extends Error {
  constructor(status, publicMessage) {
    super(publicMessage)
    this.status = status
    this.publicMessage = publicMessage
  }
}

const DEFAULT_TIMEOUT_MS = 25_000
let client

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw new AppError(503, 'The message service is not configured yet.')
  client ??= new GoogleGenAI({ apiKey })
  return client
}

async function callGemini(prompt, timeoutMs) {
  const ai = getClient()
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'

  const request = ai.models.generateContent({
    model,
    contents: prompt.contents,
    config: {
      systemInstruction: prompt.systemInstruction,
      temperature: 0.6,
      maxOutputTokens: 2048, // generous: thinking tokens can count against this
    },
  })

  let timer
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new AppError(504, 'The message took too long to generate.')), timeoutMs)
  })

  try {
    const response = await Promise.race([request, timeout])
    const text = (response.text ?? '').trim()
    if (!text) throw new AppError(502, 'No message was generated. Please try again.')
    return text
  } finally {
    clearTimeout(timer)
  }
}

// turns SDK/network errors into a short safe message (details only go to the server log)
function toAppError(err) {
  if (err instanceof AppError) return err
  console.error('[gemini]', err?.status ?? '', err?.message ?? err)
  if (err?.status === 429) return new AppError(429, 'We are handling many requests right now. Please try again in a minute.')
  if (err?.status === 503) return new AppError(503, 'The message service is busy. Please try again shortly.')
  return new AppError(502, 'We could not generate your message right now. Please try again.')
}

export async function generateConfirmation(data, { geminiTimeoutMs = DEFAULT_TIMEOUT_MS, geminiAttempts = 2 } = {}) {
  const prompt = buildPrompt(data)
  try {
    // retries if the model wrongly claims the meeting is confirmed
    for (let attempt = 0; attempt < geminiAttempts; attempt++) {
      const text = await callGemini(prompt, geminiTimeoutMs)
      if (!claimsConfirmation(text)) return { message: text, source: 'ai' }
      console.warn('[gemini] message claimed confirmation, retrying')
    }
    return { message: fallbackMessage(data), source: 'template' }
  } catch (err) {
    throw toAppError(err)
  }
}