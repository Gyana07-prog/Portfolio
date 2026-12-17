import { useState } from 'react'
import { Expand } from 'lucide-react'
import type { Project } from '../data/projects'
import { ProjectArt } from '../visuals/ProjectArt'
import { Dialog } from './Dialog'

const captions: Record<string, string> = {
  genesis: 'GENESIS sign-in screen',
  jarvis: 'JARVIS welcome screen',
  'mental-health-predictor': 'Mental Health Predictor input form',
  'covid-dashboard': 'Historical COVID-19 dashboard for Indian states',
  'smartphone-dataset': 'Cleaning smartphone specifications in Jupyter',
}

export function ProjectPreview({ project, detail = false }: { project: Project; detail?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const caption = captions[project.slug]
  const src = '/images/projects/' + project.slug + '.png'
  if (!detail)
    return (
      <>
        <img
          className="project-art"
          loading="lazy"
          src={'/images/projects/' + project.slug + '.webp'}
          width={1080}
          height={510}
          style={{ objectFit: 'cover' }}
          alt=""
        />
        {caption && <img className="hover-preview" loading="lazy" src={src} alt={caption} />}
      </>
    )
  if (!caption) return <ProjectArt slug={project.slug} />
  return (
    <>
      <button
        className="project-shot"
        aria-label={'Enlarge ' + caption}
        onClick={() => setExpanded(true)}
      >
        <img src={src} alt={caption} />
        <span>
          <Expand size={16} /> View screenshot
        </span>
      </button>
      {expanded && (
        <Dialog title={caption} close={() => setExpanded(false)}>
          <img className="full-shot" src={src} alt={caption} />
        </Dialog>
      )}
    </>
  )
}
