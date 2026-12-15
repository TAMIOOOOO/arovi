import { useRef, useState, type FormEvent } from 'react'
import '/src/css/contactsect.css'

// Backend address. Empty = same origin (use the Vite proxy in vite.config.ts).
// Or set VITE_API_URL=http://localhost:3001 in your frontend .env file.
const API_URL = import.meta.env.VITE_API_URL ?? ''

type Phase = 'idle' | 'loading' | 'success' | 'error'
type FormPayload = Record<string, string>
type ConfirmationResult = { message: string; source: 'ai' | 'template'; emailSent: boolean; sentTo?: string | null }

async function requestConfirmation(payload: FormPayload): Promise<ConfirmationResult> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 35_000)
    try {
        const res = await fetch(`${API_URL}/api/contact/confirmation-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: controller.signal,
        })
        const data = await res.json().catch(() => null)
        if (!res.ok) throw new Error(data?.error ?? 'Something went wrong. Please try again.')
        return data as ConfirmationResult
    } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError')
            throw new Error('This is taking too long. Please try again.', { cause: err })
        if (err instanceof TypeError)
            throw new Error('We could not reach the server. Please check your connection and try again.', { cause: err })
        throw err
    } finally {
        clearTimeout(timer)
    }
}

function Contactsect(){
    const [phase, setPhase] = useState<Phase>('idle')
    const [result, setResult] = useState<ConfirmationResult | null>(null)
    const [error, setError] = useState('')
    const lastPayload = useRef<FormPayload | null>(null)

    async function generate(payload: FormPayload) {
        setPhase('loading')
        setError('')
        try {
            setResult(await requestConfirmation(payload))
            setPhase('success')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
            setPhase('error')
        }
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (phase === 'loading') return
        const form = e.currentTarget
        const payload = Object.fromEntries(new FormData(form)) as FormPayload
        lastPayload.current = payload
        await generate(payload)
        form.reset()      // the payload is kept in lastPayload, so "Try again" still works
    }

    return(
        <>
        <section id="contactSection">
            <div className="rightcol">
                <img src="/highrise.png" alt="" />
            </div>
            <div className="leftcol">
                <h1>
                    Let's talk about your project!
                </h1>
                <h3>
                    Schedule a consultation with our engineering team to discuss your 
                    project requirements, technical concerns, and potential electrical 
                    engineering solutions.
                </h3>
                <form onSubmit={handleSubmit}>
                <fieldset>
    <div className="confield">        
        <label htmlFor="firstName">First Name</label>
        <input type="text" name="firstName" id="firstName" required />
    </div>

    <div className="confield">        
        <label htmlFor="lastName">Last Name</label>
        <input type="text" name="lastName" id="lastName" required />
    </div>

    <div className="confield">        
        <label htmlFor="email">Email Address</label>
        <input type="email" name="email" id="email" required />
    </div>

    <div className="confield">        
        <label htmlFor="phone">Contact Number</label>
        <input type="tel" name="phone" id="phone" required />
    </div>

    <div className="confield">        
        <label htmlFor="service">Service Required</label>
        <select name="service" id="service" required>
            <option value="">Select a Service</option>
            <option value="electrical-design">Electrical System Design</option>
            <option value="design-build">Electrical Design and Build</option>
            <option value="load-assessment">Electrical Load Assessment</option>
            <option value="load-balancing">Electrical Load Balancing</option>
            <option value="troubleshooting">Electrical Troubleshooting</option>
            <option value="rectification">Electrical Rectification</option>
            <option value="design-review">Electrical Design Review</option>
            <option value="other">Other</option>
        </select>
    </div>

    <div className="confield">        
        <label htmlFor="meetingDate">Preferred Meeting Date</label>
        <input type="date" name="meetingDate" id="meetingDate" min={new Date().toISOString().slice(0, 10)} />
    </div>

    <div className="confield">        
        <label htmlFor="meetingTime">Preferred Meeting Time</label>
        <input type="time" name="meetingTime" id="meetingTime" />
    </div>

    <div className="confield">        
        <label htmlFor="meetingType">Meeting Preference</label>
        <select name="meetingType" id="meetingType">
            <option value="">Select Meeting Type</option>
            <option value="online">Online Meeting</option>
            <option value="onsite">On-site Meeting</option>
        </select>
    </div>

    <div className="confield">        
        <label htmlFor="projectDetails">Project Details</label>
        <textarea name="projectDetails" id="projectDetails" required ></textarea>
    </div>

    {/* honeypot for spam bots: hidden from people, real visitors leave it empty */}
    <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="website">Website</label>
        <input type="text" name="website" id="website" tabIndex={-1} autoComplete="off" />
    </div>

    <button type="submit" disabled={phase === 'loading'}>
        {phase === 'loading' ? 'Sending…' : 'Schedule a Meeting'}
    </button>
</fieldset>

                <div className="aiPanel" aria-live="polite" aria-busy={phase === 'loading'}>
                    {phase === 'loading' && (
                        <div className="aiLoading">
                            <span className="aiSpinner" aria-hidden="true"></span>
                            <span>Sending your request…</span>
                        </div>
                    )}

                    {phase === 'success' && result && (
                        <div className="aiResult">
                            <strong className="aiTitle">We received your request</strong>
                            {result.emailSent ? (
                                <p className="aiNote">
                                    We sent your schedule request confirmation to{' '}
                                    <strong>{result.sentTo}</strong>. If you don't see it in a few
                                    minutes, check your spam folder.
                                </p>
                            ) : (
                                <p className="aiNote">
                                    Our team will contact you using the email or phone number you
                                    provided.
                                </p>
                            )}
                            <p className="aiNote">
                                This is not a confirmed booking yet. Our team will review your
                                request and contact you once the schedule is approved.
                            </p>
                        </div>
                    )}

                    {phase === 'error' && (
                        <div className="aiErrorBox" role="alert">
                            <p>{error}</p>
                            <button
                                type="button"
                                className="aiBtn"
                                onClick={() => lastPayload.current && generate(lastPayload.current)}
                            >
                                Try again
                            </button>
                        </div>
                    )}
                </div>
                </form>
            </div>
        </section>
        </>
    )
}

export default Contactsect;