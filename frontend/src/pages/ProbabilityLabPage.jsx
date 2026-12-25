import React, { useState } from 'react';
import { BarChart3, Atom, Cpu } from 'lucide-react';
import { flipClassical, flipQuantumBatch } from '../services/api';

const SHOT_PRESETS = [10, 100, 500, 1000];

export default function ProbabilityLabPage({ addFlipRecord }) {
  const [mode, setMode] = useState('Quantum');
  const [selectedShots, setSelectedShots] = useState(100);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const runExperiment = async (shotsCount) => {
    if (loading) return;
    setSelectedShots(shotsCount);
    setLoading(true);
    setErrorMsg('');
    try {
      const data =
        mode === 'Quantum'
          ? await flipQuantumBatch(shotsCount)
          : await flipClassical(shotsCount);
      setResult(data);
      addFlipRecord({
        outcome: `H:${data.heads_count} / T:${data.tails_count}`,
        mode: data.mode,
        shots: shotsCount,
        headsCount: data.heads_count,
        tailsCount: data.tails_count,
        timestamp: data.timestamp,
      });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const headsPct = result ? result.heads_pct : 0;
  const tailsPct = result ? result.tails_pct : 0;
  const deviation = result
    ? result.abs_deviation_pct ?? Math.abs(headsPct - 50).toFixed(2)
    : '0.00';

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <BarChart3 size={14} /> Statistical Analytics
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">Probability Lab</h2>
          <p className="text-sm text-gray-400">
            Execute 10, 100, 500, or 1000 fresh flips and compare observed ratios with the 50/50 theoretical baseline.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('Classical')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${
              mode === 'Classical'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                : 'bg-white/5 text-gray-400 border border-white/10'
            }`}
          >
            <Cpu size={14} /> Classical
          </button>
          <button
            onClick={() => setMode('Quantum')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold ${
              mode === 'Quantum'
                ? 'bg-purple-500/25 text-purple-200 border border-purple-400/60'
                : 'bg-white/5 text-gray-400 border border-white/10'
            }`}
          >
            <Atom size={14} /> Quantum
          </button>
        </div>
      </div>

      {/* Batch Size Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SHOT_PRESETS.map((preset) => (
          <button
            key={preset}
            onClick={() => runExperiment(preset)}
            disabled={loading}
            className={`py-3.5 px-4 rounded-xl font-bold text-sm transition-all border ${
              selectedShots === preset && result
                ? 'bg-gradient-to-r from-purple-600/40 to-cyan-500/30 border-cyan-400/60 text-white'
                : 'glass-panel border-white/10 text-gray-200 hover:border-purple-400/50'
            }`}
          >
            {loading && selectedShots === preset ? 'Running...' : `Flip ${preset}×`}
          </button>
        ))}
      </div>

      {errorMsg && <p className="text-sm text-rose-400">{errorMsg}</p>}

      {result ? (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Total Flips</div>
              <div className="text-2xl font-extrabold text-white mt-1">{result.shots}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Heads Count</div>
              <div className="text-2xl font-extrabold text-cyan-400 mt-1">{result.heads_count}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Tails Count</div>
              <div className="text-2xl font-extrabold text-purple-400 mt-1">{result.tails_count}</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Abs. Deviation</div>
              <div className="text-2xl font-extrabold text-amber-400 mt-1">±{deviation}%</div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Heads Streak</div>
              <div className="text-2xl font-extrabold text-cyan-300 mt-1">
                {result.longest_heads_streak ?? 0}
              </div>
            </div>
            <div className="glass-panel rounded-2xl p-4">
              <div className="text-xs text-gray-400 uppercase">Tails Streak</div>
              <div className="text-2xl font-extrabold text-purple-300 mt-1">
                {result.longest_tails_streak ?? 0}
              </div>
            </div>
          </div>

          {/* Interactive Distribution & Expected vs Observed Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-panel rounded-2xl p-6 space-y-5">
              <h3 className="text-base font-bold text-white">
                Observed Distribution ({result.mode} · {result.shots} Flips)
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-cyan-300 font-semibold">Heads (0)</span>
                    <span className="font-mono text-white">
                      {result.heads_count} ({headsPct}%)
                    </span>
                  </div>
                  <div className="h-4 rounded-full bg-white/10 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-500"
                      style={{ width: `${headsPct}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-purple-300 font-semibold">Tails (1)</span>
                    <span className="font-mono text-white">
                      {result.tails_count} ({tailsPct}%)
                    </span>
                  </div>
                  <div className="h-4 rounded-full bg-white/10 overflow-hidden relative">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                      style={{ width: `${tailsPct}%` }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-xs text-gray-400 flex justify-between">
                  <span>Expected Theoretical Baseline:</span>
                  <span className="font-mono text-gray-200">50.00% Heads / 50.00% Tails</span>
                </div>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Statistical Comparison</h3>
              <div className="space-y-2.5 text-sm text-gray-300">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span>Expected Heads / Tails</span>
                  <span className="font-mono text-white">
                    {(result.shots / 2).toFixed(1)} / {(result.shots / 2).toFixed(1)} (50.00%)
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span>Actual Observed</span>
                  <span className="font-mono text-cyan-300">
                    {headsPct}% / {tailsPct}% (Sum: {(headsPct + tailsPct).toFixed(2)}%)
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span>Longest Consecutive Streaks</span>
                  <span className="font-mono text-purple-300">
                    Heads: {result.longest_heads_streak ?? 0} · Tails: {result.longest_tails_streak ?? 0}
                  </span>
                </div>
                <div className="flex justify-between py-2">
                  <span>Law of Large Numbers</span>
                  <span className="text-xs text-gray-400 text-right max-w-xs">
                    Higher shot counts converge closer to 50.00%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="glass-panel rounded-2xl p-8 text-center text-gray-400">
          Select <strong>10×</strong>, <strong>100×</strong>, <strong>500×</strong>, or{' '}
          <strong>1000×</strong> above to run a live experiment.
        </div>
      )}
    </div>
  );
}
