import { useEffect, useState } from 'react'
import { Github, Globe, ChevronLeft, GitCommitHorizontal, Star } from 'lucide-react'
import { ProjectPreview } from '../components/ProjectPreview'
import { ProjectDemo } from '../features/ProjectDemo'
import { RepositoryDiagram } from '../visuals/RepositoryDiagram'
import type { Project } from '../data/projects'

type RepoInfo = { language: string | null; stargazers_count: number; pushed_at: string }
export function ProjectDetail({ project: p }: { project: Project }) {
  const [repo, setRepo] = useState<RepoInfo | null>(null)
  useEffect(() => {
    const abort = new AbortController()
    const repoPath = new URL(p.repo).pathname
    fetch('https://api.github.com/repos' + repoPath, { signal: abort.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => {
        if (
          v &&
          !abort.signal.aborted &&
          typeof v.pushed_at === 'string' &&
          Number.isFinite(v.stargazers_count)
        )
          setRepo(v)
      })
      .catch(() => {})
    return () => abort.abort()
  }, [p.repo])
  return (
    <main id="main" className="detail wrap">
      <a className="text-link" href="#projects">
        <ChevronLeft size={16} /> All projects
      </a>
      <div className="case-hero">
        <div>
          <p className="eyebrow">
            <i />
            {p.category}
          </p>
          <h1>
            {p.name}
            <span>.</span>
          </h1>
          <h2>{p.subtitle}</h2>
          <p>{p.summary}</p>
          <div className="button-row">
            <a className="btn primary" href={p.repo} target="_blank" rel="noreferrer">
              <Github size={17} /> Source code
            </a>
            {p.demo ? (
              <a className="btn secondary" href={p.demo} target="_blank" rel="noreferrer">
                <Globe size={17} /> Live demo
              </a>
            ) : (
              <ProjectDemo project={p} />
            )}
          </div>
        </div>
        <div className="case-art">
          <ProjectPreview project={p} detail />
        </div>
      </div>
      <div className="case-columns">
        <article>
          <h2>The problem</h2>
          <p>{p.problem}</p>
        </article>
        <article>
          <h2>The solution</h2>
          <p>{p.solution}</p>
        </article>
      </div>
      <RepositoryDiagram project={p} />
      <div className="case-columns">
        <article>
          <h2>Key features</h2>
          <ul>
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </article>
        <article>
          <h2>Technology stack</h2>
          <div className="tag-row">
            {p.stack.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <h3>Possible next step</h3>
          <p>{p.future}</p>
        </article>
      </div>
      {repo && (
        <div className="repo-info">
          <GitCommitHorizontal size={17} /> Last push{' '}
          {new Date(repo.pushed_at).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
          {repo.language && <span>{repo.language}</span>}
          <span>
            <Star size={14} /> {repo.stargazers_count}
          </span>
        </div>
      )}
    </main>
  )
}
