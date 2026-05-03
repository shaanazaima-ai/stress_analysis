"""
training/train_model.py
-----------------------
Trains a Random Forest Regressor and a Linear Regression on the synthetic
stress dataset, selects the best model by R² on the test set, and saves
the winner as model/stress_model.pkl.

Run:
    python training/train_model.py
"""

import sys
import pickle
import logging
from pathlib import Path

# Allow imports from project root
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

from app.config import DATASET_PATH, FEATURE_COLUMNS, MODEL_DIR, MODEL_PATH

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger(__name__)

# ── Constants ─────────────────────────────────────────────────────────────────
TARGET_COLUMN = "stress_score"
TEST_SIZE = 0.2
RANDOM_SEED = 42


# ── Data loading ──────────────────────────────────────────────────────────────

def load_data() -> tuple[pd.DataFrame, pd.Series]:
    if not DATASET_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at '{DATASET_PATH}'. "
            "Run `python data/generate_data.py` first."
        )

    df = pd.read_csv(DATASET_PATH)

    missing_features = [c for c in FEATURE_COLUMNS if c not in df.columns]
    if missing_features:
        raise ValueError(f"Dataset is missing columns: {missing_features}")

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    logger.info("Loaded dataset: %d rows, %d features", len(df), len(FEATURE_COLUMNS))
    logger.info("Target — min: %.2f  max: %.2f  mean: %.2f", y.min(), y.max(), y.mean())
    return X, y


# ── Model builders ────────────────────────────────────────────────────────────

def build_random_forest() -> RandomForestRegressor:
    return RandomForestRegressor(
        n_estimators=200,
        max_depth=12,
        min_samples_split=5,
        min_samples_leaf=2,
        max_features="sqrt",
        random_state=RANDOM_SEED,
        n_jobs=-1,
    )


def build_linear_regression() -> Pipeline:
    """Wrap LR in a pipeline with standard scaling for fair comparison."""
    return Pipeline(
        steps=[
            ("scaler", StandardScaler()),
            ("regressor", LinearRegression()),
        ]
    )


# ── Training & evaluation ─────────────────────────────────────────────────────

def evaluate(name: str, model, X_train, X_test, y_train, y_test) -> dict:
    model.fit(X_train, y_train)

    y_pred_train = model.predict(X_train)
    y_pred_test = model.predict(X_test)

    r2_train = r2_score(y_train, y_pred_train)
    r2_test = r2_score(y_test, y_pred_test)
    mae = mean_absolute_error(y_test, y_pred_test)
    rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))

    cv_scores = cross_val_score(model, X_train, y_train, cv=5, scoring="r2", n_jobs=-1)

    logger.info(
        "[%s]  R²_train=%.4f  R²_test=%.4f  MAE=%.4f  RMSE=%.4f  CV_R²=%.4f±%.4f",
        name, r2_train, r2_test, mae, rmse, cv_scores.mean(), cv_scores.std(),
    )

    return {
        "name": name,
        "model": model,
        "r2_train": r2_train,
        "r2_test": r2_test,
        "mae": mae,
        "rmse": rmse,
        "cv_mean": cv_scores.mean(),
    }


# ── Feature importance ────────────────────────────────────────────────────────

def extract_importances(model, feature_names: list) -> dict:
    """Return a dict of {feature_name: importance} for tree-based models."""
    try:
        importances = model.feature_importances_
        return dict(zip(feature_names, importances))
    except AttributeError:
        return {}  # Linear models don't expose feature_importances_


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    # 1. Load data
    X, y = load_data()
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_SEED
    )

    # 2. Train candidates
    candidates = [
        evaluate("RandomForest",      build_random_forest(),     X_train, X_test, y_train, y_test),
        evaluate("LinearRegression",  build_linear_regression(), X_train, X_test, y_train, y_test),
    ]

    # 3. Select best by test R²
    best = max(candidates, key=lambda c: c["r2_test"])
    logger.info("Selected model: %s (R²_test=%.4f)", best["name"], best["r2_test"])

    # 4. Build pickle bundle
    importances = extract_importances(best["model"], FEATURE_COLUMNS)
    bundle = {
        "model":                best["model"],
        "feature_columns":      FEATURE_COLUMNS,
        "feature_importances":  importances,
        "model_type":           best["name"],
        "r2_train":             best["r2_train"],
        "r2_test":              best["r2_test"],
        "mae":                  best["mae"],
        "rmse":                 best["rmse"],
    }

    # 5. Persist
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    with open(MODEL_PATH, "wb") as fh:
        pickle.dump(bundle, fh)

    logger.info("Model saved → %s", MODEL_PATH)

    if importances:
        logger.info("Feature importances (top 5):")
        for feat, imp in sorted(importances.items(), key=lambda x: x[1], reverse=True)[:5]:
            logger.info("  %-22s %.4f", feat, imp)


if __name__ == "__main__":
    main()
