# AI-Powered Restaurant Recommendation System

Zomato-inspired service that filters a real restaurant dataset by user preferences, then uses an LLM to rank candidates and explain each pick.

## Docs

- [Problem statement](docs/problemStatement.md)
- [Architecture](docs/architecture.md)
- [Implementation plan](docs/implementation-plan.md)
- [Edge cases](docs/edge-case.md)

## Setup

```bash
python -m venv .venv
```

Windows (PowerShell):

```powershell
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env
```

macOS / Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

This project uses **Groq** via the OpenAI-compatible API. Copy `.env.example` to `.env` and set:

- `LLM_API_KEY` — Groq key from [console.groq.com/keys](https://console.groq.com/keys) (`GROQ_API_KEY` also works)
- `LLM_BASE_URL` — defaults to `https://api.groq.com/openai/v1`
- `LLM_MODEL` — defaults to `openai/gpt-oss-20b` (any Groq chat model is fine)

Smoke-test the LLM path (tiny candidate list → JSON → grounding):

```bash
python -m scripts.smoke_llm
```


## Data cache

On first startup the app downloads and cleans the Hugging Face Zomato dataset into `data/restaurants.json`. Later starts reuse that file.

To rebuild the cache manually:

```bash
python -m app.services.ingestion
```

## Run

From the project root:

```bash
uvicorn app.main:app --reload
```

Then open:

- UI: [http://127.0.0.1:8000/](http://127.0.0.1:8000/)
- Health: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health)

Health should report `store_loaded: true` and a non-zero `restaurant_count`.


## Deploy

Frontend on Vercel, backend on Railway. Full steps are in [docs/deployment-plan.md](docs/deployment-plan.md).

- **Backend (Railway):** repo root. Build and start commands, plus the `/api/health` healthcheck, live in `railway.json`. Python is pinned by `.python-version`. Set `LLM_API_KEY` in Railway variables.
- **Frontend (Vercel):** root directory `frontend`. `frontend/vercel.json` proxies `/api/*` to the Railway service. Replace `<your-service>.up.railway.app` in that file with your Railway domain before deploying.
