"""
classical_engine.py
-------------------
Classical pseudo-random coin flip engine using Python's Mersenne Twister PRNG.
"""

from datetime import datetime, timezone
import random

from stats_utils import calculate_probabilities, compute_streaks


def flip_classical_coin() -> dict:
    """
    Perform a single classical pseudo-random coin flip.
    Mapping: '0' -> Heads, '1' -> Tails.
    """
    bit = random.choice(["0", "1"])
    outcome = "Heads" if bit == "0" else "Tails"
    return {
        "mode": "Classical",
        "method": "Python PRNG (Mersenne Twister)",
        "bit": bit,
        "outcome": outcome,
        "shots": 1,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def flip_classical_batch(shots: int = 100) -> dict:
    """
    Perform a batch of classical pseudo-random coin flips and compute
    probabilities and consecutive streaks from the actual flip sequence.
    """
    if shots < 1 or shots > 10000:
        raise ValueError("Shots must be between 1 and 10000.")

    sequence = [random.choice(["0", "1"]) for _ in range(shots)]
    heads_count = sequence.count("0")
    tails_count = sequence.count("1")

    stats = calculate_probabilities(heads_count, tails_count)
    longest_heads_streak, longest_tails_streak = compute_streaks(sequence)

    return {
        "mode": "Classical",
        "method": "Python PRNG (Mersenne Twister)",
        "shots": shots,
        "counts": {"0": heads_count, "1": tails_count},
        "heads_count": stats["heads_count"],
        "tails_count": stats["tails_count"],
        "heads_pct": stats["heads_pct"],
        "tails_pct": stats["tails_pct"],
        "expected_pct": stats["expected_pct"],
        "abs_deviation_pct": stats["abs_deviation_pct"],
        "longest_heads_streak": longest_heads_streak,
        "longest_tails_streak": longest_tails_streak,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
