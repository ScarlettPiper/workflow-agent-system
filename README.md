# Intelligent Workflow Agent System

An AI-powered multi-agent workflow automation system that understands natural language requests, coordinates specialized agents, executes tasks on structured datasets, and generates intelligent summaries using Google Gemini.

---

## Overview

You type a task in plain English — *"Analyze customer feedback"* — and the system:

1. **Understands** what you're asking for (Task Agent)
2. **Decides** which processing pipeline applies (Decision Agent)
3. **Executes** real data processing on a local dataset — no LLM involved here (Execution Agent)
4. **Summarizes** the results into a professional, human-readable paragraph (Summary Agent)

Every step is logged and stored in MongoDB, and the React frontend shows the pipeline running live, stage by stage, with full input/output logs for each agent.

This project was built to demonstrate practical, working knowledge of a multi-service architecture: React, Node/Express, Python/FastAPI, MongoDB, REST API design, and LLM integration via the Gemini API — deliberately kept simple and readable rather than over-engineered.

---

## Architecture

```
┌──────────────┐
│    User      │
└──────┬───────┘
       │
       ▼
┌──────────────────────┐
│  React Frontend       │  (Vite + Tailwind CSS)
│  localhost:5173       │
└──────┬────────────────┘
       │ REST (axios)
       ▼
┌──────────────────────┐
│  Node.js + Express    │  Owns MongoDB. Orchestrates requests.
│  localhost:5000       │
└──────┬────────────────┘
       │ REST (axios)
       ▼
┌──────────────────────┐
│  Python + FastAPI     │
│  localhost:8000       │
└──────┬────────────────┘
       │
       ▼
┌──────────────────────┐
│  Workflow Manager      │  Runs all 4 agents in sequence
└──────┬────────────────┘
       │
       ├──▶ Task Agent        (Gemini)  → intent + subtasks
       ├──▶ Decision Agent    (Gemini)  → which pipeline to run
       ├──▶ Execution Agent   (Python)  → reads datasets/*.json, computes stats
       └──▶ Summary Agent     (Gemini)  → writes business summary
       │
       ▼
┌──────────────────────┐
│  MongoDB               │  workflows / agent_logs / results
└──────────────────────┘
```

A screenshot of the running UI is included below (see [`docs/screenshots/`](docs/screenshots)).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite) + Tailwind CSS |
| Backend | Node.js + Express |
| AI Service | Python + FastAPI |
| Database | MongoDB |
| LLM | Google Gemini API |

---

## Project Structure

```
workflow-agent/
├── frontend/              React UI (task input, live pipeline, logs, history)
├── backend/                Express API + MongoDB models
├── ai-service/
│   ├── agents/              task_agent.py, decision_agent.py, execution_agent.py, summary_agent.py
│   ├── llm/                 gemini_client.py (shared Gemini wrapper)
│   ├── datasets/             sales.json, feedback.json, attendance.json
│   ├── workflow_manager.py  Orchestrates all 4 agents
│   └── main.py               FastAPI app (/process, /health)
├── docs/                    Architecture notes + screenshots
├── package.json             Root script to run backend + frontend together
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Node.js 18+
- Python 3.10+
- MongoDB (local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- A free Google Gemini API key from [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### Clone the repo

```bash
git clone https://github.com/ScarlettPiper/workflow-agent-system.git
cd workflow-agent
```


### 1. MongoDB setup

Run MongoDB locally:
```bash
mongod
```
Or use a MongoDB Atlas connection string instead — either way, you'll paste it into `backend/.env` as `MONGO_URI`.

### 2. AI Service (Python + FastAPI)

```bash
cd ai-service
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
```
Open `.env` and set your key:
```
GEMINI_API_KEY=your_actual_key_here
```
Run it:
```bash
uvicorn main:app --reload --port 8000
```
Verify: `curl http://localhost:8000/health` → `{"status": "ok"}`

### 3. Backend (Node.js + Express)

```bash
cd backend
npm install
cp .env.example .env
```
Confirm `.env` points to your Mongo URI and the FastAPI URL (defaults are usually fine for local dev):
```
MONGO_URI=mongodb://localhost:27017/workflow_agent
FASTAPI_URL=http://localhost:8000
PORT=5000
```
Run it:
```bash
npm run dev
```

### 4. Frontend (React)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open **http://localhost:5173**

### Or run backend + frontend together from the root

```bash
npm install      # installs concurrently, once
npm run dev
```
(Run the AI service and MongoDB separately, in their own terminals, as above.)

---

## Using the App

1. Type a task, or click one of the example chips:
   - *Analyze customer feedback*
   - *Summarize sales report*
   - *Generate attendance report*
2. Click **Run workflow** and watch the pipeline stepper light up as each agent completes.
3. Read the generated summary and stat cards.
4. Expand any agent's log to see exactly what it received and returned.
5. Browse **Workflow History** in the sidebar to revisit any past run.

---

## Screenshots

> Add your own screenshots here after running the app locally.

- `docs/screenshots/home.png` — Task input + example chips
- `docs/screenshots/pipeline.png` — Pipeline stepper mid-run
- `docs/screenshots/summary.png` — Final summary + statistics
- `docs/screenshots/logs.png` — Expanded agent logs
- `docs/screenshots/history.png` — Workflow history sidebar

---

## API Reference

### Express Backend (`localhost:5000`)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/workflow` | Submit a task, run the full pipeline, persist results |
| GET | `/history` | List all past workflows |
| GET | `/workflow/:id` | Get one workflow's full detail (logs + result) |

### FastAPI AI Service (`localhost:8000`)

| Method | Endpoint | Description |
|---|---|---|
| POST | `/process` | Run the 4-agent pipeline for a given task |
| GET | `/health` | Health check |

---

## Design Notes (for discussion)

- **Execution Agent has no LLM dependency by design** — it's pure Python reading local JSON and computing real statistics. This keeps at least one stage of the pipeline deterministic and testable without any API key.
- **Every Gemini call has a safe fallback.** If Gemini returns malformed JSON or the API call fails, each agent degrades gracefully (e.g., `DecisionAgent` falls back to a lookup table) instead of crashing the whole workflow.
- **Express owns all database writes**; FastAPI is stateless and only processes what it's given. This keeps persistence logic in one place and makes the AI service easy to test or swap independently.
- **MongoDB collections are indexed** on the fields actually queried (`workflowId`, `timestamp`) — a small detail, but one that scales correctly.

---

## Future Improvements

- Add authentication (JWT) for multi-user support
- Support user-uploaded datasets instead of only the 3 bundled samples
- Add a retry/backoff mechanism for Gemini API rate limits
- WebSocket-based live progress updates instead of polling after completion
- Docker Compose setup for one-command full-stack startup
- Unit tests for `execution_agent.py`'s statistics calculations

---

## Credits

Concept development, project implementation, configuration, and enhancements by Niharika Pandita.

## Maintainer

**Niharika Pandita**
GitHub: [ScarlettPiper](https://github.com/ScarlettPiper)

