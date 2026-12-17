import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Download, FileText, Send, Terminal as TerminalIcon } from 'lucide-react'
import { journey, profile, skills } from '../data/profile'
import {
  availability,
  credentials,
  degree as education,
  higherSecondary,
  placements,
  resumeSkills,
  resumeStack,
  school,
  training,
} from '../data/resume'
import { projects, type Project } from '../data/projects'
import { Voice } from './Voice'
import { loadSearch } from './semanticSearch'
import './tools.css'

export type ToolMode = 'xarvis' | 'terminal' | 'recruiter' | 'resume'
type Link = { label: string; href: string; download?: boolean }
type Answer = { text: string; links?: Link[]; context?: Project }
type Exchange = { question: string; answer: Answer }

const caseLink = (project: Project): Link => ({ label: project.name, href: '#/project/' + project.slug })
const resumeLink = { label: 'Download résumé', href: profile.resume, download: true }
const contactLinks = [
  { label: 'Email Gyana', href: 'mailto:' + profile.email },
  { label: 'LinkedIn', href: profile.linkedin },
  { label: 'GitHub', href: profile.github },
]
const skillGroups = [...skills, ...resumeSkills]
const stackFor = (p: Project) => [...p.stack, ...(resumeStack[p.slug] ?? [])]
const introduction =
  profile.name +
  ' is a computer science student based in Bhubaneswar, Odisha, India. He builds AI applications with Python, including JARVIS for voice and document questions and a fitness coach that tracks movement using a webcam. ' +
  availability
const featured = projects[0]
const prompts = [
  'Summarize Gyana’s résumé',
  'What experience does Gyana have?',
  'Show me computer vision projects',
]
const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
const contains = (query: string, value: string) =>
  (' ' + query + ' ').includes(' ' + normalize(value) + ' ')

function projectAnswer(project: Project, query: string): Answer {
  const answer: Answer = { text: project.summary, links: [caseLink(project)], context: project }
  if (/architect|\bwork(s|flow)?\b|pipeline|stages|how (was|is|does)|built it/.test(query)) {
    answer.text = project.stages.map((stage) => stage.name + ' — ' + stage.detail).join('\n')
  } else if (/stack|technolog|tools|built with|framework|language/.test(query)) {
    answer.text = project.name + ' uses ' + stackFor(project).join(', ') + '.'
  } else if (/feature|capabilit|what can/.test(query)) {
    answer.text = project.features.join('\n')
  } else if (/problem|challenge|solv/.test(query)) {
    answer.text = project.problem + '\n\n' + project.solution
  } else if (/future|improv|next step/.test(query)) {
    answer.text = project.future
  } else if (/demo|try it|live|try the/.test(query)) {
    answer.text = project.demo
      ? 'You can try the hosted ' + project.name + ' demo.'
      : 'Open the ' + project.name + ' case study and select “Try example” for a browser walkthrough.'
    answer.links = [
      { label: project.demo ? 'Open demo' : 'Open repository', href: project.demo || project.repo },
      caseLink(project),
    ]
  } else if (/repo|source|github|code/.test(query)) {
    answer.links = [{ label: 'GitHub repository', href: project.repo }, caseLink(project)]
  } else if (/tell me more|detail|explain/.test(query)) {
    answer.text = project.solution
  }
  return answer
}

