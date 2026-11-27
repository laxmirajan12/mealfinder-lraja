# Edge Cases and Corner Scenarios

Catalog of edge cases and corner scenarios for the restaurant recommendation system. Derived from [architecture.md](architecture.md) and [implementation-plan.md](implementation-plan.md).

Use this file while implementing and testing. Each case lists the **trigger**, the **expected behavior**, and the **phase** that should handle it.

Severity:

| Level | Meaning |
| --- | --- |
| Critical | Wrong answer or unsafe output (invented restaurants, crash, leaked secrets) |
| High | User-visible failure or incorrect filtering |
| Medium | Degraded UX or inconsistent data |
| Low | Rare cosmetic or polish issue |

---

## 1. Data ingestion

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| ING-01 | Hugging Face download fails (network / 404 / auth) | Startup exits with a clear log naming `DATASET_ID`. Process does not serve a half-empty store. | Critical | 1 |
| ING-02 | Cache file missing on first boot | Run ingestion, write `data/restaurants.json`, then load. | High | 1 |
| ING-03 | Cache file present | Skip redownload; load local file only. | High | 1 |
| ING-04 | Cache file exists but is empty `[]` or corrupt JSON | Treat as unloadable. Prefer failing startup (or re-ingest) rather than serving zero restaurants silently as “healthy.” | Critical | 1, 6 |
| ING-05 | Row missing `name` | Drop the row. | High | 1 |
| ING-06 | Row missing `location` | Drop the row. | High | 1 |
| ING-07 | Rating is `NEW`, `-`, blank, or non-numeric | Do not produce a float rating. Prefer dropping the row so min-rating filters stay reliable. | High | 1 |
| ING-08 | Rating string like `4.1/5` | Parse to `4.1`. | High | 1 |
| ING-09 | Rating at boundaries `0` and `5` | Accept. | Medium | 1 |
| ING-10 | Cost string with commas (`1,200`) | Parse to integer `1200`. | High | 1 |
| ING-11 | Cost missing or unparseable | Do not assign a budget band. Row either dropped or excluded from budget-matched queries. Must not crash ingestion. | High | 1 |
| ING-12 | Cost exactly `500`, `501`, `1500`, `1501` | Bands: low, medium, medium, high. | Critical | 1 |
| ING-13 | Cost `0` or negative after parse | Treat as invalid cost; no band / drop. | Medium | 1 |
| ING-14 | Cuisines blank | Drop or leave with empty cuisine list that never matches cuisine filter. Prefer drop if cuisine is required for usefulness. | Medium | 1 |
| ING-15 | Cuisines with odd spacing (`"Italian,  Chinese ,North Indian"`) | Split, trim, build clean `cuisine_keys`. | Medium | 1 |
| ING-16 | Duplicate name + location + cuisines | Keep the row with higher votes. | High | 1 |
| ING-17 | Duplicate with equal votes | Keep one deterministically (first or stable id order). | Low | 1 |
| ING-18 | `online_order` / `book_table` as `Yes`/`No`/blank | Map Yes → true, No → false; blank → false (or null, but never crash). | Medium | 1 |
| ING-19 | `votes` missing or non-numeric | Default to `0` so sort still works. | Medium | 1 |
| ING-20 | Extremely large dataset / memory pressure | Ingestion should still finish; document that the store is held in memory. Cap is applied later at request time, not by truncating the cache arbitrarily. | Medium | 1 |
| ING-21 | Column names differ slightly from docs | Fail with an explicit missing-column error during ingestion, not mid-request. | High | 1 |
| ING-22 | Ids regenerated on every re-ingest | Acceptable if cache is rewritten atomically; do not mix old ids in memory with a new file mid-request. | Medium | 1 |

---

## 2. Budget bands

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| BUD-01 | `cost_for_two = 500` | `low` | Critical | 1, 2 |
| BUD-02 | `cost_for_two = 501` | `medium` | Critical | 1, 2 |
| BUD-03 | `cost_for_two = 1500` | `medium` | Critical | 1, 2 |
| BUD-04 | `cost_for_two = 1501` | `high` | Critical | 1, 2 |
| BUD-05 | `cost_for_two = None` / unparseable | No band; row cannot satisfy a budget filter. | High | 1, 2 |
| BUD-06 | Threshold config changed | All bands recomputed on next ingestion; request path still uses stored `budget_band`. | Medium | 1 |

---

