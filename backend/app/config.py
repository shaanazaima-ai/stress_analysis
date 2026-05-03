"""
config.py - Central configuration for the Stress Level Predictor backend.
All constants and path settings live here to avoid hardcoding elsewhere.
"""

import os
from pathlib import Path

# ── Project root (stress-backend/) ────────────────────────────────────────────
BASE_DIR = Path(__file__).resolve().parent.parent

# ── Model ─────────────────────────────────────────────────────────────────────
MODEL_DIR = BASE_DIR / "model"
MODEL_PATH = MODEL_DIR / "stress_model.pkl"

# ── Data ──────────────────────────────────────────────────────────────────────
DATA_DIR = BASE_DIR / "data"
DATASET_PATH = DATA_DIR / "stress_dataset.csv"

# ── Stress category thresholds ────────────────────────────────────────────────
STRESS_LOW_MAX = 33       # 0–33   → Low
STRESS_MEDIUM_MAX = 66    # 34–66  → Medium
                          # 67–100 → High

# ── Feature column names (must match training order) ─────────────────────────
FEATURE_COLUMNS = [
    "age",
    "gender",           # encoded: male=1, female=0
    "sleep_hours",
    "work_hours",
    "screen_time",
    "physical_activity",
    "mood_score",
    "anxiety_level",
    "social_interaction",
    "work_pressure",
]

# ── CORS settings ─────────────────────────────────────────────────────────────
DEFAULT_ALLOWED_ORIGINS = (
    "http://localhost:5173,"
    "http://127.0.0.1:5173,"
    "http://localhost:8000,"
    "http://127.0.0.1:8000"
)
_raw_allowed_origins = os.getenv("ALLOWED_ORIGINS", DEFAULT_ALLOWED_ORIGINS).strip()
ALLOWED_ORIGINS = ["*"] if _raw_allowed_origins == "*" else [
    origin.strip()
    for origin in _raw_allowed_origins.split(",")
    if origin.strip()
]

# ── API metadata ──────────────────────────────────────────────────────────────
API_TITLE = "Intelligent Stress Level Predictor"
API_VERSION = "1.0.0"
API_DESCRIPTION = (
    "Predicts stress score (0–100) from lifestyle inputs and returns "
    "category classification, top contributing factors, and personalised suggestions."
)
