import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import CoinFlipArenaPage from './pages/CoinFlipArenaPage';
import QuantumFlipLabPage from './pages/QuantumFlipLabPage';
import ProbabilityLabPage from './pages/ProbabilityLabPage';
import BattleModePage from './pages/BattleModePage';
import FlipHistoryPage from './pages/FlipHistoryPage';
import { checkBackendHealth } from './services/api';
import { useFlipHistory } from './hooks/useFlipHistory';
import { useSound } from './hooks/useSound';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [backendOnline, setBackendOnline] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { history, stats, addFlipRecord, resetHistory } = useFlipHistory();
  const { muted, toggleMute, playFlipSound, playResultSound } = useSound();

  useEffect(() => {
    let mounted = true;
    const ping = async () => {
      try {
        await checkBackendHealth();
        if (mounted) setBackendOnline(true);
      } catch {
        if (mounted) setBackendOnline(false);
      }
    };
    ping();
    const timer = setInterval(ping, 15000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080811] text-white particle-bg flex flex-col lg:flex-row">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        backendOnline={backendOnline}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activePage === 'dashboard' && (
          <DashboardPage
            stats={stats}
            history={history}
            addFlipRecord={addFlipRecord}
            onNavigate={setActivePage}
            playFlipSound={playFlipSound}
            playResultSound={playResultSound}
          />
        )}
        {activePage === 'arena' && (
          <CoinFlipArenaPage
            history={history}
            addFlipRecord={addFlipRecord}
            muted={muted}
            toggleMute={toggleMute}
            playFlipSound={playFlipSound}
            playResultSound={playResultSound}
          />
        )}
        {activePage === 'quantum' && (
          <QuantumFlipLabPage addFlipRecord={addFlipRecord} />
        )}
        {activePage === 'probability' && (
          <ProbabilityLabPage addFlipRecord={addFlipRecord} />
        )}
        {activePage === 'battle' && (
          <BattleModePage
            addFlipRecord={addFlipRecord}
            playFlipSound={playFlipSound}
            playResultSound={playResultSound}
          />
        )}
        {activePage === 'history' && (
          <FlipHistoryPage
            history={history}
            stats={stats}
            resetHistory={resetHistory}
          />
        )}
      </main>
    </div>
  );
}