function respond(input: string, previous?: Project): Answer {
  const q = normalize(input)
    .replace(/^(hey |hi |hello )?xj?arvis /, '')
    .replace(/\bj a r v i s\b|\bai voice assistant\b/g, 'jarvis')
  const resume = /\b(resume|cv|curriculum vitae)\b/.test(q)
  if (/\b(age|dob|born|parents|siblings|hobbies|favou?rite)\b|how old/.test(q))
    return { ...unknownAnswer }
  if (
    /salary|ctc\b|date of birth|birthday|home address|password|private key|api key|religion|marital status/.test(
      q,
    )
  )
    return {
      text: 'I don’t have that information to share. You can ask Gyana directly.',
      links: [contactLinks[0]],
    }
  if (/xjarvis|xarvis|what can you do|who are you/.test(q) && !/gyana/.test(q))
    return {
      text: 'I’m XARVIS, Gyana’s portfolio guide. I answer questions about his résumé, experience, skills and projects.',
    }
  if (resume && /projects?/.test(q) && !projects.some((p) => contains(q, p.slug.split('-')[0]))) {
    const listed = projects.filter((p) => Object.hasOwn(resumeStack, p.slug))
    return {
      text:
        'Gyana’s résumé lists four projects.\n\n' +
        listed.map((p) => p.name + ' — ' + p.summary).join('\n\n'),
      links: [...listed.map(caseLink), resumeLink],
    }
  }
  const credential = credentials.find(([pattern]) => pattern.test(q))
  if (credential) return { text: credential[1], links: [resumeLink] }
  if (/certif|achieve|award|competition|\b(win|won|prizes?|coursera|google cloud)\b/.test(q)) {
    const filter = /google cloud/.test(q)
      ? /Google Cloud/
      : /coursera/.test(q)
        ? /Coursera/
        : /award|competition|won|prize/.test(q)
          ? /Legend|Fiesta/
          : /./
    const matches = credentials.filter(([, text]) => filter.test(text))
    return { text: matches.map(([, text]) => text).join('\n\n'), links: [resumeLink] }
  }
  const employer = placements.find(([name]) => contains(q, name))
  if (employer) {
    const detail = /responsibilit|what did|tasks|duties|accomplish/.test(q)
      ? ' His résumé lists the position and dates but doesn’t describe his day-to-day work.'
      : ''
    return { text: employer[1] + '.' + detail, links: [resumeLink, contactLinks[0]] }
  }
  const tenth = /\b(10|10th|tenth|matriculation|ssc|high school)\b/.test(q)
  const twelfth = /\b(12|12th|twelfth|chse|higher secondary|hsc|intermediate)\b/.test(q)
  if (tenth || twelfth)
    return { text: [tenth && school, twelfth && higherSecondary].filter(Boolean).join('\n') }
  const named = projects.filter((p) =>
    [p.slug, p.name, p.slug.split('-')[0]].some((n) => contains(q, n)),
  )
  if (named.length > 1)
    return {
      text: named.map((p) => p.name + ' — ' + p.summary).join('\n\n'),
      links: named.map(caseLink),
    }
  if (named[0]) return projectAnswer(named[0], q)
  if (/flagship|strongest|best project|start with|recommend.*project|proudest/.test(q)) {
    return {
      ...projectAnswer(featured, ''),
      text:
        'Start with ' +
        featured.name +
        '. ' +
        featured.summary +
        ' Its case study shows how the system evaluates models and explains their predictions.',
    }
  }
  if (/why.*hire|good fit|strengths|stand out/.test(q))
    return {
      text: 'Gyana has completed three internships in AI, machine learning and data science. His projects show how he applies these skills. GENESIS checks models for data leakage, JARVIS answers questions about documents and his fitness coach gives real-time feedback on exercise form.',
      links: [caseLink(featured), resumeLink, contactLinks[0]],
    }
  if (
    /available|availability|opportunit|looking for|seeking|objective|career goal|remote|bengaluru|bangalore|roles?\b|job interest/.test(
      q,
    ) &&
    !/intern/.test(q)
  )
    return { text: availability, links: [contactLinks[0], resumeLink] }
  if (
    /location|based in|where.*(live|based|from|located)|city/.test(q) &&
    !/graduat|stud|degree|school|college/.test(q)
  )
    return { text: 'Gyana’s résumé lists Bhubaneswar, Odisha, India.' }
  if (/email|contact|reach|linkedin|hire|connect|phone|mobile number|get in touch/.test(q))
    return { text: 'You can reach Gyana at ' + profile.email + '.', links: contactLinks }
  if (/cgpa|gpa|degree|college|university|graduat|giet|b tech|btech/.test(q)) return { text: education }
  if (
    /education|school|marks|percentage|academic|qualification|stud(y|ies|ied)/.test(q) &&
    !/case stud/.test(q)
  )
    return { text: [school, higherSecondary, education].join('\n\n'), links: [resumeLink] }
  if (
    /intern|work experience|professional experience|journey|where.*work|companies|employ|past work/.test(
      q,
    ) ||
    (/experience|worked/.test(q) && !/experience (with|in)|worked (with|on)/.test(q))
  )
    return {
      text:
        'Gyana completed three internships.\n' +
        placements.map(([, role]) => role).join('\n') +
        '\n\n' +
        training,
      links: [resumeLink],
    }
  if (/training/.test(q)) return { text: training, links: [resumeLink] }
  if (/programming languages?|coding languages?/.test(q))
    return { text: 'Gyana lists ' + skills[0][1] + ' as his programming languages.' }
  if (
    /skills?|expertise|core subjects|tech stack/.test(q) &&
    !/project|\bits?\b/.test(q) &&
    !(previous && q === 'tech stack')
  )
    return {
      text: skillGroups.map(([area, values]) => area + ' · ' + values).join('\n'),
      links: [resumeLink],
    }
  if (resume)
    return {
      text: introduction + '\n\n' + education + '\n\n' + placements.map(([, role]) => role).join('\n'),
      links: [resumeLink],
    }
  if (
    previous &&
    /\b(it|its|that project|this project|architecture|pipeline|features|source|demo|tell me more|stack)\b/.test(
      q,
    ) &&
    !/projects|portfolio|gyana|other/.test(q)
  )
    return projectAnswer(previous, q)
  if (
    /about gyana|about him|who is (gyana|he)|introduce|background|bio\b|what does (gyana|he) do|tell me about yourself|^(hi|hello|hey|gyana|gyana ranjan mishra|profile)$/.test(
      q,
    ) &&
    !/project|github/.test(q)
  )
    return {
      text: introduction,
      links: [caseLink(featured), resumeLink],
    }
  if (/demo|try a project/.test(q))
    return {
      text: 'Mental Health Predictor AI has a live demo. Each other case study has a “Try example” button.',
      links: projects.map((p) =>
        p.demo ? { label: 'Live demo · ' + p.name, href: p.demo } : caseLink(p),
      ),
    }
  const domain = /computer vision|pose|face recognition|attendance/.test(q)
    ? 'Computer Vision'
    : /generative|\brag\b|llm|language model/.test(q)
      ? 'Generative AI'
      : /machine learning|\bml\b|regression/.test(q)
        ? 'Machine Learning'
        : /analytics|visualization|cleaning/.test(q)
          ? 'Data Analytics'
          : undefined
  const relevant = projects.filter(
    (p) => p.category === domain || stackFor(p).some((tech) => contains(q, tech)),
  )
  if (relevant.length)
    return {
      text: relevant.map((p) => p.name + ' — ' + p.summary).join('\n\n'),
      links: relevant.map(caseLink),
      context: relevant.length === 1 ? relevant[0] : undefined,
    }
  const group = skillGroups.find(([, values]) => values.split(', ').some((skill) => contains(q, skill)))
  if (group) return { text: group.join(' · '), links: [resumeLink] }
  if (/skill|stack|programming|technolog|language|tool/.test(q))
    return { text: skillGroups.map(([area, values]) => area + ' · ' + values).join('\n') }
  if (/projects|portfolio|built|case stud|examples/.test(q)) return allProjects
  if (/repo|github/.test(q))
    return { text: 'Explore Gyana’s public repositories on GitHub.', links: [contactLinks[2]] }
  return unknownAnswer
}

