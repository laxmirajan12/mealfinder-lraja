"""OpenAI-compatible LLM client (Groq by default)."""

from __future__ import annotations

import json
import logging
from typing import Any, Callable, Optional

from openai import OpenAI

from app.config import LLM_API_KEY, LLM_BASE_URL, LLM_MODEL, LLM_TIMEOUT_SECONDS

logger = logging.getLogger(__name__)

CompleteFn = Callable[[str, str], str]


class LLMConfigError(RuntimeError):
    """Raised when required LLM settings are missing."""


class LLMError(RuntimeError):
    """Raised when the LLM call or response parsing fails."""


def is_configured(
    api_key: Optional[str] = None,
    base_url: Optional[str] = None,
    model: Optional[str] = None,
) -> bool:
    key = LLM_API_KEY if api_key is None else api_key
    url = LLM_BASE_URL if base_url is None else base_url
    mdl = LLM_MODEL if model is None else model
    return bool(key and url and mdl)


def _require_config() -> tuple[str, str, str]:
    if not is_configured():
        raise LLMConfigError(
            "LLM is not configured. Set LLM_API_KEY (or GROQ_API_KEY), "
            "LLM_BASE_URL, and LLM_MODEL in the environment or .env. "
            "For Groq: LLM_BASE_URL=https://api.groq.com/openai/v1 "
            "and LLM_MODEL=openai/gpt-oss-20b (or another Groq chat model)."
        )
    return LLM_API_KEY, LLM_BASE_URL, LLM_MODEL


def complete(system: str, user: str) -> str:
    """Call the configured chat model and return the assistant text."""
    api_key, base_url, model = _require_config()
    client = OpenAI(
        api_key=api_key,
        base_url=base_url,
        timeout=LLM_TIMEOUT_SECONDS,
    )
    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.2,
            response_format={"type": "json_object"},
        )
    except Exception as exc:  # noqa: BLE001 - surface provider errors clearly
        raise LLMError(f"LLM request failed: {exc}") from exc

    content = ""
    if response.choices:
        content = (response.choices[0].message.content or "").strip()
    if not content:
        raise LLMError("LLM returned an empty response.")
    return content


def parse_rankings_payload(text: str) -> dict[str, Any]:
    """Parse model output into {summary, rankings}. Raises LLMError on failure."""
    cleaned = text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if lines and lines[0].startswith("```"):
            lines = lines[1:]
        if lines and lines[-1].strip().startswith("```"):
            lines = lines[:-1]
        cleaned = "\n".join(lines).strip()

    try:
        payload = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise LLMError(f"LLM response was not valid JSON: {exc}") from exc

    if not isinstance(payload, dict):
        raise LLMError("LLM JSON root must be an object.")

    rankings = payload.get("rankings", [])
    if rankings is None:
        rankings = []
    if not isinstance(rankings, list):
        raise LLMError("LLM JSON 'rankings' must be a list.")

    summary = payload.get("summary", "")
    if summary is None:
        summary = ""
    if not isinstance(summary, str):
        summary = str(summary)

    normalized: list[dict[str, str]] = []
    for item in rankings:
        if not isinstance(item, dict):
            continue
        restaurant_id = item.get("id")
        explanation = item.get("explanation", "")
        if not isinstance(restaurant_id, str) or not restaurant_id.strip():
            continue
        if explanation is None:
            explanation = ""
        if not isinstance(explanation, str):
            explanation = str(explanation)
        normalized.append(
            {
                "id": restaurant_id.strip(),
                "explanation": explanation.strip(),
            }
        )

    return {"summary": summary.strip(), "rankings": normalized}


class FakeLLM:
    """Deterministic LLM stand-in for offline tests."""

    def __init__(self, payload: dict[str, Any] | str | list[dict[str, Any] | str]):
        if isinstance(payload, list):
            self._queue = [
                item if isinstance(item, str) else json.dumps(item) for item in payload
            ]
        elif isinstance(payload, str):
            self._queue = [payload]
        else:
            self._queue = [json.dumps(payload)]
        self.calls: list[tuple[str, str]] = []

    def complete(self, system: str, user: str) -> str:
        self.calls.append((system, user))
        if not self._queue:
            raise LLMError("FakeLLM has no more queued responses.")
        return self._queue.pop(0)
