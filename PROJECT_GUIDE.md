> Original project guide retained for reference. Historical claims and local artifact references have not been independently verified.

# Career Compass — Comprehensive Product & Technical Documentation

> **Role & Perspective**: Alex (Senior Product Manager)  
> **Product Lifecycle Status**: Active / Dual-Engine Production v1.0  
> **Core Architecture**: React (Vite) Frontend + Node.js (Express) Backend Proxy + Google Gemini API (`gemini-2.0-flash`) + Browser Heuristic Engine Fallback

---

## 🧭 Executive Summary & Product Vision

**Career Compass** is an intelligent, dual-engine career recommendation wizard and planning dashboard designed to bridge the gap between user self-assessment (skills, education, personality traits, domain interests, and work style preferences) and real-world labor market outcomes.

### Core Value Proposition
- **Data-Driven Self-Discovery**: Evaluates candidate profile vectors against real-world labor market demands, required skill sets, and company ecosystems.
- **Dual-Engine Flexibility**: Operates completely client-side via a deterministic Heuristic Engine for instant, offline recommendations, or leverages Google Gemini AI (`gemini-2.0-flash`) via an Express proxy for deep, dynamic, personalized insights.
- **Actionable Execution Plan**: Delivers concrete output including top 5 career matches, alternative paths, localized compensation bands (8 global currencies), 5–10 year market growth trends (CAGR), tailored learning roadmaps, target companies, and a 6-step action plan.

---

## 📁 Repository & Codebase Map

```
career-compass/
├── README.md                                # Master product documentation & setup guide
├── CAREER_COMPASS_INTERNSHIP_REPORT.html    # Generated HTML internship report artifact
├── backend/                                 # Node.js Express server (AI Proxy)
│   ├── server.js                            # Express REST server, Gemini API client, normalizer & fallback
│   ├── package.json                         # Backend ES module configuration & dependencies
│   └── .env.example                         # Environment configuration template
└── frontend/                                # React + Vite Single Page Application
    ├── src/
    │   ├── App.jsx                          # Main application, wizard UI, heuristic engine, Recharts, styling
    │   └── main.jsx                         # React DOM entry point
    ├── index.html                           # HTML shell with Google Fonts (Fraunces, Inter, IBM Plex Mono)
    ├── vite.config.js                       # Vite bundler configuration
    ├── package.json                         # Frontend dependencies (React, Recharts, Lucide Icons)
    └── .env.example                         # Frontend environment variables template
```

---

## 🔬 File-by-File Technical Analysis

### 1. `backend/server.js` (Express Server & AI Proxy)
- **Role**: Secure API gateway communicating with the Gemini REST API (`gemini-2.0-flash`) without exposing API keys to the browser.
- **Key Functions & Logic**:
  - `buildGeminiPrompt(profile)`: Constructs a strict JSON schema prompt compelling Gemini to output structured data matching candidate parameters.
  - `normalizeGeminiResult(parsed, profile)`: Cleans and validates LLM JSON output; fills missing values with safe fallbacks (e.g., calculating localized salary using `LOCATION_MULTIPLIERS` if Gemini returns incomplete numbers).
  - `localizeSalary(usd, location)`: Currency translation engine supporting 8 major global regions (INR ₹, USD $, GBP £, CAD C$, AUD A$, EUR €, AED, SGD S$).
  - **Routes**:
    - `GET /api/health`: Health status endpoint checking server responsiveness and `GEMINI_API_KEY` configuration.
    - `POST /api/recommendations`: Receives user profile payload, invokes Gemini API, normalizes response, and returns JSON.

### 2. `frontend/src/App.jsx` (Core Application & UI System)
- **Role**: Complete frontend application handling onboarding wizard state, heuristic scoring calculation, visualization, styling, and print formatting (~1,064 lines).
- **Design System & Tokens**:
  - `ink` (`#161B33`): Deep navy primary background & typography.
  - `canvas` (`#EEF1F7`): Slate paper background.
  - `gold` (`#C9962C`): Accent compass brass color.
  - `teal` (`#1F7A6C`): Growth & matched skill indicator.
  - `rust` (`#C1543C`): Skill gap & warning alert color.
  - **Typography**: `Fraunces` (Display Serif), `Inter` (Body Sans), `IBM Plex Mono` (Data/Monospace).
- **Heuristic Scoring Engine (`scoreCareer`)**:
  $$\text{Match Score} = (0.35 \times \text{Skill}) + (0.30 \times \text{Interest}) + (0.25 \times \text{Personality}) + (0.10 \times \text{WorkStyle})$$
  - **Skill Match (35%)**: Ratio of candidate skills intersecting required skills.
  - **Interest Match (30%)**: Candidate selected domains vs. career interest tags.
  - **Personality Match (25%)**: Vector distance across Introvert/Extrovert (`ie`) and Analytical/Creative (`tc`) spectrums.
  - **Work Style Match (10%)**: Preference alignment for Remote, Hybrid, or Office setups.
- **Dashboard & Visualization**:
  - `Recharts` responsive bar chart displaying Top 5 career match percentages.
  - `CareerCard` components with match dials, skill gap chips, learning roadmaps with direct course providers, localized salary grids, demand outlook, and target companies.
  - Native print formatting (`@media print`) enabling seamless PDF exports.
  - Automatic fallback banner handling backend/network errors gracefully.

