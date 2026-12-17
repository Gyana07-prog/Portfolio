import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig, motion } from 'framer-motion'
import {
  AudioLines,
  BookOpen,
  BriefcaseBusiness,
  Code2,
  ContactRound,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  Github,
  GraduationCap,
  Linkedin,
  MapPin,
  Menu,
  Moon,
  School,
  SlidersHorizontal,
  Sparkles,
  SquareTerminal,
  Sun,
  X,
} from 'lucide-react'
import '@fontsource-variable/geist'
import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import { profile, journey } from './data/profile'
import { projects } from './data/projects'
import { ProjectPreview } from './components/ProjectPreview'
import { Recognition } from './features/Recognition'
import { ProjectDetail } from './pages/ProjectDetail'
import { Tools, type ToolMode } from './features/Tools'
import { Dialog } from './components/Dialog'
import { SkillList } from './components/SkillList'
import './styles/site.css'
import './styles/showcase.css'
import { Contact } from './features/Contact'
import NeuralField from './visuals/NeuralField'

const navigation = ['Home', 'About', 'Skills', 'Projects', 'Journey', 'Achievements', 'Contact']
const toolTitles: Record<ToolMode, string> = {
  xarvis: 'Ask XARVIS',
  terminal: 'Developer terminal',
  recruiter: 'Recruiter mode',
  resume: 'Résumé',
}
const filters = [
  'All projects',
  'Machine Learning',
  'Generative AI',
  'Computer Vision',
  'Data Analytics',
]
const roles = [
  'AI/ML Engineer',
  'Data Science Enthusiast',
  'Python Developer',
  'AI Application Developer',
  'Data Analyst',
]

function TypedRole() {
  const [value, setValue] = useState(roles[0])
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0,
      role = 0,
      length = roles[0].length,
      deleting = true
    const tick = () => {
      length += deleting ? -1 : 1
      setValue(roles[role].slice(0, length))
      if (length === 0) {
        role = (role + 1) % roles.length
        deleting = false
      }
      if (length === roles[role].length && !deleting) {
        deleting = true
        timer = window.setTimeout(tick, 2800)
      } else timer = window.setTimeout(tick, deleting ? 38 : 86)
    }
    const reset = () => {
      clearTimeout(timer)
      role = 0
      length = roles[0].length
      deleting = true
      setValue(roles[0])
      if (!preference.matches) timer = window.setTimeout(tick, 3200)
    }
    reset()
    preference.addEventListener('change', reset)
    return () => {
      clearTimeout(timer)
      preference.removeEventListener('change', reset)
    }
  }, [])
  return (
    <span className="role">
      <span aria-hidden="true">
        {value}
        <b>_</b>
      </span>
      <span className="sr-only">{roles.join(', ')}</span>
    </span>
  )
}

type Theme = keyof typeof profile.portrait

