# Architecture

Detailed architecture for the AI-powered restaurant recommendation service described in [problemStatement.md](problemStatement.md).

The service loads the Zomato restaurant dataset, filters it with the user’s structured preferences, and asks a large language model to rank that filtered set and explain each pick. The model never invents restaurants. Every displayed name, cuisine, rating, and cost comes from a row the filter already selected.

## Design principles

- **Filter first, then generate.** Location, budget, cuisine, and minimum rating are applied in code. The LLM only ranks and explains the candidates it is given.
- **Ground every recommendation.** The response may reference only restaurant ids from the candidate list. The server drops anything else before the UI sees it.
- **Keep the prompt small.** A large city can match hundreds of rows. The integration layer sends a capped, compact candidate list.
- **Separate data, rules, and language.** Ingestion, filtering, prompt construction, and the LLM client are independent modules with a single orchestration service in front of them.
- **Cache the cleaned dataset.** Hugging Face is read once (or when the cache is missing). Requests read a local processed file.

## System context

```mermaid
flowchart LR
    User[User] --> UI[Web UI]
    UI --> API[Recommendation API]
    API --> Orchestrator[Recommendation service]
    Orchestrator --> Store[(Processed restaurant store)]
    Orchestrator --> LLM[LLM provider]
    HF[Hugging Face dataset] --> Ingest[Ingestion job]
    Ingest --> Store
```

| Actor | Role |
| --- | --- |
| User | Enters location, budget, cuisine, minimum rating, and optional free-text preferences. Reads the ranked list. |
| Web UI | Collects the form and renders name, cuisine, rating, estimated cost, explanation, and an optional summary. |
| Recommendation API | Validates input and returns a structured recommendation response. |
| Recommendation service | Filters the store, builds the prompt, calls the LLM, and checks the answer against the candidate ids. |
| Processed restaurant store | Local cache of cleaned rows used by every request. |
| Ingestion job | Downloads the Hugging Face dataset, normalizes fields, and writes the store. |
| LLM provider | Ranks the supplied candidates and writes explanations. It does not search the web or the full dataset. |

## Runtime view

One recommendation request moves through five stages. Stages 1–3 and 5 are deterministic. Stage 4 is the only model call.

```mermaid
sequenceDiagram
    participant UI as Web UI
    participant API as Recommendation API
    participant Svc as Recommendation service
    participant Store as Restaurant store
    participant LLM as LLM provider

    UI->>API: POST /recommendations
    API->>Svc: validated preferences
    Svc->>Store: load cleaned rows
    Store-->>Svc: restaurants
    Svc->>Svc: filter, score, cap candidates
    alt no candidates
        Svc-->>API: empty result
        API-->>UI: message, no model call
    else candidates exist
        Svc->>LLM: prompt with candidate records
        LLM-->>Svc: ranked ids, explanations, summary
        Svc->>Svc: keep only known ids, attach source fields
        Svc-->>API: grounded recommendations
        API-->>UI: top results
    end
```

## Logical components

### 1. Data ingestion

Runs at startup if the cache is missing, and on demand when the cache should be rebuilt.

Responsibilities:

- Load `ManikaSaini/zomato-restaurant-recommendation` from Hugging Face.
- Map raw columns onto the internal restaurant record below.
- Parse rating strings such as `4.1/5` into a float. Drop rows whose rating cannot be parsed (`NEW`, `-`, blank).
- Parse cost strings such as `1,200` into an integer (approximate cost for two). Drop rows with no cost when a budget band is required later; keep them only if cost is absent and budget is not applied. Ingestion itself retains rows that have a name and a location.
- Normalize location and cuisine text: trim, collapse internal whitespace, and store a lowercase match key beside the display value.
- Split comma-separated cuisines into a list.
- Deduplicate on name + location + cuisines, keeping the row with the higher vote count.
- Write the result to a local file the API can memory-map or load once.

Source fields this dataset is expected to provide, and the internal field each one feeds:

