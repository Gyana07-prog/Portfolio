import { useState } from 'react'
import {
  Award,
  BrainCircuit,
  Cloud,
  Database,
  Cpu,
  Earth,
  ExternalLink,
  GraduationCap,
  Trophy,
} from 'lucide-react'
import { achievements } from '../data/profile'
import { Dialog } from '../components/Dialog'

const recognition = {
  'google-cloud-arcade': {
    icon: Cloud,
    description:
      'Reached the Legend milestone in Google Cloud Arcade through hands-on cloud labs and skill challenges. The photo shows my Arcade rewards.',
  },
  'model-fiesta': {
    icon: Trophy,
    description: 'Earned second place in the Model Fiesta competition at Suravi 2K26.',
  },
  'cttc-ai-ml': {
    icon: Cpu,
    description:
      'Completed the Entrepreneurship-cum-Skill Development Programme at CTTC from 15 September to 30 October 2025. The certificate was issued on 7 January 2026.',
  },
  'isro-geodata': {
    icon: Earth,
    description:
      'Completed the 7½-hour online course offered by ISRO’s Indian Institute of Remote Sensing from 19 to 23 August 2024 with 100% attendance.',
  },
  'google-generative-ai': {
    icon: BrainCircuit,
    description:
      'Completed Google Cloud’s introductory course on generative AI through Coursera on 24 January 2025.',
  },
  'michigan-data-science': {
    icon: GraduationCap,
    description:
      'Completed the University of Michigan course on data analysis in Python through Coursera on 4 December 2024.',
  },
  'ibm-ai': {
    icon: Award,
    description: 'Earned this introductory AI credential from IBM SkillsBuild on 22 December 2025.',
  },
  'deloitte-analytics': {
    icon: Database,
    description:
      'Completed practical tasks in data analysis and forensic technology through Forage on 24 June 2025.',
  },
}
const categories = ['All', 'Awards', 'Courses & training']

const files = import.meta.glob<string>(
  '../certificates/*/*.{pdf,PDF,png,PNG,jpg,JPG,jpeg,JPEG,webp,WEBP}',
  {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  },
)

function Certificates({ index }: { index: number }) {
  const [page, setPage] = useState(0)
  const [name, , folder] = achievements[index]
  const matches = Object.entries(files).filter(
    ([path]) => path.startsWith('../certificates/' + folder + '/') && !path.endsWith('.preview.webp'),
  )
  if (!matches.length) return null
  const [path, url] = matches[page]
  const photo = folder === 'google-cloud-arcade' && !/\.pdf$/i.test(path)
  const presentation = path.endsWith('/model-fiesta/water-quality.pdf')
  const title = presentation
    ? 'Suravi 2K25 presentation certificate · Water Quality Prediction Using Machine Learning with Sensor Data'
    : photo
    ? 'Google Cloud Arcade rewards, including a backpack, lamp and mini printer'
    : name + ' certificate'
  const preview = /\.pdf$/i.test(path) ? files[path.replace(/\.pdf$/i, '.preview.webp')] : url
  return (
    <div className="certificate">
      {presentation && <p className="certificate-caption">{title}</p>}
      {!preview ? (
        <object key={url} type="application/pdf" data={url + '#view=FitH'} aria-label={title}>
          <p>Open the certificate below to view this PDF.</p>
        </object>
      ) : (
        <a href={url} target="_blank" rel="noreferrer">
          <img src={preview} alt={title} />
        </a>
      )}
      <div className="certificate-actions">
        {matches.length > 1 && (
          <select
            aria-label="Choose certificate"
            value={page}
            onChange={(e) => setPage(Number(e.target.value))}
          >
            {matches.map(([file], i) => (
              <option key={file} value={i}>
                Certificate {i + 1} of {matches.length}
              </option>
            ))}
          </select>
        )}
        <a className="text-link" href={url} target="_blank" rel="noreferrer">
          {photo ? 'Open photo' : 'Open certificate'} <ExternalLink size={15} />
        </a>
      </div>
    </div>
  )
}

export function Recognition() {
  const [filter, setFilter] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const visible = achievements
    .map((_, index) => index)
    .filter(
      (index) =>
        !filter ||
        filter === (['google-cloud-arcade', 'model-fiesta'].includes(achievements[index][2]) ? 1 : 2),
    )
  function move(step: number) {
    if (selected === null) return
    setSelected(visible[(visible.indexOf(selected) + step + visible.length) % visible.length])
  }
  return (
    <div id="achievements">
      <p className="eyebrow">
        <i /> Achievements
      </p>
      <h2>
        Recognition<span>.</span>
      </h2>
      <div className="filters">
        {categories.map((label, index) => (
          <button key={label} aria-pressed={filter === index} onClick={() => setFilter(index)}>
            {label}
          </button>
        ))}
      </div>
      <div className="recognition-grid">
        {visible.map((index) => {
          const [name, org] = achievements[index]
          const Icon = recognition[achievements[index][2]].icon
          return (
            <button
              key={name}
              onClick={() => setSelected(index)}
              className={'award-tile tone-' + (index % 4)}
            >
              <Icon size={25} strokeWidth={1.5} />
              <span>{org}</span>
              <strong>{name}</strong>
            </button>
          )
        })}
      </div>
      {selected !== null && (
        <Dialog title={achievements[selected][0]} close={() => setSelected(null)}>
          <div className="award-detail">
            <p className="eyebrow">{achievements[selected][1]}</p>
            <p>{recognition[achievements[selected][2]].description}</p>
            <Certificates key={selected} index={selected} />
            <div className="award-pager">
              <button className="btn secondary" onClick={() => move(-1)}>
                Previous
              </button>
              <button className="btn secondary" onClick={() => move(1)}>
                Next
              </button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}
