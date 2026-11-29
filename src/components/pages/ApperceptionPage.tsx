import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { APPERCEPTION_PROMPTS } from '../../data/curriculumData';
import { audioSynth } from '../../three/audioSynth';
import { PageId } from '../../types/mpi';

interface ApperceptionPageProps {
  onComplete: () => void;
  onNavigate: (page: PageId) => void;
}

export const ApperceptionPage: React.FC<ApperceptionPageProps> = ({
  onComplete,
  onNavigate,
}) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

  const allAnsweredCorrectly = APPERCEPTION_PROMPTS.every((prompt) => {
    const chosenId = selectedAnswers[prompt.id];
    const opt = prompt.options.find((o) => o.id === chosenId);
    return Boolean(opt?.isCorrect);
  });

  const handleChoose = (promptId: string, optionId: string, isCorrect: boolean) => {
    setSelectedAnswers((prev) => {
      const next = { ...prev, [promptId]: optionId };
      const done = APPERCEPTION_PROMPTS.every((p) => {
        const picked = next[p.id];
        return p.options.find((o) => o.id === picked)?.isCorrect;
      });
      if (done) onComplete();
      return next;
    });
    if (isCorrect) {
      audioSynth.playSuccess();
    } else {
      audioSynth.playError();
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <div className="text-xs font-mono-tech text-amber-300">
          Tahap Apersepsi · Mengaktifkan Pengetahuan Awal
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Mengapa Komputer Bisa Memahami Perintah Kita?
        </h1>
        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          Sebelum masuk ke materi inti, mari amati dua kejadian nyata yang sering kita alami saat
          menggunakan komputer atau ponsel. Pilih jawaban menurut dugaan awalmu, lalu perhatikan
          penjelasannya.
        </p>
      </div>

      <div className="space-y-6">
        {APPERCEPTION_PROMPTS.map((prompt) => {
          const chosenId = selectedAnswers[prompt.id];
          const chosenOption = prompt.options.find((o) => o.id === chosenId);

          return (
            <section
              key={prompt.id}
              className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-5"
            >
              <div className="space-y-2">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-white">
                  {prompt.scenarioTitle}
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/80 border border-slate-800 rounded-xl p-4">
                  {prompt.scenarioStory}
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2 text-sm font-medium text-cyan-200">
                  <HelpCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{prompt.question}</span>
                </div>

                <div className="grid grid-cols-1 gap-2.5">
                  {prompt.options.map((opt) => {
                    const isSelected = chosenId === opt.id;
                    let cardStyle =
                      'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-cyan-500/60';
                    if (isSelected) {
                      cardStyle = opt.isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
                        : 'bg-rose-500/15 border-rose-400 text-rose-100';
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleChoose(prompt.id, opt.id, opt.isCorrect)}
                        className={`w-full px-4 py-3 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-3 min-h-[48px] cursor-pointer ${cardStyle}`}
                      >
                        <span>{opt.label}</span>
                        {isSelected &&
                          (opt.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                          ))}
                      </button>
                    );
                  })}
                </div>
              </div>

              {chosenOption && (
                <div
                  className={`rounded-xl p-4 text-sm leading-relaxed border ${
                    chosenOption.isCorrect
                      ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
                      : 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                  }`}
                >
                  <div className="font-semibold mb-1">
                    {chosenOption.isCorrect ? 'Analisis Tepat!' : 'Petunjuk Pemahaman:'}
                  </div>
                  <p>{chosenOption.feedback}</p>
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0D1528] border border-slate-800 rounded-xl p-5">
        <p className="text-sm text-slate-300">
          {allAnsweredCorrectly
            ? 'Bagus! Kamu sudah siap menjelajahi konsep lengkapnya di halaman Eksplorasi Materi.'
            : 'Jawab kedua pertanyaan pemantik dengan tepat untuk melengkapi tahap apersepsi, atau langsung lanjut belajar.'}
        </p>
        <button
          type="button"
          onClick={() => {
            onComplete();
            onNavigate('materials');
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Mulai Eksplorasi Materi</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
