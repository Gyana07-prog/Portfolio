# Gyana Ranjan Mishra · Portfolio

A local React, TypeScript and Vite portfolio for Gyana’s AI/ML and data science work. It includes seven project case studies, interactive architecture diagrams, a Three.js portrait visualization, a local XARVIS assistant, a terminal, recruiter interview mode and a downloadable résumé.

## Run on this Windows computer

Double-click **portfolio.cmd** to start Vite and open the site in your default browser. Edits in `src` appear as you save. Press **Ctrl+C** in the server window to stop it.

From a PowerShell or VS Code terminal, run

```powershell
cd D:\Wallpaper\Portfolio
.\portfolio.cmd dev
```

Open the address Vite prints, usually **http://127.0.0.1:5173**.

| Command | Purpose |
| --- | --- |
| `.\portfolio.cmd shell` | Open a Command Prompt with this project's Node.js and npm active. Type `exit` to leave. |
| `.\portfolio.cmd test` | Check the project data and assets. |
| `.\portfolio.cmd build` | Type-check the app and regenerate `dist`. |
| `.\portfolio.cmd preview` | Serve the current production build, usually at **http://127.0.0.1:4173**. |
| `.\portfolio.cmd install` | Reinstall the locked dependencies from the local cache, fetching missing packages as needed. |

The Windows launcher uses the portable runtime in `env\node`. The installed packages are in `env\node_modules`. Windows links the top-level `node_modules` directory to that same folder. npm downloads go to `env\npm-cache`, global npm installs go to `env\global`, and temporary files go to `env\tmp`. Keep the project in its current location because the directory junction uses an absolute path.

## Develop from a fresh Git checkout

The runtime, package cache and dependencies stay local and are excluded from Git. On another machine, use Node.js 22.12 or newer with npm.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. To check the portfolio data, type-check the app and build production files, run:

```sh
npm test
npm run build
```

## Update content

- `src/data/profile.ts` contains the contact links, skills, achievements and career timeline.
- `src/data/projects.ts` contains the case studies, source repositories, published demo link and architecture stages.
- `src/features/Tools.tsx` supplies XARVIS, the terminal, recruiter view and résumé preview.
- `src/data/resume.ts` supplies public résumé facts for XARVIS alongside the portfolio data. Update these facts when replacing the PDF, then rebuild. The browser searches the curated text locally and does not parse the PDF at runtime.
- `src/visuals/` contains the portrait animation, project illustrations and the viewer for the seven GitDiagram exports in `src/diagrams/`.
- `src/components/ProjectPreview.tsx` maps the five screenshots in `public/images/projects/` to their case studies. SnapClass and Fitness Coach use illustrations. Add a PNG named after the project slug and a caption to enable a new preview.
- `src/features/ProjectDemo.tsx` contains the six interactive examples. They demonstrate individual features with sample inputs. The COVID dashboard uses historical counts aggregated from the project's CSV in `src/data/historical-cases.json`. Mental Health Predictor links to its hosted demo.
- `src/features/Recognition.tsx` supplies gallery icons and descriptions keyed by the folder names in `src/data/profile.ts`. See [certificate folders](src/certificates/README.md) to add images and PDFs inside the achievement popups.
- The homepage uses `public/images/Gyana-light.png` and `public/images/Gyana-dark.png` according to the selected theme. Replace the PDF in `public/resume/` at the same path to update the résumé.

## Local search and connected features

XARVIS matches typed questions to portfolio content in the browser. It combines curated answers with semantic search using a quantized copy of MinishLab's Potion-base-2M. Opening XARVIS or searching the JARVIS sample notes loads the model from `public/xarvis/`. The source and MIT license are in `LICENSE.txt` there. If the model cannot load, direct questions and terminal commands still work.

Voice input and read-aloud controls appear in supported browsers. The browser may use an external service to transcribe speech. Voice input requires microphone permission and localhost or HTTPS.

Each project case study fetches its latest repository statistics from the public GitHub API.

## Contact form

The form calls the [EmailJS send API](https://www.emailjs.com/docs/rest-api/send/) from the browser. It stays on the same page and keeps the visitor's details if sending fails. The separate email link opens the visitor's mail app.

1. Connect an email service in the [EmailJS dashboard](https://dashboard.emailjs.com/). Set `VITE_EMAILJS_SERVICE_ID=primary_service` to use the account’s default service, or specify a service ID from the same account as the public key.
2. Create a template with **To Email** fixed to `gyanranjanmishra04@gmail.com`, **From Email** set to the connected service's default address, **Reply To** set to `{{email}}` and **Subject** set to `{{subject}}`. Put `{{name}}`, `{{email}}` and `{{message}}` on separate lines in the body.
3. Fill in the three public values in `.env.local` at the project root. For a fresh checkout copy `.env.example` to `.env.local` first. Vite exposes these values to browsers. Never put a private key or password here.
4. Restart the dev server or reopen `Preview Portfolio.cmd` after changing settings. The Windows preview launcher rebuilds if the environment files are newer than the build. If the preview is already running, run `.\portfolio.cmd build` and reload the page. The form stays disabled until all three values are present.

## Deploy to Vercel

Import the repository, choose the Vite preset, use `npm run build` for the build command and `dist` for the output directory. Project detail links use hash routes and work on static hosting. Set the three EmailJS variables from `.env.example` in the deployment environment before building to enable the contact form.
