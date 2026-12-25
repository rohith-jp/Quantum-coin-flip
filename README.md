# FLIPVERSE – The Coin Lab

> **"One Flip. Infinite Possibilities."**

A full-stack, dark-themed 3D interactive coin-flipping and quantum experimentation platform combining **React + Three.js (React Three Fiber)** with **FastAPI + Qiskit + Qiskit AerSimulator**.

> **Simulator Disclaimer:** Quantum mode executes locally on **Qiskit `AerSimulator`**, a classical software simulator that models ideal quantum circuit probabilities on your CPU. All quantum counts and percentages shown here are **simulated**, not measured on physical quantum hardware.

---

## 1. Project Overview

**FLIPVERSE – The Coin Lab** demonstrates how classical pseudo-randomness and simulated quantum superposition behave across single coin flips, multi-shot probability experiments, and local 2-player prediction battles. Every coin flip in the 3D arena is synchronized deterministically with the actual outcome returned by the FastAPI backend.

---

## 2. Problem Statement

Classical computers generate randomness using deterministic algorithms (Pseudo-Random Number Generators, or PRNGs) seeded by an initial state. In contrast, quantum mechanics models intrinsic probabilistic collapse when a qubit in superposition is measured. Beginners learning quantum computing often lack an intuitive, visual bridge between abstract Qiskit circuits and observable probability distributions. FLIPVERSE solves this by pairing real Qiskit circuit execution with a responsive 3D web laboratory.

---

## 3. Objectives

- Build a 1-qubit quantum circuit in Qiskit (`|0⟩` → Hadamard `H` → Measurement) and execute it using `AerSimulator`.
- Compare classical PRNG (`random.choice`) against simulated quantum measurement across 10, 100, 500, 1000, and 1024 trials.
- Compute and validate exact probabilities, absolute deviation from `50%`, and longest consecutive Heads/Tails streaks.
- Synchronize a Three.js 3D metallic coin with actual backend outcomes (no hardcoded or faked results).
- Persist flip history locally in the browser using `localStorage`.

---

## 4. Features

- **Dashboard:** Landing overview, live `Qiskit Backend` health indicator, Classical/Quantum mode toggle, 3D coin, KPIs (`Total Flips`, `Heads %`, `Tails %`), and recent history.
- **Coin Flip Arena:** Full-size 3D metallic coin (`HEADS |0⟩` / `TAILS |1⟩`), synchronized landing physics, Web Audio sound effects with mute toggle, and flip log.
- **Quantum Flip Lab:** Live ASCII Qiskit circuit diagram, gate-by-gate explanation, 1-shot measurement, and side-by-side Quantum vs. Classical comparison with visual Heads/Tails charts.
- **Probability Lab:** Batch experiments (`10×`, `100×`, `500×`, `1000×`) with observed vs. theoretical `50/50` comparison and streak analytics.
- **Battle Mode:** Local 2-player prediction challenge with live scoreboard and replay.
- **Flip History:** `localStorage`-backed log with `All` / `Quantum` / `Classical` filtering, streak/deviation summary cards, and `Reset History`.

---

## 5. Quantum Computing Concepts

- **Qubit (`|0⟩`):** Qiskit initializes qubits in the ground basis state `|0⟩` by default.
- **Hadamard (`H`) Gate & Superposition:** Applying `H` transforms `|0⟩` into an equal superposition:
  $$H|0\rangle = \frac{|0\rangle + |1\rangle}{\sqrt{2}} = |+\rangle$$
  Both `|0⟩` and `|1⟩` have amplitude $1/\sqrt{2}$, yielding a theoretical measurement probability of $(1/\sqrt{2})^2 = 50\%$ each.
- **Measurement Collapse:** Measuring the qubit collapses its superposition into classical bit `0` (**Heads**) or `1` (**Tails**).

---

## 6. Classical vs. Quantum Explanation

| Dimension | Classical Mode (`classical_engine.py`) | Quantum Mode (`quantum_engine.py`) |
| :--- | :--- | :--- |
| **Method** | Python `random.choice(["0", "1"])` (Mersenne Twister PRNG) | 1-qubit `QuantumCircuit(1, 1)` + `H` gate + `AerSimulator` |
| **Theoretical Distribution** | 50% Heads / 50% Tails | 50% `|0⟩` (Heads) / 50% `|1⟩` (Tails) |
| **Entropy Source** | Deterministic seeded software algorithm | Classical software simulation of quantum probabilities (not physical quantum hardware) |

---

## 7. Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Three.js / React Three Fiber (`@react-three/fiber`, `@react-three/drei`), Lucide React
- **Backend:** Python 3.10+, FastAPI, Uvicorn, Pydantic, Qiskit, Qiskit Aer, Pytest
- **Persistence:** Browser `localStorage`

---

## 8. System Architecture

