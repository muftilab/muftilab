import React, { useState } from 'react';
import { Menu, Music, Volume2, VolumeX, X } from 'lucide-react';
import { PageId } from '../types/mpi';

interface TopNavProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  studentName: string;
  muted: boolean;
  onToggleMute: () => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  overallProgress: number;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'dashboard', label: 'Beranda' },
  { id: 'objectives', label: 'Tujuan' },
  { id: 'apperception', label: 'Apersepsi' },
  { id: 'materials', label: 'Materi' },
  { id: 'lab3d', label: 'Lab 3D' },
  { id: 'missions', label: 'Misi' },
  { id: 'evaluation', label: 'Evaluasi' },
  { id: 'results', label: 'Hasil' },
];

export const TopNav: React.FC<TopNavProps> = ({
  currentPage,
  onNavigate,
  studentName,
  muted,
  onToggleMute,
  musicEnabled,
  onToggleMusic,
  overallProgress,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: PageId) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#090E1C]/95 border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-100 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Petualangan Sistem Komputer
        </button>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-cyan-400 text-cyan-300'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-block text-xs text-slate-400 font-mono-tech tabular-nums whitespace-nowrap mr-1">
            {studentName || 'Penjelajah'} · {overallProgress}%
          </span>
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? 'Matikan musik latar' : 'Nyalakan musik latar'}
            title={musicEnabled ? 'Musik latar aktif (klik untuk mematikan)' : 'Musik latar mati (klik untuk menyalakan)'}
            className={`px-2.5 py-2 rounded-lg border transition-colors min-h-[40px] flex items-center gap-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              musicEnabled && !muted
                ? 'bg-cyan-500/20 border-cyan-500/60 text-cyan-200 hover:bg-cyan-500/30'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:bg-slate-700'
            }`}
          >
            <Music className="w-4 h-4" />
            <span className="hidden sm:inline">Musik</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Aktifkan suara' : 'Bisukan semua suara'}
            title={muted ? 'Aktifkan suara' : 'Bisukan semua suara'}
            className="p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Buka menu navigasi"
            className="lg:hidden p-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-[#090E1C] px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors min-h-[44px] cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 border border-cyan-400/60 text-cyan-200'
                    : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
