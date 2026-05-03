"""
data/generate_data.py
---------------------
Generates a realistic synthetic stress dataset and saves it as a CSV.

Run:
    python data/generate_data.py

Output:
    data/stress_dataset.csv  (1500 rows × 11 columns)
"""

import sys
from pathlib import Path

# Allow running from project root
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np
import pandas as pd

from app.config import DATASET_PATH, DATA_DIR

# ── Reproducibility ───────────────────────────────────────────────────────────
RANDOM_SEED = 42
N_SAMPLES = 1500

rng = np.random.default_rng(RANDOM_SEED)


def _generate_features(n: int) -> pd.DataFrame:
    """Sample each feature from a plausible real-world distribution."""

    age = rng.integers(18, 65, size=n).astype(float)
    gender = rng.integers(0, 2, size=n).astype(float)          # 0=female, 1=male

    # Sleep: most adults get 5–8 h; tail distributions on both ends
    sleep_hours = np.clip(rng.normal(6.5, 1.2, n), 3.0, 11.0)

    # Work hours: typical 6–10 h, with some outliers
    work_hours = np.clip(rng.normal(8.0, 1.5, n), 2.0, 14.0)

    # Screen time: 2–10 h
    screen_time = np.clip(rng.normal(5.0, 1.8, n), 0.5, 12.0)

    # Physical activity: hours per week (many sedentary, some very active)
    physical_activity = np.clip(rng.exponential(3.5, n), 0.0, 20.0)

    # Mood score 1–10 (slightly left-skewed → most people are "okay")
    mood_score = np.clip(rng.normal(6.0, 1.8, n), 1.0, 10.0).round().astype(float)

    # Anxiety level 1–10
    anxiety_level = np.clip(rng.normal(4.5, 2.0, n), 1.0, 10.0).round().astype(float)

    # Social interaction: hours/week
    social_interaction = np.clip(rng.normal(10.0, 5.0, n), 0.0, 40.0)

    # Work pressure 1–10
    work_pressure = np.clip(rng.normal(5.5, 2.0, n), 1.0, 10.0).round().astype(float)

    return pd.DataFrame(
        {
            "age": age,
            "gender": gender,
            "sleep_hours": sleep_hours.round(2),
            "work_hours": work_hours.round(2),
            "screen_time": screen_time.round(2),
            "physical_activity": physical_activity.round(2),
            "mood_score": mood_score,
            "anxiety_level": anxiety_level,
            "social_interaction": social_interaction.round(2),
            "work_pressure": work_pressure,
        }
    )


def _compute_stress_score(df: pd.DataFrame) -> np.ndarray:
    """
    Weighted formula that maps feature values to a raw stress score,
    then normalises to [0, 100].

    Positive contributors (increase stress):
        anxiety_level, work_pressure, screen_time, work_hours

    Negative contributors (reduce stress):
        sleep_hours, physical_activity, mood_score, social_interaction
    """
    raw = (
        # Positive drivers
          8.0  * df["anxiety_level"]          # scale 1–10 → up to 80
        + 7.0  * df["work_pressure"]           # scale 1–10 → up to 70
        + 3.5  * df["screen_time"]             # scale 0–12 → up to 42
        + 3.0  * df["work_hours"]              # scale 0–14 → up to 42
        # Negative drivers (subtract their beneficial effect)
        - 6.0  * df["sleep_hours"]             # more sleep → less stress
        - 4.0  * df["physical_activity"]       # more exercise → less stress
        - 5.0  * df["mood_score"]              # better mood → less stress
        - 0.5  * df["social_interaction"]      # more social → less stress (mild)
        # Slight positive from age (older → marginally more cumulative stress)
        + 0.1  * df["age"]
    )

    # Add realistic Gaussian noise
    noise = rng.normal(0, 5, len(df))
    raw = raw + noise

    # Normalise to [0, 100]
    raw_min, raw_max = raw.min(), raw.max()
    normalised = (raw - raw_min) / (raw_max - raw_min) * 100.0

    return normalised.round(2)


def generate_and_save(output_path: Path = DATASET_PATH, n: int = N_SAMPLES) -> pd.DataFrame:
    print(f"Generating {n} samples …")
    df = _generate_features(n)
    df["stress_score"] = _compute_stress_score(df)

    # Ensure output directory exists
    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)

    print(f"Dataset saved → {output_path}")
    print(df.describe().to_string())
    return df


if __name__ == "__main__":
    generate_and_save()
