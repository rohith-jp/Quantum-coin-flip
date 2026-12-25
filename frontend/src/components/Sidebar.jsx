import React from 'react';
import {
  LayoutDashboard,
  Coins,
  Atom,
  BarChart3,
  Swords,
  History,
  Menu,
  X,
  Activity,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'arena', label: 'Coin Flip Arena', icon: Coins },
  { id: 'quantum', label: 'Quantum Flip Lab', icon: Atom },
  { id: 'probability', label: 'Probability Lab', icon: BarChart3 },
  { id: 'battle', label: 'Battle Mode', icon: Swords },
  { id: 'history', label: 'Flip History', icon: History },
];

export default function Sidebar({
  activePage,
  onSelectPage,
  backendOnline,
  mobileOpen,
  setMobileOpen,
}) {
  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 glass-panel sticky top-0 z-40 border-b border-purple-500/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center font-extrabold text-sm">
            FV
          </div>
          <div>
            <div className="font-bold text-sm tracking-wider text-white">FLIPVERSE</div>
            <div className="text-[10px] text-cyan-400 tracking-widest uppercase">The Coin Lab</div>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-200"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Drawer */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 glass-panel border-r border-purple-500/20 flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 via-indigo-500 to-cyan-500 flex items-center justify-center font-extrabold text-lg shadow-lg shadow-purple-500/25">
                FV
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-wider text-white">FLIPVERSE</h1>
                <p className="text-[11px] text-cyan-400 uppercase tracking-widest">The Coin Lab</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-3 italic">
              &ldquo;One Flip. Infinite Possibilities.&rdquo;
            </p>
          </div>

          <nav className="p-3 space-y-1.5">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    onSelectPage(id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-purple-600/30 to-cyan-500/20 text-white border border-purple-400/40 shadow-md shadow-purple-500/10'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon
                    size={18}
                    className={active ? 'text-cyan-400' : 'text-gray-400'}
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 m-3 rounded-xl bg-black/40 border border-white/10">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400 flex items-center gap-1.5">
              <Activity size={14} className="text-cyan-400" />
              Qiskit Backend
            </span>
            <span
              className={`px-2 py-0.5 rounded-full font-semibold text-[11px] ${
                backendOnline
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}
            >
              {backendOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <p className="text-[11px] text-gray-500 mt-2">
            Engine: Qiskit AerSimulator (local simulation)
          </p>
        </div>
      </aside>
    </>
  );
}

