# Deployment Plan

Plan for deploying the AI-powered restaurant recommendation system with **Vercel** (frontend) and **Railway** (backend). It builds on [architecture.md](architecture.md) and [implementation-plan.md](implementation-plan.md).

## 1. Target architecture

```text
Browser
   |
   |  https://<project>.vercel.app
   v
Vercel  (static React/Vite build from frontend/)
   |
   |  rewrite: /api/*  ->  https://<service>.up.railway.app/api/*
   v
Railway (FastAPI + Uvicorn, restaurants held in memory)
   |
   +--> Groq API (LLM ranking, OpenAI-compatible)
   +--> Hugging Face (dataset download, once at build time)
```

| Part | Platform | Source | Notes |
| --- | --- | --- | --- |
| Frontend | Vercel | `frontend/` (Vite + React + TypeScript) | Static build, served from Vercel's CDN. |
| Backend | Railway | repo root (`app/`, `requirements.txt`) | One Python web service. |
| LLM | Groq | external API | Key stored only in Railway variables. |
| Dataset | Hugging Face | `ManikaSaini/zomato-restaurant-recommendation` | Cleaned into `data/restaurants.json` at build. |

### Why a Vercel rewrite instead of a direct API URL

`frontend/src/api.ts` calls relative paths (`/api/recommendations`, `/api/meta`). A Vercel rewrite proxies these to Railway, so:

- No frontend code changes are needed.
- No CORS configuration is needed, because the browser only talks to the Vercel origin. The backend currently has no CORS middleware.
- The Railway URL is never hard-coded in the frontend bundle.

Fallback if the rewrite causes problems: add a `VITE_API_BASE_URL` variable, prefix fetches in `api.ts`, and add `CORSMiddleware` in `app/main.py` allowing the Vercel origin.

## 2. Cost and limits (read before starting)

- **Vercel Hobby:** free for personal, non-commercial use.
- **Railway:** no permanent free plan. New accounts get a one-time trial credit; after that, a small paid plan is required to keep the service running. Set a **usage limit** in Railway so you are never billed unexpectedly. If a strictly zero-cost backend is required later, Render's free web service or a Hugging Face Space (Docker) are the fallback options.
- **Groq:** free tier with rate limits, which is enough for a demo. Expect HTTP 429 under heavy use; the API already returns 502 on LLM failure.

Free-tier terms change often. Re-check each provider's pricing page before relying on them.

## 3. Prerequisites

- GitHub account and the project pushed to a GitHub repository.
- Vercel account (sign in with GitHub).
- Railway account (sign in with GitHub).
- Groq API key from <https://console.groq.com/keys>.
- Local checks pass first:
  - `pytest` is green.
  - `cd frontend && npm install && npm run build` succeeds.

## 4. Repository preparation

Do these once, before touching either platform.

1. **Confirm no secrets are committed.** `.env` and `data/restaurants.json` are already gitignored. Run `git status` and confirm `.env` is not tracked.
2. **Pin the Python version for Railway.** The local venv uses Python 3.14, which is very new and may not be supported by every dependency (for example `datasets`). Add a `.python-version` file at the repo root containing `3.12`, and confirm the build log shows that version.
3. **Add `frontend/vercel.json`** with the API rewrite (replace the placeholder after Railway gives you a domain):

   ```json
   {
     "rewrites": [
       {
         "source": "/api/:path*",
         "destination": "https://<your-service>.up.railway.app/api/:path*"
       }
     ]
   }
   ```

4. **(Optional) Add `railway.json`** at the repo root so build and start commands live in the repo rather than the dashboard:

   ```json
   {
     "$schema": "https://railway.com/railway.schema.json",
     "build": {
       "buildCommand": "pip install -r requirements.txt && python -m app.services.ingestion"
     },
     "deploy": {
       "startCommand": "uvicorn app.main:app --host 0.0.0.0 --port $PORT",
       "healthcheckPath": "/api/health",
       "healthcheckTimeout": 120,
       "restartPolicyType": "ON_FAILURE"
     }
   }
   ```

