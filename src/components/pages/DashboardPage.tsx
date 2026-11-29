import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  HelpCircle,
  Lightbulb,
  Play,
  Target,
  X,
} from 'lucide-react';
import { BADGES, EXPLORER_AVATARS } from '../../data/curriculumData';
import { PageId, StudentProgress } from '../../types/mpi';

interface DashboardPageProps {
  progress: StudentProgress;
  overallProgress: number;
  unlockedBadges: string[];
  onNavigate: (page: PageId) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  progress,
  overallProgress,
  unlockedBadges,
  onNavigate,
}) => {
  const [showGuide, setShowGuide] = useState(false);

  const avatar = EXPLORER_AVATARS.find((a) => a.id === progress.avatarId) || EXPLORER_AVATARS[0];
  const completedMissions = Object.values(progress.missionScores).filter((v) => v !== null).length;

  const adventureStages: {
    step: string;
    page: PageId;
    title: string;
    subtitle: string;
    done: boolean;
    icon: React.ReactNode;
  }[] = [
    {
      step: 'Tahap 1',
      page: 'objectives',
      title: 'Tujuan Pembelajaran',
      subtitle: 'Pahami 6 target kompetensi STEM Sistem Komputer.',
      done: progress.visitedPages.includes('objectives'),
      icon: <Target className="w-5 h-5 text-cyan-300" />,
    },
    {
      step: 'Tahap 2',
      page: 'apperception',
      title: 'Apersepsi Kontekstual',
      subtitle: 'Pecahkan pertanyaan pemantik dari pengalaman sehari-hari.',
      done: progress.apperceptionDone,
      icon: <Lightbulb className="w-5 h-5 text-amber-300" />,
    },
    {
      step: 'Tahap 3',
      page: 'materials',
      title: 'Eksplorasi Materi',
      subtitle: `${progress.materialsRead.length}/5 modul konsep, biner STEM, dan siklus IPOS.`,
      done: progress.materialsRead.length >= 3,
      icon: <BookOpen className="w-5 h-5 text-violet-300" />,
    },
    {
      step: 'Tahap 4',
      page: 'lab3d',
      title: 'Laboratorium 3D',
      subtitle: `${progress.inspectedComponents.length}/12 komponen diamati langsung secara 3D.`,
      done: progress.inspectedComponents.length >= 5,
      icon: <Box className="w-5 h-5 text-cyan-300" />,
    },
    {
      step: 'Tahap 5',
      page: 'missions',
      title: 'Misi & Tantangan',
      subtitle: `${completedMissions}/4 misi klasifikasi, perakitan, IPOS, & detektif lab.`,
      done: completedMissions === 4,
      icon: <Compass className="w-5 h-5 text-emerald-300" />,
    },
    {
      step: 'Tahap 6',
      page: 'evaluation',
      title: 'Evaluasi Akhir',
      subtitle: '10 soal interaktif dengan skor otomatis & pembahasan lengkap.',
      done: progress.evaluationSubmitted,
      icon: <ClipboardCheck className="w-5 h-5 text-sky-300" />,
    },
  ];

  // Determine next recommended stage
  const nextStage =
    adventureStages.find((s) => !s.done)?.page || (progress.evaluationSubmitted ? 'results' : 'evaluation');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Explorer Header Card */}
      <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 flex flex-col sm:flex-row sm:items-center gap-5">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center font-display text-2xl font-bold text-slate-950 shrink-0"
            style={{ backgroundColor: avatar.color }}
          >
            {avatar.initial}
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-cyan-300">
              {avatar.name} · Informatika Kelas VII
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Selamat Datang, {progress.studentName}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              Ikuti peta petualangan secara berurutan atau pilih stasiun belajar yang ingin kamu
              eksplorasi di laboratorium komputer 3D.
            </p>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-slate-300">
            <span>Progres Belajar Keseluruhan</span>
            <span className="font-mono-tech font-semibold text-cyan-300 tabular-nums">
              {overallProgress}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate(nextStage)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Mulai Belajar</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium text-sm transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-cyan-300" />
              <span>Petunjuk</span>
            </button>
          </div>
        </div>
      </section>

      {/* Adventure Map */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-white">
              Peta Petualangan Laboratorium
            </h2>
            <p className="text-sm text-slate-400">
              Selesaikan seluruh tahap untuk membuka lencana dan melihat laporan hasil belajarmu.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('results')}
            className="text-sm font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 self-start sm:self-auto cursor-pointer"
          >
            Lihat Hasil & Refleksi
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {adventureStages.map((stage) => (
            <button
              key={stage.page}
              type="button"
              onClick={() => onNavigate(stage.page)}
              className="group bg-[#0D1528] hover:bg-[#121D36] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-5 text-left transition-colors flex flex-col justify-between gap-4 min-h-[148px] cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center shrink-0">
                    {stage.icon}
                  </div>
                  <div>
                    <div className="text-xs font-mono-tech text-slate-400">{stage.step}</div>
                    <h3 className="font-display text-base font-semibold text-white group-hover:text-cyan-200">
                      {stage.title}
                    </h3>
                  </div>
                </div>
                {stage.done && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Selesai
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{stage.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Badges & Achievements */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-white">
            Lencana Penjelajah ({unlockedBadges.length}/{BADGES.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl p-4 border transition-colors ${
                  unlocked
                    ? 'bg-[#0F1B33] border-cyan-500/40'
                    : 'bg-[#0A1020] border-slate-800/80 opacity-70'
                }`}
              >
                <div className="flex items-center gap-2.5 mb-2">
                  <Award
                    className="w-5 h-5 shrink-0"
                    style={{ color: unlocked ? badge.color : '#64748b' }}
                  />
                  <span className="font-display text-sm font-semibold text-white truncate">
                    {badge.title}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed mb-2">{badge.description}</p>
                <div className="text-xs font-mono-tech text-slate-400">
                  {unlocked ? 'Terbuka' : `Syarat: ${badge.criteria}`}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Usage Guide Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#0D1528] border border-slate-700 rounded-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-xl font-semibold text-white">
                Petunjuk Penggunaan MPI 3D
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                aria-label="Tutup petunjuk"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-200 leading-relaxed">
              <div>
                <h4 className="font-semibold text-cyan-300 mb-1">1. Navigasi Tahapan Belajar</h4>
                <p>
                  Mulailah dari <strong>Tujuan Pembelajaran</strong> → <strong>Apersepsi</strong> →{' '}
                  <strong>Eksplorasi Materi</strong> → <strong>Laboratorium 3D</strong> →{' '}
                  <strong>Misi</strong> → <strong>Evaluasi</strong> → <strong>Hasil & Refleksi</strong>.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-cyan-300 mb-1">2. Kontrol Laboratorium 3D</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-300">
                  <li>
                    <strong>Putar Kamera:</strong> Seret dengan klik kiri mouse atau geser satu jari di
                    layar sentuh.
                  </li>
                  <li>
                    <strong>Perbesar / Perkecil (Zoom):</strong> Putar roda scroll mouse atau cubit layar
                    dengan dua jari.
                  </li>
                  <li>
                    <strong>Periksa Komponen:</strong> Klik atau ketuk langsung perangkat keras 3D
                    (seperti CPU, RAM, Keyboard, Monitor) untuk membaca nama, fungsi, dan cara
                    merawatnya.
                  </li>
                  <li>
                    <strong>Buka Casing (Exploded View):</strong> Geser pengatur di panel kontrol
                    bawah agar komponen di dalam casing PC terurai keluar.
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-cyan-300 mb-1">3. Misi & Evaluasi</h4>
                <p className="text-slate-300">
                  Setiap misi mendukung seret-lepas (drag & drop) maupun ketuk-pilih agar nyaman di
                  laptop, tablet, dan smartphone. Kamu akan langsung mendapat umpan balik edukatif di
                  setiap jawaban.
                </p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer"
              >
                Mengerti, Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
