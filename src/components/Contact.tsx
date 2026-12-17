import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Copy as CopyIcon,
  Check,
  X,
  Mail,
  MessageCircle,
  Phone,
  Send,
  ChevronDown,
  Bot,
} from 'lucide-react'
import { BRAND, services, projects, founders } from '../data/content'

export function Copy({ value }: { value: string }) {
  const [status, set] = useState('')
  useEffect(() => {
    if (status) {
      const timer = setTimeout(() => set(''), 2500)
      return () => clearTimeout(timer)
    }
  }, [status])
  return (
    <span className="copy">
      <button
        type="button"
        className="icon"
        aria-label="Copy email address"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value)
            set('Copied')
          } catch {
            set('Select the address to copy')
          }
        }}
      >
        {status === 'Copied' ? <Check /> : <CopyIcon />}
      </button>
      <span role="status">{status}</span>
    </span>
  )
}
const whatsapp = 'https://wa.me/' + BRAND.whatsapp + '?text='
const budget = ['Under ₹15,000', '₹15,000 – ₹50,000', '₹50,000 – ₹1.5 lakh', 'Above ₹1.5 lakh']
async function request(url: string, body: object) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw new Error()
  return response.json()
}
export function Contact() {
  const param = new URLSearchParams(useLocation().search).get('service')
  const [state, setState] = useState('idle')
  const [draft, setDraft] = useState('')
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'busy') return
    const form = new FormData(e.currentTarget)
    const field = (key: string) => String(form.get(key) || '').trim()
    const data = {
      name: field('name'),
      email: field('email'),
      phone: field('phone'),
      budget: field('budget'),
      message: field('service') + ' — ' + field('message'),
    }
    if (!data.name || !field('message')) {
      setState('invalid')
      return
    }
    setDraft(
      encodeURIComponent(
        [
          'Hi MAV&CO, I’m ' + data.name + '.',
          data.message,
          'Budget: ' + data.budget,
          data.email,
          data.phone,
        ]
          .filter(Boolean)
          .join('\n'),
      ),
    )
    if (!__FORM__) {
      setState('draft')
      return
    }
    setState('busy')
    try {
      const result = await request('/api/enquiry', data)
      if (result.status !== 'ok') throw new Error()
      setState('sent')
    } catch {
      setState('error')
    }
  }
  return (
    <section className="wrap section split contact">
      <div>
        <div className="kicker">Contact</div>
        <h1>Let’s talk.</h1>
        <p>Tell us what you’re building, who it’s for and when you’d like to launch.</p>
        <div className="channels">
          <div className="actions">
            <a href={'mailto:' + BRAND.email}>
              <Mail />
              {BRAND.email}
            </a>
            <Copy value={BRAND.email} />
          </div>
          <a href={whatsapp + 'Hi%20MAV%26CO'} target="_blank" rel="noreferrer">
            <MessageCircle />
            Chat on WhatsApp
          </a>
          {BRAND.phone.map((n) => (
            <a key={n} href={'tel:' + n.replaceAll(' ', '')}>
              <Phone />
              {n}
            </a>
          ))}
        </div>
      </div>
      {state === 'sent' ? (
        <div role="status">
          <h2>Brief received.</h2>
          <p>Thanks for getting in touch. We’ll follow up by email.</p>
          <button className="btn outline" onClick={() => setState('idle')}>
            New enquiry
          </button>
        </div>
      ) : (
        <form className="brief" onSubmit={submit} onChange={() => setState('idle')}>
          <fieldset disabled={state === 'busy'}>
            <label>
              Name
              <input name="name" autoComplete="name" required maxLength={80} placeholder="Your name" />
            </label>
            <label>
              Email
              <input
                name="email"
                autoComplete="email"
                type="email"
                required
                maxLength={150}
                placeholder="you@company.com"
              />
            </label>
            <label className="wide">
              Phone (optional)
              <input name="phone" autoComplete="tel" type="tel" maxLength={24} placeholder="+91" />
            </label>
            <label>
              Service
              <span>
                <select
                  name="service"
                  defaultValue={param !== null ? services[Number(param)]?.title : 'Not sure yet'}
                >
                  <option>Not sure yet</option>
                  {services.map((s) => (
                    <option key={s.title}>{s.title}</option>
                  ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            <label>
              Budget
              <span>
                <select name="budget">
                  <option>To be decided</option>
                  {budget.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown />
              </span>
            </label>
            <label className="wide">
              Project details
              <textarea
                required
                name="message"
                placeholder="What would you like us to build?"
                maxLength={1000}
                rows={5}
              />
            </label>
          </fieldset>
          <div aria-live="polite">
            {state === 'invalid' && <p>Enter a name and project details.</p>}
            {state === 'error' && (
              <p>We couldn’t confirm delivery. You can share your brief directly below.</p>
            )}
            {state === 'draft' && <p>Your brief is ready. Choose an app to review and send it.</p>}
            {state === 'draft' || state === 'error' ? (
              <div className="actions">
                <a
                  className="btn blue"
                  href={'mailto:' + BRAND.email + '?subject=Project%20enquiry&body=' + draft}
                >
                  <Mail />
                  Email
                </a>
                <a className="btn outline" href={whatsapp + draft} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  WhatsApp
                </a>
              </div>
            ) : (
              <>
                <button disabled={state === 'busy'} className="btn blue">
                  <Send />
                  {state === 'busy' ? 'Sending…' : __FORM__ ? 'Send enquiry' : 'Prepare brief'}
                </button>
                {!__FORM__ && <p className="note">Review and send your brief via email or WhatsApp.</p>}
              </>
            )}
          </div>
        </form>
      )}
    </section>
  )
}

const options = ['Services', 'Projects', 'Team', 'Pricing', 'Contact']
function answer(q: string) {
  const project = projects.find((p) => q.toLowerCase().includes(p.title.split(' ')[0].toLowerCase()))
  if (project) return project.description
  if (/pric|cost|budget|how much|quote/i.test(q))
    return 'We quote each project individually. Share your goals, timeline and budget on our contact page.'
  if (/contact|reach|email|whatsapp|phone|hire|call/i.test(q))
    return 'Email ' + BRAND.email + ' or message us on WhatsApp at ' + BRAND.phone[0] + '.'
  if (/team|who|founder|based|studio/i.test(q))
    return (
      'We’re based in India. ' +
      founders.map((f) => f.name + ' is our ' + f.role.toLowerCase() + '.').join(' ')
    )
  if (/work|portfolio|project|example/i.test(q))
    return 'Ask me about ' + projects.map((p) => p.title).join(', ') + ', or open Work for details.'
  if (/service|build|offer|what do|what can/i.test(q))
    return services.map((s) => s.title).join(', ') + '. Which one interests you?'
  if (/mobile|app\b|android|ios/i.test(q)) return services[1].text
  if (/ai\b|bot|automat/i.test(q)) return services[2].text
  if (/web|react/i.test(q)) return services[0].text
  if (/seo|host/i.test(q)) return services[3].text
  return 'I can help with services, projects, pricing or contacting the studio. For a specific request, send the team a brief.'
}
type Message = { role: 'user' | 'assistant'; content: string }
export function Assistant() {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [messages, set] = useState<Message[]>([])
  const input = useRef<HTMLInputElement>(null)
  const feed = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  useEffect(() => setOpen(false), [location])
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])
  useEffect(() => {
    if (feed.current) feed.current.scrollTop = feed.current.scrollHeight
  }, [messages, busy, open])
  async function ask(text: string) {
    const q = text.trim()
    if (!q || busy) return
    if (input.current) input.current.value = ''
    const next: Message[] = [...messages, { role: 'user', content: q }]
    set(next)
    setBusy(true)
    let content = answer(q)
    if (__CHAT__) {
      try {
        const data = await request('/api/chat', { messages: next.slice(-7) })
        if (data.reply) content = data.reply
      } catch {
        content = 'AI is offline. Here’s our quick guide. ' + content
      }
    }
    set([...next, { role: 'assistant', content }])
    setBusy(false)
    input.current?.focus()
  }
  function close() {
    setOpen(false)
    trigger.current?.focus()
  }
  return (
    <aside
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
      className="chat"
      aria-label="Studio assistant"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close()
      }}
    >
      {open && (
        <div className="panel">
          <div className="paneltop">
            <Bot />
            MAV&amp;CO {__CHAT__ ? 'AI' : 'guide'}
            <button className="icon" onClick={close} aria-label="Close chat">
              <X />
            </button>
          </div>
          <div ref={feed} className="feed" role="log">
            <p>Hi! What would you like to know about MAV&amp;CO?</p>
            {messages.map((m, i) => (
              <p key={i} className={m.role}>
                {m.content}
              </p>
            ))}
            {busy && <p>Thinking…</p>}
          </div>
          <div className="suggest">
            {options.map((o) => (
              <button key={o} disabled={busy} onClick={() => ask(o)}>
                {o}
              </button>
            ))}
            <Link to="/contact" onClick={() => setOpen(false)}>
              Start a project
            </Link>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask(input.current?.value || '')
            }}
          >
            <input
              maxLength={500}
              ref={input}
              aria-label="Message"
              placeholder="Ask about the studio…"
            />
            <button disabled={busy} className="icon" aria-label="Send message">
              <Send />
            </button>
          </form>
        </div>
      )}
      <button
        className="launcher icon"
        ref={trigger}
        aria-expanded={open}
        aria-label={open ? 'Hide assistant' : 'Open studio assistant'}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
    </aside>
  )
}
