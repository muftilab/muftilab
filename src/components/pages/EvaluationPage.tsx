import React from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { EVALUATION_QUESTIONS } from '../../data/curriculumData';
import { audioSynth } from '../../three/audioSynth';
import { PageId } from '../../types/mpi';

interface EvaluationPageProps {
  answers: Record<string, number>;
  submitted: boolean;
  onSelectAnswer: (questionId: string, optionIdx: number) => void;
  onSubmitEvaluation: () => void;
  onResetEvaluation: () => void;
  onNavigate: (page: PageId) => void;
}

export const EvaluationPage: React.FC<EvaluationPageProps> = ({
  answers,
  submitted,
  onSelectAnswer,
  onSubmitEvaluation,
  onResetEvaluation,
  onNavigate,
}) => {
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = EVALUATION_QUESTIONS.length;

  let correctCount = 0;
  let wrongCount = 0;
  EVALUATION_QUESTIONS.forEach((q) => {
    const picked = answers[q.id];
    if (picked !== undefined) {
      if (picked === q.correctIndex) correctCount++;
      else wrongCount++;
    }
  });

  const score = Math.round((correctCount / totalQuestions) * 100);

  const handlePick = (qId: string, optIdx: number, correctIdx: number) => {
    if (answers[qId] !== undefined) return; // Direct immediate evaluation per question
    onSelectAnswer(qId, optIdx);
    if (optIdx === correctIdx) audioSynth.playSuccess();
    else audioSynth.playError();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono-tech text-sky-300">
            Evaluasi Pembelajaran · 10 Soal Interaktif
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Uji Pemahaman Sistem Komputer
          </h1>
          <p className="text-sm text-slate-300">
            Pilih satu jawaban untuk setiap soal. Hasil dan pembahasan konsep langsung tampil setelah
            kamu menjawab.
          </p>
        </div>

        {/* Live Score Summary */}
        <div className="flex items-center gap-5 bg-slate-900 border border-slate-800 rounded-xl px-5 py-3 shrink-0">
          <div>
            <div className="text-xs text-slate-400">Terjawab</div>
            <div className="font-mono-tech text-lg font-bold text-white tabular-nums">
              {answeredCount}/{totalQuestions}
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-xs text-slate-400">Benar / Salah</div>
            <div className="font-mono-tech text-lg font-bold tabular-nums">
              <span className="text-emerald-400">{correctCount}</span>
              <span className="text-slate-500 mx-1">/</span>
              <span className="text-rose-400">{wrongCount}</span>
            </div>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div>
            <div className="text-xs text-slate-400">Skor</div>
            <div className="font-mono-tech text-lg font-bold text-cyan-300 tabular-nums">{score}</div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-5">
        {EVALUATION_QUESTIONS.map((q) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <section
              key={q.id}
              className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-mono-tech text-cyan-300 font-semibold">
                  Soal {q.number} · {q.topic}
                </span>
                <span>
                  {q.type === 'case-analysis'
                    ? 'Analisis Kasus'
                    : q.type === 'component-role'
                      ? 'Identifikasi Peran'
                      : 'Konsep Dasar'}
                </span>
              </div>

              {q.scenario && (
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-4 text-sm text-slate-200 leading-relaxed">
                  {q.scenario}
                </div>
              )}

              <h2 className="font-display text-base sm:text-lg font-semibold text-white leading-snug">
                {q.question}
              </h2>

              <div className="grid grid-cols-1 gap-2.5">
                {q.options.map((opt, idx) => {
                  const isThisPicked = picked === idx;
                  const isThisCorrect = idx === q.correctIndex;

                  let style =
                    'bg-slate-900/75 border-slate-700 text-slate-200 hover:border-cyan-400/60';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      style = 'bg-emerald-500/15 border-emerald-400 text-emerald-100';
                    } else if (isThisPicked) {
                      style = 'bg-rose-500/15 border-rose-400 text-rose-100';
                    } else {
                      style = 'bg-slate-900/40 border-slate-800 text-slate-400';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePick(q.id, idx, q.correctIndex)}
                      className={`w-full px-4 py-3 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-3 min-h-[48px] ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      } ${style}`}
                    >
                      <span>
                        <strong className="font-mono-tech mr-2 text-slate-400">
                          {String.fromCharCode(65 + idx)}.
                        </strong>
                        {opt}
                      </span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {isAnswered && isThisPicked && !isThisCorrect && (
                        <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`rounded-xl p-4 text-xs sm:text-sm leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                      : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                  }`}
                >
                  <div className="font-semibold mb-1">
                    {isCorrect ? 'Jawaban Kamu Benar! Pembahasan:' : 'Pembahasan Jawaban yang Benar:'}
                  </div>
                  <p>{q.explanation}</p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Bottom Action Strip */}
      <div className="bg-[#0D1528] border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onResetEvaluation}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-sm font-medium min-h-[44px] cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ulangi Evaluasi</span>
        </button>

        <button
          type="button"
          disabled={answeredCount < totalQuestions}
          onClick={() => {
            onSubmitEvaluation();
            audioSynth.playMissionClear();
            onNavigate('results');
          }}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
        >
          <span>
            {submitted ? 'Lihat Hasil & Refleksi' : `Selesaikan & Lihat Hasil (${answeredCount}/${totalQuestions})`}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
