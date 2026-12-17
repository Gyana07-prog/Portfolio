import { projects } from '../data/projects'
import { skills } from '../data/profile'
import {
  availability,
  credentials,
  degree,
  higherSecondary,
  placements,
  resumeSkills,
  school,
} from '../data/resume'

// MinishLab Potion-base-2M, with a separate 8-bit quantization scale per token.
const dimension = 64
const topics = [
  ['availability', availability],
  ['education', degree],
  ['class 10', school],
  ['class 12', higherSecondary],
  ...placements.map(([name, text]) => [name, text]),
  ...credentials.map(([, text]) => [text, text]),
  ...[...skills, ...resumeSkills].map(([area, values]) => ['skills', area + ' ' + values]),
  [
    'education',
    'degree college university academic qualifications graduate engineering student studies grades',
  ],
  ['experience', 'professional employment job internships work placements companies career training'],
  ['achievements', 'awards prizes honors certificates certifications credentials competitions medals'],
  ['skills', 'programming coding languages expertise tools frameworks tech stack skills proficiency'],
  ['contact', 'recruit hire email message get in touch contact reach connect collaborate'],
  ['resume', 'resume curriculum vitae cv document download qualifications pdf'],
  [
    'genesis',
    'automate data science analysis train models clean datasets detect leakage validate accuracy explain predictions shap',
  ],
  [
    'jarvis',
    'personal assistant question answering speech chatbot voice web search documents language memory retrieval rag',
  ],
  [
    'snapclass',
    'attendance classroom students teachers identification recognition faces voice school enrollment',
  ],
  [
    'fitness-coach',
    'exercise workout fitness gym body movement posture repetitions count pushups squats webcam personal trainer',
  ],
  [
    'mental-health-predictor',
    'mental health psychology lifestyle wellbeing social media students prediction regression',
  ],
  [
    'covid-dashboard',
    'pandemic coronavirus infection hospital indian states charts visualization dashboard',
  ],
  [
    'smartphone-dataset',
    'smartphones mobile devices prices phones hardware specification battery cameras data wrangling',
  ],
]

function buildSearch(tokens: string[], buffer: ArrayBuffer) {
  const indices = new Map(tokens.map((token, id) => [token, id]))
  if (buffer.byteLength !== tokens.length * (dimension + 4)) throw new Error('Unexpected embedding file')
  const scales = new Float32Array(buffer, 0, tokens.length)
  const weights = new Int8Array(buffer, tokens.length * 4)

  function vector(text: string) {
    const sum = new Float32Array(dimension)
    const words =
      text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .match(/[a-z0-9]+/g) ?? []
    for (const word of words) {
      if (
        word.length > 64 ||
        /^(a|i|is|was|were|he|his|the|to|and|in|of|do|does|what|which|your|gyana|about|you|me|tell|how|can|my|any|on|project|projects)$/.test(
          word,
        )
      )
        continue
      let start = 0
      while (start < word.length) {
        let end = word.length
        let id: number | undefined
        while (end > start) {
          id = indices.get((start ? '##' : '') + word.slice(start, end))
          if (id !== undefined) break
          end--
        }
        if (id === undefined) break
        for (let i = 0; i < dimension; i++) sum[i] += weights[id * dimension + i] * scales[id]
        start = end
      }
    }
    const magnitude = Math.hypot(...sum) || 1
    return sum.map((x) => x / magnitude)
  }
  const entries = [...topics, ...projects.map((p) => [p.slug, p.summary + ' ' + p.stack.join(' ')])].map(
    ([topic, text]) => ({ topic, embedding: vector(text) }),
  )
  function findTopic(query: string) {
    const embedding = vector(query)
    let best = 0.45
    let match = ''
    for (const entry of entries) {
      const score = entry.embedding.reduce((total, n, i) => total + n * embedding[i], 0)
      if (score > best) {
        best = score
        match = entry.topic
      }
    }
    return match
  }
  function closestNote(query: string, notes: string[]) {
    const embedding = vector(query)
    let best = 0.2
    let match = ''
    for (const note of notes) {
      const score = vector(note).reduce((total, n, i) => total + n * embedding[i], 0)
      if (score > best) {
        best = score
        match = note
      }
    }
    return match
  }
  return { findTopic, closestNote }
}

let pending: Promise<ReturnType<typeof buildSearch>> | undefined
export function loadSearch() {
  pending ??= Promise.all([fetch('/xarvis/tokens.json'), fetch('/xarvis/potion.bin')])
    .then(async ([vocab, weights]) => {
      if (!vocab.ok || !weights.ok) throw new Error('Search offline')
      return buildSearch(await vocab.json(), await weights.arrayBuffer())
    })
    .catch((error) => {
      pending = undefined
      throw error
    })
  return pending
}
