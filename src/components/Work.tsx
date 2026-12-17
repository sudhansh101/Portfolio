import { useState, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, X, HeartPulse, Sun, AudioLines, Hotel, LayoutGrid } from 'lucide-react'
import { projects } from '../data/content'

function Artwork({ id }: { id: string }) {
  return (
    <div aria-hidden="true" className={'art ' + id}>
      {id === 'jarvis' && (
        <>
          <svg viewBox="0 0 600 370" className="orb">
            {Array.from({ length: 95 }, (_, i) => (
              <ellipse
                key={i}
                cx="300"
                cy="185"
                rx={140 + 22 * Math.cos(i / 12)}
                ry={60 + i * 0.44}
                transform={'rotate(' + i * 2.45 + ' 300 185)'}
                stroke={i % 3 ? '#6197ff' : '#99eeff'}
                strokeOpacity=".68"
                fill="none"
                strokeWidth=".95"
              />
            ))}
          </svg>
          <strong>
            <AudioLines />
            JARVIS
          </strong>
        </>
      )}
      {id === 'nexus' && (
        <>
          <svg className="field" viewBox="0 0 600 370" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="sky" x2="0" y2="1">
                <stop stopColor="#ff8238" />
                <stop offset=".75" stopColor="#ffe6bc" />
              </linearGradient>
            </defs>
            <rect width="600" height="370" fill="url(#sky)" />
            <circle cx="439" cy="155" r="91" fill="#fff9dc" />
            <path d="M0 210 90 156 193 215 307 199 410 240 600 183 V370H0Z" fill="#c66b44" />
            <path d="M0 221 140 244 306 215 423 234 537 188 600 166V370H0Z" fill="#813c2c" />
            <g transform="matrix(1 -.11 -.72 .76 20 258)">
              {Array.from({ length: 4 }, (_, r) =>
                Array.from({ length: 8 }, (_, c) => (
                  <g key={r + '-' + c} transform={'translate(' + c * 106 + ' ' + r * 79 + ')'}>
                    <rect width="104" height="75" fill="#122347" stroke="#ffe3c5" strokeWidth="2" />
                    <path d="M26 0v75 M52 0v75 M78 0v75 M0 25H104 M0 50H104" stroke="#7d91a7" />
                  </g>
                )),
              )}
            </g>
          </svg>
          <strong>
            <Sun />
            Nexus Solar
          </strong>
        </>
      )}
      {id === 'aura' && (
        <>
          <div className="arches">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} />
            ))}
          </div>
          <strong>
            <Hotel />
            Aura
          </strong>
        </>
      )}
      {id === 'medsync' && (
        <>
          <svg className="ecg" viewBox="0 0 600 370">
            <path
              d="M0 225H145L172 165 199 269 234 86 274 303 303 205 320 225H600"
              fill="none"
              stroke="#99e8d4"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>
          <strong>
            <HeartPulse />
            MedSync
          </strong>
        </>
      )}
    </div>
  )
}

function Details({ project, close }: { project: (typeof projects)[number]; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      aria-labelledby="project-title"
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) close()
      }}
    >
      <div className="detail">
        <button className="icon close" onClick={close} aria-label="Close project">
          <X />
        </button>
        <Artwork id={project.id} />
        <div className="description">
          <div className="kicker">{project.category}</div>
          <h2 id="project-title">{project.title}</h2>
          <p>{project.description}</p>
          <div className="chips">
            {project.tech.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <Link
            to={
              '/contact?service=' +
              (['jarvis', 'aura'].includes(project.id) ? (project.id === 'jarvis' ? 2 : 1) : 0)
            }
            className="btn blue"
          >
            <Plus />
            Start a similar project
          </Link>
        </div>
      </div>
    </dialog>
  )
}
export function Work({ home = false }) {
  const [filter, setFilter] = useState('All')
  const [params, setParams] = useSearchParams()
  const project = projects.find((p) => p.id === params.get('project'))
  const cards = home
    ? projects.slice(0, 2)
    : projects.filter((p) => filter === 'All' || filter === p.type)
  return (
    <section className="wrap section work">
      <div className="sectiontitle">
        <div>
          <div className="kicker">Portfolio</div>
          {home ? <h2>Selected work.</h2> : <h1>Our work.</h1>}
        </div>
        {home && (
          <Link className="btn outline" to="/work">
            <LayoutGrid />
            All projects
          </Link>
        )}
      </div>
      {!home && (
        <div className="filters">
          {['All', 'Web', 'Mobile', 'AI & automation'].map((item) => (
            <button key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="cards">
        {cards.map((p) => (
          <button
            key={p.id}
            className="project"
            aria-haspopup="dialog"
            onClick={() => setParams({ project: p.id }, { replace: true })}
          >
            <Artwork id={p.id} />
            <div className="caption">
              <div>
                <h3>{p.title}</h3>
                <p>{p.category}</p>
              </div>
              <span className="icon">
                <Plus />
              </span>
            </div>
          </button>
        ))}
      </div>
      {project && <Details project={project} close={() => setParams({}, { replace: true })} />}
    </section>
  )
}
