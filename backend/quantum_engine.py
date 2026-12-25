"""
quantum_engine.py
-----------------
Quantum coin flip engine powered by Qiskit and Qiskit AerSimulator.

Circuit:
  1. Initialize 1 qubit in |0>
  2. Apply Hadamard (H) gate -> |+> = (|0> + |1>) / sqrt(2)
  3. Measure qubit into classical bit 0
  4. Simulate on Qiskit AerSimulator (classical software simulation)

Mapping:
  0 -> Heads
  1 -> Tails
"""

from datetime import datetime, timezone
from qiskit import QuantumCircuit
from qiskit_aer import AerSimulator

from stats_utils import calculate_probabilities, compute_streaks

_SIMULATOR = AerSimulator()


def create_quantum_coin_circuit() -> QuantumCircuit:
    """Build the 1-qubit Hadamard superposition coin flip circuit."""
    circuit = QuantumCircuit(1, 1)
    circuit.h(0)
    circuit.measure(0, 0)
    return circuit


def get_circuit_diagram_text(circuit: QuantumCircuit | None = None) -> str:
    """Return the ASCII quantum circuit diagram."""
    qc = circuit or create_quantum_coin_circuit()
    return str(qc.draw(output="text"))


def flip_quantum_coin() -> dict:
    """
    Execute a 1-shot quantum coin flip circuit on Qiskit AerSimulator.
    """
    circuit = create_quantum_coin_circuit()
    job = _SIMULATOR.run(circuit, shots=1)
    raw_counts = job.result().get_counts()

    bit = next(iter(raw_counts.keys()))
    outcome = "Heads" if bit == "0" else "Tails"

    return {
        "mode": "Quantum",
        "simulator": "Qiskit AerSimulator (classical software simulation, not physical quantum hardware)",
        "bit": bit,
        "outcome": outcome,
        "shots": 1,
        "counts": {
            "0": int(raw_counts.get("0", 0)),
            "1": int(raw_counts.get("1", 0)),
        },
        "circuit_diagram": get_circuit_diagram_text(circuit),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


def flip_quantum_batch(shots: int = 1024) -> dict:
    """
    Execute the 1-qubit quantum coin flip circuit for N shots on Qiskit AerSimulator.
    Uses memory=True to record per-shot measurement outcomes for streak analysis.
    """
    if shots < 1 or shots > 10000:
        raise ValueError("Shots must be between 1 and 10000.")

    circuit = create_quantum_coin_circuit()
    job = _SIMULATOR.run(circuit, shots=shots, memory=True)
    result = job.result()
    memory = result.get_memory()

    heads_count = memory.count("0")
    tails_count = memory.count("1")

    stats = calculate_probabilities(heads_count, tails_count)
    longest_heads_streak, longest_tails_streak = compute_streaks(memory)

    return {
        "mode": "Quantum",
        "simulator": "Qiskit AerSimulator (classical software simulation, not physical quantum hardware)",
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
        "circuit_diagram": get_circuit_diagram_text(circuit),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
