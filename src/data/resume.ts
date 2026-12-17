// Public facts from public/resume/gyana-ranjan-mishra.pdf and the About and Contact sections.
export const degree =
  'Gyana is pursuing a B.Tech in Computer Science and Engineering at Gandhi Institute of Excellent Technocrats (GIET), Bhubaneswar (2023–2027). His CGPA is 8.03/10.'

export const resumeStack: Record<string, string[]> = {
  jarvis: ['Python', 'Edge-TTS'],
  'fitness-coach': ['Python'],
  'smartphone-dataset': ['Matplotlib'],
  'covid-dashboard': ['Python'],
}

export const resumeSkills = [
  ['Machine learning methods', 'Supervised learning, unsupervised learning, model evaluation'],
  ['AI techniques', 'Transformers, prompt engineering, agentic AI'],
  ['Development environments', 'VS Code, Google Colab'],
  ['Core subjects', 'DSA, OOP, DBMS'],
]

export const placements = [
  ['thiranex', 'Data Science Intern at Thiranex (June–July 2026)'],
  ['codec', 'Artificial Intelligence Intern at Codec Technologies Pvt. Ltd. (July–August 2025)'],
  ['codtech', 'Machine Learning Intern at CODTECH IT Solutions Pvt. Ltd. (July–August 2025)'],
] as const

export const school = 'Class 10 · Chandra Sekhar Agrl. Nodal High School, Ganjam (2019–2020) · 68.83%'
export const higherSecondary =
  'Class 12 · Gyana Vikash Higher Secondary School, Berhampur (CHSE Odisha, 2020–2022) · 70%'
export const availability =
  'Gyana is looking for AI/ML, data science and software engineering opportunities. He is open to 2027 software engineering and AI roles in Bengaluru or remotely.'
export const training =
  'Gyana completed AI and machine learning training at CTTC, Bhubaneswar in 2025 and received the certificate in January 2026.'

export const credentials = [
  [
    /arcade|legend/,
    'Gyana reached the Google Cloud Arcade Legend milestone and earned Google Cloud rewards.',
  ],
  [
    /model fiesta|suravi|water quality|second (place|prize)/,
    'Gyana placed second at Model Fiesta, Suravi 2K26. His project used machine learning to predict water quality from sensor data.',
  ],
  [/cttc/, training],
  [/geodata|isro|iirs/, 'AI/ML for Geodata Analysis · ISRO / IIRS (2024)'],
  [/big data|san diego|ucsd/, 'Introduction to Big Data · UC San Diego via Coursera (2025)'],
  [/michigan/, 'Introduction to Data Science in Python · University of Michigan via Coursera (2024)'],
  [/ibm|skillsbuild/, 'Getting Started with Artificial Intelligence · IBM SkillsBuild (2025)'],
  [
    /deloitte|forage/,
    'Gyana completed the Deloitte Data Analytics Job Simulation through Forage in 2025, working on data analysis and forensic technology tasks.',
  ],
  [
    /introduction to generative ai|google generative/,
    'Introduction to Generative AI · Google Cloud via Coursera (2025)',
  ],
] as const
