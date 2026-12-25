import React, { useState } from 'react';
import { Atom, Cpu, AlertTriangle } from 'lucide-react';
import { flipQuantum, flipQuantumBatch, flipClassical } from '../services/api';

export default function QuantumFlipLabPage({ addFlipRecord }) {
  const [singleResult, setSingleResult] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [classicalCompare, setClassicalCompare] = useState(null);
  const [shots, setShots] = useState(1024);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runSingleQuantum = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await flipQuantum();
      setSingleResult(data);
      addFlipRecord({
        outcome: data.outcome,
        bit: data.bit,
        mode: 'Quantum',
        shots: 1,
        timestamp: data.timestamp,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const runBatchComparison = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [qData, cData] = await Promise.all([
        flipQuantumBatch(shots),
        flipClassical(shots),
      ]);
      setBatchResult(qData);
      setClassicalCompare(cData);
      addFlipRecord({
        outcome: `H:${qData.heads_count} / T:${qData.tails_count}`,
        mode: 'Quantum',
        shots,
        headsCount: qData.heads_count,
        tailsCount: qData.tails_count,
        timestamp: qData.timestamp,
      });
      addFlipRecord({
        outcome: `H:${cData.heads_count} / T:${cData.tails_count}`,
        mode: 'Classical',
        shots,
        headsCount: cData.heads_count,
        tailsCount: cData.tails_count,
        timestamp: cData.timestamp,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
              <Atom size={14} /> Qiskit + AerSimulator Lab
            </div>
            <h2 className="text-2xl font-extrabold text-white mt-1">Quantum Flip Lab</h2>
            <p className="text-sm text-gray-400 mt-1">
              1-qubit quantum circuit initialized to |0⟩, transformed by a Hadamard (H) gate,
              and measured on Qiskit AerSimulator (0 = Heads, 1 = Tails).
            </p>
          </div>
          <button
            onClick={runSingleQuantum}
            disabled={loading}
            className="px-6 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-purple-600 to-cyan-500 hover:opacity-95 disabled:opacity-50 shadow-lg shadow-purple-500/25"
          >
            {loading ? 'Simulating...' : 'Measure 1 Qubit (1 Shot)'}
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong>Simulator vs. Quantum Hardware:</strong> All results here are computed locally
            by <strong>Qiskit AerSimulator</strong> (a classical software simulator). It models ideal
            quantum probabilities mathematically and does not extract physical entropy from real
            quantum hardware.
          </div>
        </div>

        {errorMsg && <p className="mt-3 text-sm text-rose-400">{errorMsg}</p>}
      </div>

      {/* Circuit Diagram & Quantum Concepts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">Quantum Circuit Diagram</h3>
          <pre className="p-4 rounded-xl bg-black/60 border border-purple-500/25 font-mono text-sm text-cyan-300 overflow-x-auto">
            {singleResult?.circuit_diagram ||
              batchResult?.circuit_diagram ||
              `     ┌───┐┌─┐\n  q: ┤ H ├┤M├\n     └───┘└╥┘\nc: 1/══════╩═\n           0`}
          </pre>

          {singleResult && (
            <div className="p-4 rounded-xl bg-purple-500/15 border border-purple-400/40">
              <div className="text-xs uppercase tracking-wider text-purple-300">
                Actual Qiskit Aer Measurement (1 Shot)
              </div>
              <div className="text-2xl font-extrabold text-white mt-1">
                Measured Bit: {singleResult.bit} → {singleResult.outcome}
              </div>
              <div className="text-xs text-gray-300 mt-1 font-mono">
                Counts: {JSON.stringify(singleResult.counts)}
              </div>
            </div>
          )}
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-lg font-bold text-white">How the Quantum Circuit Works</h3>
          <div className="p-3.5 rounded-xl bg-white/5 border-l-4 border-purple-500">
            <div className="font-semibold text-white text-sm">1. Qubit Initialization (|0⟩)</div>
            <p className="text-xs text-gray-400 mt-1">
              The qubit starts in the ground basis state |0⟩ before any gate is applied.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border-l-4 border-cyan-400">
            <div className="font-semibold text-white text-sm">2. Hadamard Gate (H) &amp; Superposition</div>
            <p className="text-xs text-gray-400 mt-1">
              Applying H maps |0⟩ → (|0⟩ + |1⟩) / √2. Both |0⟩ and |1⟩ have equal amplitude
              1/√2, yielding a theoretical probability of (1/√2)² = 50% each.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/5 border-l-4 border-amber-400">
            <div className="font-semibold text-white text-sm">3. Measurement Collapse</div>
            <p className="text-xs text-gray-400 mt-1">
              Measurement collapses the superposition to classical bit <strong>0 (Heads)</strong> or{' '}
              <strong>1 (Tails)</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Quantum vs Classical Comparison Section */}
      <div className="glass-panel-cyan rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-white">
              Quantum vs. Classical Comparison
            </h3>
            <p className="text-sm text-gray-400">
              Run repeated experiments side-by-side on Qiskit AerSimulator and Python&apos;s PRNG.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={shots}
              onChange={(e) => setShots(Number(e.target.value))}
              className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
            >
              {[100, 500, 1024, 2048, 5000].map((s) => (
                <option key={s} value={s}>
                  {s} shots
                </option>
              ))}
            </select>
            <button
              onClick={runBatchComparison}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/30"
            >
              Run Comparison
            </button>
          </div>
        </div>

        {batchResult && classicalCompare && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-black/40 border border-purple-500/30 space-y-2">
                <div className="flex items-center gap-2 text-purple-300 font-semibold text-sm">
                  <Atom size={16} /> Quantum Circuit Simulation ({shots} shots)
                </div>
                <div className="text-sm text-gray-300">
                  Heads (0): <strong>{batchResult.heads_count}</strong> ({batchResult.heads_pct}%)
                  <br />
                  Tails (1): <strong>{batchResult.tails_count}</strong> ({batchResult.tails_pct}%)
                  <br />
                  <span className="text-xs text-gray-400">
                    Deviation from 50%: ±{batchResult.abs_deviation_pct}% · Max Streak (H/T):{' '}
                    {batchResult.longest_heads_streak}/{batchResult.longest_tails_streak}
                  </span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-black/40 border border-amber-500/30 space-y-2">
                <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
                  <Cpu size={16} /> Classical PRNG ({shots} shots)
                </div>
                <div className="text-sm text-gray-300">
                  Heads (0): <strong>{classicalCompare.heads_count}</strong> ({classicalCompare.heads_pct}%)
                  <br />
                  Tails (1): <strong>{classicalCompare.tails_count}</strong> ({classicalCompare.tails_pct}%)
                  <br />
                  <span className="text-xs text-gray-400">
                    Deviation from 50%: ±{classicalCompare.abs_deviation_pct}% · Max Streak (H/T):{' '}
                    {classicalCompare.longest_heads_streak}/{classicalCompare.longest_tails_streak}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Comparison Chart: Quantum vs Classical vs Theoretical 50% */}
            <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                Heads (|0⟩) &amp; Tails (|1⟩) Probability Comparison Chart
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2.5">
                  <div className="font-semibold text-cyan-300">Heads (0)</div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-300">Theoretical Ideal</span>
                      <span className="font-mono text-gray-200">50.00%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gray-400" style={{ width: '50%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-purple-300">Quantum (Qiskit Aer)</span>
                      <span className="font-mono text-purple-200">{batchResult.heads_pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-purple-500 transition-all duration-500"
                        style={{ width: `${batchResult.heads_pct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-amber-300">Classical PRNG</span>
                      <span className="font-mono text-amber-200">{classicalCompare.heads_pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${classicalCompare.heads_pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="font-semibold text-purple-300">Tails (1)</div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-gray-300">Theoretical Ideal</span>
                      <span className="font-mono text-gray-200">50.00%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full bg-gray-400" style={{ width: '50%' }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-purple-300">Quantum (Qiskit Aer)</span>
                      <span className="font-mono text-purple-200">{batchResult.tails_pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-cyan-500 transition-all duration-500"
                        style={{ width: `${batchResult.tails_pct}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-amber-300">Classical PRNG</span>
                      <span className="font-mono text-amber-200">{classicalCompare.tails_pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-amber-500 transition-all duration-500"
                        style={{ width: `${classicalCompare.tails_pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-white/10">
                <th className="py-2 pr-4">Dimension</th>
                <th className="py-2 pr-4">Classical PRNG</th>
                <th className="py-2">Quantum Simulation (Qiskit Aer)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-gray-300">
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-white">Generation Method</td>
                <td className="py-2.5 pr-4">Deterministic Mersenne Twister algorithm</td>
                <td className="py-2.5">Hadamard superposition + measurement sampling</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-white">Theoretical Distribution</td>
                <td className="py-2.5 pr-4">50% Heads / 50% Tails</td>
                <td className="py-2.5">50% |0⟩ / 50% |1⟩</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-semibold text-white">Physical Entropy</td>
                <td className="py-2.5 pr-4">Seeded software pseudo-randomness</td>
                <td className="py-2.5">Simulated quantum probabilities (not hardware entropy)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

