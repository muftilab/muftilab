import React from 'react';
import { ArrowRight, Cpu, FlaskConical, Sigma, Wrench } from 'lucide-react';
import { LEARNING_OBJECTIVES } from '../../data/curriculumData';
import { PageId } from '../../types/mpi';

interface ObjectivesPageProps {
  onNavigate: (page: PageId) => void;
}

const STEM_ICON: Record<string, React.ReactNode> = {
  Science: <FlaskConical className="w-4 h-4 text-cyan-300" />,
  Technology: <Cpu className="w-4 h-4 text-violet-300" />,
  Engineering: <Wrench className="w-4 h-4 text-emerald-300" />,
  Mathematics: <Sigma className="w-4 h-4 text-amber-300" />,
};

export const ObjectivesPage: React.FC<ObjectivesPageProps> = ({ onNavigate }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-mono-tech text-cyan-300">
            Capaian Pembelajaran Fase D · Informatika SMP Kelas VII
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Tujuan Pembelajaran & Peta Kompetensi STEM
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Setelah menuntaskan seluruh petualangan di laboratorium 3D ini, kamu akan menguasai
            enam kompetensi utama berikut melalui pengamatan langsung, simulasi, dan tantangan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('apperception')}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-sm transition-colors min-h-[44px] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Lanjut ke Apersepsi</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 6 Learning Objectives Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {LEARNING_OBJECTIVES.map((obj) => (
          <div
            key={obj.id}
            className="bg-[#0D1528] border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="font-mono-tech font-semibold text-cyan-300">{obj.code}</span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  {STEM_ICON[obj.stemFocus]}
                  <span>STEM: {obj.stemFocus}</span>
                </span>
              </div>
              <h2 className="font-display text-lg font-semibold text-white">{obj.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed">{obj.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/90 flex items-center justify-between gap-2">
              <span className="text-xs text-slate-400 truncate">{obj.targetActivity}</span>
              <button
                type="button"
                onClick={() => onNavigate(obj.linkedPage)}
                className="text-xs font-semibold text-cyan-300 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Buka →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* STEM Summary Strip */}
      <section className="bg-[#0D1528] border border-slate-800 rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">
          Keterpaduan Pendekatan STEM pada Sistem Komputer
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-cyan-300">Science (Sains)</div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Memahami aliran sinyal listrik, sifat konduktor/semikonduktor silikon, serta perubahan
              gelombang suara menjadi sinyal digital.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-violet-300">Technology (Teknologi)</div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Menggunakan perangkat keras dan perangkat lunak secara tepat guna, aman, serta beretika
              di lingkungan sekolah dan rumah.
            </p>
          </div>
          <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-emerald-300">Engineering (Rekayasa)</div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Merangkai hubungan komponen di motherboard dan memecahkan masalah gangguan sistem
              secara sistematis (troubleshooting).
            </p>
          </div>
          <div className="p-4 rounded-lg bg-slate-900/70 border border-slate-800 space-y-1">
            <div className="font-semibold text-amber-300">Mathematics (Matematika)</div>
            <p className="text-slate-300 text-xs leading-relaxed">
              Memahami sistem bilangan biner (0 dan 1), satuan bit-Byte-KB-MB-GB, serta alur logika
              berurutan siklus IPOS.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