5. **Trim `requirements.txt` (optional).** `pytest` is only needed for tests. Leaving it is harmless; removing it slightly speeds the build.
6. Commit and push to the branch you will deploy (for example `main`).

## 5. Backend on Railway

### 5.1 Create the service

1. Railway dashboard: **New Project -> Deploy from GitHub repo** and select this repository.
2. Leave **Root Directory** as the repo root (`/`).
3. If you did not add `railway.json`, set in **Settings**:
   - **Build command:** `pip install -r requirements.txt && python -m app.services.ingestion`
   - **Start command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Healthcheck path:** `/api/health`

Running ingestion in the build step means `data/restaurants.json` is baked into the deployed image. Startup then only loads the file and never downloads from Hugging Face. `ensure_cache` still downloads at startup as a safety net if the file is missing.

### 5.2 Environment variables

Set these under the service's **Variables** tab. Do not upload `.env`.

| Variable | Required | Value |
| --- | --- | --- |
| `LLM_API_KEY` | Yes | Groq API key (`GROQ_API_KEY` is also accepted). |
| `LLM_BASE_URL` | No | `https://api.groq.com/openai/v1` (default). |
| `LLM_MODEL` | No | `openai/gpt-oss-20b` (default). |
| `LLM_TIMEOUT_SECONDS` | No | `30` (default). |
| `DATASET_ID` | No | `ManikaSaini/zomato-restaurant-recommendation` (default). |
| `DATA_CACHE_PATH` | No | `data/restaurants.json` (default). |
| `MAX_CANDIDATES` | No | `15` (default). |
| `MAX_RESULTS` | No | `5` (default). |

Railway injects `PORT` automatically at runtime. It does **not** appear in the Variables tab, so do not add it yourself. To confirm the value, check the deploy logs for a line such as `Uvicorn running on http://0.0.0.0:<number>`. The start command already reads it through `$PORT`.

### 5.3 Public domain

1. Open the service's **Settings -> Networking** section (Public Networking).
2. If **Generate Domain** is greyed out, a public domain may already exist. Check this section for a `*.up.railway.app` address and use that. Also confirm the service has a successful deployment first, since the domain option can be unavailable before then.
3. If no domain is listed and the button is still disabled, check that the deployment succeeded, then refresh the page. If it still does not appear, use the Railway help docs or support to confirm your plan allows public domains.
4. Copy the URL, for example `https://zomato-api-production.up.railway.app`.
5. Paste it into the `destination` in `frontend/vercel.json` (Section 4, step 3).

### 5.4 Cost guardrail

