# SentinOps AI

Autonomous multi-agent incident response engine that triages error logs, fetches failing code from GitHub, verifies fixes in a sandbox loop, and opens Pull Requests for human review.

Built for the **Zyrelyx Global AI Hackathon**.

## How It Works
`Error Log` → **Triage** (filters noise like 401s) → **Investigate** (fetches source from GitHub) → **Patch** (generates & tests fix, up to `MAX_RETRIES=3`) → **Release** (creates branch & opens PR)

## Tech Stack
- **Backend:** Node.js, Express, LangGraph.js, Google Gemini, Zod, Octokit
- **Frontend:** React, Vite, Tailwind CSS

## Local Setup

1. **Install dependencies:**
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
