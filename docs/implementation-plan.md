# Implementation Plan

Phase-wise plan for building the AI-powered restaurant recommendation system described in [problemStatement.md](problemStatement.md) and [architecture.md](architecture.md).

Each phase ends with a concrete exit check. Do not start the next phase until that check passes. The stack assumed below is Python + FastAPI for the API, a static web UI served by the same process, and an OpenAI-compatible LLM client. Swap libraries if needed, but keep the module boundaries from the architecture.

## Roadmap overview

```text
Phase 0  Project scaffold
Phase 1  Data ingestion and store
Phase 2  Domain filter and budget bands
Phase 3  LLM client, prompt, grounding
Phase 4  Recommendation orchestration and API
Phase 5  Web UI
Phase 6  Hardening, tests, and docs polish
```

| Phase | Outcome | Depends on |
| --- | --- | --- |
| 0 | Runnable empty FastAPI app and folder layout | — |
| 1 | `data/restaurants.json` from Hugging Face | Phase 0 |
| 2 | Deterministic filter that returns candidates | Phase 1 |
| 3 | Ranked, grounded explanations from a fake or real LLM | Phase 2 |
| 4 | `POST /api/recommendations` end to end | Phase 3 |
| 5 | User can submit preferences in the browser | Phase 4 |
| 6 | Tests green, env documented, failure paths covered | Phase 5 |

---

## Phase 0 — Project scaffold

**Goal:** Create the repository shape so later work has a place to land.

### Tasks

1. Create the directory tree from the architecture:

   ```text
   app/
     api/
     domain/
     services/
     store/
     web/
   data/
   tests/
   docs/
   ```

2. Add `requirements.txt` with at least: FastAPI, Uvicorn, pydantic, python-dotenv, datasets (Hugging Face), httpx or the OpenAI SDK, pytest.
3. Add `.env.example` with `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_TIMEOUT_SECONDS`, `DATASET_ID`, `DATA_CACHE_PATH`, `MAX_CANDIDATES`, `MAX_RESULTS`.
4. Add `.gitignore` covering `.env`, `data/restaurants.json`, `__pycache__/`, `.venv/`, and IDE folders.
5. Create `app/main.py` with a FastAPI app and a `GET /api/health` route that returns `{"status": "ok"}`.
6. Add empty `__init__.py` files where needed and a short root `README.md` that points at the docs and how to run the server.

### Exit check

- `uvicorn app.main:app --reload` starts.
- `GET /api/health` returns 200.
- Folder layout matches the architecture module list.

---

## Phase 1 — Data ingestion and store

**Goal:** Download the Zomato dataset once, clean it, and load it into memory for the request path.

### Tasks

1. Implement `app/domain/models.py` with a `Restaurant` model matching the architecture JSON shape (`id`, `name`, `location`, `location_key`, `listed_city`, `cuisines`, `cuisine_keys`, `rating`, `votes`, `cost_for_two`, `budget_band`, `rest_type`, `online_order`, `book_table`, `dish_liked`, `listed_type`).
2. Implement `app/domain/budget.py` with `cost_to_band(cost_for_two)` using:
   - low ≤ 500
   - medium 501–1500
   - high > 1500
3. Implement `app/services/ingestion.py`:
   - Load `ManikaSaini/zomato-restaurant-recommendation` (or `DATASET_ID`).
   - Map source columns to internal fields.
   - Parse `rate` (`4.1/5` → `4.1`); drop unparseable ratings from the rated set or leave `rating` null only if you later decide to keep them — prefer dropping rows that cannot support min-rating filters.
   - Parse `approx_cost(for two people)` (`1,200` → `1200`).
   - Normalize location and cuisine keys; split cuisines on commas.
   - Convert Yes/No fields to booleans.
   - Deduplicate on name + location + cuisines, keep higher votes.
   - Assign stable ids (`r_1`, `r_2`, …).
   - Write `data/restaurants.json`.
4. Implement `app/store/loader.py` to read the cache into a list of `Restaurant` objects.
5. Wire startup in `app/main.py`: if the cache is missing, run ingestion; then load the store into app state.
6. Extend `/api/health` to report whether the store is loaded and the restaurant count.

