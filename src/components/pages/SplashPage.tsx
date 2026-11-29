import React, { useState } from 'react';
import { ArrowRight, Compass, Music } from 'lucide-react';
import { EXPLORER_AVATARS } from '../../data/curriculumData';
import { LabViewport3D } from '../LabViewport3D';

interface SplashPageProps {
  initialName: string;
  initialAvatar: string;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  onStartAdventure: (name: string, avatarId: string) => void;
}

export const SplashPage: React.FC<SplashPageProps> = ({
  initialName,
  initialAvatar,
  musicEnabled,
  onToggleMusic,
  onStartAdventure,
}) => {
  const [name, setName] = useState(initialName || '');
  const [avatarId, setAvatarId] = useState(initialAvatar || EXPLORER_AVATARS[0].id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartAdventure(name.trim() || 'Penjelajah Muda', avatarId);
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden bg-[#070B16] flex flex-col justify-center">
      {/* Live 3D Futuristic Lab Backdrop */}
      <div className="absolute inset-0 z-0 opacity-85">
        <LabViewport3D interactive={false} autoOrbit={true} explodeAmount={0.55} iposFlow="typing" />
      </div>

      {/* Measured contrast scrim so foreground typography stays crisp */}
      <div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(90deg, rgba(7,11,22,0.92) 0%, rgba(7,11,22,0.72) 52%, rgba(7,11,22,0.35) 100%)',
        }}
      />

      <main className="relative z-20 max-w-6xl mx-auto w-full px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="text-sm font-medium text-cyan-300 tracking-wide">
            Informatika SMP Kelas VII · Fase D · Laboratorium Komputer 3D
          </div>

          <h1
            className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Petualangan Sistem Komputer
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
            Masuki laboratorium teknologi futuristik 3D. Amati bagian dalam komputer secara langsung,
            simulasikan aliran data biner, dan selesaikan misi untuk menguasai cara kerja perangkat
            keras, perangkat lunak, dan pengguna.
          </p>

          <form
            onSubmit={handleSubmit}
            className="bg-[#0D1528]/95 border border-slate-700/80 rounded-xl p-5 sm:p-6 max-w-lg space-y-5 shadow-2xl"
          >
            <div>
              <label
                htmlFor="explorer-name"
                className="block text-sm font-medium text-slate-200 mb-2"
              >
                Nama Penjelajah (Siswa)
              </label>
              <input
                id="explorer-name"
                type="text"
                maxLength={32}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Nadia Putri (Kelas 7A)"
                className="w-full px-4 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm min-h-[44px]"
              />
            </div>

            <div>
              <div className="text-sm font-medium text-slate-200 mb-2">Pilih Karakter Penjelajah</div>
              <div className="grid grid-cols-2 gap-2.5">
                {EXPLORER_AVATARS.map((av) => {
                  const selected = avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setAvatarId(av.id)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-colors min-h-[44px] cursor-pointer ${
                        selected
                          ? 'bg-cyan-500/15 border-cyan-400 text-white'
                          : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center font-display font-bold text-xs text-slate-950 shrink-0"
                        style={{ backgroundColor: av.color }}
                      >
                        {av.initial}
                      </span>
                      <span className="text-xs font-medium truncate">{av.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-base transition-colors min-h-[48px] cursor-pointer"
              >
                <Compass className="w-5 h-5" />
                <span>Mulai Petualangan</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onToggleMusic}
                title={musicEnabled ? 'Musik Latar: Aktif' : 'Musik Latar: Mati'}
                className={`px-3.5 py-3 rounded-lg border text-xs font-medium flex items-center gap-1.5 min-h-[48px] shrink-0 transition-colors cursor-pointer ${
                  musicEnabled
                    ? 'bg-cyan-500/15 border-cyan-400/70 text-cyan-200 hover:bg-cyan-500/25'
                    : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                }`}
              >
                <Music className="w-4 h-4" />
                <span>{musicEnabled ? 'Musik On' : 'Musik Off'}</span>
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
