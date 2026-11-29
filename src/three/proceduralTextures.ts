import * as THREE from 'three';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createLabFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090f1e';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle tile panel gradient
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(4, 4, 504, 504);

  // Sub-grid
  ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 64; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Circuit trace accents
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(64, 128);
  ctx.lineTo(192, 128);
  ctx.lineTo(256, 192);
  ctx.lineTo(448, 192);
  ctx.stroke();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.45)';
  [
    [64, 128],
    [256, 192],
    [448, 192],
  ].forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  return finalizeColorTexture(canvas, maxAnisotropy, 10, 10);
}

export function createMotherboardTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Matte dark PCB substrate
  ctx.fillStyle = '#0f292e';
  ctx.fillRect(0, 0, 512, 512);

  // Fine copper/cyan trace lines
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const y = 30 + i * 24;
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(180 + (i % 4) * 35, y);
    ctx.lineTo(220 + (i % 4) * 35, y + 18);
    ctx.lineTo(475, y + 18);
    ctx.stroke();
  }

  // Vertical bus traces
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.3)';
  for (let x = 70; x < 440; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 30);
    ctx.lineTo(x, 470);
    ctx.stroke();
  }

  // Silkscreen zone labels
  ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('CPU_LGA_SOCKET', 148, 115);
  ctx.fillText('DDR_DIMM_A1/B1', 330, 115);
  ctx.fillText('M.2_NVME_SSD', 150, 315);
  ctx.fillText('PCIe_x16_GPU', 150, 390);

  // Mounting hole rings
  const holes = [
    [24, 24],
    [488, 24],
    [24, 488],
    [488, 488],
    [256, 24],
    [256, 488],
  ];
  holes.forEach(([x, y]) => {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.stroke();
  });

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createCpuLidTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#cbd5e1');
  grad.addColorStop(0.5, '#94a3b8');
  grad.addColorStop(1, '#64748b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 232);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CPU CORE', 128, 96);
  ctx.font = 'bold 18px monospace';
  ctx.fillText('ALU · CU · CACHE', 128, 134);
  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('3.80 GHz · 64-BIT', 128, 174);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createMonitorScreenTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  // Deep OS desktop gradient
  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#091126');
  bg.addColorStop(1, '#111d3a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  // Subtle grid lines on screen
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 576);
    ctx.stroke();
  }
  for (let y = 0; y < 576; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // OS Top bar
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, 0, 1024, 42);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('EduOS Lab · Monitor Sistem Komputer', 24, 27);

  // Window frame
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 2;
  ctx.fillRect(64, 76, 896, 424);
  ctx.strokeRect(64, 76, 896, 424);

  // Title inside OS window
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('Siklus Kerja Komputer (IPOS)', 104, 132);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px sans-serif';
  ctx.fillText('Input → Process → Output & Storage dalam sinyal biner 0 dan 1', 104, 166);

  // 4 IPOS blocks
  const blocks = [
    { label: 'INPUT', sub: 'Keyboard · Mouse', x: 104, color: '#06b6d4' },
    { label: 'PROCESS', sub: 'CPU · RAM', x: 316, color: '#8b5cf6' },
    { label: 'OUTPUT', sub: 'Monitor · Printer', x: 528, color: '#10b981' },
    { label: 'STORAGE', sub: 'SSD · HDD', x: 740, color: '#f59e0b' },
  ];

  blocks.forEach((b) => {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 3;
    ctx.fillRect(b.x, 210, 180, 138);
    ctx.strokeRect(b.x, 210, 180, 138);

    ctx.fillStyle = b.color;
    ctx.font = 'bold 22px monospace';
    ctx.fillText(b.label, b.x + 18, 254);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '16px sans-serif';
    ctx.fillText(b.sub, b.x + 18, 294);
  });

  // Binary footer strip
  ctx.fillStyle = 'rgba(6, 182, 212, 0.14)';
  ctx.fillRect(104, 386, 816, 72);
  ctx.fillStyle = '#67e8f9';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('DATA BINER: 01001001 01010000 01001111 01010011  |  STATUS: SIAP', 128, 429);

  // Bottom dock
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.fillRect(280, 520, 464, 42);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
  ctx.strokeRect(280, 520, 464, 42);

  return finalizeColorTexture(canvas, maxAnisotropy);
}

export function createRadialShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.32)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