### Exit check

- Running the app (or a one-off `python -m app.services.ingestion`) produces `data/restaurants.json`.
- A sample of rows has valid ratings, integer costs, budget bands, and non-empty cuisine lists.
- Restarting the app reuses the cache and does not redownload unless the file is deleted.
- Health reports a non-zero restaurant count.

### Suggested tests (start here, expand in Phase 6)

- Budget boundaries: 500 → low, 501 → medium, 1500 → medium, 1501 → high.
- Rating parser: `"4.1/5"` → `4.1`; `"NEW"`, `"-"`, `""` rejected.
- Cost parser: `"1,200"` → `1200`.

---

## Phase 2 — Domain filter and candidate cap

**Goal:** Turn user preferences into a capped candidate list with no LLM involved.

### Tasks

1. Add a `Preferences` model in `app/domain/models.py` (`location`, `budget`, `cuisine`, `min_rating`, `additional_preferences`).
2. Implement `app/domain/filter.py`:
   - Match location against `location_key` or listed-city key (case-insensitive, trimmed).
   - Match `budget_band` exactly.
   - Match cuisine with case-insensitive substring against `cuisine_keys`.
   - Enforce `rating >= min_rating`.
   - Sort by rating desc, then votes desc.
   - Cap at `MAX_CANDIDATES` (default 15).
3. Add a small CLI or temporary route (or pytest helpers) that prints how many rows match a known preference set, for manual sanity checks.
4. Implement `GET /api/meta` returning distinct locations and cuisines from the store for later UI hints.

### Exit check

- Given a known location + cuisine + budget from the dataset, the filter returns a non-empty list.
- An impossible combination returns an empty list.
- More than 15 matches still returns at most 15, ordered by rating then votes.
- Unit tests for filter and cap pass without network access.

---

## Phase 3 — LLM client, prompt, and grounding

**Goal:** Rank filtered candidates with an LLM and attach only store-backed fields to the response.

### Tasks

1. Implement `app/services/llm.py` with a `complete(system, user) -> str` function using `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL`, and timeout. Fail clearly if env vars are missing.
2. Implement `app/services/prompt.py`:
   - System message: rank only supplied restaurants, return JSON, never invent ids.
   - User message: preferences + candidate records with the fields listed in the architecture.
   - Ask for at most `MAX_RESULTS` (default 5) rankings and an optional summary.
3. Define the expected model JSON shape:

   ```json
   {
     "summary": "...",
     "rankings": [{ "id": "r_1042", "explanation": "..." }]
   }
   ```

4. Implement `app/domain/grounding.py`:
   - Drop unknown ids.
   - Drop duplicate ids (keep first).
   - Attach name, cuisines, rating, votes, cost_for_two, location from the candidate map.
   - Trim explanations (~400 characters).
   - Raise / signal failure when zero valid ids remain.
5. Add a fake LLM for tests that returns a fixed ranking over known candidate ids.
6. Manually call the real LLM once with a tiny candidate list and confirm the JSON parses.

### Exit check

- Prompt builder produces system + user strings that include candidate ids.
- Grounding with a known id returns store fields, not model-invented numbers.
- Grounding with an unknown id yields no recommendations / failure signal.
- Fake-LLM path works offline in tests.
- Real LLM path returns parseable JSON for a smoke call (API key configured locally).

---

## Phase 4 — Orchestration and recommendation API

**Goal:** Expose the full filter → prompt → LLM → ground pipeline over HTTP.

### Tasks

1. Implement `app/services/recommender.py` as `recommend(preferences)`:
   1. Load restaurants from app store.
   2. Filter and cap.
   3. If empty → return empty recommendations, `candidate_count: 0`, summary explaining no matches; **do not** call the LLM.
   4. Build prompt → call LLM → parse JSON (retry once on parse failure).
   5. Ground → return summary + up to `MAX_RESULTS` recommendations.
2. Implement `app/api/schemas.py` request/response models with validation:
   - Required: location, budget (`low|medium|high`), cuisine.
   - `min_rating` default 0, range 0–5.
   - `additional_preferences` optional, max 500 characters.
