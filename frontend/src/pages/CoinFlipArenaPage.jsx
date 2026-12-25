import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Atom, Cpu } from 'lucide-react';
import Coin3D from '../components/Coin3D';
import { flipClassical, flipQuantum } from '../services/api';

export default function CoinFlipArenaPage({
  history,
  addFlipRecord,
  muted,
  toggleMute,
  playFlipSound,
  playResultSound,
}) {
  const [mode, setMode] = useState('Quantum');
  const [isFlipping, setIsFlipping] = useState(false);
  const [result, setResult] = useState('Heads');
  const [flipTrigger, setFlipTrigger] = useState(0);
  const [showReveal, setShowReveal] = useState(false);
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
    setShowReveal(false);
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
        setShowReveal(true);
        playResultSound(data.outcome);
      }, 1350);
    } catch (err) {
      setIsFlipping(false);
      setErrorMsg(err.message || 'Backend connection failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white">Coin Flip Arena</h2>
          <p className="text-sm text-gray-400">
            Synchronized 3D coin physics matched directly to the backend outcome.
          </p>
        </div>

        <button
          onClick={toggleMute}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl glass-panel text-sm text-gray-200 hover:bg-white/10"
        >
          {muted ? <VolumeX size={16} className="text-rose-400" /> : <Volume2 size={16} className="text-cyan-400" />}
          {muted ? 'Muted' : 'Sound On'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 flex flex-col items-center justify-center">
          {/* Mode Selector */}
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => setMode('Classical')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold ${mode === 'Classical'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                  : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
            >
              <Cpu size={14} /> Classical PRNG
            </button>
            <button
              onClick={() => setMode('Quantum')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold ${mode === 'Quantum'
                  ? 'bg-purple-500/25 text-purple-200 border border-purple-400/60'
                  : 'bg-white/5 text-gray-400 border border-white/10'
                }`}
            >
              <Atom size={14} /> Quantum (Qiskit Aer)
            </button>
          </div>

          <Coin3D
            isFlipping={isFlipping}
            result={result}
            flipTrigger={flipTrigger}
            mode={mode}
            height={360}
          />

          <button
            onClick={handleFlip}
            disabled={isFlipping}
            className="mt-3 px-10 py-3.5 rounded-xl font-bold text-base bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:opacity-95 disabled:opacity-50 shadow-xl shadow-purple-500/30 transition-all"
          >
            {isFlipping ? 'Executing Flip...' : 'Flip Now'}
          </button>

          <AnimatePresence>
            {showReveal && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mt-5 px-6 py-3 rounded-xl bg-cyan-500/15 border border-cyan-400/40 text-center"
              >
                <div className="text-xs uppercase tracking-widest text-cyan-300">
                  Verified Outcome ({mode})
                </div>
                <div className="text-2xl font-extrabold text-white mt-0.5">
                  {result} ({result === 'Heads' ? '0' : '1'})
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {errorMsg && <p className="mt-3 text-sm text-rose-400">{errorMsg}</p>}
        </div>

        {/* Arena History */}
        <div className="glass-panel rounded-2xl p-5 flex flex-col">
          <h3 className="text-base font-bold text-white mb-3">Arena Flip Log</h3>
          {history.length === 0 ? (
            <p className="text-sm text-gray-400">No flips yet.</p>
          ) : (
            <div className="space-y-2 overflow-y-auto max-h-[420px] pr-1">
              {history.slice(0, 15).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/5 text-sm"
                >
                  <div>
                    <span className="font-semibold text-white">{item.outcome}</span>
                    <span className="text-xs text-gray-400 ml-2">({item.mode})</span>
                  </div>
                  <span className="text-xs font-mono text-gray-400">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

