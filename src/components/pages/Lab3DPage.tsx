import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  X,
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../../data/curriculumData';
import { audioSynth } from '../../three/audioSynth';
import { CameraViewPreset, HardwareComponentId, IPOSFlowType, PageId } from '../../types/mpi';
import { LabViewport3D } from '../LabViewport3D';

interface Lab3DPageProps {
  inspectedComponents: HardwareComponentId[];
  onInspectComponent: (id: HardwareComponentId) => void;
  onNavigate: (page: PageId) => void;
}

const COMPONENT_LIST = Object.keys(HARDWARE_COMPONENTS) as HardwareComponentId[];

export const Lab3DPage: React.FC<Lab3DPageProps> = ({
  inspectedComponents,
  onInspectComponent,
  onNavigate,
}) => {
  const [selectedId, setSelectedId] = useState<HardwareComponentId | null>(null);
  const [explodeAmount, setExplodeAmount] = useState(0.45);
  const [iposFlow, setIposFlow] = useState<IPOSFlowType>('typing');
  const [cameraPreset, setCameraPreset] = useState<CameraViewPreset>('overview');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [showTips, setShowTips] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && document.activeElement?.tagName !== 'INPUT') {
        setDockCollapsed((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSelect = (id: HardwareComponentId | null) => {
    setSelectedId(id);
    if (id) {
      onInspectComponent(id);
      if (['cpu', 'ram', 'gpu', 'ssd', 'hdd', 'motherboard'].includes(id)) {
        setExplodeAmount((prev) => Math.max(prev, 0.85));
      }
    }
  };

  const handlePreset = (preset: CameraViewPreset) => {
    setSelectedId(null);
    setCameraPreset(preset);
    if (preset === 'internals') {
      setExplodeAmount(0.9);
    } else if (preset === 'overview') {
      setExplodeAmount(0.25);
    }
    audioSynth.playClick();
  };

  const selectedInfo = selectedId ? HARDWARE_COMPONENTS[selectedId] : null;

  return (
    <div className="relative w-full h-[calc(100vh-56px)] overflow-hidden bg-[#070B16]">
      {/* Unobstructed Full-Viewport 3D Scene */}
      <LabViewport3D
        selectedComponent={selectedId}
        onSelectComponent={handleSelect}
        explodeAmount={explodeAmount}
        iposFlow={iposFlow}
        cameraPreset={cameraPreset}
      />

      {/* Minimal Top-Left Lab Badge */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-3 z-20">
        <div className="pointer-events-auto bg-[#090E1C]/92 border border-slate-700/80 rounded-xl px-4 py-2.5 flex items-center gap-4">
          <div>
            <div className="font-display text-sm sm:text-base font-semibold text-white">
              Laboratorium Eksplorasi 3D
            </div>
            <div className="text-xs text-slate-300 font-mono-tech tabular-nums">
              Komponen diamati: {inspectedComponents.length}/{COMPONENT_LIST.length}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowTips((v) => !v)}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
            title="Petunjuk kontrol 3D"
            aria-label="Petunjuk kontrol 3D"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('missions')}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs sm:text-sm min-h-[42px] whitespace-nowrap cursor-pointer"
        >
          <span>Lanjut ke Misi</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Interaction Tips Popover */}
      {showTips && (
        <div className="absolute top-20 left-4 z-30 max-w-sm bg-[#0D1528]/95 border border-cyan-500/40 rounded-xl p-4 text-xs sm:text-sm text-slate-200 space-y-2 shadow-2xl">
          <div className="flex items-center justify-between font-semibold text-cyan-300">
            <span>Cara Menggunakan Lab 3D</span>
            <button
              type="button"
              onClick={() => setShowTips(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p>Putar objek: seret dengan mouse atau 1 jari.</p>
          <p>Zoom: putar roda scroll atau cubit layar dengan 2 jari.</p>
          <p>Pilih komponen: klik langsung komponen 3D atau gunakan daftar cepat di panel bawah.</p>
        </div>
      )}

      {/* Component Inspector Drawer (Appears cleanly only when a 3D component is clicked) */}
      {selectedInfo && (
        <aside className="absolute top-20 right-4 bottom-28 z-30 w-[min(370px,calc(100vw-2rem))] bg-[#0D1528]/95 border border-slate-700 rounded-2xl p-5 overflow-y-auto shadow-2xl space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
            <div>
              <div className="text-xs font-mono-tech" style={{ color: selectedInfo.accentHex }}>
                Kategori: {selectedInfo.category} · {selectedInfo.englishName}
              </div>
              <h2 className="font-display text-lg font-bold text-white mt-0.5">
                {selectedInfo.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup panel detail"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm text-slate-200 leading-relaxed">{selectedInfo.shortDesc}</p>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-cyan-300">Fungsi Utama</h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300 leading-relaxed">
              {selectedInfo.functions.map((f, i) => (
                <li key={i}>{f}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-violet-300">Karakteristik</h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300 leading-relaxed">
              {selectedInfo.characteristics.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xs font-semibold text-emerald-300">Contoh Penggunaan Sehari-hari</h3>
            <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300 leading-relaxed">
              {selectedInfo.dailyExamples.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg bg-slate-900 border border-slate-800 p-3 text-xs text-amber-200 leading-relaxed">
            <span className="font-semibold">Tips Perawatan: </span>
            {selectedInfo.careTip}
          </div>
        </aside>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className={`fixed left-1/2 -translate-x-1/2 z-30 w-[min(960px,95vw)] transition-transform duration-300 ${
          dockCollapsed ? 'bottom-0 translate-y-[calc(100%-36px)]' : 'bottom-4 translate-y-0'
        }`}
      >
        {/* Collapse Toggle Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-t-xl bg-[#0D1528]/95 border border-b-0 border-slate-700 text-xs font-medium text-slate-200 hover:text-cyan-300 cursor-pointer"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Tampilkan Kontrol Lab (H)</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Sembunyikan Kontrol (H)</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Body */}
        <div className="bg-[#0D1528]/95 border border-slate-700 rounded-2xl p-3.5 shadow-2xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Exploded View Slider */}
            <div className="flex items-center gap-2.5 min-w-[200px]">
              <label htmlFor="explode-slider" className="text-xs font-medium text-slate-200 whitespace-nowrap">
                Urai Casing: {Math.round(explodeAmount * 100)}%
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={explodeAmount}
                onChange={(e) => setExplodeAmount(parseFloat(e.target.value))}
                className="w-28 accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Camera View Presets */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'overview', label: 'Semua Lab' },
                  { id: 'internals', label: 'Dalam Casing' },
                  { id: 'input', label: 'Area Input' },
                  { id: 'output', label: 'Area Output' },
                ] as { id: CameraViewPreset; label: string }[]
              ).map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => handlePreset(cam.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    !selectedId && cameraPreset === cam.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            {/* IPOS Flow Switch */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-slate-400">Aliran Data:</span>
              {(['idle', 'typing', 'audio', 'saving'] as IPOSFlowType[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setIposFlow(mode);
                    if (mode === 'idle') audioSynth.playClick();
                    else audioSynth.playDataChime(mode);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    iposFlow === mode
                      ? 'bg-violet-500 text-white font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {mode === 'idle'
                    ? 'Off'
                    : mode === 'typing'
                      ? 'Ketik'
                      : mode === 'audio'
                        ? 'Audio'
                        : 'Simpan'}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Component Picker Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {COMPONENT_LIST.map((id) => {
              const info = HARDWARE_COMPONENTS[id];
              const isSelected = selectedId === id;
              const isInspected = inspectedComponents.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelect(id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <span>{info.englishName.split(' ')[0]}</span>
                  {isInspected && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