const allProjects: Answer = {
  text:
    'Gyana’s portfolio includes ' +
    projects.length +
    ' projects covering machine learning, generative AI, computer vision and data analytics. Choose a case study for its architecture and source code.',
  links: projects.map(caseLink),
}
const unknownAnswer = {
  text: 'I couldn’t find that in Gyana’s résumé or portfolio. Try asking about his internships, education, projects or skills.',
}

async function assistantReply(question: string, previous?: Project) {
  const direct = respond(question, previous)
  if (direct === allProjects && /all projects|how many|portfolio|list.*projects/i.test(question))
    return direct
  if (direct !== unknownAnswer && direct !== allProjects) return direct
  try {
    const { findTopic } = await loadSearch()
    const match = findTopic(question)
    if (match) {
      if (credentials.some(([, text]) => text === match)) return { text: match, links: [resumeLink] }
      const project = projects.find((p) => p.slug === match)
      if (project) {
        const answer = projectAnswer(project, normalize(question))
        if (answer.text === project.summary) answer.text = project.name + ' — ' + project.summary
        return answer
      }
      return respond(match)
    }
  } catch {
    // Explicit questions and terminal commands work even if model files are unavailable.
  }
  return direct
}

function ActionLinks({ links, close }: { links?: Link[]; close: () => void }) {
  if (!links?.length) return null
  return (
    <div className="tool-links">
      {links.map((link) => {
        const external = link.href.startsWith('https://')
        return (
          <a
            key={link.href}
            href={link.href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer' : undefined}
            download={link.download}
            onClick={link.href.startsWith('#/') ? close : undefined}
          >
            {link.label}
          </a>
        )
      })}
    </div>
  )
}

function History({
  entries,
  terminal,
  close,
}: {
  entries: Exchange[]
  terminal?: boolean
  close: () => void
}) {
  const log = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [entries])
  return (
    <div
      className="tool-history"
      ref={log}
      role="log"
      aria-live="polite"
      aria-label={terminal ? 'Terminal output' : 'Conversation'}
    >
      {entries.map(({ question, answer }, index) => (
        <div className="tool-exchange" key={index}>
          <div className="tool-question">
            {terminal ? '$ ' : ''}
            {question}
          </div>
          <div className="tool-answer">{answer.text}</div>
          <ActionLinks links={answer.links} close={close} />
        </div>
      ))}
    </div>
  )
}

