"""
test_flipverse.py
-----------------
Automated pytest suite for FLIPVERSE probability math, classical flips,
and Qiskit AerSimulator quantum coin flips.
"""

import pytest

from classical_engine import flip_classical_batch, flip_classical_coin
from quantum_engine import (
    create_quantum_coin_circuit,
    flip_quantum_batch,
    flip_quantum_coin,
)
from stats_utils import calculate_probabilities, compute_streaks


def test_known_probability_inputs():
    """Known input: Heads=60, Tails=40, Total=100 -> 60% / 40%."""
    stats = calculate_probabilities(60, 40)
    assert stats["total_flips"] == 100
    assert stats["heads_pct"] == 60.0
    assert stats["tails_pct"] == 40.0
    assert stats["heads_pct"] + stats["tails_pct"] == 100.0
    assert stats["abs_deviation_pct"] == 10.0


def test_zero_flips_edge_case():
    """Zero flips returns 0% without division by zero."""
    stats = calculate_probabilities(0, 0)
    assert stats["total_flips"] == 0
    assert stats["heads_pct"] == 0.0
    assert stats["tails_pct"] == 0.0
    assert stats["abs_deviation_pct"] == 0.0


def test_negative_counts_rejected():
    with pytest.raises(ValueError):
        calculate_probabilities(-1, 5)


@pytest.mark.parametrize("heads,tails", [(1, 2), (1, 5), (1, 6), (333, 667), (7, 13)])
def test_percentages_always_sum_to_100(heads, tails):
    stats = calculate_probabilities(heads, tails)
    assert stats["heads_pct"] + stats["tails_pct"] == pytest.approx(100.0)


def test_compute_streaks():
    assert compute_streaks([]) == (0, 0)
    assert compute_streaks(["0", "0", "0", "1", "1", "0"]) == (3, 2)
    assert compute_streaks(["Heads", "Tails", "Tails", "Tails", "Heads"]) == (1, 3)


@pytest.mark.parametrize("shots", [10, 100, 500, 1000])
def test_classical_batch_counts_and_percentages(shots):
    """TEST 1, 2, 3, 5, 7 (Classical): total == shots and percentages sum to 100%."""
    res = flip_classical_batch(shots=shots)
    assert res["shots"] == shots
    assert res["heads_count"] + res["tails_count"] == shots
    assert res["heads_pct"] + res["tails_pct"] == pytest.approx(100.0)
    assert res["longest_heads_streak"] >= 0
    assert res["longest_tails_streak"] >= 0


def test_quantum_circuit_structure():
    """Verify 1-qubit |0> -> H -> M circuit."""
    qc = create_quantum_coin_circuit()
    assert qc.num_qubits == 1
    assert qc.num_clbits == 1
    ops = [inst.operation.name for inst in qc.data]
    assert ops == ["h", "measure"]


def test_quantum_1024_shots():
    """TEST 4 & 5 (Quantum): 1024 shots on AerSimulator total 1024 and sum to 100%."""
    res = flip_quantum_batch(shots=1024)
    assert res["shots"] == 1024
    assert res["counts"]["0"] + res["counts"]["1"] == 1024
    assert res["heads_count"] == res["counts"]["0"]
    assert res["tails_count"] == res["counts"]["1"]
    assert res["heads_pct"] + res["tails_pct"] == pytest.approx(100.0)
    assert "AerSimulator" in res["simulator"]


def test_single_flips():
    c = flip_classical_coin()
    assert c["bit"] in ("0", "1")
    assert c["outcome"] == ("Heads" if c["bit"] == "0" else "Tails")

    q = flip_quantum_coin()
    assert q["bit"] in ("0", "1")
    assert q["outcome"] == ("Heads" if q["bit"] == "0" else "Tails")


@pytest.mark.parametrize("bad_shots", [0, -1, 10001])
def test_invalid_shot_counts_rejected(bad_shots):
    with pytest.raises(ValueError):
        flip_classical_batch(shots=bad_shots)
    with pytest.raises(ValueError):
        flip_quantum_batch(shots=bad_shots)

