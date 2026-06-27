# ResumeAI

**Your AI co-pilot for career success.** ResumeAI is a modern web application that helps job seekers improve their resumes with instant, AI-powered feedback — from line-by-line critiques and ATS scoring to tailored cover letters and a lighthearted resume roast.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Docker Deployment](#docker-deployment)
- [Project Structure](#project-structure)
- [How It Works](#how-it-works)
- [License](#license)

---

## Features

| Feature | Description |
|---------|-------------|
| **Resume Critique** | Line-by-line AI feedback with actionable suggestions for stronger language, clearer impact, and better formatting. Supports PDF preview alongside text analysis. |
| **Cover Letter Generator** | Generates a professional, job-tailored cover letter from your resume and a target job description. |
| **ATS Readability** | Scores how easily an Applicant Tracking System can parse your resume (0–100) and suggests format improvements. |
| **ATS Score Analysis** | Compares your resume against a job description, surfaces missing keywords, and recommends content optimizations. |
| **Resume Roast** | A fun, humorous AI critique of your resume — great for stress relief and spotting weak spots from a fresh angle. |

### Input Methods

- Paste resume text directly into the editor
- Upload `.txt` or `.pdf` files — PDF content is extracted client-side using **PDF.js**

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Framework** | [Next.js 15](https://nextjs.org/) (App Router, Turbopack) |
| **Language** | TypeScript |
| **UI** | React 18, [Tailwind CSS](https://tailwindcss.com/), [shadcn/ui](https://ui.shadcn.com/) (Radix UI) |
| **AI** | [Google Genkit](https://firebase.google.com/docs/genkit) + Gemini 2.0 Flash |
| **Validation** | Zod |
| **PDF Parsing** | pdfjs-dist |
| **Icons** | Lucide React |
| **Deployment** | Docker, Firebase App Hosting |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Browser (Client)                        │
│  MainPage → Feature Tabs → Resume input / PDF upload        │
└──────────────────────────┬──────────────────────────────────┘
                           │ Server Actions
┌──────────────────────────▼──────────────────────────────────┐
│                   Next.js Server (App Router)               │
│  src/ai/flows/  →  Genkit flows  →  Gemini 2.0 Flash        │
│  retry-handler  →  Exponential backoff on rate limits       │
└─────────────────────────────────────────────────────────────┘
```

Each AI capability is implemented as an isolated **Genkit flow** with typed Zod schemas for inputs and outputs. All flows use a shared retry handler that automatically retries on rate limits (429) and transient server errors (503/504).

---

## Getting Started

### Prerequisites

- **Node.js** 20+
- **npm** (or yarn/pnpm)
- A [Google AI Studio](https://aistudio.google.com/) API key (Gemini)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/Resume_AI.git
cd Resume_AI

# Install dependencies
npm install

# Create a local environment file
# Create .env.local in the project root and add your API key (see below)
```

Add your Gemini API key to `.env.local`:

```env
GEMINI_API_KEY=your_api_key_here
```

### Run Locally

```bash
# Start the development server (port 9002)
npm run dev
```

Open [http://localhost:9002](http://localhost:9002) in your browser.

### Optional: Genkit Developer UI

To inspect and debug AI flows during development:

```bash
npm run genkit:dev
# or with hot reload
npm run genkit:watch
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Google AI (Gemini) API key used by Genkit |

> **Note:** Never commit `.env` or `.env.local` files. They are excluded via `.gitignore`.

---

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Next.js dev server with Turbopack on port **9002** |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server (port **3000**) |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checking |
| `npm run genkit:dev` | Launch Genkit developer UI |
| `npm run genkit:watch` | Genkit dev UI with file watching |

---

## Docker Deployment

ResumeAI ships with production and development Docker configurations. See [DOCKER.md](./DOCKER.md) for full details.

### Production

```bash
# Build the image
docker build -t resume-ai:latest .

# Run with docker-compose (requires GEMINI_API_KEY in environment or .env.docker)
docker-compose up -d
```

The app will be available at [http://localhost:3000](http://localhost:3000).

### Development (Hot Reload)

```bash
docker-compose -f docker-compose.dev.yml up
```

Development mode runs on port **9002** with source code mounted for live reload.

---

## Project Structure

```
Resume_AI/
├── src/
│   ├── app/                    # Next.js App Router (layout, page, globals)
│   ├── ai/
│   │   ├── genkit.ts           # Genkit + Gemini model configuration
│   │   ├── retry-handler.ts    # Exponential backoff for API calls
│   │   ├── dev.ts              # Genkit dev entry point
│   │   └── flows/              # AI flows (server actions)
│   │       ├── resume-critique.ts
│   │       ├── cover-letter.ts
│   │       ├── ats-readability-score.ts
│   │       ├── ats-score-analysis.ts
│   │       └── resume-roast.ts
│   ├── components/
│   │   ├── main-page.tsx       # Main application shell
│   │   ├── features/           # Feature tab components
│   │   └── ui/                 # shadcn/ui primitives
│   ├── hooks/                  # Custom React hooks
│   └── lib/                    # Shared utilities
├── docs/
│   └── blueprint.md            # Product design blueprint
├── Dockerfile                  # Production multi-stage build
├── Dockerfile.dev              # Development container
├── docker-compose.yml          # Production compose
├── docker-compose.dev.yml      # Development compose
├── apphosting.yaml             # Firebase App Hosting config
└── tailwind.config.ts          # Tailwind + design tokens
```

---

## How It Works

1. **Input** — The user pastes or uploads their resume (`.txt` / `.pdf`).
2. **Select a tool** — Five tabs cover critique, cover letter, readability, ATS scoring, and roast.
3. **AI processing** — The selected tab calls a Next.js server action, which runs the corresponding Genkit flow against **Gemini 2.0 Flash**.
4. **Structured output** — Responses are validated with Zod schemas (scores, keyword lists, line-by-line suggestions, etc.) and rendered in the UI.

All AI calls include automatic retry with exponential backoff to handle rate limits and transient failures gracefully.

---

## License

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE) for details.

Copyright (c) 2025 Aaditya

---

<p align="center">
  Built with ResumeAI &nbsp;·&nbsp; Your AI co-pilot for career success
</p>