3. Implement `POST /api/recommendations` in `app/api/routes.py` wired to the recommender.
4. Map failures as in the architecture:
   - Invalid body → 422
   - LLM / parse / zero grounded ids → 502
   - Empty filter → 200 with empty list
5. Refuse recommendations when LLM env is missing; keep health available.
6. Add request logging: location, budget, cuisine, candidate count, latency. Never log the API key.

### Exit check

- Empty-filter request returns 200, empty list, no LLM call.
- Happy-path request returns grounded cards with name, cuisine, rating, cost, explanation, rank.
- Invalid budget returns 422.
- With LLM disabled or broken, the API returns 502 (or a clear config error) rather than hallucinated restaurants.
- Manual curl/httpie against the running server succeeds for a real Bangalore-style preference.

---

## Phase 5 — Web UI

**Goal:** Let a user enter preferences and see top recommendations in the browser.

### Tasks

1. Create `app/web/index.html` with:
   - Location text input
   - Budget select (`low` / `medium` / `high`)
   - Cuisine text input
   - Minimum rating number input (default 3.5)
   - Additional preferences textarea
   - Submit button
2. Create `app/web/styles.css` for a clean, readable layout (form + results). Prefer the project’s existing visual language if one appears later; for v1 keep it simple and usable on desktop and mobile.
3. Create `app/web/app.js`:
   - Submit → `POST /api/recommendations`
   - Loading, empty, error, and success states
   - Render summary plus cards: name, cuisine, rating, estimated cost for two, location, explanation
4. Mount static files from FastAPI so `/` serves the UI.
5. Optionally use `/api/meta` for location/cuisine suggestions (datalist or similar). Soft requirement for v1.

### Exit check

- Opening `/` shows the form.
- Submitting a valid preference set shows ranked restaurants with explanations.
- Impossible preferences show the empty state with preferences echoed.
- API errors show a retry-friendly message.
- Works on a narrow mobile viewport without horizontal overflow.

---

## Phase 6 — Hardening, tests, and docs polish

**Goal:** Make the project reliable to run and easy to hand off.

### Tasks

1. Expand tests to match the architecture testing section:
   - `tests/test_budget.py`
   - `tests/test_filter.py`
   - `tests/test_grounding.py`
   - `tests/test_recommender.py` with a fake LLM (empty filter never calls it; unknown ids → failure path)
2. Add any remaining parsers/helpers tests from Phase 1.
3. Confirm `.env.example` and README cover: create venv, install deps, set LLM keys, run ingestion if needed, start Uvicorn, open the UI.
4. Verify failure table from the architecture manually once each.
5. Remove temporary debug routes or scripts that are not part of the architecture.
6. Delete stray scratch files under `docs/` if any (for example unused untitled notes).
7. Optional stretch (only if time remains):
   - Cache warm rebuild command
   - Slightly richer empty-state copy
   - Meta-driven autocomplete

### Exit check

- `pytest` passes offline (no real LLM required).
- README alone is enough to run the app with a configured API key.
- End-to-end manual path: form → recommendations → explanations grounded in dataset fields.
- Docs set is complete: problem statement, architecture, implementation plan.

---

## Suggested build order inside a day

If working in short sessions, use this cut of the phases:

| Session | Focus |
| --- | --- |
| 1 | Phase 0 + Phase 1 ingestion producing `restaurants.json` |
| 2 | Phase 2 filter + tests |
| 3 | Phase 3 prompt/LLM/grounding + fake client |
| 4 | Phase 4 API wiring |
| 5 | Phase 5 UI |
| 6 | Phase 6 tests and README |

## Definition of done (whole project)

The project is done when a user can:

1. Open the web UI.
2. Enter location, budget, cuisine, minimum rating, and optional extra preferences.
3. Receive top restaurants from the Hugging Face Zomato dataset that passed the structured filter.
4. See name, cuisine, rating, estimated cost, and an AI explanation for each recommendation.
5. Trust that every restaurant on screen came from the filtered candidate list, not from model invention.

That matches the “done” criteria in the problem statement and the grounding rules in the architecture.
