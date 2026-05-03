"""
model_loader.py - Loads the trained model bundle from disk at startup
and exposes it as a singleton so the rest of the app can import it cheaply.
"""

import pickle
import logging
from pathlib import Path
from typing import Any, Dict

from app.config import MODEL_PATH

logger = logging.getLogger(__name__)


class ModelBundle:
    """
    Wraps the pickled artefact produced by training/train_model.py.

    Expected pickle structure:
        {
            "model":            <fitted sklearn estimator>,
            "feature_columns":  list[str],
            "feature_importances": dict[str, float],   # only for RF
            "model_type":       "RandomForest" | "LinearRegression",
            "r2_train":         float,
            "r2_test":          float,
        }
    """

    def __init__(self, path: Path = MODEL_PATH):
        self._path = path
        self._bundle: Dict[str, Any] = {}
        self._loaded = False

    def load(self) -> None:
        """Read and deserialise the model bundle from disk."""
        if not self._path.exists():
            raise FileNotFoundError(
                f"Model file not found at '{self._path}'. "
                "Run `python training/train_model.py` to generate it."
            )

        with open(self._path, "rb") as fh:
            self._bundle = pickle.load(fh)

        self._loaded = True
        logger.info(
            "Loaded %s model (R² test = %.4f) from %s",
            self._bundle.get("model_type", "unknown"),
            self._bundle.get("r2_test", float("nan")),
            self._path,
        )

    # ── Accessors ─────────────────────────────────────────────────────────────

    def _require_loaded(self) -> None:
        if not self._loaded:
            raise RuntimeError("ModelBundle.load() has not been called yet.")

    @property
    def model(self) -> Any:
        self._require_loaded()
        return self._bundle["model"]

    @property
    def feature_columns(self) -> list:
        self._require_loaded()
        return self._bundle["feature_columns"]

    @property
    def feature_importances(self) -> Dict[str, float]:
        self._require_loaded()
        return self._bundle.get("feature_importances", {})

    @property
    def model_type(self) -> str:
        self._require_loaded()
        return self._bundle.get("model_type", "unknown")


# ── Module-level singleton ─────────────────────────────────────────────────────
model_bundle = ModelBundle()
