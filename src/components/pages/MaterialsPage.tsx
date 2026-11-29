import React, { useState } from 'react';
import {
  ArrowRight,
  Binary,
  CheckCircle2,
  Eye,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import { HARDWARE_COMPONENTS, MATERIAL_MODULES } from '../../data/curriculumData';
import { audioSynth } from '../../three/audioSynth';
import { HardwareComponentId, IPOSFlowType, PageId } from '../../types/mpi';
import { LabViewport3D } from '../LabViewport3D';

interface MaterialsPageProps {
  readModules: string[];
  onMarkModuleRead: (moduleId: string) => void;
  onInspectComponent: (id: HardwareComponentId) => void;
  onNavigate: (page: PageId) => void;
}

export const MaterialsPage: React.FC<MaterialsPageProps> = ({
  readModules,
  onMarkModuleRead,
  onInspectComponent,
  onNavigate,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentModule = MATERIAL_MODULES[activeIndex];

  const [selectedComp, setSelectedComp] = useState<HardwareComponentId | null>(
    currentModule.focusComponent
  );
  const [explode, setExplode] = useState<number>(currentModule.explodeRecommended ? 0.85 : 0);
  const [iposFlow, setIposFlow] = useState<IPOSFlowType>('idle');
  const [quizChoice, setQuizChoice] = useState<Record<string, number>>({});

  // Interactive 8-bit Binary STEM Explorer (for Module 4)
  const [bits, setBits] = useState<number[]>([0, 1, 0, 0, 0, 0, 0, 1]); // 'A' = 65

  const switchModule = (idx: number) => {
    const mod = MATERIAL_MODULES[idx];
    setActiveIndex(idx);
    setSelectedComp(mod.focusComponent);
    setExplode(mod.explodeRecommended ? 0.85 : 0);
    setIposFlow(mod.id === 'mod-4' ? 'typing' : 'idle');
    audioSynth.playClick();
  };

  const handleSelect3D = (id: HardwareComponentId | null) => {
    setSelectedComp(id);
    if (id) onInspectComponent(id);
  };

  const handleQuizAnswer = (optIdx: number) => {
    setQuizChoice((prev) => ({ ...prev, [currentModule.id]: optIdx }));
    if (optIdx === currentModule.miniCheck.correctIndex) {
      audioSynth.playSuccess();
      onMarkModuleRead(currentModule.id);
    } else {
      audioSynth.playError();
    }
  };

  const toggleBit = (index: number) => {
    setBits((prev) => prev.map((b, i) => (i === index ? (b === 1 ? 0 : 1) : b)));
    audioSynth.playClick();
  };

  const decimalValue = bits.reduce((acc, bit, idx) => acc + bit * Math.pow(2, 7 - idx), 0);
  const asciiChar =
    decimalValue >= 32 && decimalValue <= 126 ? String.fromCharCode(decimalValue) : 'Kontrol / Non-cetak';

  const chosenOption = quizChoice[currentModule.id];
  const compInfo = selectedComp ? HARDWARE_COMPONENTS[selectedComp] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Module Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
        {MATERIAL_MODULES.map((mod, idx) => {
          const isActive = idx === activeIndex;
          const isDone = readModules.includes(mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => switchModule(idx)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors min-h-[42px] whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-[#0D1528] border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <span className="font-mono-tech">{mod.number}.</span>
              <span>{mod.title.split('(')[0].trim()}</span>
              {isDone && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Split Layout: 3D Stage (Left) + Bite-Sized Concept Deck (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive 3D Viewport */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative h-[340px] sm:h-[440px] lg:h-[520px] rounded-2xl overflow-hidden border border-slate-800 bg-[#070B16]">
            <LabViewport3D
              selectedComponent={selectedComp}
              onSelectComponent={handleSelect3D}
              explodeAmount={explode}
              iposFlow={iposFlow}
            />

            {/* Minimal Bottom Overlay Controls inside 3D stage */}
            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 bg-[#090E1C]/92 border border-slate-700/80 rounded-xl px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setExplode((e) => (e > 0.4 ? 0 : 0.88))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 border border-slate-700 cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-cyan-300" />
                  <span>{explode > 0.4 ? 'Tutup Casing' : 'Buka Casing 3D'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedComp(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-100 border border-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-slate-300" />
                  <span>Reset Kamera</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-xs text-slate-400 mr-1 hidden sm:inline">Aliran Data:</span>
                {(['idle', 'typing', 'audio', 'saving'] as IPOSFlowType[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setIposFlow(mode);
                      if (mode === 'idle') audioSynth.playClick();
                      else audioSynth.playDataChime(mode);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                      iposFlow === mode
                        ? 'bg-cyan-500 text-slate-950 font-semibold'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {mode === 'idle'
                      ? 'Mati'
                      : mode === 'typing'
                        ? 'Ketik & Cetak'
                        : mode === 'audio'
                          ? 'Audio'
                          : 'Simpan'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Selected 3D Component Mini-Card */}
          {compInfo && (
            <div className="bg-[#0D1528] border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono-tech text-cyan-300">
                  Objek 3D Terpilih · {compInfo.category}
                </div>
                <div className="font-display text-base font-semibold text-white">{compInfo.name}</div>
                <p className="text-xs text-slate-300 mt-0.5">{compInfo.shortDesc}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('lab3d')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-cyan-200 border border-slate-700 shrink-0 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Detail di Lab 3D</span>
              </button>
            </div>
          )}
        </div>

        {/* Right: Structured Concept Explanation + Interactive STEM Check */}
        <div className="lg:col-span-5 bg-[#0D1528] border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1.5 border-b border-slate-800 pb-4">
            <div className="text-xs font-mono-tech text-cyan-300">
              Modul {currentModule.number} · {currentModule.durationLabel}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
              {currentModule.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">{currentModule.subtitle}</p>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{currentModule.summary}</p>

          <div className="space-y-3">
            {currentModule.keyPoints.map((kp) => (
              <div
                key={kp.heading}
                className="rounded-xl bg-slate-900/75 border border-slate-800 p-4 space-y-1.5"
              >
                <h3 className="font-display text-sm font-semibold text-cyan-300">{kp.heading}</h3>
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{kp.detail}</p>
                <p className="text-xs text-slate-400">
                  <span className="text-slate-300 font-medium">Contoh:</span> {kp.example}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive 8-bit Binary Lab Widget inside Module 4 */}
          {currentModule.id === 'mod-4' && (
            <div className="rounded-xl bg-[#091225] border border-cyan-500/35 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200">
                  <Binary className="w-4 h-4" />
                  <span>Simulasi Biner 8-Bit (1 Byte)</span>
                </div>
                <span className="text-xs font-mono-tech text-amber-300 tabular-nums">
                  Desimal: {decimalValue} · Karakter: {asciiChar}
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Ketuk setiap bit (0 = mati, 1 = menyala) untuk melihat bagaimana komputer mewakili
                angka dan huruf:
              </p>
              <div className="grid grid-cols-8 gap-1.5">
                {bits.map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleBit(idx)}
                    className={`py-2 rounded-lg border font-mono-tech text-sm font-semibold transition-colors cursor-pointer ${
                      bit === 1
                        ? 'bg-cyan-500 text-slate-950 border-cyan-300'
                        : 'bg-slate-900 text-slate-400 border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    {bit}
                    <div className="text-[10px] opacity-75">{Math.pow(2, 7 - idx)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mini Comprehension Check */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-4 space-y-3">
            <div className="text-xs font-semibold text-amber-300">Uji Pemahaman Cepat</div>
            <p className="text-sm text-white leading-relaxed">{currentModule.miniCheck.question}</p>
            <div className="space-y-2">
              {currentModule.miniCheck.options.map((opt, idx) => {
                const picked = chosenOption === idx;
                const isCorrect = idx === currentModule.miniCheck.correctIndex;
                let cls = 'bg-slate-800/80 border-slate-700 text-slate-200 hover:border-cyan-400/60';
                if (picked) {
                  cls = isCorrect
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-rose-500/20 border-rose-400 text-rose-100';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuizAnswer(idx)}
                    className={`w-full px-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm transition-colors cursor-pointer ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {chosenOption !== undefined && (
              <div className="text-xs leading-relaxed text-slate-200 bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                {chosenOption === currentModule.miniCheck.correctIndex ? (
                  <span className="text-emerald-300 font-semibold">Benar! </span>
                ) : (
                  <span className="text-amber-300 font-semibold">Coba lagi! </span>
                )}
                {chosenOption === currentModule.miniCheck.correctIndex
                  ? currentModule.miniCheck.explanation
                  : 'Perhatikan kembali ringkasan materi di atas lalu pilih jawaban yang paling tepat.'}
              </div>
            )}
          </div>

          {/* Bottom Module Navigation */}
          <div className="flex items-center justify-between gap-3 pt-2">
            {activeIndex < MATERIAL_MODULES.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  onMarkModuleRead(currentModule.id);
                  switchModule(activeIndex + 1);
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer"
              >
                <span>Lanjut ke Modul {MATERIAL_MODULES[activeIndex + 1].number}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onMarkModuleRead(currentModule.id);
                  onNavigate('lab3d');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>Masuk Laboratorium 3D Penuh</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