function Hero({ open, theme }: { open: (tool: ToolMode) => void; theme: Theme }) {
  return (
    <section className="hero" id="home">
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <div className="hero-meta">
            <span className="availability">
              <span /> Open to opportunities
            </span>
            <span className="location">
              <MapPin size={14} /> Bhubaneswar, India
            </span>
          </div>
          <h1>
            Gyana Ranjan
            <br />
            <em>
              Mishra<span>.</span>
            </em>
          </h1>
          <p className="role-line">
            <span className="prompt-mark" aria-hidden="true">
              &gt;
            </span>
            <TypedRole />
          </p>
          <p className="hero-intro">
            I build machine learning tools that explain predictions, answer questions from documents, and
            give real-time feedback on movement.
          </p>
          <div className="button-row">
            <a className="btn primary" href="#projects">
              <FolderOpen size={18} /> View projects
            </a>
            <a className="btn secondary" href={profile.resume} download>
              <Download size={17} /> Download résumé
            </a>
          </div>
          <div className="hero-social">
            <a href={profile.github} target="_blank" rel="noreferrer">
              <Github /> GitHub
            </a>
            <span />
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              <Linkedin /> LinkedIn
            </a>
            <span />
            <button onClick={() => open('terminal')}>
              <SquareTerminal /> Terminal
            </button>
          </div>
        </div>
        <div className="portrait-wrap">
          <NeuralField />
          <div className="portrait-image">
            <img
              fetchPriority="high"
              src={profile.portrait[theme]}
              alt={profile.name}
              width="1200"
              height="1200"
            />
          </div>
          <div className="skill-orbit">
            <span className="orbit-badge badge-python">
              <img src="/images/skills/python.svg" alt="Python" />
            </span>
            <span className="orbit-badge badge-tensorflow">
              <img src="/images/skills/tensorflow.svg" alt="TensorFlow" />
            </span>
            <span className="orbit-badge badge-sql">
              <svg
                viewBox="0 0 36 44"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path d="M2 8v28a16 6 0 0 0 32 0V8" fill="#126bbb" fillOpacity=".38" />
                <ellipse cx="18" cy="8" rx="16" ry="6" />
                <path d="M2 17a16 6 0 0 0 32 0M2 26a16 6 0 0 0 32 0" />
              </svg>
              SQL
            </span>
            <span className="orbit-badge badge-powerbi">
              <svg viewBox="0 0 44 48" role="img" aria-label="Power BI">
                <rect x="22" y="1" width="17" height="46" rx="3" fill="#e3a00a" />
                <rect x="13" y="13" width="17" height="34" rx="3" fill="#fac61a" />
                <rect x="4" y="25" width="17" height="22" rx="3" fill="#ffe26b" />
              </svg>
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

function Projects({
  category,
  setCategory,
}: {
  category: string
  setCategory: (category: string) => void
}) {
  const visible = projects.filter((p) => category === filters[0] || category === p.category)
  return (
    <section id="projects" className="section wrap">
      <div className="section-title">
        <div>
          <p className="eyebrow">
            <i /> Project archive
          </p>
          <h2>
            Selected work<span>.</span>
          </h2>
        </div>
        <span className="count" aria-live="polite">
          <FolderOpen size={15} /> {visible.length} {visible.length === 1 ? 'project' : 'projects'}
        </span>
      </div>
      <div className="filters" aria-label="Filter projects">
        <SlidersHorizontal size={15} aria-hidden="true" />
        {filters.map((c) => (
          <button key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>
            {c === 'Machine Learning' ? 'AI / ML' : c}
          </button>
        ))}
      </div>
      <div className="cards">
        {visible.map((p) => (
          <motion.a
            initial={{ opacity: 0.85 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="project-card"
            key={p.slug}
            href={'#/project/' + p.slug}
          >
            <div className="card-art">
              <ProjectPreview project={p} />
              {p.slug === 'genesis' && (
                <span className="flag">
                  <Sparkles size={12} /> Flagship
                </span>
              )}
            </div>
            <div className="card-body">
              <div className="card-cat">{p.category}</div>
              <h3>{p.name}</h3>
              <p>{p.subtitle}</p>
              <div className="tag-row">
                {p.stack.slice(0, 3).map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </div>
          </motion.a>
        ))}
      </div>
    </section>
  )
}

function Background({ open }: { open: (tool: ToolMode) => void }) {
  return (
    <section id="about" className="section bordered">
      <div className="wrap about-grid">
        <div>
          <p className="eyebrow">
            <i /> About me
          </p>
          <h2>
            My background<span>.</span>
          </h2>
          <p className="lead">
            I’m a computer science student at Gandhi Institute of Excellent Technocrats in Bhubaneswar. I
            work with language models, computer vision, and the data pipelines behind them.
          </p>
          <ol className="education" aria-label="Education">
            <li>
              <BookOpen aria-hidden="true" />
              <div>
                <strong>Class 10 · Secondary Education</strong>
                <p>Chandra Sekhar Agrl. Nodal High School, Ganjam</p>
                <p>2019–2020 · 68.83%</p>
              </div>
            </li>
            <li>
              <School aria-hidden="true" />
              <div>
                <strong>Class 12 · Higher Secondary Education</strong>
                <p>Gyana Vikash Higher Secondary School, Berhampur</p>
                <p>CHSE Odisha · 2020–2022 · 70%</p>
              </div>
            </li>
            <li>
              <GraduationCap aria-hidden="true" />
              <div>
                <strong>B.Tech · Computer Science and Engineering</strong>
                <p>GIET, Bhubaneswar · 2023–2027 · CGPA 8.03/10</p>
              </div>
            </li>
          </ol>
          <div className="button-row">
            <button className="btn secondary" onClick={() => open('resume')}>
              <FileText size={16} /> Preview résumé
            </button>
            <button className="btn secondary" onClick={() => open('recruiter')}>
              <ContactRound size={16} /> Recruiter mode
            </button>
          </div>
        </div>
        <SkillList />
      </div>
    </section>
  )
}

function Career() {
  return (
    <section className="section wrap career-grid" id="journey">
      <div>
        <p className="eyebrow">
          <i /> Experience & education
        </p>
        <h2>
          My journey<span>.</span>
        </h2>
        <ol className="timeline">
          {journey.map(([year, title, place]) => (
            <motion.li
              key={title}
              initial={{ opacity: 0.5, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3 }}
            >
              <time>{year}</time>
              <div>
                <strong>{title}</strong>
                <p>{place}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
      <Recognition />
    </section>
  )
}

const getSlug = () => (location.hash.startsWith('#/project/') ? location.hash.slice(10) : null)
function App() {
  const [slug, setSlug] = useState(getSlug)
  const [category, setCategory] = useState(filters[0])
  const [active, setActive] = useState('home')
  const [menu, setMenu] = useState(false)
  const [mode, setMode] = useState<ToolMode | null>(null)
  useEffect(() => {
    if (!menu) return
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenu(false)
        document.querySelector<HTMLButtonElement>('.menu-btn')?.focus()
      }
    }
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.topbar')) setMenu(false)
    }
    window.addEventListener('keydown', dismiss)
    window.addEventListener('pointerdown', closeOutside)
    return () => {
      window.removeEventListener('keydown', dismiss)
      window.removeEventListener('pointerdown', closeOutside)
    }
  }, [menu])
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      return localStorage.getItem('grm-theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('grm-theme', theme)
    } catch {}
  }, [theme])
  const project = projects.find((p) => p.slug === slug)
  useEffect(() => {
    const sync = () => {
      setSlug(getSlug())
      setMode(null)
      setMenu(false)
      setActive(location.hash.slice(1) || 'home')
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    document.title = project
      ? project.name + ' — Gyana Ranjan Mishra'
      : 'Gyana Ranjan Mishra — AI/ML Engineer'
    if (slug) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = location.hash.slice(1)
    if (id)
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
    const onScroll = () => {
      let current = 'home'
      for (const item of navigation) {
        const key = item.toLowerCase()
        const el = document.getElementById(key)
        if (!el || el.getBoundingClientRect().top > 150) continue
        const paired = key === 'skills' || key === 'achievements'
        if (paired && window.innerWidth > 720 && location.hash !== '#' + key) continue
        current = key
      }
      if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = 'contact'
      setActive(current)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [slug, project])
  const open = (tool: ToolMode) => {
    setMenu(false)
    setMode(tool)
  }
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="topbar">
        <div className="wrap nav-row">
          <a href="#home" className="brand" aria-label={`${profile.name} home`}>
            <span className="brand-symbol">
              gm<span>.</span>
            </span>
            <span className="brand-text">{profile.name}</span>
          </a>
          <nav
            className={menu ? 'main-nav mobile-open' : 'main-nav'}
            aria-label="Main navigation"
            id="main-navigation"
          >
            {navigation.map((n) => (
              <a
                key={n}
                href={'#' + n.toLowerCase()}
                onClick={() => setMenu(false)}
                aria-current={!slug && active === n.toLowerCase() ? 'location' : undefined}
              >
                {n}
              </a>
            ))}
            <button onClick={() => open('recruiter')} className="mobile-recruiter">
              Recruiter mode
            </button>
          </nav>
          <div className="nav-actions">
            <button
              className="icon-button theme"
              aria-label={'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme'}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun /> : <Moon />}
            </button>
            <button className="ask-btn" aria-label="Ask XARVIS" onClick={() => open('xarvis')}>
              <AudioLines size={16} /> <span>Ask XARVIS</span>
            </button>
            <button
              className="menu-btn icon-button"
              aria-expanded={menu}
              aria-controls="main-navigation"
              aria-label={menu ? 'Close navigation' : 'Open navigation'}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {project ? (
        <ProjectDetail key={slug} project={project} />
      ) : slug ? (
        <main id="main" className="wrap detail">
          <h1>Project unavailable</h1>
          <a className="btn primary" href="#projects">
            Browse projects
          </a>
        </main>
      ) : (
        <main id="main">
          <Hero open={open} theme={theme} />
          <Background open={open} />
          <Projects category={category} setCategory={setCategory} />
          <Career />
          <Contact />
        </main>
      )}
      <footer className="wrap footer">
        <a href="#home" className="brand">
          <span className="brand-symbol small">
            gm<span>.</span>
          </span>{' '}
          {profile.name}
        </a>
        <div>
          <button onClick={() => open('recruiter')}>
            <BriefcaseBusiness /> Recruiter mode
          </button>
          <button onClick={() => open('terminal')}>
            <Code2 /> Terminal
          </button>
          <a href={profile.github} target="_blank" rel="noreferrer">
            GitHub <ExternalLink />
          </a>
        </div>
      </footer>
      {mode && (
        <Dialog title={toolTitles[mode]} close={() => setMode(null)}>
          <Tools mode={mode} close={() => setMode(null)} />
        </Dialog>
      )}
    </MotionConfig>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