```text
FLIPVERSE/
├── .gitignore
├── README.md
├── backend/
│   ├── main.py               # FastAPI app & CORS + REST endpoints
│   ├── quantum_engine.py     # Qiskit 1-qubit H-gate circuit & AerSimulator
│   ├── classical_engine.py   # Classical PRNG single & batch engines
│   ├── stats_utils.py        # Shared probability & streak calculations
│   ├── requirements.txt      # Python dependencies
│   └── tests/
│       └── test_flipverse.py # Automated pytest validation suite
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js        # Proxies /api -> http://localhost:8000
    └── src/
        ├── App.jsx
        ├── components/       # Coin3D.jsx, Sidebar.jsx
        ├── pages/            # Dashboard, CoinFlipArena, QuantumFlipLab, ProbabilityLab, BattleMode, FlipHistory
        ├── services/         # api.js (5s timeout & error handling)
        └── hooks/            # useFlipHistory.js, useSound.js
```

---

## 9. Installation Instructions

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**

### Backend Setup
```powershell
cd FLIPVERSE\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Frontend Setup
```powershell
cd FLIPVERSE\frontend
npm install
```

---

## 10. Execution Instructions

### Terminal 1 — Start FastAPI Backend (`http://127.0.0.1:8000`)
```powershell
cd FLIPVERSE\backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

### Terminal 2 — Start React + Vite Frontend (`http://localhost:5173`)
```powershell
cd FLIPVERSE\frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## 11. API Documentation

| Method | Endpoint | Request Body | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | — | Returns backend health, simulator name, and ASCII circuit diagram. |
| `POST` | `/api/classical-flip` | `{"shots": 1}` (`1`–`10000`) | Runs 1 classical flip or a classical batch with counts, percentages, and streaks. |
| `POST` | `/api/quantum-flip` | — | Runs a 1-shot Qiskit `AerSimulator` coin flip (`0 = Heads`, `1 = Tails`). |
| `POST` | `/api/quantum-batch` | `{"shots": 1024}` (`1`–`10000`) | Runs an N-shot `AerSimulator` batch (`memory=True`) with counts, percentages, deviation, and streaks. |

---

## 12. Screenshots

> Place captured screenshots inside `docs/screenshots/` and update the links below.

- `![FLIPVERSE Homepage](docs/screenshots/01-homepage.png)`
- `![Classical Coin Flip](docs/screenshots/02-classical-flip.png)`
- `![Quantum Coin Flip](docs/screenshots/03-quantum-flip.png)`
- `![Quantum Circuit Diagram](docs/screenshots/04-circuit-diagram.png)`
- `![Hadamard Gate Explanation](docs/screenshots/05-hadamard-gate.png)`
- `![Quantum Measurement Counts](docs/screenshots/06-measurement-counts.png)`
- `![Probability Distribution Chart](docs/screenshots/07-probability-chart.png)`
- `![Quantum vs Classical Comparison](docs/screenshots/08-quantum-vs-classical.png)`
- `![Experiment Results](docs/screenshots/09-experiment-results.png)`

---

## 13. Results & Observations

Verified from actual local test runs:
- **Backend Automated Suite (`pytest -v`):** `19/19` tests passed (`0.63s`–`0.72s`), covering `60/40` known probability inputs, `0`-flip edge cases, rounding invariants (`Heads % + Tails % == 100.0%`), `10`/`100`/`500`/`1000` classical batches, `1024`-shot `AerSimulator` batches, and invalid shot rejection (`0`, `-1`, `10001`).
- **Observed Sample Runs (Unforced):**
  - Classical `10` flips: `2` Heads (`20.0%`), `8` Tails (`80.0%`)
  - Classical `100` flips: `49` Heads (`49.0%`), `51` Tails (`51.0%`)
  - Classical `1000` flips: `484` Heads (`48.4%`), `516` Tails (`51.6%`)
  - Quantum `1024` shots (`AerSimulator`): `525` Heads (`51.27%`), `499` Tails (`48.73%`), deviation `±1.27%`
- **Observation:** Larger shot counts (`1000`, `1024`) converge closer to the `50%` theoretical expectation than small trials (`10`), demonstrating the Law of Large Numbers.

---

## 14. Limitations

- Uses **Qiskit `AerSimulator`** (classical simulation) rather than physical quantum hardware; does not model physical qubit decoherence or gate/readout noise.
- Flip history is stored locally in browser `localStorage` (up to the most recent `1000` entries) with no cloud database or user accounts.
- Single-shot consecutive streak tracking in `useFlipHistory` applies to `shots === 1` entries, while batch runs compute streaks on the backend.

---

## 15. Future Scope

- Optional integration with IBM Quantum hardware backends (`qiskit-ibm-runtime`) to compare ideal simulation vs. real quantum noise.
- Multi-qubit Quantum Random Number Generator (QRNG) mode inside FLIPVERSE.
- Automated Playwright/Cypress browser E2E tests in CI.

---

## 16. References & Acknowledgements

- [Qiskit Documentation](https://docs.quantum.ibm.com/)
- [Qiskit Aer Documentation](https://qiskit.github.io/qiskit-aer/)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Three Fiber Documentation](https://docs.pmnd.rs/react-three-fiber/)