| Source field | Internal field | Notes |
| --- | --- | --- |
| `name` | `name` | Required. |
| `location` | `location` | Primary location match. |
| `listed_in(city)` | `listed_city` | Secondary location hint. |
| `cuisines` | `cuisines` | Split on commas. |
| `rate` | `rating` | Parsed to a float on a 5-point scale. |
| `votes` | `votes` | Tie-break and pre-rank signal. |
| `approx_cost(for two people)` | `cost_for_two` | Parsed integer. Drives budget bands. |
| `rest_type` | `rest_type` | Passed through for explanations (Casual Dining, Quick Bites, …). |
| `online_order` | `online_order` | Yes/No. Useful for “quick service” style preferences. |
| `book_table` | `book_table` | Yes/No. |
| `dish_liked` | `dish_liked` | Optional color for explanations. |
| `listed_in(type)` | `listed_type` | Delivery, Dine-out, Buffet, and similar. |

Rows missing `name` or `location` are discarded. The processed store is the only dataset the request path reads.

### 2. Processed restaurant store

In-process list (or a small embedded table) loaded at startup from the ingestion output. A restaurant record looks like this:

```json
{
  "id": "r_1042",
  "name": "Example Kitchen",
  "location": "Banashankari",
  "location_key": "banashankari",
  "listed_city": "Banashankari",
  "cuisines": ["Italian", "Continental"],
  "cuisine_keys": ["italian", "continental"],
  "rating": 4.2,
  "votes": 980,
  "cost_for_two": 800,
  "budget_band": "medium",
  "rest_type": "Casual Dining",
  "online_order": true,
  "book_table": false,
  "dish_liked": "Pasta, Tiramisu",
  "listed_type": "Dine-out"
}
```

`id` is assigned during ingestion and is stable for the life of a cache file. `budget_band` is computed from `cost_for_two` using the bands in the filter section so request-time filtering is a string compare.

### 3. Web UI

A single page with two regions.

**Preference form**

- Location: text input, required. Placeholder example: Bangalore localities such as `Banashankari`, `Indiranagar`.
- Budget: required choice of `low`, `medium`, or `high`.
- Cuisine: text input, required. One cuisine per request in the first version (Italian, Chinese, North Indian).
- Minimum rating: number input from 0 to 5, step 0.1, default 3.5.
- Additional preferences: optional textarea (family-friendly, quick service, outdoor seating).
- Submit calls `POST /api/recommendations` and shows a loading state until the response returns.

**Results**

- A short AI summary when the API returns one.
- A list of the top recommendations. Each card shows restaurant name, cuisine, rating, estimated cost for two, location, and the explanation.
- An empty state when the filter matches nothing, with the preferences echoed so the user can loosen them.
- An error state when the API or the model call fails.

The UI displays server fields for name, cuisine, rating, and cost. It displays the model text only for the explanation and the summary.

### 4. Recommendation API

HTTP service in front of the recommendation service.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Process is up and the restaurant store is loaded. |
| `GET` | `/api/meta` | Locations and cuisines present in the store, for form hints. |
| `POST` | `/api/recommendations` | Run filter + LLM ranking and return grounded results. |

`POST /api/recommendations` body:

```json
{
  "location": "Banashankari",
  "budget": "medium",
  "cuisine": "Italian",
  "min_rating": 4.0,
  "additional_preferences": "quiet enough for a family dinner"
}
```

Validation:

- `location`, `budget`, and `cuisine` are required.
- `budget` is one of `low`, `medium`, `high`.
- `min_rating` defaults to `0` and must be between 0 and 5.
- `additional_preferences` is optional, trimmed, and capped (500 characters) so it cannot dominate the prompt.

Success body:

```json
{
  "summary": "Two Italian places in Banashankari fit a medium budget and a quieter dinner.",
  "candidate_count": 6,
  "recommendations": [
    {
      "id": "r_1042",
      "name": "Example Kitchen",
      "cuisines": ["Italian", "Continental"],
      "rating": 4.2,
      "votes": 980,
      "cost_for_two": 800,
      "location": "Banashankari",
      "rank": 1,
      "explanation": "Rated 4.2 with a cost for two inside the medium band, and the dining style fits a family dinner."
    }
  ]
}
```

Empty-filter body uses the same shape with `recommendations: []`, `candidate_count: 0`, and a summary that states no rows matched. That path does not call the LLM.

### 5. Integration layer

Pure functions called by the recommendation service. No network I/O.

**Structured filter.** A row is kept when all of the following hold:

- Location key equals the user’s location key, or the listed-city key equals it. Match is case-insensitive after trim. A value of a city name such as `Bangalore` matches listed city or location when the store’s city field contains it; locality names match `location`.
- `budget_band` equals the requested band.
- At least one cuisine key contains the requested cuisine key (substring, so `indian` matches `north indian`).
- `rating >= min_rating`.

**Pre-rank and cap.** Sort survivors by rating descending, then votes descending. Keep at most 15 candidates. This list is what the model sees and the maximum set it may recommend from.

**Prompt builder.** Produces two messages:

- System message: the model is a restaurant recommender. It must rank only the supplied restaurants, return JSON, and refuse to add restaurants that are not in the list. Explanations must cite concrete fields (rating, cost, cuisine, rest type, online order) and the user’s additional preferences when those preferences are present.
- User message: the preference object plus the candidate array. Each candidate includes `id`, `name`, `location`, `cuisines`, `rating`, `votes`, `cost_for_two`, `rest_type`, `online_order`, `book_table`, `listed_type`, and `dish_liked`.

Requested model output, parsed as JSON:

```json
{
  "summary": "one or two sentences",
  "rankings": [
    { "id": "r_1042", "explanation": "why this row fits" }
  ]
}
```

The prompt asks for at most 5 rankings, best first.

### 6. Recommendation engine

A thin LLM client behind an interface:

```text
complete(system: str, user: str) -> str
```

The default implementation is an OpenAI-compatible chat completion endpoint configured with:

- `LLM_BASE_URL`
- `LLM_API_KEY`
- `LLM_MODEL`
- `LLM_TIMEOUT_SECONDS` (default 30)

The client requests a JSON object response when the provider supports it. The service parses the text as JSON. On invalid JSON it retries once with a shorter reminder to return only the JSON object. A second failure becomes an API error. The user still receives a clear failure, and the server does not show unparsed model prose as if it were a recommendation.

**Grounding check**, applied to every parsed ranking:

- Drop entries whose `id` is not in the candidate set.
- Drop duplicate ids, keeping the first.
- Attach name, cuisines, rating, votes, cost, and location from the store, not from the model.
- If the model returns no valid ids, respond with an error rather than an empty success that looks like “no restaurants.”
- Trim explanations to a reasonable length (about 400 characters).

The engine returns at most 5 grounded recommendations.

### 7. Output display

Covered by the Web UI. The contract the UI depends on is the success body above. Cards are ordered by `rank`. Cost is shown as the dataset’s approximate cost for two, labeled as an estimate. Rating is shown on the 5-point scale with the vote count beside it.

## Budget bands

Bands are computed from `cost_for_two` during ingestion and stored on the row.

| Band | Approximate cost for two |
| --- | --- |
| low | ₹500 or less |
| medium | ₹501 to ₹1,500 |
| high | above ₹1,500 |

Thresholds live in one configuration object so they can change without touching filter code.

## Module layout