In Railway **Settings -> Usage** (or the account's usage limits), set a hard monthly limit.

### 5.5 Backend exit check

- The deploy finishes with a green status and a passing healthcheck.
- `GET https://<service>.up.railway.app/api/health` returns `status: "ok"`, `store_loaded: true`, and a non-zero `restaurant_count`.
- `GET .../api/meta` returns non-empty `locations` and `cuisines`.
- This request returns grounded results:

  ```bash
  curl -X POST https://<service>.up.railway.app/api/recommendations \
    -H "Content-Type: application/json" \
    -d '{"location":"Banashankari","budget":"medium","cuisine":"North Indian","min_rating":3.5}'
  ```

## 6. Frontend on Vercel

### 6.1 Create the project

1. Vercel dashboard: **Add New -> Project**, then import the same GitHub repository.
2. Set:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
   - **Install command:** `npm install`
3. No environment variables are needed when using the rewrite approach.
4. Deploy.

`npm run build` runs `tsc --noEmit && vite build`, so any type error fails the deploy. Confirm it passes locally first.

### 6.2 Frontend exit check

- `https://<project>.vercel.app` loads the form.
- The location and cuisine suggestions populate. This confirms `/api/meta` is proxied.
- Submitting a valid preference set returns ranked cards with explanations.
- An impossible combination shows the empty state.
- Layout works on a narrow mobile viewport.
- In the browser Network tab, requests go to `/api/...` on the Vercel domain and return 200, with no CORS errors.

## 7. Deploy order

1. Repository preparation (Section 4), except the Railway URL in `vercel.json`.
2. Deploy the backend on Railway and generate its domain (Section 5).
3. Put the Railway domain into `frontend/vercel.json`, commit, and push.
4. Deploy the frontend on Vercel (Section 6).
5. Run the end-to-end check (Section 8).

## 8. End-to-end verification

1. Open the Vercel URL and submit a real preference set (for example Banashankari, medium budget, North Indian, rating 3.5).
2. Confirm every restaurant shown exists in the filtered dataset (grounding rule from the architecture).
3. Submit an impossible combination and confirm a 200 with an empty list and no LLM call.
4. Temporarily remove `LLM_API_KEY` in Railway, redeploy, and confirm the UI shows a retry-friendly error rather than invented restaurants. Restore the key afterwards.
5. Check Railway logs for request lines (location, budget, cuisine, candidate count, latency) and confirm the API key is never logged.

## 9. Continuous deployment

- Both platforms redeploy automatically on every push to the connected branch.
- Backend changes redeploy Railway. Frontend changes redeploy Vercel. Pushing to `main` triggers both.
- Vercel creates preview deployments for pull requests. Previews still proxy to the **production** Railway backend, so avoid destructive backend changes during review.

## 10. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Railway build fails on `datasets` or a wheel | Python version too new | Pin Python 3.12 with `.python-version`. |
| Railway healthcheck fails and the service restarts | Ingestion failed or the app cannot read the cache | Check build logs for the Hugging Face download. Confirm the build command includes the ingestion step. Raise `healthcheckTimeout`. |
| `/api/health` shows `degraded` | Store did not load | Check startup logs for `Failed to load restaurant store`. |
| Vercel shows "Could not reach the API" | Rewrite points to the wrong or missing URL | Check `destination` in `vercel.json`, then redeploy. Test the Railway URL directly. |
| 404 on `/api/...` from Vercel | `vercel.json` is not in the `frontend/` root | Move it to `frontend/vercel.json` (the project root directory). |
| 502 on recommendations | Groq key missing or invalid, rate limit, or bad model output | Check the `LLM_API_KEY` variable and Groq limits, and read the Railway logs. |
| CORS errors in the browser | Frontend is calling Railway directly | Use relative `/api` paths through the rewrite, or add CORS middleware. |
| First request is slow after idle | Railway service restarted or woke up | Expected for a cold start. Retry. |

## 11. Rollback

- **Vercel:** open the project's **Deployments** tab, pick the last good deployment, and choose **Promote to Production** (instant).
- **Railway:** open the service's **Deployments** tab and redeploy the previous successful deployment.
- A bad `vercel.json` rewrite is fixed by reverting the commit and pushing.

## 12. Security checklist

- [ ] `.env` is not in git, and `LLM_API_KEY` exists only in Railway variables.
- [ ] No API key appears in the frontend bundle or `vercel.json`.
- [ ] Railway usage limit is set.
- [ ] Optional hardening for a public demo: add rate limiting to `POST /api/recommendations`, because each call spends Groq quota.

## 13. Final checklist

- [ ] `pytest` passes locally.
- [ ] `npm run build` passes in `frontend/`.
- [ ] `.python-version` added (3.12).
- [ ] `frontend/vercel.json` added with the Railway domain.
- [ ] Railway service deployed, healthcheck green, `restaurant_count` greater than 0.
- [ ] Vercel project deployed with root directory `frontend`.
- [ ] End-to-end recommendation works from the Vercel URL.
- [ ] README updated with the live URLs.