---

## 🎯 User Journey & Wizard Workflow

```mermaid
graph TD
    A[Step 1: Personal Info] --> B[Step 2: Education]
    B --> C[Step 3: Skills Input]
    C --> D[Step 4: Interest Selection]
    D --> E[Step 5: Personality Sliders]
    E --> F[Step 6: Work Style & Engine Selection]
    F --> G[Step 7: Profile Audit & Review]
    G --> H{Engine Choice}
    H -- "AI Enabled (Backend running)" --> I[Gemini API Proxy /api/recommendations]
    H -- "Built-in Heuristic / Fallback" --> J[Client-side Scoring Engine]
    I --> K[Results Dashboard & Action Plan]
    J --> K
    K --> L[PDF Export / Start Over]
```

---

## 📊 API Schemas & Data Structures

### Candidate Profile Payload (`POST /api/recommendations`)
```json
{
  "name": "Ananya Sharma",
  "age": 24,
  "location": "Bengaluru, India",
  "education": "Bachelor's Degree",
  "fieldOfStudy": "Computer Science",
  "skills": ["Python", "SQL", "Public Speaking"],
  "interests": ["technology", "data"],
  "introExtro": 45,
  "analyticalCreative": 30,
  "workStyle": "hybrid",
  "useAI": true
}
```

### Recommendation Output Response
```json
{
  "topCareers": [
    {
      "title": "Data Scientist",
      "category": "Technology",
      "summary": "Extracts insight and builds predictive models from data.",
      "matchPercent": 92,
      "requiredSkills": ["Python", "SQL", "Statistics", "Machine Learning"],
      "matchedSkills": ["Python", "SQL"],
      "gapSkills": ["Statistics", "Machine Learning"],
      "roadmap": [
        {
          "skill": "Statistics",
          "resources": [{ "name": "Statistics with Python", "provider": "Coursera" }]
        }
      ],
      "salary": {
        "entryUSD": 70000, "midUSD": 110000, "seniorUSD": 160000,
        "localEntry": { "value": 840000, "symbol": "₹", "code": "INR" },
        "localMid": { "value": 1320000, "symbol": "₹", "code": "INR" },
        "localSenior": { "value": 1920000, "symbol": "₹", "code": "INR" }
      },
      "demand": { "trend": "Rapid Growth", "cagr": "~35%", "outlook": "Accelerating AI demand." },
      "companies": ["Google", "Amazon", "Flipkart"],
      "roles": ["Data Scientist", "ML Analyst"],
      "education": "Bachelor's in quantitative field",
      "personality": { "score": 88, "reasoning": "Fits analytical minds." }
    }
  ],
  "alternatives": [
    { "title": "Full Stack Software Engineer", "category": "Technology", "summary": "...", "matchPercent": 84 }
  ],
  "nextSteps": [
    "Build one portfolio project that applies target role skills end-to-end...",
    "Close your biggest skill gap using the roadmap resources above..."
  ],
  "source": "gemini"
}
```

---

## ⚡ Local Setup & Deployment Guide

### Prerequisites
- Node.js 18+ and `npm`
- Google Gemini API key (Free tier available at [Google AI Studio](https://aistudio.google.com/apikey))

### 1. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env`:
```env
PORT=5001
GEMINI_API_KEY=your_actual_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
```
Start server:
```bash
npm start
# Output: Career Compass backend listening on http://localhost:5001
```

### 2. Frontend Setup
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
# Output: Local URL http://localhost:5173
```

### 3. Production Deployment Notes
- **Frontend**: Build static bundle using `npm run build` inside `frontend/` (outputs to `frontend/dist`). Deploy to Vercel, Netlify, or serve statically via Nginx / Express.
- **Backend**: Host `backend/` on Render, Railway, Fly.io, or AWS EC2. Configure `GEMINI_API_KEY` as a secure environment variable and point frontend `VITE_API_BASE_URL` to backend's public domain.

---

## 🗺️ Product Roadmap (PM Horizon: Alex)

| Horizon | Initiative | User Value | Success Metric | Status |
|:---|:---|:---|:---|:---|
| **🟢 Now** | Dual-Engine Core v1.0 | Instant client scoring + Gemini AI synthesis with localized salaries | 100% functional fallback & zero UI crashes | **Shipped** |
| **🟢 Now** | PDF Report Generator | Allows users to download clean printable career summaries | High user save rate | **Shipped** |
| **🟡 Next** | Resume Parsing Engine | Upload PDF resume to pre-fill skills & experience automatically | Reduces wizard entry time by 50% | Scoped |
| **🟡 Next** | User Auth & Saved Reports | Save multiple career evaluations and track progress over time | D30 retention lift (+15%) | Planning |
| **🔵 Later**| Live Job Board Matching | Real-time job vacancy listings linked directly to gap skills | Direct job click-through rate | Concept |
| **🔵 Later**| AI Mock Interview Bot | Interactive practice partner for recommended top careers | Interview confidence rating | Concept |

---
*Document curated by Alex (Agency Product Manager Agent) — Last Updated: July 2026*

