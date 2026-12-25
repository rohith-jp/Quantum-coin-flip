import React, { useState } from 'react';
import { History, Trash2 } from 'lucide-react';

export default function FlipHistoryPage({ history, stats, resetHistory }) {
  const [filterMode, setFilterMode] = useState('All');

  const filtered =
    filterMode === 'All'
      ? history
      : history.filter((item) => item.mode === filterMode);

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider">
            <History size={14} /> LocalStorage Persistence
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">Flip History</h2>
          <p className="text-sm text-gray-400">
            Complete log of your Classical and Quantum coin flips saved locally in your browser.
          </p>
        </div>

        <button
          onClick={resetHistory}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-sm font-semibold"
        >
          <Trash2 size={16} /> Reset History
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-gray-400 uppercase">Total Heads</div>
          <div className="text-2xl font-extrabold text-cyan-400 mt-1">
            {stats.headsCount.toLocaleString()}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-gray-400 uppercase">Total Tails</div>
          <div className="text-2xl font-extrabold text-purple-400 mt-1">
            {stats.tailsCount.toLocaleString()}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-gray-400 uppercase">Total Recorded Flips</div>
          <div className="text-2xl font-extrabold text-white mt-1">
            {stats.totalFlips.toLocaleString()}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4">
          <div className="text-xs text-gray-400 uppercase">Heads / Tails Streak</div>
          <div className="text-2xl font-extrabold text-amber-300 mt-1">
            {stats.longestHeadsStreak} / {stats.longestTailsStreak}
          </div>
        </div>
        <div className="glass-panel rounded-2xl p-4 col-span-2 sm:col-span-1">
          <div className="text-xs text-gray-400 uppercase">Abs. Deviation</div>
          <div className="text-2xl font-extrabold text-emerald-300 mt-1">
            ±{stats.absDeviationPct}%
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          {['All', 'Quantum', 'Classical'].map((m) => (
            <button
              key={m}
              onClick={() => setFilterMode(m)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
                filterMode === m
                  ? 'bg-purple-500/25 border-purple-400 text-white'
                  : 'bg-white/5 border-white/10 text-gray-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-gray-400 py-4">No flip records match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs uppercase text-gray-400 border-b border-white/10">
                  <th className="py-2.5 pr-4">Date &amp; Time</th>
                  <th className="py-2.5 pr-4">Mode</th>
                  <th className="py-2.5 pr-4">Shots</th>
                  <th className="py-2.5">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-4 text-gray-400 font-mono text-xs">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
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