const commands: Record<string, () => Answer> = {
  help: () => ({
    text: 'whoami  ·  education  ·  skills  ·  experience  ·  projects  ·  project <name>  ·  resume  ·  contact  ·  github  ·  clear',
  }),
  whoami: () => respond('Who is Gyana?'),
  skills: () => respond('skills'),
  education: () => respond('education'),
  experience: () => respond('internships'),
  projects: () => ({
    text: projects.map((p) => p.slug + '  ·  ' + p.subtitle).join('\n'),
    links: projects.map(caseLink),
  }),
  resume: () => respond('resume'),
  contact: () => respond('contact'),
  github: () => respond('github'),
}

function runCommand(value: string): Answer {
  const [command, ...args] = value.trim().toLowerCase().split(/\s+/)
  if (command === 'project') {
    const p = projects.find((item) =>
      [item.slug, item.name].some((name) => normalize(name) === normalize(args.join(' '))),
    )
    return p
      ? projectAnswer(p, '')
      : { text: 'Use project <name>. Run projects to list the available names.' }
  }
  return Object.hasOwn(commands, command)
    ? commands[command]()
    : { text: 'Unknown command. Type help to see the available commands.' }
}

function ConsoleTool({ terminal = false, close }: { terminal?: boolean; close: () => void }) {
  const [input, setInput] = useState('')
  const [entries, setEntries] = useState<Exchange[]>([])
  const [commandIndex, setCommandIndex] = useState(-1)
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const running = useRef(false)
  useEffect(() => {
    if (!terminal) void loadSearch().catch(() => {})
  }, [terminal])
  const submit = async (value: string) => {
    const question = value.trim()
    if (!question || running.current) return
    setInput('')
    setCommandIndex(-1)
    inputRef.current?.focus()
    if (terminal && question.toLowerCase() === 'clear') setEntries([])
    else {
      running.current = true
      setBusy(true)
      try {
        const answer = terminal
          ? runCommand(question)
          : await assistantReply(question, entries.at(-1)?.answer.context)
        setEntries((old) => [...old, { question, answer }])
      } finally {
        running.current = false
        setBusy(false)
      }
    }
  }
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit(input)
  }
  return (
    <div className={'portfolio-tool tool-console' + (terminal ? ' is-terminal' : '')}>
      <p className="tool-intro">
        {terminal
          ? 'Explore the portfolio from the command line. Type help to see every command.'
          : 'Ask about Gyana’s résumé, projects or experience. XARVIS searches on your device.'}
      </p>
      <div className="tool-suggestions">
        {(terminal ? ['help', 'projects', 'skills', 'resume'] : prompts).map((p) => (
          <button key={p} disabled={busy} onClick={() => submit(p)}>
            {p}
          </button>
        ))}
      </div>
      <History entries={entries} terminal={terminal} close={close} />
      {!terminal && <Voice submit={submit} answer={entries.at(-1)?.answer} busy={busy} />}
      <form onSubmit={onSubmit} className="tool-input">
        {terminal && <TerminalIcon aria-hidden="true" size={18} />}
        <input
          ref={inputRef}
          value={input}
          maxLength={500}
          autoComplete="off"
          spellCheck={!terminal}
          aria-label={terminal ? 'Terminal command' : 'Question for XARVIS'}
          placeholder={terminal ? 'Enter a command…' : 'Ask XARVIS a question…'}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (!terminal || !entries.length || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
            e.preventDefault()
            const next =
              e.key === 'ArrowUp'
                ? Math.min(commandIndex + 1, entries.length - 1)
                : Math.max(-1, commandIndex - 1)
            setCommandIndex(next)
            setInput(next < 0 ? '' : entries[entries.length - 1 - next].question)
          }}
        />
        <button
          type="submit"
          aria-label={terminal ? 'Run command' : 'Send question'}
          disabled={busy || !input.trim()}
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}

