"""
stats_utils.py
--------------
Shared probability and streak calculation utilities for FLIPVERSE.
"""

from typing import Iterable


def calculate_probabilities(heads_count: int, tails_count: int) -> dict:
    """
    Compute exact totals, percentages (guaranteed to sum to 100.0 when total > 0),
    and absolute deviation from the 50% theoretical baseline.
    """
    if heads_count < 0 or tails_count < 0:
        raise ValueError("Counts cannot be negative.")

    total = heads_count + tails_count
    if total == 0:
        return {
            "total_flips": 0,
            "heads_count": 0,
            "tails_count": 0,
            "heads_pct": 0.0,
            "tails_pct": 0.0,
            "expected_pct": 50.0,
            "abs_deviation_pct": 0.0,
        }

    heads_pct = round((heads_count / total) * 100, 2)
    tails_pct = round(100.0 - heads_pct, 2)
    abs_deviation_pct = round(abs(heads_pct - 50.0), 2)

    return {
        "total_flips": total,
        "heads_count": heads_count,
        "tails_count": tails_count,
        "heads_pct": heads_pct,
        "tails_pct": tails_pct,
        "expected_pct": 50.0,
        "abs_deviation_pct": abs_deviation_pct,
    }


def compute_streaks(outcomes: Iterable[str]) -> tuple[int, int]:
    """
    Compute (longest_heads_streak, longest_tails_streak) from a sequence of
    outcomes ('0'/'Heads' or '1'/'Tails').
    """
    max_heads = 0
    max_tails = 0
    cur_heads = 0
    cur_tails = 0

    for item in outcomes:
        if item in ("0", "Heads"):
            cur_heads += 1
            cur_tails = 0
            if cur_heads > max_heads:
                max_heads = cur_heads
        elif item in ("1", "Tails"):
            cur_tails += 1
            cur_heads = 0
            if cur_tails > max_tails:
                max_tails = cur_tails

    return max_heads, max_tails

