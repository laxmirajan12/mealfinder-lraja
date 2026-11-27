import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

PROJECT_ROOT = Path(__file__).resolve().parent.parent

DATASET_ID = os.getenv(
    "DATASET_ID",
    "ManikaSaini/zomato-restaurant-recommendation",
)
DATA_CACHE_PATH = Path(
    os.getenv("DATA_CACHE_PATH", str(PROJECT_ROOT / "data" / "restaurants.json"))
)
if not DATA_CACHE_PATH.is_absolute():
    DATA_CACHE_PATH = PROJECT_ROOT / DATA_CACHE_PATH

MAX_CANDIDATES = int(os.getenv("MAX_CANDIDATES", "15"))
MAX_RESULTS = int(os.getenv("MAX_RESULTS", "5"))

# Groq (OpenAI-compatible) defaults. Override via .env as needed.
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "https://api.groq.com/openai/v1").rstrip("/")
LLM_API_KEY = os.getenv("LLM_API_KEY") or os.getenv("GROQ_API_KEY") or ""
LLM_MODEL = os.getenv("LLM_MODEL", "openai/gpt-oss-20b")
LLM_TIMEOUT_SECONDS = float(os.getenv("LLM_TIMEOUT_SECONDS", "30"))
