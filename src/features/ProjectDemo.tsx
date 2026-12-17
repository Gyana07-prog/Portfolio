import { useState, type ComponentType } from 'react'
import { Play, RotateCcw } from 'lucide-react'
import { Dialog } from '../components/Dialog'
import type { Project } from '../data/projects'
import cases from '../data/historical-cases.json'
import { loadSearch } from './semanticSearch'

function CleanDataset() {
  const [duplicate, setDuplicate] = useState(false)
  const [fill, setFill] = useState(false)
  const values = [12, 18, null, 18, 24, 30]
  const rows = duplicate ? [...new Set(values)] : values
  const valid = rows.filter((v): v is number => v !== null)
  const mean = valid.reduce((sum, n) => sum + n, 0) / valid.length
  return (
    <>
      <p>Preview two reversible cleaning steps on a sample column of delivery times in minutes.</p>
      <div className="demo-values">
        {rows.map((n, i) => (
          <span key={i} className={n === null ? 'changed' : ''}>
            {n ?? (fill ? mean.toFixed(1) : 'Missing')}
          </span>
        ))}
      </div>
      <label>
        <input type="checkbox" checked={duplicate} onChange={(e) => setDuplicate(e.target.checked)} />{' '}
        Remove duplicate values
      </label>
      <label>
        <input type="checkbox" checked={fill} onChange={(e) => setFill(e.target.checked)} /> Replace the
        missing value with the column mean
      </label>
      <output>
        {rows.length} rows · {fill ? 0 : 1} missing · Mean {mean.toFixed(1)} min
      </output>
    </>
  )
}

function RetrieveNote() {
  const notes = [
    'The team review takes place on Wednesday at 10 AM.',
    'Train tickets and the hotel booking are in the travel folder.',
    'The mobile app uses Python for its prediction service.',
  ]
  const [query, setQuery] = useState('When do we have our meeting?')
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  return (
    <>
      <p>
        Search three sample notes by meaning. This browser example uses the portfolio’s local embedding
        model.
      </p>
      <ul>
        {notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!query.trim() || busy) return
          setBusy(true)
          try {
            const model = await loadSearch()
            const closest = model.closestNote(query, notes)
            setResult(
              closest
                ? 'Closest note · ' + closest
                : 'No close match. Try a question about travel, the team or software.',
            )
          } catch {
            setResult('The local search model could not load. Please try again.')
          } finally {
            setBusy(false)
          }
        }}
      >
        <input
          aria-label="Search sample notes"
          type="text"
          maxLength={240}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setResult('')
          }}
        />
        <button className="btn primary" disabled={busy || !query.trim()}>
          {busy ? 'Searching…' : 'Search notes'}
        </button>
      </form>
      {result && <output>{result}</output>}
    </>
  )
}

function MatchVoice() {
  const [threshold, setThreshold] = useState(85)
  const samples = [96, 87, 74]
  return (
    <>
      <p>
        Adjust the minimum similarity for three illustrative voice matches. A lower threshold accepts
        more samples.
      </p>
      <label>
        Similarity threshold · {threshold}%
        <input
          type="range"
          min={60}
          max={100}
          value={threshold}
          onChange={(e) => setThreshold(+e.target.value)}
        />
      </label>
      {samples.map((score, i) => (
        <div className="demo-row" key={score}>
          <span>
            Sample {i + 1} · {score}%
          </span>
          <strong>{score >= threshold ? 'Matched' : 'Review'}</strong>
        </div>
      ))}
      <output>{samples.filter((s) => s >= threshold).length} of 3 samples matched</output>
    </>
  )
}

function CountReps() {
  const [angle, setAngle] = useState(170)
  const [bent, setBent] = useState(false)
  const [count, setCount] = useState(0)
  const radians = (angle * Math.PI) / 180
  return (
    <>
      <p>
        Move the slider below 60° and back above 150° to complete a simulated curl. Partial movements do
        not count.
      </p>
      <svg className="arm-demo" viewBox="0 0 260 156" aria-hidden="true">
        <path
          d={'M100 8 V78 L' + (100 + 69 * Math.sin(radians)) + ' ' + (78 - 69 * Math.cos(radians))}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <circle cx="100" cy="78" r="8" fill="var(--cyan)" />
      </svg>
      <label>
        Elbow angle · {angle}°
        <input
          type="range"
          min={30}
          max={175}
          value={angle}
          onChange={(e) => {
            const next = +e.target.value
            setAngle(next)
            if (next < 60) setBent(true)
            if (bent && next > 150) {
              setCount((n) => n + 1)
              setBent(false)
            }
          }}
        />
      </label>
      <output>
        {count} {count === 1 ? 'rep' : 'reps'} · {bent ? 'Extend the arm' : 'Bend the arm'}
      </output>
      <button
        className="btn secondary"
        onClick={() => {
          setAngle(170)
          setBent(false)
          setCount(0)
        }}
      >
        <RotateCcw size={16} /> Reset
      </button>
    </>
  )
}

function CompareStates() {
  const statuses = ['All', 'Hospitalized', 'Recovered', 'Deceased'] as const
  const [status, setStatus] = useState<(typeof statuses)[number]>('All')
  const ranked = [...cases].sort((a, b) => b[status] - a[status]).slice(0, 6)
  return (
    <>
      <p>Explore the six highest counts in the historical CSV bundled with the project.</p>
      <div className="filters">
        {statuses.map((s) => (
          <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>
      {ranked.map((row) => (
        <div key={row.state} className="demo-bar">
          <div className="demo-row">
            <span>{row.state}</span>
            <strong>{row[status]}</strong>
          </div>
          <div style={{ width: (row[status] / ranked[0][status]) * 100 + '%' }} />
        </div>
      ))}
      <output>
        {cases.reduce((sum, r) => sum + r[status], 0).toLocaleString('en-IN')} records across all states
        and territories
      </output>
    </>
  )
}

function ParseSpecs() {
  const [display, setDisplay] = useState('6.7 inches, 1080 x 2400 pixels, 120 Hz')
  const resolution = display.match(/(\d{3,5})\s*[×x]\s*(\d{3,5})/i)
  const values = [
    ['Size (inches)', display.match(/(\d+(?:\.\d+)?)\s*(?:inches|inch|in\b|")/i)?.[1]],
    ['Resolution', resolution && resolution[1] + ' × ' + resolution[2]],
    ['Refresh rate (Hz)', display.match(/(\d+)\s*hz/i)?.[1]],
  ]
  return (
    <>
      <p>Edit a sample display specification to see how a single listing can become structured data.</p>
      <label>
        Display specification
        <input
          type="text"
          maxLength={180}
          value={display}
          onChange={(e) => setDisplay(e.target.value)}
        />
      </label>
      {values.map(([key, value]) => (
        <div className="demo-row" key={key}>
          <span>{key}</span>
          <strong>{value || 'Missing'}</strong>
        </div>
      ))}
    </>
  )
}

const examples: Record<string, ComponentType> = {
  genesis: CleanDataset,
  jarvis: RetrieveNote,
  snapclass: MatchVoice,
  'fitness-coach': CountReps,
  'covid-dashboard': CompareStates,
  'smartphone-dataset': ParseSpecs,
}

export function ProjectDemo({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const Example = examples[project.slug]
  if (!Example) return null
  return (
    <>
      <button className="btn secondary" onClick={() => setOpen(true)}>
        <Play size={16} /> Try example
      </button>
      {open && (
        <Dialog title={project.name} close={() => setOpen(false)}>
          <div className="project-demo">
            <p className="eyebrow">Interactive example</p>
            <Example />
          </div>
        </Dialog>
      )}
    </>
  )
}
