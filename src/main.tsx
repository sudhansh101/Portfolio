import { StrictMode, useEffect, useState, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, NavLink, Routes, Route, useLocation } from 'react-router-dom'
import {
  Moon,
  Sun,
  Menu,
  X,
  MessageCircle,
  Plus,
  LayoutGrid,
  CodeXml,
  Cpu,
  Smartphone,
  Globe,
  Layers,
  Github,
  ChevronUp,
  Server,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react'
import { BRAND, nav, services, founders, REVIEWS_DATA } from './data/content'
import { logos } from './data/logos'
import { Work } from './components/Work'
import { Contact, Assistant, Copy } from './components/Contact'
import './index.css'

if (__ANALYTICS__) import('@vercel/analytics').then(({ inject }) => inject())

const route = (name: string) => (name === 'Home' ? '/' : '/' + name.toLowerCase())
function Brand() {
  return (
    <Link to="/" aria-label="MAV&CO home" className="brand">
      <img src="/mark.svg" width="42" height="34" alt="" />
      MAV&amp;CO
    </Link>
  )
}
function Header() {
  const [menu, setMenu] = useState(false)
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  const toggle = useRef<HTMLButtonElement>(null)
  const location = useLocation()
  useEffect(() => {
    setMenu(false)
    window.scrollTo(0, 0)
    const page = nav.find(
      (item) =>
        route(item) === location.pathname.replace(/\/$/, '') ||
        (item === 'Home' && location.pathname === '/'),
    )
    document.title =
      'MAV&CO — ' + (page === 'Home' ? 'Web, mobile & AI development' : page || 'Page not found')
    document.querySelector('main')?.focus({ preventScroll: true })
  }, [location.pathname])
  useEffect(() => {
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setMenu(false)
        toggle.current?.focus()
      }
    }
    if (menu) {
      document.addEventListener('keydown', dismiss)
      document.querySelector<HTMLElement>('#nav a')?.focus({ preventScroll: true })
    }
    return () => document.removeEventListener('keydown', dismiss)
  }, [menu])
  function theme() {
    const next = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem('mav-theme', next)
    } catch {}
    setDark(!dark)
  }
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
      }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a,aside')) setMenu(false)
      }}
    >
      <div className="wrap bar">
        <Brand />
        <nav id="nav" className={menu ? 'opened' : ''} aria-label="Main">
          {nav.map((item) => (
            <NavLink
              onClick={() => {
                setMenu(false)
                window.scrollTo(0, 0)
              }}
              key={item}
              to={route(item)}
            >
              {item}
            </NavLink>
          ))}
        </nav>
        <div className="actions">
          <button
            className="icon theme"
            onClick={theme}
            aria-label={dark ? 'Use light theme' : 'Use dark theme'}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <Link to="/contact" className="btn ink">
            <MessageCircle />
            Let’s talk
          </Link>
          <Assistant />
          <button
            ref={toggle}
            className="icon mobile"
            aria-label={menu ? 'Close menu' : 'Open menu'}
            aria-expanded={menu}
            aria-controls="nav"
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
const layers = [
  { label: 'Web', icon: CodeXml, index: 0 },
  { label: 'AI', icon: Cpu, index: 2 },
  { label: 'Mobile', icon: Smartphone, index: 1 },
]
function Hero() {
  return (
    <>
      <section className="hero wrap">
        <div className="message">
          <div className="availability">
            <i />
            Available for new projects
          </div>
          <h1>
            We build digital
            <br />
            products that
            <br />
            <em>stand out.</em>
          </h1>
          <p>
            We’re MAV&amp;CO, an independent studio building custom websites, mobile apps and AI tools
            for businesses.
          </p>
          <div className="actions">
            <Link className="btn blue" to="/contact">
              <Plus />
              Start a project
            </Link>
            <Link className="btn outline" to="/work">
              <LayoutGrid />
              View work
            </Link>
          </div>
        </div>
        <div className="visual">
          <div className="gridmarks" aria-hidden="true">
            <Plus />
            <Plus />
            <Plus />
            <Plus />
          </div>
          <img
            width="1024"
            height="1024"
            src="/stack.webp"
            alt="Exploded view of a blue code tile, a glass circuit board and an aluminium base"
            fetchPriority="high"
          />
          {layers.map(({ label, icon: Icon, index }) => (
            <Link
              key={label}
              className={'hotspot tag' + index}
              aria-label={'Explore ' + services[index].title}
              to={'/services?service=' + index}
            >
              <Icon />
              {label}
              <span />
            </Link>
          ))}
        </div>
      </section>
      <section className="tech" aria-label="Technologies we work with">
        <div className="wrap logorow">
          {['React', 'Next.js', 'TypeScript', 'Node.js', 'Python', 'Vercel'].map((name, i) => (
            <div key={name} className={'logo l' + i}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path fill="currentColor" d={logos[i]} />
              </svg>
              {name}
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
function Services({ home = false }) {
  const search = useLocation().search
  const initial = Number(new URLSearchParams(search).get('service'))
  const [active, setActive] = useState(services[initial] ? initial : 0)
  return (
    <section className="wrap section split">
      <div>
        <div className="kicker">Capabilities</div>
        {home ? <h2>What we do.</h2> : <h1>Our services.</h1>}
        <p>
          From the first design to deployment, you work directly with the people building your product.
        </p>
      </div>
      <div className="serviceList">
        {services.map((service, i) => {
          const Icon = [Globe, Smartphone, Cpu, Server][i]
          return (
            <article key={i}>
              <h3>
                <button
                  aria-expanded={active === i}
                  aria-controls={'service' + i}
                  onClick={() => setActive(active === i ? -1 : i)}
                >
                  <Icon />
                  {service.title}
                  <Plus />
                </button>
              </h3>
              <div id={'service' + i} hidden={active !== i}>
                <p>{service.text}</p>
                <div className="chips">
                  {service.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </div>
                <Link className="textlink" to={'/contact?service=' + i}>
                  Discuss {service.title.toLowerCase()}
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
function Studio() {
  return (
    <section className="wrap section">
      <div className="kicker">Our studio</div>
      <h1>Meet MAV&amp;CO.</h1>
      <p className="intro">
        We’re a two-founder digital studio based in India. Together we design and build software for
        teams in hospitality, healthcare, energy and beyond.
      </p>
      <div className="people">
        {founders.map(({ name, role }, i) => (
          <article key={name}>
            {i ? <Layers /> : <CodeXml />}
            <h3>{name}</h3>
            <p>{role}</p>
            {i === 0 && (
              <a className="textlink" href={BRAND.socials.github} target="_blank" rel="noreferrer">
                <Github />
                GitHub
              </a>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
function Reviews() {
  const [idx, set] = useState(0)
  const review = REVIEWS_DATA[idx]
  return (
    <section className="reviews">
      <div className="wrap section">
        <div className="kicker">Client feedback</div>
        <div aria-live="polite">
          <blockquote>“{review.text}”</blockquote>
          <b>{review.author}</b>
          <p>{review.role}</p>
        </div>
        <div className="actions">
          <button
            className="icon"
            aria-label="Previous review"
            onClick={() => set((idx + REVIEWS_DATA.length - 1) % REVIEWS_DATA.length)}
          >
            <ChevronLeft />
          </button>
          <button
            className="icon"
            aria-label="Next review"
            onClick={() => set((idx + 1) % REVIEWS_DATA.length)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  )
}
function Footer() {
  const contact = useLocation().pathname.startsWith('/contact')
  return (
    <footer className="wrap">
      {!contact && (
        <div className="invite">
          <h2>Have a project in mind?</h2>
          <Link className="btn blue" to="/contact">
            <Plus />
            Start a project
          </Link>
        </div>
      )}
      <div className="bottom">
        <Brand />
        <div className="actions">
          <a href={'mailto:' + BRAND.email}>{BRAND.email}</a>
          <Copy value={BRAND.email} />
        </div>
        <div className="actions">
          <a href={BRAND.socials.github} aria-label="GitHub">
            <Github />
          </a>
          <button
            className="icon"
            aria-label="Back to top"
            onClick={() => {
              window.scrollTo(0, 0)
              document.querySelector<HTMLElement>('header a')?.focus()
            }}
          >
            <ChevronUp />
          </button>
        </div>
      </div>
    </footer>
  )
}
function App() {
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero />
                <Work home />
                <Services home />
                <Reviews />
              </>
            }
          />
          <Route path="/work" element={<Work />} />
          <Route
            path="/services"
            element={
              <>
                <Services />
                <Reviews />
              </>
            }
          />
          <Route
            path="/studio"
            element={
              <>
                <Studio />
                <Reviews />
              </>
            }
          />
          <Route path="/contact" element={<Contact />} />
          <Route
            path="*"
            element={
              <section className="wrap section">
                <h1>Page not found.</h1>
                <Link className="textlink" to="/">
                  Back home
                </Link>
              </section>
            }
          />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
