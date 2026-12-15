# arovi

Single-page marketing site for Arovi Engineering, an electrical design and building services firm in the Philippines. The contact form sends the request to a small Express server, which uses Gemini to write an acknowledgment message.

## Commands

- `npm run dev`: frontend (Vite, http://localhost:5173). It proxies `/api` to :3001.
- `npm run server`: backend with auto-reload (http://localhost:3001)
- `npm run build`: type-check and build
- `npm run lint`: ESLint

To test the contact form locally, run either `npx netlify dev` (the same setup as production, reading env from Netlify or a root `.env`), or `dev` and `server` together.

## Deploy (Netlify)

`netlify.toml` builds to `dist/`. The backend is `netlify/functions/contact.mjs`, a thin wrapper around `server/lib/contact.js`. Express (`server/index.js`) is only for local dev. Functions time out after about 10 s, so Gemini gets one 5 s try before the template is used. Spam protection is the hidden `website` honeypot field (the rate limit exists only in Express).

## Layout

- `src/App.tsx` renders `header` and `Home`. `Home.tsx` holds every section: about, owner, Services, projectSection, contact and footer. It also contains the three.js hero scene.
- `src/css/`: one plain CSS file per section, imported with absolute paths (`'/src/css/Home.css'`). The theme is set by `data-theme` on `<html>` (see the inline script in `index.html`).
- `src/components/contact.tsx`: posts the form to `${VITE_API_URL ?? ''}/api/contact/confirmation-message`.
- `server/index.js`: Express app with CORS, a 16 KB JSON limit and a rate limit of 5 requests per minute per IP.
- `server/lib/validate.js`: cleans and validates form input. `SERVICES` must match the `<option value>` list in `contact.tsx`.
- `server/lib/message.js`: prompt, the "falsely confirmed" check and the fallback template.
- `server/lib/gemini.js`: the only file that calls Gemini. The key never reaches the client.

## Env (`server/.env`, never commit it)

`GEMINI_API_KEY`, `GEMINI_MODEL` (default `gemini-3.5-flash-lite`), `PORT`, `CLIENT_ORIGIN` (comma-separated), `COMPANY_NAME`, `GMAIL_USER`, `GMAIL_APP_PASSWORD` (Google app password), `OWNER_EMAIL` (comma-separated, default `GMAIL_USER`)

## Contact flow (`POST /api/contact/confirmation-message`)

1. Validate.
2. Email the request to `OWNER_EMAIL` (required: if it fails, return 502).
3. Generate the message with Gemini, or use the template if that fails.
4. Email the message to the customer (best effort; sets `emailSent`).

Email code lives in `server/lib/mailer.js` (Nodemailer through Gmail). `MAIL_DRY_RUN=1` builds emails without sending them.

## Meeting confirmation and reminders (`server/lib/meetings.js`)

- A form with a date and time is saved as `pending` (in `store.js`: Netlify Blobs on Netlify, `server/.data/` in Express). Arovi's email gets a signed link to `/api/meeting/confirm` (`confirmPage.js`).
- GET shows a Confirm button. Only POST confirms, so link scanners can't confirm by accident. Confirming emails the customer.
- `runReminders()` runs every 15 min (`netlify/functions/reminders.mjs`, or a `setInterval` in Express). It emails confirmed meetings that start within 2 h, once each, and deletes records a day after the meeting.
- Times are Philippine time (UTC+8). Links are signed with `CONFIRM_SECRET`, or a key derived from `GMAIL_APP_PASSWORD` if that isn't set, so changing the password breaks old links.

## Rules

- The generated message must never say the meeting is confirmed. It is only a request that the team will review. Keep `claimsConfirmation()` and the fallback in step with the prompt.
- Customer text is untrusted. It is put in `<project_details>` tags, and `<` and `>` are stripped from it.
- Server is plain JS (ES modules). Frontend is TypeScript + React 19.
- three.js is pinned to 0.128 along with its `@types`. Don't upgrade it casually.
- Import filenames must match the real file's capitalization (Linux builds are case-sensitive).
- Don't read `node_modules/` or `package-lock.json`.
