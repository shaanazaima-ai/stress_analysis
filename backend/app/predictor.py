"""
predictor.py - Core prediction logic.

Converts a validated StressInput into a numpy feature vector,
runs inference, derives the stress category, extracts the top
contributing features, and returns everything needed for the response.
"""

import logging
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd

from app.config import FEATURE_COLUMNS, STRESS_LOW_MAX, STRESS_MEDIUM_MAX
from app.model_loader import model_bundle
from app.schemas import StressInput

logger = logging.getLogger(__name__)


# ── Helpers ───────────────────────────────────────────────────────────────────

def _encode_input(data: StressInput) -> pd.DataFrame:
    """
    Convert a StressInput Pydantic model into a single-row DataFrame
    with named columns matching exactly those used during training.

    Gender is label-encoded: male → 1, female → 0.
    Using a DataFrame (rather than a bare numpy array) keeps sklearn
    feature-name validation happy and avoids UserWarning noise.
    """
    gender_map = {"male": 1.0, "female": 0.0, "other": 0.5}
    gender_encoded = gender_map.get(data.gender, 0.5)

    row: Dict[str, float] = {
        "age": float(data.age),
        "gender": float(gender_encoded),
        "sleep_hours": data.sleep_hours,
        "work_hours": data.work_hours,
        "screen_time": data.screen_time,
        "physical_activity": data.physical_activity,
        "mood_score": float(data.mood_score),
        "anxiety_level": float(data.anxiety_level),
        "social_interaction": data.social_interaction,
        "work_pressure": float(data.work_pressure),
    }

    return pd.DataFrame([row], columns=FEATURE_COLUMNS)


def _categorise(score: float) -> str:
    """Map a numeric stress score to a categorical label."""
    if score <= STRESS_LOW_MAX:
        return "Low"
    elif score <= STRESS_MEDIUM_MAX:
        return "Medium"
    return "High"


def _top_factors(n: int = 2) -> List[str]:
    """
    Return the top-n feature names ranked by importance.
    Falls back to a static order when importances are unavailable
    (e.g. when the fallback LinearRegression model was selected).
    """
    importances: Dict[str, float] = model_bundle.feature_importances

    if importances:
        sorted_features = sorted(importances, key=importances.get, reverse=True)
        return sorted_features[:n]

    # Sensible static fallback based on domain knowledge
    fallback_order = [
        "anxiety_level",
        "work_pressure",
        "mood_score",
        "sleep_hours",
        "work_hours",
        "screen_time",
        "physical_activity",
        "social_interaction",
        "age",
        "gender",
    ]
    return fallback_order[:n]


# ── Public API ────────────────────────────────────────────────────────────────

def predict_stress(data: StressInput) -> Tuple[float, str, List[str]]:
    """
    Run the ML model and return (stress_score, category, top_factors).

    Args:
        data: Validated request payload.

    Returns:
        stress_score  – float in [0, 100]
        category      – "Low" | "Medium" | "High"
        top_factors   – list of top 2 feature names
    """
    feature_vector = _encode_input(data)

    raw_score: float = model_bundle.model.predict(feature_vector)[0]

    # Clip to [0, 100] to guard against extrapolation artefacts
    stress_score = float(np.clip(raw_score, 0.0, 100.0))
    stress_score = round(stress_score, 2)

    category = _categorise(stress_score)
    top_factors = _top_factors(n=2)

    logger.debug(
        "Prediction → score=%.2f  category=%s  top_factors=%s",
        stress_score,
        category,
        top_factors,
    )

    return stress_score, category, top_factors
