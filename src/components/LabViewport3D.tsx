import React, { useEffect, useRef, useState } from 'react';
import { HARDWARE_COMPONENTS } from '../data/curriculumData';
import { LabSceneManager } from '../three/LabSceneManager';
import { CameraViewPreset, HardwareComponentId, IPOSFlowType } from '../types/mpi';

interface LabViewport3DProps {
  selectedComponent?: HardwareComponentId | null;
  onSelectComponent?: (id: HardwareComponentId | null) => void;
  explodeAmount?: number;
  iposFlow?: IPOSFlowType;
  cameraPreset?: CameraViewPreset;
  interactive?: boolean;
  autoOrbit?: boolean;
  className?: string;
}

export const LabViewport3D: React.FC<LabViewport3DProps> = ({
  selectedComponent = null,
  onSelectComponent,
  explodeAmount = 0,
  iposFlow = 'idle',
  cameraPreset = 'overview',
  interactive = true,
  autoOrbit = false,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<LabSceneManager | null>(null);
  const onSelectRef = useRef(onSelectComponent);
  onSelectRef.current = onSelectComponent;

  const [hoveredId, setHoveredId] = useState<HardwareComponentId | null>(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability cleanly before initializing
    const probe = document.createElement('canvas');
    const hasWebGL = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
    if (!hasWebGL) {
      setWebglError(true);
      return;
    }

    let manager: LabSceneManager | null = null;
    try {
      manager = new LabSceneManager(
        container,
        {
          onSelectComponent: (id) => onSelectRef.current?.(id),
          onHoverComponent: (id) => setHoveredId(id),
          onContextLost: (lost) => setWebglError(lost),
        },
        { interactive, autoOrbit }
      );
      managerRef.current = manager;
    } catch {
      setWebglError(true);
    }

    return () => {
      manager?.dispose();
      managerRef.current = null;
    };
  }, [interactive, autoOrbit]);

  useEffect(() => {
    managerRef.current?.setExplode(explodeAmount);
  }, [explodeAmount]);

  useEffect(() => {
    managerRef.current?.setIPOSFlow(iposFlow);
  }, [iposFlow]);

  useEffect(() => {
    if (!selectedComponent) {
      managerRef.current?.setCameraPreset(cameraPreset);
    }
  }, [cameraPreset, selectedComponent]);

  useEffect(() => {
    managerRef.current?.focusComponent(selectedComponent ?? null, true);
  }, [selectedComponent]);

  if (webglError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-[#0B1224] border border-slate-800 rounded-xl p-6 text-center ${className}`}
      >
        <p className="font-display text-lg font-semibold text-cyan-300 mb-2">
          Mode Skematik 2D (WebGL Tidak Aktif)
        </p>
        <p className="text-sm text-slate-300 max-w-md mb-5">
          Perangkat atau browser saat ini membatasi akselerasi grafis 3D WebGL. Kamu tetap bisa
          memilih setiap komponen sistem komputer di bawah ini untuk mempelajarinya.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 w-full max-w-2xl">
          {(Object.keys(HARDWARE_COMPONENTS) as HardwareComponentId[]).map((id) => {
            const comp = HARDWARE_COMPONENTS[id];
            const active = selectedComponent === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectComponent?.(id)}
                className={`px-3 py-2.5 rounded-lg border text-left transition-colors min-h-[44px] ${
                  active
                    ? 'bg-cyan-500/20 border-cyan-400 text-white'
                    : 'bg-slate-900/80 border-slate-700 text-slate-200 hover:border-cyan-500/60'
                }`}
              >
                <div className="text-xs font-mono-tech text-cyan-300">{comp.category}</div>
                <div className="text-sm font-medium truncate">{comp.name}</div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      <div ref={mountRef} className="w-full h-full" />
      {interactive && hoveredId && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-lg bg-[#0B1224]/95 border border-cyan-400/50 text-xs font-medium text-cyan-100 shadow-lg whitespace-nowrap">
          {HARDWARE_COMPONENTS[hoveredId].name} · {HARDWARE_COMPONENTS[hoveredId].category} (Klik
          untuk periksa)
        </div>
      )}
    </div>
  );
};
