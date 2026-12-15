import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Clock3,
  Flag,
  Grid2X2,
  List,
  LockKeyholeOpen,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
} from 'lucide-react'

import './style.css'
import { projects, type Project } from './projects'

function Friends() {
  return (
    <svg viewBox="0 0 78 44" width="78" className="avatars" aria-hidden="true">
      {[0, 34].map((x, i) => (
        <g key={x} transform={'translate(' + x + ' 0)'}>
          <circle
            cx="22"
            cy="22"
            r="20.5"
            fill={i ? '#ffce74' : '#babafe'}
            stroke="white"
            strokeWidth="2"
          />
          {i === 1 && (
            <path fill="#161d3a" d="M8 30Q11 27 11 19Q11 6 22 6T34 21Q34 28 37 30Q20 39 8 30" />
          )}
          <path d="M11 39Q12 31 22 30Q32 31 33 39Q22 45 11 39" fill={i ? '#f36a45' : '#224ac2'} />
          <g transform={i ? 'translate(44 0) scale(-1 1)' : ''}>
            <path
              d="M18 33V26Q10 20 15 14Q20 7 29 13L31 22Q32 29 25 29V33Q22 36 18 33"
              fill="#ffb080"
              stroke="#392333"
              strokeWidth="1"
            />
            <path
              d="M15 24Q8 19 12 12Q14 5 23 7Q28 4 32 10Q37 17 24 15L19 14L18 21Z"
              fill="#141c36"
            />
            <circle cx="16" cy="22" r="2.6" fill="#ffb080" />
            <path
              d="M23 20v1m5-2v1m-5 4q2 2 4 0"
              fill="none"
              stroke="#1a1932"
              strokeLinecap="round"
              strokeWidth="1.4"
            />
          </g>
        </g>
      ))}
    </svg>
  )
}

function Invitation({ active, toggle }: Actions) {
  return (
    <div className="panel invite">
      <div className="flex">
        <Friends />
        <strong>{active ? 'Sunset swim' : 'Mia is keen'}</strong>
        {active && (
          <button className="reset" onClick={toggle} aria-label="Reset invitation">
            <RotateCcw />
          </button>
        )}
      </div>
      <div aria-live="polite">
        {active ? (
          <div className="chat enter">
            <div className="flex">
              <LockKeyholeOpen />
              You’re both keen! Chat unlocked.
            </div>
            <span>Meet at the jetty?</span>
            <span>See you at 6:30!</span>
          </div>
        ) : (
          <>
            <h3>Sunset swim?</h3>
            <div className="time flex">
              <Clock3 />
              Today, 6:30 pm
            </div>
            <button className="yes" onClick={toggle}>
              I’m keen
            </button>
          </>
        )}
      </div>
    </div>
  )
}

type Actions = { active: boolean; toggle: () => void }
function Invoice({ active, toggle }: Actions) {
  return (
    <div className="panel invoice">
      <div className="flex">
        <h3>{active ? 'Needs review' : 'Invoice review'}</h3>
        {active ? (
          <button className="reset" onClick={toggle} aria-label="Back to invoice">
            <RotateCcw />
          </button>
        ) : (
          <code>#2084</code>
        )}
      </div>
      <div aria-live="polite">
        {active ? (
          <div className="evidence enter">
            <strong>Priority support</strong>
            <p>
              The order covers setup and data migration. Support needs a separate order or
              clarification.
            </p>
          </div>
        ) : (
          <>
            <div className="match flex">
              <CircleCheck />
              Data import
              <ArrowRight />
              Migration
            </div>
            <div className="flag flex">
              <Flag />
              Priority support
              <button className="review" onClick={toggle}>
                Review
                <ChevronRight />
              </button>
            </div>
          </>
        )}
      </div>
      <div className="total flex">
        {active ? 'On hold' : 'Total'}
        <strong>$2,000.00</strong>
      </div>
    </div>
  )
}

function Card({ p, list }: { p: Project; list: boolean }) {
  const [active, setActive] = useState(false)
  const [notes, setNotes] = useState(false)
  const action = useRef<HTMLDivElement>(null)
  function toggle() {
    setActive(!active)
    requestAnimationFrame(() =>
      action.current?.querySelector('button')?.focus({ preventScroll: true }),
    )
  }
  return (
    <article>
      {!list && (
        <div
          className={'stage ' + (p.scene || 'plain')}
          data-active={active}
          ref={action}
          style={{ backgroundColor: p.color }}
        >
          {p.scene && <canvas data-scene={p.scene} aria-hidden="true" />}
          {p.scene === 'cove' ? (
            <Invitation {...{ active, toggle }} />
          ) : p.scene === 'papers' ? (
            <Invoice {...{ active, toggle }} />
          ) : (
            <b>{p.title}</b>
          )}
        </div>
      )}
      <div className="info">
        <div className="flex heading">
          <h2>{p.title}</h2>
          <a
            className="demo"
            href={p.demo}
            target="_blank"
            rel="noreferrer"
            aria-label={'Try ' + p.title + ' demo in a new tab'}
          >
            Try demo <ArrowUpRight />
          </a>
        </div>
        <p>{p.summary}</p>
        <div className="flex foot">
          <button onClick={() => setNotes(!notes)} aria-expanded={notes}>
            Build notes {notes ? <Minus /> : <Plus />}
          </button>
          {p.more && (
            <a href={p.more.url} target="_blank" rel="noreferrer">
              {p.more.label}
              <ArrowUpRight />
            </a>
          )}
        </div>
        {notes && (
          <div className="notes enter">
            {p.notes.map(([title, body]) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>{body}</p>
              </section>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}

function App() {
  const [list, setList] = useState(false)
  const [play, setPlay] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [supported, setSupported] = useState(true)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setPlay(!media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    if (list || !play || !supported) return
    let disposed = false,
      stop: (() => void) | undefined
    import('./motion')
      .then(({ animate }) => {
        if (!disposed) stop = animate(() => setSupported(false))
      })
      .catch(() => setSupported(false))
    return () => {
      disposed = true
      stop?.()
    }
  }, [play, list, supported])
  return (
    <main className={play ? '' : 'paused'}>
      <header className="flex">
        <img src="./flower.svg" width="36" height="36" alt="" />
        @baikjy0215
        {!list && supported && (
          <button className="motion" onClick={() => setPlay(!play)}>
            {play ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
            {play ? 'Pause' : 'Play'} motion
          </button>
        )}
      </header>
      <div className="title flex">
        <h1>
          Projects<span>.</span>
        </h1>
        <div className="flex switch" role="group" aria-label="Project view">
          <button aria-label="Gallery" aria-pressed={!list} onClick={() => setList(false)}>
            <Grid2X2 />
            <span>Gallery</span>
          </button>
          <button aria-label="List" aria-pressed={list} onClick={() => setList(true)}>
            <List />
            <span>List</span>
          </button>
        </div>
      </div>
      <div className={list ? 'list' : 'grid'}>
        {projects.map((p) => (
          <Card key={p.title} p={p} list={list} />
        ))}
      </div>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
