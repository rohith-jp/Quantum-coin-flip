import { useState, useEffect, useCallback, useMemo } from 'react';

const STORAGE_KEY = 'flipverse_history_v1';

export function useFlipHistory() {
  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore storage quota errors
    }
  }, [history]);

  const addFlipRecord = useCallback((record) => {
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        outcome: record.outcome,
        bit: record.bit ?? (record.outcome === 'Heads' ? '0' : '1'),
        mode: record.mode || 'Classical',
        shots: record.shots || 1,
        headsCount: record.headsCount ?? (record.outcome === 'Heads' ? 1 : 0),
        tailsCount: record.tailsCount ?? (record.outcome === 'Tails' ? 1 : 0),
        timestamp: record.timestamp || new Date().toISOString(),
      },
      ...prev,
    ].slice(0, 1000));
  }, []);

  const resetHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const stats = useMemo(() => {
    let totalFlips = 0;
    let headsCount = 0;
    let tailsCount = 0;

    for (const item of history) {
      const h = item.headsCount ?? (item.outcome === 'Heads' ? 1 : 0);
      const t = item.tailsCount ?? (item.outcome === 'Tails' ? 1 : 0);
      headsCount += h;
      tailsCount += t;
      totalFlips += h + t;
    }

    // Compute streaks chronologically over single-shot flips
    let longestHeadsStreak = 0;
    let longestTailsStreak = 0;
    let curHeads = 0;
    let curTails = 0;

    for (let i = history.length - 1; i >= 0; i -= 1) {
      const item = history[i];
      if (item.shots !== 1) continue;
      if (item.outcome === 'Heads') {
        curHeads += 1;
        curTails = 0;
        if (curHeads > longestHeadsStreak) longestHeadsStreak = curHeads;
      } else if (item.outcome === 'Tails') {
        curTails += 1;
        curHeads = 0;
        if (curTails > longestTailsStreak) longestTailsStreak = curTails;
      }
    }

    const headsPct = totalFlips > 0 ? Number(((headsCount / totalFlips) * 100).toFixed(2)) : 0;
    const tailsPct = totalFlips > 0 ? Number((100 - headsPct).toFixed(2)) : 0;
    const absDeviationPct = totalFlips > 0 ? Number(Math.abs(headsPct - 50).toFixed(2)) : 0;

    return {
      totalFlips,
      headsCount,
      tailsCount,
      headsPct,
      tailsPct,
      absDeviationPct,
      longestHeadsStreak,
      longestTailsStreak,
    };
  }, [history]);

  return {
    history,
    stats,
    addFlipRecord,
    resetHistory,
  };
}