```text
zomato/
  docs/
    problemStatement.md
    architecture.md
  app/
    main.py                      # app startup, store load, route mount
    api/
      routes.py                  # /health, /meta, /recommendations
      schemas.py                 # request and response models
    domain/
      models.py                  # Restaurant and Preference types
      filter.py                  # structured filter, sort, cap
      budget.py                  # cost_for_two -> band
      grounding.py               # id check and field attach
    services/
      ingestion.py               # Hugging Face load, clean, write cache
      prompt.py                  # system + user messages
      llm.py                     # OpenAI-compatible client
      recommender.py             # orchestration
    store/
      loader.py                  # read processed file into memory
    web/
      index.html                 # form + results
      styles.css
      app.js
  data/
    restaurants.json             # generated cache, not hand-edited
  tests/
    test_filter.py
    test_budget.py
    test_grounding.py
    test_recommender.py          # LLM client replaced with a fake
  requirements.txt
  .env.example
```

Dependency direction is one-way: `api` → `services` → `domain`. `domain` does not import the LLM client or the web layer. Tests for filter, budget, and grounding run without a network call.

## Configuration

| Variable | Purpose |
| --- | --- |
| `LLM_BASE_URL` | OpenAI-compatible API root. |
| `LLM_API_KEY` | Secret for that API. Never written into the repo or the prompt logs. |
| `LLM_MODEL` | Model name sent on the chat request. |
| `LLM_TIMEOUT_SECONDS` | Client timeout. |
| `DATASET_ID` | Default `ManikaSaini/zomato-restaurant-recommendation`. |
| `DATA_CACHE_PATH` | Default `data/restaurants.json`. |
| `MAX_CANDIDATES` | Default 15. Rows sent to the model. |
| `MAX_RESULTS` | Default 5. Rows returned to the UI. |

`.env.example` lists the keys with empty secrets. The process reads them at startup and refuses to serve `/api/recommendations` when the LLM settings are missing, while `/api/health` still reports that the store loaded.

## Failure behavior

| Situation | Behavior |
| --- | --- |
| Store file missing | Startup runs ingestion. If that fails, the process exits with a log line naming the dataset id. |
| Invalid request body | HTTP 422 with field errors. No model call. |
| Filter matches nothing | HTTP 200 with an empty list and a summary. No model call. |
| LLM timeout or HTTP error | HTTP 502. UI shows a retry message. |
| Unparseable model output after one retry | HTTP 502. |
| Model cites unknown ids | Those ids are removed. Remaining valid ids are returned. |
| Model cites zero known ids | HTTP 502. |

Logs include the request’s location, budget, cuisine, candidate count, and latency. Logs omit the API key and the full additional-preferences text.

## Request lifecycle in code

`recommender.recommend(preferences)` is the only function the route calls.

1. Load restaurants from the in-memory store.
2. `filter.match(restaurants, preferences)` applies location, budget, cuisine, and rating.
3. If the list is empty, return the empty response.
4. `filter.cap(matches)` sorts and keeps `MAX_CANDIDATES`.
5. `prompt.build(preferences, candidates)` returns system and user strings.
6. `llm.complete(...)` returns text.
7. Parse JSON. Retry once on failure.
8. `grounding.apply(parsed, candidates)` attaches store fields and enforces the id allow-list.
9. Return summary plus up to `MAX_RESULTS` recommendations.

## Testing

- **Budget:** boundary costs ₹500, ₹501, ₹1,500, and ₹1,501 fall in the expected bands. Unparseable costs do not receive a band.
- **Filter:** a row fails when any one of location, budget, cuisine, or rating misses. Cuisine match is case-insensitive. Location match trims and ignores case.
- **Cap:** more than 15 matches yield the 15 highest rating-then-votes rows.
- **Grounding:** unknown ids and duplicates disappear. Name, rating, and cost on the result equal the store row, even if the model text mentioned different numbers.
- **Orchestration:** a fake LLM that returns a known id produces a grounded card. A fake that returns an unknown id produces the 502 path. An empty filter does not call the fake.

## Boundaries

This architecture covers a single-user recommendation flow over one public dataset. It does not include user accounts, saved searches, live Zomato availability, booking, or payment. Additional preferences influence ranking and explanations only. They do not add a second retrieval step beyond the structured filter.
