"""
main.py - FastAPI application entry point.

Start the server with:
    uvicorn app.main:app --reload
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import API_DESCRIPTION, API_TITLE, API_VERSION, ALLOWED_ORIGINS
from app.model_loader import model_bundle
from app.predictor import predict_stress
from app.schemas import StressInput, StressOutput
from app.suggestions import generate_suggestions

# ── Logging setup ─────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s — %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)


# ── Lifespan (startup / shutdown) ─────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load the ML model once at startup; log shutdown on exit."""
    logger.info("Starting up — loading model bundle …")
    try:
        model_bundle.load()
        logger.info("Model ready ✓")
    except FileNotFoundError as exc:
        logger.error("STARTUP FAILED: %s", exc)
        raise RuntimeError(str(exc)) from exc
    yield
    logger.info("Shutting down — goodbye.")


# ── App factory ───────────────────────────────────────────────────────────────
app = FastAPI(
    title=API_TITLE,
    version=API_VERSION,
    description=API_DESCRIPTION,
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    """Health-check / welcome endpoint."""
    return {
        "message": "Intelligent Stress Level Predictor API is running.",
        "model_type": model_bundle.model_type,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    """Lightweight liveness probe (no model inference)."""
    return {"status": "ok", "model_loaded": True}


@app.post("/predict", response_model=StressOutput, tags=["Prediction"])
async def predict(payload: StressInput) -> StressOutput:
    """
    Predict the stress level for a given set of lifestyle inputs.

    - **stress_score**: Continuous score from 0 (no stress) to 100 (extreme stress).
    - **category**: Bucketed label — Low (0–33), Medium (34–66), High (67–100).
    - **top_factors**: The two features that contributed most to the prediction.
    - **suggestions**: Personalised, rule-based improvement recommendations.
    """
    try:
        stress_score, category, top_factors = predict_stress(payload)
        suggestions = generate_suggestions(payload, top_factors=top_factors)

        return StressOutput(
            stress_score=stress_score,
            category=category,
            top_factors=top_factors,
            suggestions=suggestions,
        )

    except Exception as exc:
        logger.exception("Prediction failed: %s", exc)
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(exc)}") from exc
