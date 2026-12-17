import {
  AudioLines,
  BadgeCheck,
  BicepsFlexed,
  Brush,
  Camera,
  ChartColumn,
  ChartNoAxesCombined,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileDown,
  FileSpreadsheet,
  FileUp,
  Filter,
  Gauge,
  Layers,
  ListChecks,
  MessageCircle,
  Mic,
  MoveRight,
  ScanFace,
  ScanLine,
  Search,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Split,
  UserPlus,
  Volume2,
  type LucideIcon,
} from 'lucide-react'
import type { Project } from '../data/projects'

type Step = [LucideIcon, string]

const flows: Record<string, Step[]> = {
  genesis: [
    [FileUp, 'Upload data'],
    [Brush, 'Clean'],
    [Layers, 'Train'],
    [ChartColumn, 'Evaluate'],
    [Sparkles, 'Explain'],
  ],
  jarvis: [
    [Mic, 'Ask a question'],
    [Split, 'Choose mode'],
    [Search, 'Find context'],
    [MessageCircle, 'Build answer'],
    [Volume2, 'Read or listen'],
  ],
  snapclass: [
    [UserPlus, 'Enroll students'],
    [AudioLines, 'Photo or voice'],
    [ScanFace, 'Match students'],
    [ClipboardCheck, 'Log attendance'],
    [ListChecks, 'Review records'],
  ],
  'fitness-coach': [
    [Camera, 'Start camera'],
    [ScanLine, 'Track pose'],
    [BicepsFlexed, 'Count reps'],
    [Volume2, 'Hear feedback'],
    [ChartNoAxesCombined, 'View progress'],
  ],
  'mental-health-predictor': [
    [ClipboardList, 'Fill in survey'],
    [BadgeCheck, 'Check answers'],
    [SlidersHorizontal, 'Prepare data'],
    [Layers, 'Run model'],
    [Gauge, 'View score'],
  ],
  'covid-dashboard': [
    [FileSpreadsheet, 'Load records'],
    [Database, 'Group by state'],
    [Filter, 'Filter by status'],
    [ChartColumn, 'Compare states'],
    [ClipboardList, 'Review totals'],
  ],
  'smartphone-dataset': [
    [Smartphone, 'Load listings'],
    [Search, 'Find errors'],
    [Brush, 'Clean values'],
    [Split, 'Separate specs'],
    [FileDown, 'Export CSV'],
  ],
}

export function ArchitectureOverview({ project }: { project: Project }) {
  const steps = flows[project.slug] ?? project.stages.map<Step>((stage) => [Layers, stage.name])
  return (
    <ol className="architecture-flow" aria-label={project.name + ' workflow'}>
      {steps.map(([Icon, label], index) => (
        <li key={label}>
          <div className="flow-step">
            <Icon aria-hidden="true" strokeWidth={1.65} />
            <span>{label}</span>
          </div>
          {index < steps.length - 1 && <MoveRight className="flow-arrow" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  )
}
