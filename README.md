# ResumeAI — AI Resume Scoring System

**Internship Project ID:** `AI-RP-002`  
**Domain:** Resume & Placement Solutions NLP  

ResumeAI is a full-stack TypeScript web application built with **React, TypeScript, Vite, Tailwind CSS, Recharts, Node.js, Express, NLP, and Machine Learning**. It parses uploaded resumes (`PDF`, `DOCX`, `TXT`), executes an 11-step NLP pipeline, computes transparent weighted resume scores, performs estimated ATS compatibility audits, runs a Random Forest quality classifier, tracks scoring history in JSON storage, and generates downloadable PDF & JSON reports.

---

## Key Features

- **Multi-Format Resume Upload & Preview**: Drag-and-drop or browse `.pdf`, `.docx`, and `.txt` files (up to 5 MB) with live extracted-text preview.
- **11-Step NLP Pipeline**: Lowercasing, special-character cleaning, tokenization (`natural`), stop-word removal, lemmatization (`compromise` + overrides), keyword extraction, and detection of skills, education, experience, projects, and certifications.
- **Feature Extraction**: Word count, section count, action verb count, quantifiable achievements, technical skills, ATS keywords, and section presence flags.
- **Weighted Scoring Engine**:
  - Content Quality – **30%**
  - Keyword Optimization – **20%**
  - Experience – **20%**
  - Formatting – **15%**
  - ATS Compatibility – **15%**
  - Grades: `A+` (90–100), `A` (80–89), `B+` (70–79), `B` (60–69), `C` (50–59), `D` (<50)
- **Machine Learning Module**: `RandomForestClassifier` (`ml-random-forest`) trained on a curated 60-sample synthetic benchmark dataset with stratified 80/20 evaluation metrics (accuracy, precision, recall, F1) — kept independent from the weighted score.
- **Estimated ATS Compatibility Checker**: Audits contact info, standard headings, skills, education, experience, keyword match, and formatting warnings with clear disclaimers.
- **Keyword Density & Industry Role Scoring**: Frequency & density charts plus role fit across 8 target roles (`Software Developer`, `Data Scientist`, `AI Engineer`, `Web Developer`, `Java Developer`, `Python Developer`, `UI/UX Designer`, `Business Analyst`).
- **History & Reports**: JSON persistence (`backend/src/data/history.json`), interactive Recharts dashboards, PDF report export (`jspdf`), JSON download, and Print view.

---

## Project Structure

```text
ai-resume-scoring-system/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Express request handlers
│   │   ├── data/             # Job role profiles, NLP dictionaries, synthetic ML training data
│   │   ├── routes/           # API routes (/api/resumes/*, /api/dashboard, /api/history, /api/roles)
│   │   ├── services/         # Scoring, ML classifier, ATS checker, keyword/industry analyzers, feedback, history
│   │   ├── types/            # Backend TypeScript interfaces
│   │   ├── utils/            # PDF/DOCX/TXT extraction and NLP processing
│   │   └── server.ts         # Express entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── src/
│   ├── assets/
│   ├── components/           # CircularProgress, ProgressBar, StatCard, FeatureCardsGrid, ReportActions
│   ├── hooks/                # AnalysisContext & state hook
│   ├── layouts/              # Responsive SaaS DashboardLayout
│   ├── pages/                # 8 routed pages (Home, Dashboard, Analyzer, Detailed Analysis, ATS, Keywords, History, About)
│   ├── services/             # Axios API client & jsPDF report generator
│   ├── types/                # Frontend TypeScript interfaces
│   ├── utils/                # Formatters & constants
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Installation & Setup

### 1. Install Dependencies

From the project root (`ai-resume-scoring-system`):

```bash
npm run install:all
```

Or install separately:

```bash
npm install
npm --prefix backend install
```

### 2. Environment Configuration (Optional)

Defaults work out of the box (`PORT=5000` for backend, Vite `/api` proxy on port `5173`). To customize:

- Copy `.env.example` to `.env`
- Copy `backend/.env.example` to `backend/.env`

### 3. Run in Development Mode

Run both frontend and backend concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend (http://localhost:5173)
npm run dev:frontend
```

### 4. TypeScript Build Verification

```bash
npm run build
```

---

## API Endpoints

- `GET /api/health` — Backend health check
- `GET /api/roles` — List supported target job roles
- `GET /api/dashboard` — Aggregated dashboard metrics and chart distributions
- `GET /api/history` — List analyzed resume summaries
- `GET /api/history/:id` — Fetch full analysis report by ID
- `DELETE /api/history/:id` — Delete a single history record
- `DELETE /api/history` — Clear all history records
- `POST /api/resumes/preview` — Extract and preview text from PDF/DOCX/TXT
- `POST /api/resumes/analyze` — Run complete NLP, ML, ATS, keyword, and scoring pipeline
