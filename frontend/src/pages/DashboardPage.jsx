import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Atom, Cpu, Sparkles, ArrowRight } from 'lucide-react';
import Coin3D from '../components/Coin3D';
import { flipClassical, flipQuantum } from '../services/api';

export default function DashboardPage({
  stats,
  history,
  addFlipRecord,
  onNavigate,
  playFlipSound,
  playResultSound,
}) {
  const [mode, setMode] = useState('Quantum');
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState('Heads');
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const flipTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const handleFlip = async () => {
    if (isFlipping) return;
    setErrorMsg('');
    setIsFlipping(true);
    playFlipSound();

    try {
      const data = mode === 'Quantum' ? await flipQuantum() : await flipClassical(1);
      setResult(data.outcome);
      setFlipTrigger((c) => c + 1);

      addFlipRecord({
        outcome: data.outcome,
        bit: data.bit,
        mode: data.mode,
        shots: 1,
        timestamp: data.timestamp,
      });

      flipTimerRef.current = setTimeout(() => {
        setIsFlipping(false);
        playResultSound(data.outcome);
      }, 1350);
    } catch (err) {
      setIsFlipping(false);
      setErrorMsg(err.message || 'Failed to connect to FLIPVERSE backend.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-6 flex flex-col lg:flex-row items-center justify-between gap-6"
      >
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-300 text-xs font-medium">
            <Sparkles size={14} />
            One Flip. Infinite Possibilities.
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            FLIPVERSE <span className="text-cyan-400">– The Coin Lab</span>
          </h2>
          <p className="text-gray-400 text-sm sm:text-base leading-relaxed">
            Compare classical pseudo-randomness with quantum superposition powered by{' '}
            <span className="text-white font-medium">Qiskit AerSimulator</span> inside a
            real-time 3D interactive laboratory.
          </p>

          {/* Mode Toggle */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => setMode('Classical')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'Classical'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              <Cpu size={16} />
              Classical Mode
            </button>
            <button
              onClick={() => setMode('Quantum')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                mode === 'Quantum'
                  ? 'bg-purple-500/25 text-purple-200 border border-purple-400/60'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
              }`}
            >
              <Atom size={16} />
              Quantum Mode (Qiskit)
            </button>
          </div>
        </div>

        {/* Center Interactive 3D Coin */}
        <div className="w-full lg:w-[360px] flex flex-col items-center">
          <Coin3D
            isFlipping={isFlipping}
            result={result}
            flipTrigger={flipTrigger}
            mode={mode}
            height={270}
          />
          <button
            onClick={handleFlip}
            disabled={isFlipping}
            className="mt-2 px-7 py-3 rounded-xl font-bold text-sm tracking-wide bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:opacity-95 disabled:opacity-50 shadow-lg shadow-purple-500/25 transition-all"
          >
            {isFlipping ? 'Flipping...' : `Flip Now (${mode})`}
          </button>
          {flipTrigger > 0 && !isFlipping && (
            <div className="mt-2.5 text-sm font-semibold text-cyan-300">
              Result: {result} ({result === 'Heads' ? '|0⟩' : '|1⟩'})
            </div>
          )}
          {errorMsg && (
            <div className="mt-2 text-xs text-rose-400 text-center">{errorMsg}</div>
          )}
        </div>
      </motion.div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-gray-400">Total Flips</div>
          <div className="text-3xl font-extrabold mt-1 text-white">
            {stats.totalFlips.toLocaleString()}
          </div>
          <div className="text-xs text-purple-300 mt-1">Recorded in LocalStorage</div>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-gray-400">Heads Percentage</div>
          <div className="text-3xl font-extrabold mt-1 text-cyan-400">{stats.headsPct}%</div>
          <div className="text-xs text-gray-400 mt-1">
            {stats.headsCount.toLocaleString()} Heads (|0⟩)
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wider text-gray-400">Tails Percentage</div>
          <div className="text-3xl font-extrabold mt-1 text-purple-400">{stats.tailsPct}%</div>
          <div className="text-xs text-gray-400 mt-1">
            {stats.tailsCount.toLocaleString()} Tails (|1⟩)
          </div>
        </div>
      </div>

      {/* Recent Flip History */}
      <div className="glass-panel rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">Recent Flip History</h3>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
          >
            View All <ArrowRight size={14} />
          </button>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-gray-400">
            No flips recorded yet. Click <strong>Flip Now</strong> above to start!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-gray-400 border-b border-white/10">
                  <th className="py-2.5 pr-4">Time</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4">Shots</th>
                  <th className="py-2.5">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {history.slice(0, 6).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-4 text-gray-400 font-mono text-xs">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          item.mode === 'Quantum'
                            ? 'bg-purple-500/20 text-purple-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {item.mode}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-gray-300">{item.shots}</td>
                    <td className="py-2.5 font-semibold text-white">{item.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

