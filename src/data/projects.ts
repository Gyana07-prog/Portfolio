export interface Project {
  slug: string
  name: string
  subtitle: string
  category: 'Generative AI' | 'Computer Vision' | 'Machine Learning' | 'Data Analytics'
  summary: string
  problem: string
  solution: string
  stages: { name: string; detail: string }[]
  features: string[]
  stack: string[]
  future: string
  repo: string
  demo?: string
}

export const projects: Project[] = [
  {
    slug: 'genesis',
    name: 'GENESIS',
    subtitle: 'Autonomous AI Data Scientist',
    category: 'Machine Learning',
    summary:
      'A local data science workspace that takes a raw dataset through cleaning, model training, independent checks and explainable results.',
    problem:
      'A model score tells only part of the story. An analyst also needs to trace cleaning decisions, check whether training data leaked into evaluation and explain what drove a prediction.',
    solution:
      'GENESIS connects those steps in a React dashboard backed by FastAPI. Versioned datasets let analysts revisit earlier decisions, and a reviewer checks proposed findings against computed metrics.',
    stages: [
      {
        name: 'Ingest',
        detail: 'File uploads and read-only SQL imports become versioned datasets with a quality score.',
      },
      {
        name: 'Prepare',
        detail: 'The analyst previews cleaning operations and can restore a previous dataset version.',
      },
      {
        name: 'Train',
        detail:
          'The pipeline splits data before fitting transformations, tunes models with Optuna and compares them with a baseline.',
      },
      {
        name: 'Verify',
        detail:
          'Checks flag suspicious overlap and overfitting. SHAP explains predictions, and drift checks compare new data with the reference distribution.',
      },
    ],
    features: [
      'Reversible data cleaning',
      'Baseline and leakage checks',
      'SHAP explanations and what-if analysis',
      'HTML, PDF and Excel reports',
    ],
    stack: ['FastAPI', 'React', 'LangGraph', 'XGBoost', 'Optuna', 'SHAP'],
    future:
      'One extension would be a side-by-side report that traces how a single cleaning decision changes evaluation metrics.',
    repo: 'https://github.com/Gyana07-prog/GENESIS-Autonomous-AI-Data-Scientist',
  },
  {
    slug: 'jarvis',
    name: 'JARVIS',
    subtitle: 'Intelligent AI Assistant',
    category: 'Generative AI',
    summary:
      'A multimodal assistant that combines personal document retrieval, live web search and streamed voice responses.',
    problem:
      'A personal assistant needs different evidence for different questions. A saved preference belongs in local memory, while a question about current events calls for a fresh search.',
    solution:
      'JARVIS routes requests between a general chat mode and a Tavily search mode. Its FastAPI backend retrieves relevant personal notes from FAISS and streams the answer to the browser.',
    stages: [
      {
        name: 'Listen',
        detail: 'The browser accepts text or speech and can attach a photo for visual analysis.',
      },
      {
        name: 'Route',
        detail: 'A mode selector lets the user choose general chat, web search or automatic routing.',
      },
      {
        name: 'Retrieve',
        detail: 'The assistant looks up local notes in FAISS or queries Tavily for current web context.',
      },
      {
        name: 'Respond',
        detail:
          'Groq supplies the streamed response, with optional speech playback and session history saved to disk.',
      },
    ],
    features: [
      'Three conversation modes',
      'Persistent personal memory',
      'Image analysis and generation',
      'Speech input and playback',
    ],
    stack: ['FastAPI', 'LangChain', 'Groq', 'FAISS', 'Tavily'],
    future:
      'A possible next step is to show the retrieved passages beside an answer so users can inspect its context.',
    repo: 'https://github.com/Gyana07-prog/Jarvis-Intelligent-AI-Assistant',
  },
  {
    slug: 'snapclass',
    name: 'SnapClass',
    subtitle: 'Intelligent Attendance System',
    category: 'Computer Vision',
    summary:
      'A classroom attendance app with photo and voice matching, subject enrollment and separate student and teacher views.',
    problem:
      'Teachers need a practical way to capture attendance across groups and keep the session records available to enrolled students.',
    solution:
      'SnapClass combines two recognition pipelines with a shared subject register. Teachers can process classroom photos or recorded voices, then review the attendance records.',
    stages: [
      {
        name: 'Enroll',
        detail: 'Students create a profile and join a subject through a code or QR link.',
      },
      {
        name: 'Encode',
        detail:
          'dlib produces face embeddings from photos. Resemblyzer produces voice embeddings from audio.',
      },
      {
        name: 'Match',
        detail:
          'A support vector machine classifies faces, while cosine similarity matches voice samples.',
      },
      {
        name: 'Record',
        detail: 'Supabase stores the attendance data for teacher reviews and student subject summaries.',
      },
    ],
    features: [
      'Batch classroom photos',
      'Multiple-speaker audio processing',
      'QR subject enrollment',
      'Subject-level attendance summaries',
    ],
    stack: ['Streamlit', 'dlib', 'Scikit-learn', 'Resemblyzer', 'Supabase'],
    future:
      'A useful extension would give teachers a review queue for uncertain matches before recording attendance.',
    repo: 'https://github.com/Gyana07-prog/intelligent-ai-attendance-system',
  },
  {
    slug: 'fitness-coach',
    name: 'Real-Time Fitness Coach',
    subtitle: 'Webcam Pose Analysis',
    category: 'Computer Vision',
    summary:
      'A webcam coach that follows joint movement, counts repetitions and turns exercise-specific form cues into spoken feedback.',
    problem:
      'Counting reps is straightforward until movement becomes partial or posture changes. Each exercise needs its own definition of a completed repetition.',
    solution:
      'Five exercise detectors track joint angles across webcam frames. Each detector updates its rep counter as the movement crosses its thresholds and passes form cues to a voice service.',
    stages: [
      { name: 'Capture', detail: 'WebRTC carries the webcam feed into a Streamlit session.' },
      { name: 'Track', detail: 'MediaPipe locates 33 body landmarks in the incoming frames.' },
      {
        name: 'Count',
        detail:
          'Exercise-specific detectors calculate joint angles and track transitions between movement phases.',
      },
      {
        name: 'Coach',
        detail:
          'Groq phrases feedback for audio playback through Google Text-to-Speech, and SQLite stores workout history.',
      },
    ],
    features: [
      'Five exercise detectors',
      'Automatic rep and set counts',
      'Live joint-angle readouts',
      'Spoken feedback and workout history',
    ],
    stack: ['MediaPipe', 'OpenCV', 'Streamlit', 'Groq', 'SQLite'],
    future:
      'A calibration step could adapt movement thresholds to a person’s range of motion and camera position.',
    repo: 'https://github.com/Gyana07-prog/Realtime-Fitness-Coach-AI-Trainer',
  },
  {
    slug: 'mental-health-predictor',
    name: 'Mental Health Predictor AI',
    subtitle: 'Student Lifestyle Regression',
    category: 'Machine Learning',
    summary:
      'An educational regression project that estimates a dataset-defined score from student lifestyle and social media inputs.',
    problem:
      'A notebook can explore relationships in a student survey, but it takes a consistent preprocessing pipeline to apply the trained model to new inputs.',
    solution:
      'A scikit-learn pipeline processes the survey fields and fits a Random Forest regressor. A FastAPI endpoint serves the fitted pipeline to a browser form for exploring the model’s output.',
    stages: [
      {
        name: 'Explore',
        detail: 'A Jupyter notebook examines the student lifestyle dataset and prepares the features.',
      },
      { name: 'Fit', detail: 'RandomizedSearchCV tunes the Random Forest regression model.' },
      { name: 'Serve', detail: 'FastAPI loads the saved pipeline and accepts validated survey inputs.' },
      {
        name: 'Display',
        detail:
          'The browser presents the predicted survey score in a circular visualization for educational exploration.',
      },
    ],
    features: [
      'Notebook-to-API workflow',
      'Tuned Random Forest regression',
      'Validated browser form',
      'Interactive score visualization',
    ],
    stack: ['Scikit-learn', 'FastAPI', 'Pandas', 'Jupyter'],
    future:
      'A model card could document prediction errors across groups and the limits of using survey data.',
    repo: 'https://github.com/Gyana07-prog/Mental-Health-Predictor-AI',
    demo: 'https://mental-health-predictor-ai-1-qeem.onrender.com/',
  },
  {
    slug: 'covid-dashboard',
    name: 'COVID-19 Interactive Dashboard',
    subtitle: 'State-Level Data Explorer',
    category: 'Data Analytics',
    summary:
      'An interactive dashboard for exploring recorded COVID-19 case counts across Indian states and patient status groups.',
    problem:
      'A national total hides differences between states. Comparing hospitalized, recovered and deceased cases requires a consistent way to group the underlying records.',
    solution:
      'A Python Dash application aggregates the repository’s historical CSV files and links a status selector to a Plotly state comparison chart.',
    stages: [
      { name: 'Load', detail: 'Pandas reads the bundled Indian COVID-19 datasets.' },
      {
        name: 'Aggregate',
        detail:
          'State-level totals and patient status groups provide the inputs for summary cards and charts.',
      },
      {
        name: 'Filter',
        detail: 'A Dash callback updates the state comparison for the selected patient status.',
      },
      {
        name: 'Compare',
        detail:
          'Visitors inspect state values in the interactive bar chart alongside the overall totals.',
      },
    ],
    features: [
      'Four case summary cards',
      'State-by-state comparison',
      'Patient status filter',
      'Separate Gapminder explorer',
    ],
    stack: ['Dash', 'Plotly', 'Pandas', 'Bootstrap'],
    future: 'A date-range selector could let visitors compare states over the same period.',
    repo: 'https://github.com/Gyana07-prog/Corona-virus-Covid-19-Dashboard-on-Dash',
  },
  {
    slug: 'smartphone-dataset',
    name: 'Smartphone Dataset Cleaning',
    subtitle: 'Specification Data Wrangling',
    category: 'Data Analytics',
    summary:
      'A reproducible notebook that transforms 1,020 raw phone listings into 980 comparable records with 31 structured fields.',
    problem:
      'Phone specifications combine several facts in one cell. A display string can contain size, resolution and refresh rate, making comparisons across devices difficult.',
    solution:
      'A staged notebook documents quality and formatting issues, normalizes values such as prices and extracts individual hardware attributes. Intermediate CSVs preserve the output of each step.',
    stages: [
      {
        name: 'Audit',
        detail:
          'The source table contains 11 columns. The project documents 20 quality issues and seven structural issues.',
      },
      {
        name: 'Normalize',
        detail: 'The notebook cleans price strings, standardizes values and corrects misplaced records.',
      },
      {
        name: 'Extract',
        detail:
          'Combined specifications become separate fields for storage, processor, connectivity, cameras and displays.',
      },
      {
        name: 'Export',
        detail:
          'Five intermediate CSV outputs show how the source data becomes the final 980-row table.',
      },
    ],
    features: [
      'Documented data-quality audit',
      'Hardware attribute extraction',
      'Five staged CSV exports',
      '31 analysis-ready fields',
    ],
    stack: ['Python', 'Pandas', 'NumPy', 'Jupyter'],
    future:
      'Schema validation could flag unexpected formats whenever a fresh batch of listings arrives.',
    repo: 'https://github.com/Gyana07-prog/Data-Cleaning-on-Smartphone-Dataset',
  },
]
