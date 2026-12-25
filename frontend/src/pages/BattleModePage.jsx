import React, { useState, useRef, useEffect } from 'react';
import { Swords, Trophy, RotateCcw } from 'lucide-react';
import Coin3D from '../components/Coin3D';
import { flipClassical, flipQuantum } from '../services/api';

export default function BattleModePage({ addFlipRecord, playFlipSound, playResultSound }) {
  const [p1Pick, setP1Pick] = useState('Heads');
  const [p2Pick, setP2Pick] = useState('Tails');
  const [mode, setMode] = useState('Quantum');
  const [scores, setScores] = useState({ p1: 0, p2: 0, ties: 0 });
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState('Heads');
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [roundWinner, setRoundWinner] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const flipTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const handleBattleFlip = async () => {
    if (isFlipping) return;
    setErrorMsg('');
    setRoundWinner(null);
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

        const p1Won = p1Pick === data.outcome;
        const p2Won = p2Pick === data.outcome;

        if (p1Won && p2Won) {
          setRoundWinner('Both Players Win (Tie Round!)');
          setScores((s) => ({ ...s, ties: s.ties + 1 }));
        } else if (p1Won) {
          setRoundWinner('Player 1 Wins!');
          setScores((s) => ({ ...s, p1: s.p1 + 1 }));
        } else if (p2Won) {
          setRoundWinner('Player 2 Wins!');
          setScores((s) => ({ ...s, p2: s.p2 + 1 }));
        } else {
          setRoundWinner('No Winner This Round!');
        }
      }, 1350);
    } catch (err) {
      setIsFlipping(false);
      setErrorMsg(err.message);
    }
  };

  const resetBattle = () => {
    setScores({ p1: 0, p2: 0, ties: 0 });
    setRoundWinner(null);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-purple-300 uppercase tracking-wider">
            <Swords size={14} /> Local Multiplayer Challenge
          </div>
          <h2 className="text-2xl font-extrabold text-white mt-1">Battle Mode</h2>
          <p className="text-sm text-gray-400">
            Player 1 vs. Player 2 — lock in your predictions and flip the 3D coin.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm text-white"
          >
            <option value="Quantum">Quantum (Qiskit Aer)</option>
            <option value="Classical">Classical PRNG</option>
          </select>
          <button
            onClick={resetBattle}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-gray-300 border border-white/10"
          >
            <RotateCcw size={14} /> Reset Scores
          </button>
        </div>
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-4 text-center border-cyan-500/30">
          <div className="text-xs uppercase text-cyan-400 font-semibold">Player 1</div>
          <div className="text-3xl font-extrabold text-white mt-1">{scores.p1}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 text-center">
          <div className="text-xs uppercase text-gray-400 font-semibold">Ties</div>
          <div className="text-3xl font-extrabold text-amber-400 mt-1">{scores.ties}</div>
        </div>
        <div className="glass-panel rounded-2xl p-4 text-center border-purple-500/30">
          <div className="text-xs uppercase text-purple-400 font-semibold">Player 2</div>
          <div className="text-3xl font-extrabold text-white mt-1">{scores.p2}</div>
        </div>
      </div>

      {/* Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
        {/* Player 1 */}
        <div className="glass-panel rounded-2xl p-6 space-y-3 text-center">
          <h3 className="text-lg font-bold text-cyan-300">Player 1 Prediction</h3>
          <div className="grid grid-cols-2 gap-2">
            {['Heads', 'Tails'].map((side) => (
              <button
                key={side}
                onClick={() => setP1Pick(side)}
                className={`py-2.5 rounded-xl font-semibold text-sm border ${
                  p1Pick === side
                    ? 'bg-cyan-500/25 border-cyan-400 text-white'
                    : 'bg-white/5 border-white/10 text-gray-400'
                }`}
              >
                {side}
              </button>
            ))}
          </div>
        </div>

        {/* Center 3D Coin */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col items-center">
          <Coin3D
            isFlipping={isFlipping}
            result={result}
            flipTrigger={flipTrigger}
            mode={mode}
            height={250}
          />
          <button
            onClick={handleBattleFlip}
            disabled={isFlipping}
            className="mt-2 px-8 py-3 rounded-xl font-bold text-sm bg-gradient-to-r from-purple-600 to-cyan-500 hover:opacity-95 disabled:opacity-50"
          >
            {isFlipping ? 'Flipping...' : 'Flip & Resolve Battle'}
          </button>

          {roundWinner && (
            <div className="mt-4 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-sm font-bold flex items-center gap-2">
              <Trophy size={16} className="text-amber-400" />
              {result} — {roundWinner}
            </div>
          )}
          {errorMsg && <p className="mt-2 text-xs text-rose-400">{errorMsg}</p>}
        </div>

        {/* Player 2 */}
        <div className="glass-panel rounded-2xl p-6 space-y-3 text-center">
          <h3 className="text-lg font-bold text-purple-300">Player 2 Prediction</h3>
          <div className="grid grid-cols-2 gap-2">
            {['Heads', 'Tails'].map((side) => (
              <button
                key={side}
                onClick={() => setP2Pick(side)}
                className={`py-2.5 rounded-xl font-semibold text-sm border ${
                  p2Pick === side
                    ? 'bg-purple-500/25 border-purple-400 text-white'
                    : 'bg-white/5 border-white/10 text-gray-400'
                }`}
              >
                {side}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

