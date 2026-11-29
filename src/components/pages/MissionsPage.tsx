import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  MISSION_1_ITEMS,
  MISSION_2_PAIRS,
  MISSION_3_SCENARIOS,
  MISSION_4_CASES,
} from '../../data/curriculumData';
import { audioSynth } from '../../three/audioSynth';
import { ComponentCategory, PageId, StudentProgress } from '../../types/mpi';

interface MissionsPageProps {
  missionScores: StudentProgress['missionScores'];
  onSaveMissionScore: (missionKey: keyof StudentProgress['missionScores'], score: number) => void;
  onNavigate: (page: PageId) => void;
}

const CATEGORIES: ComponentCategory[] = ['Input', 'Process', 'Output', 'Storage'];

const CATEGORY_COLORS: Record<ComponentCategory, string> = {
  Input: 'border-cyan-500/50 bg-cyan-950/30 text-cyan-200',
  Process: 'border-violet-500/50 bg-violet-950/30 text-violet-200',
  Output: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-200',
  Storage: 'border-amber-500/50 bg-amber-950/30 text-amber-200',
};

export const MissionsPage: React.FC<MissionsPageProps> = ({
  missionScores,
  onSaveMissionScore,
  onNavigate,
}) => {
  const [activeMission, setActiveMission] = useState<1 | 2 | 3 | 4>(1);

  // --- MISI 1 STATE (Drag & Drop + Accessible Tap-to-Place Classification) ---
  const [m1Placements, setM1Placements] = useState<Record<string, ComponentCategory>>({});
  const [m1SelectedChip, setM1SelectedChip] = useState<string | null>(null);
  const [m1Checked, setM1Checked] = useState(false);

  // --- MISI 2 STATE (Motherboard Role Matching) ---
  const [m2SelectedComp, setM2SelectedComp] = useState<string | null>(null);
  const [m2Matches, setM2Matches] = useState<Record<string, string>>({});
  const [m2Feedback, setM2Feedback] = useState<string | null>(null);

  // --- MISI 3 STATE (IPOS Sequence + STEM Binary Puzzle) ---
  const [m3ScenarioIdx, setM3ScenarioIdx] = useState(0);
  const [m3Sequence, setM3Sequence] = useState<ComponentCategory[]>([]);
  const [m3BinaryInput, setM3BinaryInput] = useState('');
  const [m3Checked, setM3Checked] = useState(false);

  // --- MISI 4 STATE (Troubleshooting Detective) ---
  const [m4CaseAnswers, setM4CaseAnswers] = useState<Record<string, string>>({});
  const [m4HintVisible, setM4HintVisible] = useState<Record<string, boolean>>({});

  // --- MISI 1 HANDLERS ---
  const placeM1Item = (itemId: string, cat: ComponentCategory) => {
    setM1Placements((prev) => ({ ...prev, [itemId]: cat }));
    setM1SelectedChip(null);
    setM1Checked(false);
    audioSynth.playClick();
  };

  const checkM1 = () => {
    let correct = 0;
    MISSION_1_ITEMS.forEach((item) => {
      if (m1Placements[item.id] === item.category) correct++;
    });
    const score = Math.round((correct / MISSION_1_ITEMS.length) * 100);
    setM1Checked(true);
    onSaveMissionScore('mission1', score);
    if (score >= 70) audioSynth.playMissionClear();
    else audioSynth.playError();
  };

  const resetM1 = () => {
    setM1Placements({});
    setM1SelectedChip(null);
    setM1Checked(false);
  };

  // --- MISI 2 HANDLERS ---
  const handleMatchSlot = (slotPairId: string) => {
    if (!m2SelectedComp) return;
    const isCorrect = m2SelectedComp === slotPairId;
    const pickedObj = MISSION_2_PAIRS.find((p) => p.id === m2SelectedComp);
    const slotObj = MISSION_2_PAIRS.find((p) => p.id === slotPairId);

    if (isCorrect) {
      const next = { ...m2Matches, [slotPairId]: m2SelectedComp };
      setM2Matches(next);
      setM2SelectedComp(null);
      setM2Feedback(`Tepat! ${pickedObj?.componentName} terpasang benar pada ${slotObj?.slotLabel}.`);
      audioSynth.playSuccess();

      if (Object.keys(next).length === MISSION_2_PAIRS.length) {
        onSaveMissionScore('mission2', 100);
        audioSynth.playMissionClear();
      }
    } else {
      setM2Feedback(
        `Belum tepat: ${pickedObj?.componentName} tidak cocok dengan peran "${slotObj?.roleDescription}". Coba periksa kembali fungsi komponen tersebut.`
      );
      audioSynth.playError();
    }
  };

  const resetM2 = () => {
    setM2Matches({});
    setM2SelectedComp(null);
    setM2Feedback(null);
  };

  // --- MISI 3 HANDLERS ---
  const currentScenario = MISSION_3_SCENARIOS[m3ScenarioIdx];
  const toggleM3Step = (cat: ComponentCategory) => {
    if (m3Checked) setM3Checked(false);
    setM3Sequence((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
    audioSynth.playClick();
  };

  const checkM3 = () => {
    const seqCorrect =
      m3Sequence.length === 4 &&
      m3Sequence.every((val, idx) => val === currentScenario.correctSequence[idx]);
    // Binary puzzle: 00010101 = 16 + 4 + 1 = 21
    const binCorrect = m3BinaryInput.trim() === '21';
    setM3Checked(true);
    const score = (seqCorrect ? 60 : 20) + (binCorrect ? 40 : 0);
    onSaveMissionScore('mission3', score);
    if (seqCorrect && binCorrect) audioSynth.playMissionClear();
    else audioSynth.playError();
  };

  // --- MISI 4 HANDLERS ---
  const selectM4Answer = (caseId: string, optionId: string, isCorrect: boolean) => {
    const next = { ...m4CaseAnswers, [caseId]: optionId };
    setM4CaseAnswers(next);
    if (isCorrect) audioSynth.playSuccess();
    else audioSynth.playError();

    const answeredCount = Object.keys(next).length;
    if (answeredCount === MISSION_4_CASES.length) {
      let correctCount = 0;
      MISSION_4_CASES.forEach((c) => {
        const picked = c.options.find((o) => o.id === next[c.id]);
        if (picked?.isCorrect) correctCount++;
      });
      const score = Math.round((correctCount / MISSION_4_CASES.length) * 100);
      onSaveMissionScore('mission4', score);
      if (score >= 75) audioSynth.playMissionClear();
    }
  };

  const unplacedM1Items = MISSION_1_ITEMS.filter((item) => !m1Placements[item.id]);
  const allMissionsCompleted = Object.values(missionScores).every((s) => s !== null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="text-xs font-mono-tech text-emerald-300">
            Tantangan Bertahap · Game-Based Learning
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Misi Laboratorium Sistem Komputer
          </h1>
          <p className="text-sm text-slate-300">
            Selesaikan empat misi dari tingkat pemula hingga tantangan detektif sistem.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('evaluation')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{allMissionsCompleted ? 'Lanjut ke Evaluasi Akhir' : 'Buka Halaman Evaluasi'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mission Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {(
          [
            { id: 1 as const, label: 'Misi 1 · Pemula', title: 'Klasifikasi IPOS', score: missionScores.mission1 },
            { id: 2 as const, label: 'Misi 2 · Menengah', title: 'Rakit Peran Komponen', score: missionScores.mission2 },
            { id: 3 as const, label: 'Misi 3 · Mahir', title: 'Simulasi IPOS & Biner', score: missionScores.mission3 },
            { id: 4 as const, label: 'Misi 4 · Tantangan', title: 'Detektif Masalah Lab', score: missionScores.mission4 },
          ]
        ).map((m) => {
          const active = activeMission === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActiveMission(m.id);
                audioSynth.playClick();
              }}
              className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                active
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-[#0D1528] border-slate-800 text-slate-300 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono-tech mb-1">
                <span className="text-cyan-300">{m.label}</span>
                <span className="tabular-nums text-emerald-300">
                  {m.score !== null ? `Skor: ${m.score}` : 'Belum'}
                </span>
              </div>
              <div className="font-display text-sm sm:text-base font-semibold">{m.title}</div>
            </button>
          );
        })}
      </div>

      {/* MISI 1: DRAG & DROP + TAP CLASSIFICATION */}
      {activeMission === 1 && (
        <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Misi 1: Kelompokkan 10 Perangkat Keras ke Zona IPOS
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Seret (drag) kartu komponen ke kotak kategori di bawah, atau ketuk kartu lalu ketuk
                kotak tujuan (ramah layar sentuh).
              </p>
            </div>
            <button
              type="button"
              onClick={resetM1}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 self-start cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Misi</span>
            </button>
          </div>

          {/* Unplaced Items Tray */}
          <div className="rounded-xl bg-slate-900/70 border border-slate-800 p-4 space-y-2.5">
            <div className="text-xs font-medium text-slate-400">
              Daftar Perangkat ({unplacedM1Items.length} tersisa):
            </div>
            {unplacedM1Items.length === 0 ? (
              <p className="text-sm text-emerald-300">
                Semua perangkat telah ditempatkan! Klik "Periksa Jawaban" di bawah.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {unplacedM1Items.map((item) => {
                  const selected = m1SelectedChip === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                      onClick={() => setM1SelectedChip(selected ? null : item.id)}
                      className={`px-3.5 py-2 rounded-lg border text-left transition-colors min-h-[44px] cursor-grab active:cursor-grabbing ${
                        selected
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-semibold'
                          : 'bg-[#121D36] border-slate-700 text-slate-100 hover:border-cyan-400'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-medium">{item.name}</div>
                      <div className={`text-[11px] ${selected ? 'text-slate-800' : 'text-slate-400'}`}>
                        {item.clue}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4 Drop Zones */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => {
              const placedHere = MISSION_1_ITEMS.filter((i) => m1Placements[i.id] === cat);
              return (
                <div
                  key={cat}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const id = e.dataTransfer.getData('text/plain');
                    if (id) placeM1Item(id, cat);
                  }}
                  onClick={() => {
                    if (m1SelectedChip) placeM1Item(m1SelectedChip, cat);
                  }}
                  className={`rounded-xl border-2 border-dashed p-4 min-h-[190px] flex flex-col gap-2.5 transition-colors ${
                    m1SelectedChip ? 'hover:border-cyan-300 cursor-pointer' : ''
                  } ${CATEGORY_COLORS[cat]}`}
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="font-display font-bold text-base">{cat}</span>
                    <span className="text-xs font-mono-tech">{placedHere.length} item</span>
                  </div>

                  <div className="space-y-2 flex-1">
                    {placedHere.map((item) => {
                      const isRight = item.category === cat;
                      return (
                        <div
                          key={item.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setM1Placements((prev) => {
                              const copy = { ...prev };
                              delete copy[item.id];
                              return copy;
                            });
                            setM1Checked(false);
                          }}
                          title="Klik untuk mengembalikan ke daftar"
                          className={`px-3 py-2 rounded-lg text-xs border flex items-center justify-between gap-2 cursor-pointer ${
                            !m1Checked
                              ? 'bg-slate-900/90 border-slate-700 text-white'
                              : isRight
                                ? 'bg-emerald-900/60 border-emerald-400 text-emerald-100'
                                : 'bg-rose-900/60 border-rose-400 text-rose-100'
                          }`}
                        >
                          <span>{item.name}</span>
                          {m1Checked &&
                            (isRight ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
                            ))}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={Object.keys(m1Placements).length < MISSION_1_ITEMS.length}
              onClick={checkM1}
              className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-700 disabled:text-slate-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer disabled:cursor-not-allowed"
            >
              Periksa Jawaban Misi 1
            </button>

            {m1Checked && missionScores.mission1 !== null && (
              <div className="text-sm text-slate-200 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5">
                Skor Misi 1:{' '}
                <strong className="font-mono-tech text-cyan-300">{missionScores.mission1}/100</strong>{' '}
                {missionScores.mission1 >= 70
                  ? '— Hebat! Kamu sudah membedakan perangkat Input, Process, Output, dan Storage dengan baik.'
                  : '— Klik kartu berwarna merah untuk memindahkannya ke zona yang lebih tepat!'}
              </div>
            )}
          </div>
        </section>
      )}

      {/* MISI 2: COMPONENT ROLE MATCHING */}
      {activeMission === 2 && (
        <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Misi 2: Pasangkan Komponen Internal ke Slot & Fungsi Motherboard
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Langkah 1: Pilih satu komponen di kolom kiri. Langkah 2: Klik slot peran yang sesuai
                di kolom kanan.
              </p>
            </div>
            <button
              type="button"
              onClick={resetM2}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 self-start cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Misi</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-xs font-semibold text-cyan-300">Komponen Perangkat Keras</div>
              {MISSION_2_PAIRS.map((pair) => {
                const alreadyMatched = Object.values(m2Matches).includes(pair.id);
                const selected = m2SelectedComp === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={alreadyMatched}
                    onClick={() => setM2SelectedComp(pair.id)}
                    className={`w-full px-4 py-3 rounded-xl border text-left transition-colors min-h-[52px] flex items-center justify-between cursor-pointer disabled:cursor-default ${
                      alreadyMatched
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                        : selected
                          ? 'bg-cyan-500 text-slate-950 border-cyan-300 font-semibold'
                          : 'bg-slate-900 border-slate-700 text-slate-100 hover:border-cyan-400'
                    }`}
                  >
                    <span>{pair.componentName}</span>
                    {alreadyMatched && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <div className="text-xs font-semibold text-violet-300">Slot & Fungsi pada Sistem</div>
              {MISSION_2_PAIRS.slice()
                .reverse()
                .map((slot) => {
                  const matchedId = m2Matches[slot.id];
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      disabled={Boolean(matchedId)}
                      onClick={() => handleMatchSlot(slot.id)}
                      className={`w-full p-4 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-default ${
                        matchedId
                          ? 'bg-emerald-950/35 border-emerald-500/50'
                          : m2SelectedComp
                            ? 'bg-slate-900 border-cyan-500/50 hover:bg-slate-800'
                            : 'bg-slate-900/80 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono-tech text-xs text-violet-300">{slot.slotLabel}</span>
                        {matchedId && (
                          <span className="text-xs font-semibold text-emerald-300">
                            Terpasang: {slot.componentName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-200">{slot.roleDescription}</p>
                    </button>
                  );
                })}
            </div>
          </div>

          {m2Feedback && (
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-4 text-sm text-slate-100">
              {m2Feedback}
            </div>
          )}
        </section>
      )}

      {/* MISI 3: IPOS FLOW SEQUENCE + STEM BINARY PUZZLE */}
      {activeMission === 3 && (
        <section className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Misi 3: Susun Siklus IPOS & Pecahkan Kode Biner (STEM)
              </h2>
              <p className="text-sm text-slate-300 mt-1">
                Selesaikan dua tantangan di bawah ini untuk membuktikan pemahaman cara kerja data.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {MISSION_3_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => {
                    setM3ScenarioIdx(i);
                    setM3Sequence([]);
                    setM3Checked(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    m3ScenarioIdx === i
                      ? 'bg-violet-500 text-white border-violet-400'
                      : 'bg-slate-900 text-slate-300 border-slate-700'
                  }`}
                >
                  Skenario {i === 0 ? 'A' : 'B'}
                </button>
              ))}
            </div>
          </div>

          {/* Part A: IPOS Sequence */}
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-5 space-y-4">
            <h3 className="font-display text-base font-semibold text-cyan-300">
              Bagian A · {currentScenario.title}
            </h3>
            <p className="text-sm text-slate-200 leading-relaxed">{currentScenario.story}</p>
            <div className="text-xs text-slate-400">
              Klik 4 tahap di bawah ini secara berurutan dari langkah pertama hingga keempat:
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {CATEGORIES.map((cat) => {
                const orderIdx = m3Sequence.indexOf(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleM3Step(cat)}
                    className={`p-3.5 rounded-xl border text-left transition-colors min-h-[76px] cursor-pointer ${
                      orderIdx !== -1
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-slate-950 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display font-semibold text-sm">{cat}</span>
                      {orderIdx !== -1 && (
                        <span className="font-mono-tech text-xs px-2 py-0.5 rounded bg-cyan-500 text-slate-950 font-bold">
                          #{orderIdx + 1}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300">{currentScenario.stepDescriptions[cat]}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Part B: Binary STEM Challenge */}
          <div className="rounded-xl bg-slate-900/75 border border-slate-800 p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-amber-300">
              Bagian B · Teka-Teki Biner Komputer (Matematika STEM)
            </h3>
            <p className="text-sm text-slate-200">
              CPU menerima sinyal 8-bit berikut dari keyboard:
              <span className="font-mono-tech text-cyan-300 font-semibold ml-2">0 0 0 1 0 1 0 1</span>
            </p>
            <p className="text-xs text-slate-400">
              Petunjuk nilai posisi tiap bit dari kiri ke kanan: 128 · 64 · 32 · 16 · 8 · 4 · 2 · 1.
              Jumlahkan nilai posisi yang memiliki angka 1!
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <label htmlFor="bin-answer" className="text-sm text-slate-200">
                Nilai desimalnya adalah:
              </label>
              <input
                id="bin-answer"
                type="number"
                value={m3BinaryInput}
                onChange={(e) => {
                  setM3BinaryInput(e.target.value);
                  setM3Checked(false);
                }}
                placeholder="Ketik angka..."
                className="w-36 px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono-tech text-sm min-h-[42px]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={checkM3}
              className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm min-h-[44px] cursor-pointer"
            >
              Periksa Simulasi Misi 3
            </button>

            {m3Checked && (
              <div className="text-xs sm:text-sm text-slate-200 bg-slate-900 border border-slate-700 rounded-xl p-4 max-w-2xl space-y-1">
                <div>
                  <strong className="text-cyan-300">Penjelasan Siklus IPOS: </strong>
                  {currentScenario.explanation}
                </div>
                <div>
                  <strong className="text-amber-300">Penjelasan Biner: </strong>
                  Bit yang menyala (1) berada pada posisi 16, 4, dan 1. Jadi 16 + 4 + 1 ={' '}
                  <strong>21</strong>.
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* MISI 4: TROUBLESHOOTING & ETHICS DETECTIVE */}
      {activeMission === 4 && (
        <section className="space-y-4">
          {MISSION_4_CASES.map((c) => {
            const chosenId = m4CaseAnswers[c.id];
            const chosenOpt = c.options.find((o) => o.id === chosenId);
            const showHint = Boolean(m4HintVisible[c.id]);

            return (
              <div
                key={c.id}
                className="bg-[#0D1528] border border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-white">{c.title}</h3>
                  <button
                    type="button"
                    onClick={() => setM4HintVisible((p) => ({ ...p, [c.id]: !p[c.id] }))}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 self-start cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>{showHint ? 'Tutup Petunjuk' : 'Butuh Petunjuk?'}</span>
                  </button>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 space-y-1">
                  <p>
                    <strong className="text-cyan-300">Gejala:</strong> {c.symptom}
                  </p>
                  <p className="text-xs text-slate-400">{c.context}</p>
                </div>

                {showHint && (
                  <div className="rounded-lg bg-amber-950/35 border border-amber-500/40 px-4 py-2.5 text-xs text-amber-200">
                    Petunjuk: {c.hint}
                  </div>
                )}

                <div className="space-y-2">
                  {c.options.map((opt) => {
                    const selected = chosenId === opt.id;
                    let cls =
                      'bg-slate-900/70 border-slate-700 text-slate-200 hover:border-cyan-400/60';
                    if (selected) {
                      cls = opt.isCorrect
                        ? 'bg-emerald-500/15 border-emerald-400 text-emerald-100'
                        : 'bg-rose-500/15 border-rose-400 text-rose-100';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => selectM4Answer(c.id, opt.id, opt.isCorrect)}
                        className={`w-full px-4 py-3 rounded-xl border text-left text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${cls}`}
                      >
                        <span>{opt.action}</span>
                        {selected &&
                          (opt.isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
                          ))}
                      </button>
                    );
                  })}
                </div>

                {chosenOpt && (
                  <div
                    className={`rounded-xl p-3.5 text-xs sm:text-sm border ${
                      chosenOpt.isCorrect
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-100'
                        : 'bg-rose-950/40 border-rose-500/40 text-rose-100'
                    }`}
                  >
                    <strong>{chosenOpt.isCorrect ? 'Diagnosis Tepat: ' : 'Analisis Kurang Tepat: '}</strong>
                    {chosenOpt.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {missionScores.mission4 !== null && (
            <div className="bg-[#0D1528] border border-emerald-500/40 rounded-xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-display font-semibold text-white">
                    Misi 4 Selesai · Skor: {missionScores.mission4}/100
                  </div>
                  <p className="text-xs text-slate-300">
                    Semua kasus troubleshooting dan sikap bijak telah kamu selesaikan.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('evaluation')}
                className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm whitespace-nowrap cursor-pointer"
              >
                Lanjut Evaluasi
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
