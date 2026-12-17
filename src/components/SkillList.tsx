import { Braces, ChevronDown } from 'lucide-react'
import { skills } from '../data/profile'
import { projects } from '../data/projects'

const examples: Record<string, { slug: string; detail: string }> = {
  Programming: {
    slug: 'smartphone-dataset',
    detail: 'Python scripts turn phone listing text into columns for storage, displays and cameras.',
  },
  'Machine learning': {
    slug: 'genesis',
    detail:
      'GENESIS trains and compares models, checks for data leakage and explains predictions with SHAP.',
  },
  'Deep learning': {
    slug: 'snapclass',
    detail: 'SnapClass uses pretrained face and voice encoders to compare student samples.',
  },
  'Generative AI': {
    slug: 'jarvis',
    detail: 'JARVIS retrieves relevant personal notes and streams a response from a language model.',
  },
  'Data science': {
    slug: 'smartphone-dataset',
    detail: 'The notebook cleans 1,020 phone listings into a table of 980 comparable records.',
  },
  Frameworks: {
    slug: 'fitness-coach',
    detail: 'A Streamlit interface displays real-time exercise feedback from a webcam feed.',
  },
  'Databases & search': {
    slug: 'jarvis',
    detail: 'FAISS retrieves similar notes for the assistant to use in its replies.',
  },
  'Developer tools': {
    slug: 'mental-health-predictor',
    detail: 'A Jupyter notebook explores the dataset before the trained pipeline is served by FastAPI.',
  },
}

export function SkillList() {
  return (
    <div id="skills" className="skill-list">
      <h3>
        <Braces size={20} /> Technical skills
      </h3>
      {skills.map(([label, value]) => {
        const example = examples[label]
        const project = projects.find((p) => p.slug === example?.slug)
        return (
          <details key={label} name="skills">
            <summary>
              <strong>{label}</strong>
              <span>{value}</span>
              <ChevronDown size={15} />
            </summary>
            {project && (
              <p>
                {example.detail} <a href={'#/project/' + project.slug}>{project.name}</a>
              </p>
            )}
          </details>
        )
      })}
    </div>
  )
}
