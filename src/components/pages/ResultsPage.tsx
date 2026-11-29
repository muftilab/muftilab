import React from 'react';
import { Award, BookOpen, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import { BADGES, EVALUATION_QUESTIONS } from '../../data/curriculumData';
import { PageId, StudentProgress } from '../../types/mpi';

interface ResultsPageProps {
  progress: StudentProgress;
  unlockedBadges: string[];
  onUpdateReflection: (note: string, habits: string[]) => void;
  onRestartLearning: () => void;
  onNavigate: (page: PageId) => void;
}

const GOOD_HABITS = [
  'Mematikan komputer melalui menu Shut Down secara tertib',
  'Menyimpan tugas secara berkala (Ctrl+S) dan membuat cadangan berkas',
  'Keluar (Log out) dari akun pribadi saat selesai memakai komputer lab',
  'Menjaga kebersihan meja komputer dari makanan dan minuman',
];

export const ResultsPage: React.FC<ResultsPageProps> = ({
  progress,
  unlockedBadges,
  onUpdateReflection,
  onRestartLearning,
  onNavigate,
}) => {
  const totalQ = EVALUATION_QUESTIONS.length;
  let correctCount = 0;
  const weakTopics: string[] = [];

  EVALUATION_QUESTIONS.forEach((q) => {
    const picked = progress.evaluationAnswers[q.id];
    if (picked === q.correctIndex) {
      correctCount++;
    } else if (picked !== undefined && !weakTopics.includes(q.topic)) {
      weakTopics.push(q.topic);
    }
  });

  const evalPercent = Math.round((correctCount / totalQ) * 100);
  const completedMissions = Object.values(progress.missionScores).filter((s) => s !== null).length;

  const toggleHabit = (habit: string) => {
    const exists = progress.reflectionHabits.includes(habit);
    const next = exists
      ? progress.reflectionHabits.filter((h) => h !== habit)
      : [...progress.reflectionHabits, habit];
    onUpdateReflection(progress.reflectionNote, next);
  };

  const appreciationMessage =
    evalPercent >= 80
      ? 'Luar biasa! Kamu telah menguasai konsep Sistem Komputer dengan sangat baik.'
      : evalPercent >= 60
        ? 'Bagus! Pemahaman dasarmu sudah kuat, mari pertajam beberapa topik yang masih keliru.'
        : 'Terus semangat! Jelajahi kembali Lab 3D dan modul materi agar pemahamanmu makin mantap.';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Final Score Summary Hero */}
      <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2">
          <div className="text-xs font-mono-tech text-cyan-300">
            Laporan Hasil Belajar · {progress.studentName}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Hasil & Refleksi Petualangan
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            {appreciationMessage}
          </p>
        </div>

        <div className="md:col-span-4 grid grid-cols-2 gap-3">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs text-slate-400">Nilai Evaluasi</div>
            <div className="font-mono-tech text-3xl font-bold text-cyan-300 tabular-nums mt-1">
              {evalPercent}
            </div>
            <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {correctCount}/{totalQ} benar
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 text-center">
            <div className="text-xs text-slate-400">Progres Misi</div>
            <div className="font-mono-tech text-3xl font-bold text-emerald-300 tabular-nums mt-1">
              {completedMissions}/4
            </div>
            <div className="text-xs text-slate-400 mt-0.5">
              {unlockedBadges.length} lencana
            </div>
          </div>
        </div>
      </section>

      {/* Earned Badges & Topics to Review */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Penghargaan & Lencana Diperoleh
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {BADGES.map((b) => {
              const earned = unlockedBadges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`p-4 rounded-xl border flex items-start gap-3 ${
                    earned
                      ? 'bg-[#101C36] border-cyan-500/40'
                      : 'bg-slate-950/60 border-slate-800 opacity-55'
                  }`}
                >
                  <Award
                    className="w-5 h-5 shrink-0 mt-0.5"
                    style={{ color: earned ? b.color : '#64748b' }}
                  />
                  <div>
                    <div className="font-display text-sm font-semibold text-white">{b.title}</div>
                    <p className="text-xs text-slate-300 mt-0.5">{b.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-5 bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-white">
            Rekomendasi Materi Penguatan
          </h2>
          {Object.keys(progress.evaluationAnswers).length === 0 ? (
            <p className="text-sm text-slate-300 leading-relaxed">
              Kamu belum mengerjakan soal Evaluasi Akhir. Kerjakan evaluasi agar sistem dapat
              memetakan topik yang perlu kamu pelajari kembali.
            </p>
          ) : weakTopics.length === 0 ? (
            <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/40 p-4 text-sm text-emerald-100 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <p>
                Semua topik evaluasi berhasil kamu jawab dengan tepat! Pertahankan ketelitianmu saat
                mempraktikkannya di laboratorium komputer sekolah.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300">
                Berdasarkan jawaban evaluasimu, luangkan waktu sebentar untuk mengulas topik berikut:
              </p>
              {weakTopics.map((topic) => (
                <div
                  key={topic}
                  className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-slate-900 border border-slate-800 text-sm text-amber-200"
                >
                  <span>{topic}</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('materials')}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Pelajari</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Student Reflection (TP-06: Responsible & Wise Behavior) */}
      <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Refleksi Diri & Komitmen Bijak Menggunakan Komputer
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Centang kebiasaan baik yang siap kamu terapkan di laboratorium maupun di rumah, dan
            tuliskan hal baru yang paling berkesan dari petualangan ini.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GOOD_HABITS.map((habit) => {
            const checked = progress.reflectionHabits.includes(habit);
            return (
              <button
                key={habit}
                type="button"
                onClick={() => toggleHabit(habit)}
                className={`px-4 py-3 rounded-xl border text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                  checked
                    ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
                    : 'bg-slate-900/70 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <CheckCircle2
                  className={`w-5 h-5 shrink-0 ${checked ? 'text-emerald-400' : 'text-slate-600'}`}
                />
                <span>{habit}</span>
              </button>
            );
          })}
        </div>

        <div>
          <label htmlFor="reflection-note" className="block text-sm font-medium text-slate-200 mb-2">
            Catatan Refleksi Belajar
          </label>
          <textarea
            id="reflection-note"
            rows={3}
            value={progress.reflectionNote}
            onChange={(e) => onUpdateReflection(e.target.value, progress.reflectionHabits)}
            placeholder="Contoh: Sekarang saya paham perbedaan RAM dan SSD, serta mengapa komputer harus dimatikan lewat Shut Down..."
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onRestartLearning}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-sm font-medium min-h-[44px] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi Pembelajaran</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Dashboard</span>
          </button>
        </div>
      </section>
    </div>
  );
};
