"""
main.py
-------
FastAPI backend for FLIPVERSE - The Coin Lab.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from classical_engine import flip_classical_batch, flip_classical_coin
from quantum_engine import flip_quantum_batch, flip_quantum_coin, get_circuit_diagram_text

app = FastAPI(
    title="FLIPVERSE – The Coin Lab API",
    description="Classical and Qiskit AerSimulator quantum coin flip backend.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FlipRequest(BaseModel):
    shots: int = Field(default=1, ge=1, le=10000)


class BatchRequest(BaseModel):
    shots: int = Field(default=1024, ge=1, le=10000)


@app.get("/api/health")
def health_check() -> dict:
    """Verify backend and Qiskit Aer availability."""
    return {
        "status": "ok",
        "service": "FLIPVERSE – The Coin Lab API",
        "simulator": "Qiskit AerSimulator",
        "circuit_diagram": get_circuit_diagram_text(),
    }


@app.post("/api/classical-flip")
def classical_flip(request: FlipRequest | None = None) -> dict:
    """Perform a classical PRNG coin flip (1 shot or batch)."""
    try:
        shots = request.shots if request else 1
        if shots == 1:
            return flip_classical_coin()
        return flip_classical_batch(shots=shots)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Classical flip error: {exc}") from exc


@app.post("/api/quantum-flip")
def quantum_flip() -> dict:
    """Execute a 1-shot Qiskit AerSimulator coin flip."""
    try:
        return flip_quantum_coin()
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Quantum simulation error: {exc}") from exc


@app.post("/api/quantum-batch")
def quantum_batch(request: BatchRequest | None = None) -> dict:
    """Execute an N-shot Qiskit AerSimulator coin flip batch."""
    try:
        shots = request.shots if request else 1024
        return flip_quantum_batch(shots=shots)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Quantum batch error: {exc}") from exc

