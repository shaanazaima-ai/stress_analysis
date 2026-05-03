"""
suggestions.py - Rule-based personalised suggestion engine.

Each rule is a (domain, priority, condition_fn, message) tuple evaluated against
StressInput values. The engine returns a small set of the most relevant
suggestions, padded with generic tips only when necessary.
"""

from typing import List, Tuple, Callable
from app.schemas import StressInput

# ── Maximum and minimum number of suggestions to return ───────────────────────
MIN_SUGGESTIONS = 3
MAX_SUGGESTIONS = 3

# ── Rule registry ─────────────────────────────────────────────────────────────
# Each entry: (domain, priority, condition_callable, suggestion_text)
# Domains help avoid returning multiple overlapping suggestions for the same area.
_RULES: List[Tuple[str, int, Callable[[StressInput], bool], str]] = [
    # Sleep
    (
        "sleep",
        1,
        lambda i: i.sleep_hours < 6,
        "You're averaging less than 6 hours of sleep — aim for 7–9 hours to let your body recover and lower cortisol levels.",
    ),
    (
        "sleep",
        2,
        lambda i: i.sleep_hours > 9,
        "Sleeping more than 9 hours regularly can signal fatigue or depression — consider speaking with a healthcare professional.",
    ),
    # Screen time
    (
        "screen_time",
        1,
        lambda i: i.screen_time > 6,
        "Your daily screen time exceeds 6 hours — try the 20-20-20 rule (every 20 min, look 20 ft away for 20 sec) and set app limits.",
    ),
    (
        "screen_time",
        2,
        lambda i: i.screen_time > 4,
        "Moderate screen exposure detected — reduce passive scrolling 1 hour before bed to improve sleep quality.",
    ),
    # Work hours
    (
        "work_hours",
        1,
        lambda i: i.work_hours > 9,
        "Working more than 9 hours a day significantly raises burnout risk — try time-boxing tasks and logging off at a fixed hour.",
    ),
    (
        "work_hours",
        2,
        lambda i: i.work_hours > 7,
        "Long workdays detected — protect at least one lunch break offline to reset focus and reduce stress hormones.",
    ),
    # Work pressure
    (
        "work_pressure",
        1,
        lambda i: i.work_pressure >= 8,
        "High work pressure detected — schedule a short 5-minute break every 90 minutes (Pomodoro technique) and communicate workload with your manager.",
    ),
    (
        "work_pressure",
        2,
        lambda i: i.work_pressure >= 6,
        "Elevated work pressure — prioritise your task list using the Eisenhower matrix to separate urgent from important.",
    ),
    # Physical activity
    (
        "physical_activity",
        1,
        lambda i: i.physical_activity < 2,
        "You're getting less than 2 hours of physical activity per week — even a 20-minute daily walk can reduce stress by up to 30%.",
    ),
    (
        "physical_activity",
        2,
        lambda i: i.physical_activity < 4,
        "Increase physical activity to at least 150 minutes per week (WHO guideline) — try cycling, swimming, or yoga.",
    ),
    # Mood
    (
        "mood_score",
        1,
        lambda i: i.mood_score <= 4,
        "Your mood score is low — journaling for 5 minutes each morning and practising gratitude can measurably lift mood within weeks.",
    ),
    (
        "mood_score",
        2,
        lambda i: i.mood_score <= 6,
        "Mood is below average — consider scheduling enjoyable social activities or hobbies at least twice a week.",
    ),
    # Anxiety
    (
        "anxiety_level",
        1,
        lambda i: i.anxiety_level >= 8,
        "Your anxiety level is very high — diaphragmatic breathing (4-7-8 technique) activates the parasympathetic system and provides rapid relief.",
    ),
    (
        "anxiety_level",
        2,
        lambda i: i.anxiety_level >= 6,
        "Elevated anxiety detected — mindfulness meditation for 10 minutes a day has strong clinical evidence for anxiety reduction.",
    ),
    # Social interaction
    (
        "social_interaction",
        1,
        lambda i: i.social_interaction < 3,
        "Low social interaction can amplify stress — aim for at least 3 hours of meaningful social connection per week (in-person or video call).",
    ),
    (
        "social_interaction",
        2,
        lambda i: i.social_interaction > 20,
        "Very high social interaction may be draining your energy — carve out intentional alone time to recharge.",
    ),
    # Age-specific
    (
        "age",
        1,
        lambda i: i.age > 50 and i.physical_activity < 3,
        "For your age group, regular low-impact exercise (e.g. walking, swimming) is especially important for both stress and cardiovascular health.",
    ),
]

# ── Generic fallback suggestions ──────────────────────────────────────────────
_FALLBACKS: List[str] = [
    "Maintain a consistent daily routine — regular wake/sleep times anchor your circadian rhythm and reduce baseline stress.",
    "Stay hydrated — even mild dehydration raises cortisol; aim for 8 glasses of water daily.",
    "Spend 10–15 minutes outdoors each day — natural light boosts serotonin and reduces perceived stress.",
    "Practice progressive muscle relaxation before bed to release physical tension accumulated during the day.",
    "Limit caffeine after 2 PM to prevent sleep disruption that compounds stress the following day.",
]


def generate_suggestions(data: StressInput, top_factors: List[str] | None = None) -> List[str]:
    """
    Evaluate rules against *data* and return the most relevant suggestions.

    Args:
        data: Validated StressInput from the request.
        top_factors: Optional list of model-derived top features to prioritise.

    Returns:
        List of suggestion strings (at least MIN_SUGGESTIONS, at most MAX_SUGGESTIONS).
    """
    top_factors_set = set(top_factors or [])
    matched: List[tuple[str, int, str, bool, int]] = []

    for index, (domain, priority, condition, message) in enumerate(_RULES):
        try:
            if condition(data):
                matched.append((domain, priority, message, domain in top_factors_set, index))
        except Exception:
            # Never let a buggy rule crash the whole request
            continue

    # Keep the best match per domain.
    domain_best: dict[str, tuple[int, str, bool, int]] = {}
    for domain, priority, message, in_top_factors, index in matched:
        existing = domain_best.get(domain)
        if existing is None or priority < existing[0] or (
            priority == existing[0] and in_top_factors and not existing[2]
        ):
            domain_best[domain] = (priority, message, in_top_factors, index)

    candidates = list(domain_best.values())

    # Sort by relevance: top-factor related first, then severity, then original order.
    candidates.sort(key=lambda item: (not item[2], item[0], item[3]))
    selected: List[str] = [message for _, message, _, _ in candidates][:MAX_SUGGESTIONS]

    # Pad with fallbacks if below minimum
    seen: set = set(selected)
    for fallback in _FALLBACKS:
        if len(selected) >= MIN_SUGGESTIONS:
            break
        if fallback not in seen:
            selected.append(fallback)
            seen.add(fallback)

    return selected
