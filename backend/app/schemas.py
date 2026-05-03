"""
schemas.py - Pydantic models for request validation and response serialisation.
"""

from typing import List
from pydantic import BaseModel, Field, field_validator


class StressInput(BaseModel):
    """
    Input payload for the /predict endpoint.
    All fields are validated and range-checked before hitting the model.
    """

    age: int = Field(..., ge=10, le=100, description="Age in years (10–100)")
    gender: str = Field(..., description="'male', 'female', or 'other'")
    sleep_hours: float = Field(..., ge=0.0, le=24.0, description="Hours of sleep per night")
    work_hours: float = Field(..., ge=0.0, le=24.0, description="Hours worked per day")
    screen_time: float = Field(..., ge=0.0, le=24.0, description="Daily screen time in hours")
    physical_activity: float = Field(
        ..., ge=0.0, le=24.0, description="Hours of physical activity per week"
    )
    mood_score: int = Field(..., ge=1, le=10, description="Self-reported mood score (1–10)")
    anxiety_level: int = Field(
        ..., ge=1, le=10, description="Self-reported anxiety level (1–10)"
    )
    social_interaction: float = Field(
        ..., ge=0.0, le=168.0, description="Hours of social interaction per week"
    )
    work_pressure: int = Field(
        ..., ge=1, le=10, description="Perceived work pressure (1–10)"
    )

    @field_validator("gender")
    @classmethod
    def validate_gender(cls, v: str) -> str:
        normalised = v.strip().lower()
        if normalised not in {"male", "female", "other"}:
            raise ValueError("gender must be 'male', 'female', or 'other'")
        return normalised

    model_config = {
        "json_schema_extra": {
            "example": {
                "age": 30,
                "gender": "male",
                "sleep_hours": 5.5,
                "work_hours": 9.0,
                "screen_time": 7.0,
                "physical_activity": 1.5,
                "mood_score": 4,
                "anxiety_level": 7,
                "social_interaction": 5.0,
                "work_pressure": 8,
            }
        }
    }


class StressOutput(BaseModel):
    """
    Response payload returned by the /predict endpoint.
    """

    stress_score: float = Field(..., description="Predicted stress score (0–100)")
    category: str = Field(..., description="Low | Medium | High")
    top_factors: List[str] = Field(
        ..., description="Top 2 features driving the prediction"
    )
    suggestions: List[str] = Field(
        ..., description="Personalised, rule-based improvement suggestions"
    )

    model_config = {
        "json_schema_extra": {
            "example": {
                "stress_score": 72.4,
                "category": "High",
                "top_factors": ["anxiety_level", "work_pressure"],
                "suggestions": [
                    "Your anxiety level is high — consider mindfulness or meditation.",
                    "High work pressure detected — schedule short breaks every 90 minutes.",
                    "You're sleeping less than 6 hours — aim for 7–9 hours for recovery.",
                ],
            }
        }
    }
