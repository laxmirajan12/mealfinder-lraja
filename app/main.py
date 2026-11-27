import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.api.routes import router as api_router
from app.config import DATA_CACHE_PATH, DATASET_ID
from app.services.ingestion import ensure_cache
from app.store.loader import load_restaurants

logger = logging.getLogger(__name__)

WEB_DIR = Path(__file__).resolve().parent / "web"


@asynccontextmanager
async def lifespan(app: FastAPI):
    logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
    try:
        ensure_cache(dataset_id=DATASET_ID, cache_path=DATA_CACHE_PATH)
        restaurants = load_restaurants(DATA_CACHE_PATH)
    except Exception:
        logger.exception(
            "Failed to load restaurant store (dataset_id=%s, cache=%s)",
            DATASET_ID,
            DATA_CACHE_PATH,
        )
        raise SystemExit(1) from None

    app.state.restaurants = restaurants
    app.state.store_loaded = True
    logger.info("Loaded %s restaurants into memory", len(restaurants))
    yield


app = FastAPI(
    title="Zomato Restaurant Recommendation API",
    description="AI-powered restaurant recommendations over the Zomato dataset.",
    version="0.1.0",
    lifespan=lifespan,
)
app.include_router(api_router)
app.mount("/assets", StaticFiles(directory=WEB_DIR), name="assets")


@app.get("/")
def index() -> FileResponse:
    return FileResponse(WEB_DIR / "index.html")


@app.get("/api/health")
def health(request: Request) -> dict:
    restaurants = getattr(request.app.state, "restaurants", None) or []
    store_loaded = bool(getattr(request.app.state, "store_loaded", False))
    return {
        "status": "ok" if store_loaded and restaurants else "degraded",
        "store_loaded": store_loaded,
        "restaurant_count": len(restaurants),
    }
