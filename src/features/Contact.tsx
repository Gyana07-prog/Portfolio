import { useEffect, useState, type FormEvent } from 'react'
import { Check, Clock3, Copy, Download, Github, Linkedin, Mail, Terminal } from 'lucide-react'
import { profile } from '../data/profile'
import './contact.css'

const topics = ['Hiring / SWE Role', 'AI Project', 'Freelance']
const indiaTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

function LocalTime() {
  const [time, setTime] = useState(() => indiaTime.format())
  useEffect(() => {
    const timer = window.setInterval(() => setTime(indiaTime.format()), 10000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <p className="contact-time">
      <Clock3 size={15} aria-hidden="true" /> Local time: {time} IST · Replies within 24h
    </p>
  )
}

const emailJS = {
  service_id: import.meta.env.VITE_EMAILJS_SERVICE_ID?.trim(),
  template_id: import.meta.env.VITE_EMAILJS_TEMPLATE_ID?.trim(),
  user_id: import.meta.env.VITE_EMAILJS_PUBLIC_KEY?.trim(),
}
const configured = Boolean(emailJS.service_id && emailJS.template_id && emailJS.user_id)

function ContactForm() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [issue, setIssue] = useState('')
  const sending = status === 'sending'

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending || !configured) return
    const form = event.currentTarget
    const data = new FormData(form)
    if (data.get('website')) return
    const template_params = {
      name: String(data.get('name')).trim(),
      email: String(data.get('email')).trim(),
      subject: data.get('subject'),
      message: data.get('message'),
    }
    setIssue('')
    setStatus('sending')
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 20000)
    try {
      const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...emailJS, template_params }),
        signal: controller.signal,
        redirect: 'error',
      })
      if (!response.ok) {
        const reason = await response.text()
        if (/Gmail_API.*invalid grant/i.test(reason)) {
          setIssue('The portfolio owner needs to reconnect Gmail in EmailJS. Please use the email link.')
        } else if (/service id not found/i.test(reason)) {
          setIssue('EmailJS could not find the configured email service.')
        } else if (/template id not found/i.test(reason)) {
          setIssue('EmailJS could not find the configured email template.')
        } else if (response.status === 429) {
          setIssue('Please wait before sending again.')
        } else {
          setIssue('EmailJS could not send the message. You can use the contact email link.')
        }
        setStatus('idle')
        return
      }
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('idle')
      setIssue(
        controller.signal.aborted
          ? 'The email service took too long to respond. Delivery is uncertain.'
          : navigator.onLine
            ? 'The browser lost or blocked the connection to the email service.'
            : 'You’re offline. Reconnect before trying again.',
      )
    } finally {
      window.clearTimeout(timeout)
    }
  }

  return (
    <div className="contact-terminal">
      <div className="contact-titlebar" aria-hidden="true">
        <i />
        <i />
        <i /> <span>Contact form</span>
      </div>
      <form
        onSubmit={sendMessage}
        onChange={() => {
          setStatus('idle')
          setIssue('')
        }}
        aria-label="Contact Gyana"
        aria-busy={sending}
      >
        <input type="text" name="website" hidden tabIndex={-1} autoComplete="off" />
        <h3 className="contact-prompt">Send me a message</h3>
        <fieldset className="contact-topics" disabled={sending || !configured}>
          <legend className="sr-only">Reason for contacting Gyana</legend>
          {topics.map((text) => (
            <label key={text}>
              <input
                className="sr-only"
                type="radio"
                name="subject"
                value={'Portfolio · ' + text}
                defaultChecked={text === topics[0]}
              />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
        <fieldset className="contact-fields" disabled={sending || !configured}>
          <label>
            Name:
            <input
              name="name"
              autoComplete="name"
              required
              maxLength={100}
              pattern=".*\S.*"
              placeholder="Enter your name"
            />
          </label>
          <label>
            Your email:
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="Enter your email"
            />
          </label>
          <label>
            Message:
            <textarea
              name="message"
              rows={3}
              maxLength={1200}
              required
              placeholder="Enter message..."
              onChange={(e) =>
                e.target.setCustomValidity(e.target.value.trim() ? '' : 'Please enter your message.')
              }
            />
          </label>
          <button type="submit" className="btn primary" aria-live="polite" title={issue || undefined}>
            {!configured
              ? 'Email setup required'
              : sending
                ? 'Sending…'
                : status === 'sent'
                  ? 'Sent'
                  : issue
                    ? 'Try again'
                    : 'Send message'}
            {status === 'sent' ? (
              <Check size={18} aria-hidden="true" />
            ) : (
              <Terminal size={18} aria-hidden="true" />
            )}
            {issue && <span className="sr-only">{issue}</span>}
          </button>
        </fieldset>
      </form>
    </div>
  )
}

export function Contact() {
  const [copy, setCopy] = useState('')
  useEffect(() => {
    if (!copy) return
    const timer = window.setTimeout(() => setCopy(''), 3000)
    return () => window.clearTimeout(timer)
  }, [copy])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopy('Copied')
    } catch {
      setCopy('Select the email address to copy it.')
    }
  }
  return (
    <section className="section bordered contact" id="contact">
      <div className="wrap contact-grid">
        <div>
          <p className="eyebrow">
            <i /> Get in touch
          </p>
          <h2>
            Let’s work together<span>.</span>
          </h2>
          <p className="lead">Have an AI project or an engineering opportunity in mind? Get in touch.</p>
          <p className="contact-availability">Open to 2027 SWE &amp; AI roles · Bengaluru / Remote</p>
          <LocalTime />
          <div className="button-row contact-actions">
            <a className="btn primary" href={'mailto:' + profile.email}>
              <Mail size={16} />
              {profile.email}
            </a>
            <button className="btn secondary" onClick={copyEmail} aria-live="polite">
              {copy === 'Copied' ? (
                <>
                  <Check size={16} /> Copied
                </>
              ) : (
                <>
                  <Copy size={16} /> Copy email
                </>
              )}
            </button>
            <a className="btn secondary" href={profile.resume} download>
              <Download size={16} /> Download résumé
            </a>
          </div>
          {copy && copy !== 'Copied' && <p role="status">{copy}</p>}
          <div className="contact-social">
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Linkedin size={17} /> LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Github size={17} /> GitHub
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
