/// <reference types="vite/client" />
import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ExternalLink, GitFork, Maximize, Minimize, Minus, Plus, Scan } from 'lucide-react'
import type { Project } from '../data/projects'
import { ArchitectureOverview } from './ArchitectureOverview'
import './repository-diagram.css'

// Only bundled, pre-rendered GitDiagram exports are inserted into the page.
const diagrams = import.meta.glob<string>('../diagrams/*.svg', { query: '?raw', import: 'default' })
const zoomLevels = [1, 1.5, 2.25, 3.5, 5, 7.5, 11, 16]

export function RepositoryDiagram({ project }: { project: Project }) {
  const id = useId()
  const [details, setDetails] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const figure = useRef<HTMLElement>(null)
  useEffect(() => {
    const update = () => setExpanded(document.fullscreenElement === figure.current)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])

  return (
    <figure className="repo-diagram" ref={figure} aria-label={project.name + ' system architecture'}>
      <figcaption>
        <h2>
          <GitFork size={22} aria-hidden="true" /> System Architecture<span>.</span>
        </h2>
        <div className="architecture-actions">
          <div role="tablist" aria-label="Architecture view">
            {['Overview', 'Details'].map((label, index) => {
              const selected = details === (index === 1)
              return (
                <button
                  key={label}
                  role="tab"
                  id={id + '-tab-' + index}
                  aria-controls={id + '-panel-' + index}
                  aria-selected={selected}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setDetails(index === 1)}
                  onKeyDown={(event) => {
                    if (!['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return
                    event.preventDefault()
                    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - index
                    setDetails(next === 1)
                    document.getElementById(id + '-tab-' + next)?.focus()
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>
          {document.fullscreenEnabled && (
            <button
              className="architecture-expand"
              aria-label={expanded ? 'Exit full screen' : 'Full screen'}
              onClick={() =>
                expanded ? document.exitFullscreen() : figure.current?.requestFullscreen()
              }
            >
              {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
            </button>
          )}
        </div>
      </figcaption>
      <div
        role="tabpanel"
        id={id + '-panel-0'}
        aria-labelledby={id + '-tab-0'}
        hidden={details}
        tabIndex={0}
      >
        <ArchitectureOverview project={project} />
      </div>
      <div role="tabpanel" id={id + '-panel-1'} aria-labelledby={id + '-tab-1'} hidden={!details}>
        {details && <DetailedDiagram project={project} />}
      </div>
    </figure>
  )
}

function DetailedDiagram({ project }: { project: Project }) {
  const [svg, setSvg] = useState<string | null>(null)
  const [level, setLevel] = useState(0)
  const viewport = useRef<HTMLDivElement>(null)
  const drawing = useRef<HTMLDivElement>(null)
  const center = useRef({ x: 0.5, y: 0.5 })
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null)
  const link = 'https://gitdiagram.com' + new URL(project.repo).pathname

  useEffect(() => {
    let active = true
    const load = diagrams['../diagrams/' + project.slug + '.svg']
    const show = (content: string) => {
      if (active) setSvg(content)
    }
    if (load)
      load()
        .then(show)
        .catch(() => show(''))
    else show('')
    return () => {
      active = false
    }
  }, [project.slug])

  useLayoutEffect(() => {
    const box = viewport.current
    const art = drawing.current
    const bounds = art?.querySelector('svg')?.viewBox.baseVal
    if (!box || !art || !bounds) return

    function resize() {
      if (!box || !art || !bounds) return
      const fit = Math.min(box.clientWidth / bounds.width, box.clientHeight / bounds.height)
      const scale = fit * zoomLevels[level]
      art.style.width = bounds.width * scale + 'px'
      art.style.height = bounds.height * scale + 'px'
      box.scrollTo({
        left: center.current.x * art.offsetWidth - box.clientWidth / 2,
        top: center.current.y * art.offsetHeight - box.clientHeight / 2,
        behavior: 'instant',
      })
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(box)
    return () => observer.disconnect()
  }, [level, svg])

  function zoom(nextLevel: number) {
    const box = viewport.current
    const art = drawing.current
    if (!box || !art) return
    // Remember the point the visitor panned to before changing the canvas size.
    center.current = {
      x:
        nextLevel && art.offsetWidth > box.clientWidth
          ? (box.scrollLeft + box.clientWidth / 2) / art.offsetWidth
          : 0.5,
      y:
        nextLevel && art.offsetHeight > box.clientHeight
          ? (box.scrollTop + box.clientHeight / 2) / art.offsetHeight
          : 0.5,
    }
    setLevel(nextLevel)
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (!level || event.pointerType !== 'mouse' || event.button !== 0) return
    const box = event.currentTarget
    drag.current = { x: event.clientX, y: event.clientY, left: box.scrollLeft, top: box.scrollTop }
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current
    if (!start || !event.buttons) return
    const box = event.currentTarget
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.hypot(dx, dy) < 4) return
    box.setPointerCapture(event.pointerId)
    box.scrollTo(start.left - dx, start.top - dy)
  }

  return (
    <>
      <a className="diagram-link" href={link} target="_blank" rel="noreferrer">
        Open in GitDiagram <ExternalLink size={15} />
      </a>
      {svg ? (
        <>
          <div className="diagram-toolbar">
            <span>Zoom in and select a component to open its code on GitHub.</span>
            <div role="group" aria-label="Diagram controls">
              <button aria-label="Zoom out" disabled={!level} onClick={() => zoom(level - 1)}>
                <Minus />
              </button>
              <button aria-label="Fit diagram" title="Fit diagram" onClick={() => zoom(0)}>
                <Scan /> Fit
              </button>
              <button
                aria-label="Zoom in"
                disabled={level === zoomLevels.length - 1}
                onClick={() => zoom(level + 1)}
              >
                <Plus />
              </button>
            </div>
          </div>
          <div
            className="diagram-viewport"
            ref={viewport}
            tabIndex={0}
            role="region"
            aria-label={project.name + ' architecture map'}
            data-zoomed={level > 0}
            onPointerDown={beginDrag}
            onPointerMove={move}
            onPointerUp={() => {
              drag.current = null
            }}
            onPointerCancel={() => {
              drag.current = null
            }}
            onDragStart={(event) => event.preventDefault()}
          >
            <div className="diagram-art" ref={drawing} dangerouslySetInnerHTML={{ __html: svg }} />
          </div>
        </>
      ) : (
        <p role="status">
          {svg === null ? 'Loading diagram…' : 'View this diagram on GitDiagram using the link above.'}
        </p>
      )}
    </>
  )
}