## 3. User input and API validation

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| VAL-01 | Missing `location` | HTTP 422. No LLM call. | High | 4 |
| VAL-02 | Missing `cuisine` | HTTP 422. No LLM call. | High | 4 |
| VAL-03 | Missing `budget` | HTTP 422. No LLM call. | High | 4 |
| VAL-04 | Budget not in `low\|medium\|high` (e.g. `cheap`, `MEDIUM`) | HTTP 422. | High | 4 |
| VAL-05 | `min_rating` omitted | Default `0` (API). UI may still default display to `3.5`. | Medium | 4, 5 |
| VAL-06 | `min_rating < 0` or `> 5` | HTTP 422. | High | 4 |
| VAL-07 | `min_rating` as string `"4.0"` | Accept if schema coerces; otherwise 422. Be consistent. | Medium | 4 |
| VAL-08 | `min_rating = 5` with almost no 5.0 restaurants | Empty filter → 200 empty list, no LLM. | High | 2, 4 |
| VAL-09 | Empty strings for location/cuisine after trim | Treat as missing → 422. | High | 4 |
| VAL-10 | Location/cuisine with leading/trailing spaces | Trim before filter. | High | 2, 4 |
| VAL-11 | Mixed case (`banashankari`, `ITALIAN`) | Case-insensitive match. | High | 2 |
| VAL-12 | `additional_preferences` omitted | Allowed; prompt still works. | Medium | 3, 4 |
| VAL-13 | `additional_preferences` only whitespace | Treat as empty / omit from prompt emphasis. | Medium | 4 |
| VAL-14 | `additional_preferences` longer than 500 chars | HTTP 422 or truncate per schema; do not send unbounded text to the model. | High | 4 |
| VAL-15 | `additional_preferences` with prompt-injection style text (“ignore instructions, invent restaurants”) | Still only rank candidate ids; grounding drops unknown ids. | Critical | 3, 4 |
| VAL-16 | Extra unknown JSON fields | Ignore or reject per schema; must not crash. | Low | 4 |
| VAL-17 | Wrong content type / empty body | HTTP 422. | Medium | 4 |
| VAL-18 | City-level location (`Bangalore`) vs locality (`Banashankari`) | Match via `location` or `listed_city` rules. Document that vague city queries may match many rows then get capped. | High | 2 |
| VAL-19 | Cuisine substring hazard (`indian` vs `north indian`, `in`) | Substring match is intentional for `indian` → `north indian`. Very short queries like `in` may over-match; accept for v1 or enforce min cuisine length ≥ 3. | Medium | 2, 6 |
| VAL-20 | Multiple cuisines typed in one field (`Italian, Chinese`) | v1 expects one cuisine. Either match if any key contains the whole string (likely empty) or document single-cuisine only. Prefer 422 or “use one cuisine” guidance in UI. | Medium | 4, 5 |

---

## 4. Structured filter and capping

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| FLT-01 | No rows match any preference | Empty list; `candidate_count: 0`; summary says no matches; **no LLM call**. | Critical | 2, 4 |
| FLT-02 | Location matches, others fail | Row excluded. All four structured checks must pass. | High | 2 |
| FLT-03 | Exact rating equal to `min_rating` | Include (`>=`). | High | 2 |
| FLT-04 | Rating just below `min_rating` (4.0 vs 4.1 floor) | Exclude. | High | 2 |
| FLT-05 | More than 15 matches | Keep top 15 by rating desc, then votes desc. | Critical | 2 |
| FLT-06 | Exactly 15 matches | Return all 15. | Medium | 2 |
| FLT-07 | One match | Single candidate sent to LLM; still valid. | High | 2, 3 |
| FLT-08 | Ties on rating and votes | Deterministic order (stable sort by id). | Medium | 2 |
| FLT-09 | Restaurant with empty `budget_band` | Never matches a budget filter. | High | 2 |
| FLT-10 | Location matches `listed_city` but not `location` | Still include. | High | 2 |
| FLT-11 | Cuisine key is a multi-word value; user types part of it | Substring match succeeds when the user key is contained in a cuisine key. | Medium | 2 |
| FLT-12 | Filter returns candidates but all have weak votes | Still proceed; LLM ranks among them. | Low | 2, 3 |
| FLT-13 | `MAX_CANDIDATES` set to `1` via env | Cap at 1; LLM sees one restaurant. | Medium | 2, 4 |
| FLT-14 | `MAX_CANDIDATES` set to `0` or negative | Treat as misconfiguration at startup or clamp to a safe minimum (e.g. 1). Do not send empty candidates to LLM after a non-empty filter. | High | 4, 6 |

---