const interview = [
  { question: 'How does GENESIS check its models?', answer: projectAnswer(featured, 'architecture') },
  { question: 'Where has Gyana worked?', answer: respond('internships') },
  { question: 'Which projects use computer vision?', answer: respond('computer vision projects') },
]

function Recruiter({ close }: { close: () => void }) {
  const [active, setActive] = useState<number | null>(null)
  return (
    <div className="portfolio-tool tool-recruiter">
      <div className="tool-profile">
        <span>Gyana Ranjan Mishra</span>
        <p>AI/ML Engineer · Data Scientist · Python Developer</p>
      </div>
      <p className="tool-intro">{education}</p>
      <div className="tool-highlights">
        <div>
          <h3>Selected work</h3>
          <ActionLinks links={projects.slice(0, 3).map(caseLink)} close={close} />
        </div>
        <div>
          <h3>Experience</h3>
          <ul>
            {journey
              .filter(([, role]) => role.includes('Intern'))
              .map(([year, role, org]) => (
                <li key={org}>
                  {role} · {org} · {year}
                </li>
              ))}
          </ul>
        </div>
      </div>
      <h3>Interview mode</h3>
      <div className="tool-interview">
        {interview.map(({ question, answer }, i) => (
          <div key={question}>
            <button
              aria-expanded={active === i}
              aria-controls={'interview-' + i}
              onClick={() => setActive(active === i ? null : i)}
            >
              {question}
              <span aria-hidden="true">{active === i ? '−' : '+'}</span>
            </button>
            <div id={'interview-' + i} hidden={active !== i}>
              <p className="tool-answer">{answer.text}</p>
              <ActionLinks links={answer.links} close={close} />
            </div>
          </div>
        ))}
      </div>
      <ActionLinks links={[resumeLink, contactLinks[0], contactLinks[1]]} close={close} />
    </div>
  )
}

export function Tools({ mode, close }: { mode: ToolMode; close: () => void }) {
  if (mode === 'recruiter') return <Recruiter close={close} />
  if (mode === 'resume')
    return (
      <div className="portfolio-tool tool-resume">
        <div className="tool-resume-actions">
          <a href={profile.resume} download>
            <Download size={16} />
            Download PDF
          </a>
          <a href={profile.resume} target="_blank" rel="noreferrer">
            <FileText size={16} />
            Open PDF
          </a>
        </div>
        <object
          data={profile.resume + '#toolbar=0&view=FitH'}
          type="application/pdf"
          aria-label="Gyana Ranjan Mishra’s résumé"
        >
          <p>Your browser can open the résumé in a separate tab using the Open PDF link.</p>
        </object>
      </div>
    )
  return <ConsoleTool key={mode} terminal={mode === 'terminal'} close={close} />
}