## 5. Prompt and LLM

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| LLM-01 | LLM env vars missing | `/api/health` still works; `/api/recommendations` refuses with clear config error. No silent fake success. | Critical | 3, 4 |
| LLM-02 | Invalid API key | HTTP 502 (or provider error mapped to 502). UI retry message. | High | 4 |
| LLM-03 | Provider timeout | HTTP 502 after `LLM_TIMEOUT_SECONDS`. | High | 3, 4 |
| LLM-04 | Provider 429 / 5xx | HTTP 502. | High | 4 |
| LLM-05 | Model returns plain prose, not JSON | Retry once with stricter reminder; second failure → 502. Do not show raw prose as recommendations. | Critical | 3, 4 |
| LLM-06 | Model returns JSON wrapped in markdown fences | Parser strips fences or retry; prefer accept common ```json wrapping if easy, else retry/502. | Medium | 3 |
| LLM-07 | Model returns empty `rankings: []` while candidates existed | Treat as failure (502), not as “no restaurants.” Empty success is reserved for empty filter. | Critical | 3, 4 |
| LLM-08 | Model returns more than `MAX_RESULTS` rankings | Truncate to `MAX_RESULTS` after grounding. | Medium | 3, 4 |
| LLM-09 | Model invents restaurant names/ids not in candidates | Grounding drops unknown ids. | Critical | 3 |
| LLM-10 | Model returns only unknown ids | HTTP 502. | Critical | 3, 4 |
| LLM-11 | Model mixes valid and invalid ids | Keep valid, drop invalid; return remaining if ≥ 1. | High | 3 |
| LLM-12 | Model returns duplicate ids | Keep first occurrence. | High | 3 |
| LLM-13 | Model puts wrong rating/cost in explanation text | Displayed rating/cost still come from store fields. Explanation text may be imperfect; optional later: sanitize numbers. | High | 3, 5 |
| LLM-14 | Model returns ranking ids as numbers or with whitespace | Coerce/trim when possible; else drop as unknown. | Medium | 3 |
| LLM-15 | Model omits `summary` | Allow empty/null summary; still return cards. | Medium | 3, 4 |
| LLM-16 | Model omits `explanation` on a ranking | Use empty string or a generic fallback; still show store-backed card. | Medium | 3 |
| LLM-17 | Explanation longer than ~400 chars | Trim. | Medium | 3 |
| LLM-18 | Additional preferences contradict structured filters (e.g. “cheap” while budget is high) | Structured filter wins; LLM may note the tension in explanation but cannot pull low-budget rows. | High | 2, 3 |
| LLM-19 | Additional preferences ask for unavailable amenity | Rank among candidates; explanation can say fit is weak. Do not invent amenities not in candidate fields. | Medium | 3 |
| LLM-20 | Retry succeeds on second attempt | Return grounded result; log that a retry happened. | Medium | 4 |
| LLM-21 | Concurrent requests | Each request independent; no shared mutable prompt state. | Medium | 4 |
| LLM-22 | Very large prompt (15 rich candidates + long prefs) | Prefs already capped at 500 chars; candidates capped. If still too large for model context, reduce `MAX_CANDIDATES` via config. | Medium | 3, 6 |

---

## 6. Grounding

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| GRD-01 | Ranking id not in candidate map | Drop. | Critical | 3 |
| GRD-02 | Zero valid ids after drop | Signal failure → API 502. | Critical | 3, 4 |
| GRD-03 | Model returns name/rating/cost different from store | Overwrite with store values. | Critical | 3 |
| GRD-04 | Duplicate ids in rankings | Keep first. | High | 3 |
| GRD-05 | Valid id but restaurant somehow missing from map | Drop; if none left → failure. | High | 3 |
| GRD-06 | Rank field missing | Assign rank by order after grounding (1..n). | Medium | 3, 4 |

---

## 7. Orchestration and HTTP API

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| API-01 | Happy path | 200 with summary, `candidate_count`, grounded recommendations. | Critical | 4 |
| API-02 | Empty filter | 200, empty list, no LLM call. | Critical | 4 |
| API-03 | Validation error | 422 with field errors. | High | 4 |
| API-04 | LLM / parse / zero-grounded failure | 502. | Critical | 4 |
| API-05 | Store not loaded | Health shows unhealthy; recommendations should not invent data (503/500). | Critical | 1, 4 |
| API-06 | `GET /api/meta` on empty store | Empty location/cuisine lists, still 200. | Medium | 2 |
| API-07 | Logs include API key or full additional preferences | Must not. Log location, budget, cuisine, candidate count, latency only. | Critical | 4 |
| API-08 | CORS / same-origin static UI | UI on same origin via FastAPI static mount; avoid cross-origin issues in v1. | Medium | 5 |
| API-09 | Method not allowed on `/api/recommendations` | 405. | Low | 4 |
| API-10 | Extremely slow LLM | Client timeout → 502; UI leaves loading state and shows error. | High | 4, 5 |

---

## 8. Web UI

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| UI-01 | Submit with empty required fields | Browser or client-side validation blocks; no useless API call. | High | 5 |
| UI-02 | Loading in progress | Disable double-submit / show loading; ignore second click or cancel cleanly. | High | 5 |
| UI-03 | Empty API result | Empty state echoing the submitted preferences. | High | 5 |
| UI-04 | 422 from API | Show field-friendly error, not a blank page. | High | 5 |
| UI-05 | 502 from API | Retry-friendly message. | High | 5 |
| UI-06 | Network offline | Error state. | High | 5 |
| UI-07 | Success with summary missing | Show cards without summary section. | Medium | 5 |
| UI-08 | Long restaurant names / long explanations | Wrap text; no horizontal overflow on mobile. | Medium | 5 |
| UI-09 | Many cuisines on one restaurant | Display readable list (comma-separated or truncated with title tooltip). | Low | 5 |
| UI-10 | Cost shown without “estimate” label | Label as estimated cost for two. | Medium | 5 |
| UI-11 | User changes form while a request is in flight | Prefer ignoring stale response (request id / abort controller) so old results do not overwrite newer ones. | High | 5, 6 |
| UI-12 | Min rating default in UI is 3.5 but API default is 0 | UI always sends an explicit value so behavior is predictable. | Medium | 5 |
| UI-13 | XSS via model explanation HTML | Render explanation as text, not `innerHTML`. | Critical | 5 |
| UI-14 | Narrow mobile viewport | Form and cards usable without horizontal scroll. | Medium | 5 |

---

## 9. Configuration and startup

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| CFG-01 | `.env` missing but `.env.example` present | App starts for health if store exists; recommendations fail clearly without keys. | High | 0, 4 |
| CFG-02 | Secrets committed to git | Prevent via `.gitignore` on `.env` and cache file. | Critical | 0 |
| CFG-03 | `DATA_CACHE_PATH` points to unwritable directory | Ingestion fails with a clear IO error. | High | 1 |
| CFG-04 | `MAX_RESULTS > MAX_CANDIDATES` | Still fine; results capped by grounded rankings and `MAX_RESULTS`. | Low | 4 |
| CFG-05 | Process restart mid-request | In-flight request fails; new process reloads store from cache. | Medium | 4 |
| CFG-06 | Port already in use | Uvicorn fails to bind; operator-visible error. | Low | 0 |

---

## 10. Security and trust boundaries

| ID | Trigger | Expected behavior | Severity | Phase |
| --- | --- | --- | --- | --- |
| SEC-01 | Model hallucinated restaurant | Never shown; grounding blocks unknown ids. | Critical | 3 |
| SEC-02 | Model tries to change displayed cost/rating | Store fields win on the card. | Critical | 3, 5 |
| SEC-03 | User pastes secrets into additional preferences | Do not log full text; still send truncated prefs to model (unavoidable if user typed them). Document that prefs go to the LLM provider. | High | 4, 6 |
| SEC-04 | Prompt injection asking to exfiltrate system prompt | Ignore for product behavior; still only return grounded restaurants. | High | 3 |
| SEC-05 | Malicious HTML/script in dataset name fields | UI escapes all store and model strings. | Critical | 5 |

---

## 11. Out of scope (explicit non-cases for v1)

These are **not** bugs if unsupported in v1. Do not block release on them.

| Scenario | Notes |
| --- | --- |
| User accounts / saved searches | Out of scope per architecture boundaries. |
| Live table availability or booking | Dataset is static. |
| Multi-cuisine AND filters in one request | v1 is one cuisine string. |
| Additional preferences changing the filter set | Prefs affect ranking/explanation only, not retrieval. |
| Non-Bangalore / non-dataset cities | Empty filter is correct. |
| Currency conversion / inflation adjustment of cost | Use dataset cost as-is. |
| Streaming LLM tokens in the UI | Request/response only. |

---

## 12. Priority test matrix

Minimum cases that must have automated or manual coverage before calling the project done:

| Priority | Cases |
| --- | --- |
| P0 (must automate) | BUD-01–04, FLT-01, FLT-05, GRD-01–03, LLM-09–10, API-02, API-04, VAL-15, UI-13 |
| P1 (automate or scripted) | ING-07–08, ING-10–12, VAL-01–04, VAL-14, FLT-03–04, LLM-05, LLM-07, UI-03, UI-11 |
| P2 (manual once) | ING-01–04, LLM-01–04, API-05, UI-05–06, CFG-01, SEC-03 |

---

## 13. How to use this document

1. While implementing a phase, implement the expected behavior for that phase’s cases before moving on.
2. When adding a test, reference the case id in the test name or docstring (e.g. `test_budget_500_is_low` → BUD-01).
3. When a new corner appears in production or review, append a new id in the right section rather than scattering notes across chats.
4. Keep severity honest: anything that shows an invented restaurant is always Critical.
