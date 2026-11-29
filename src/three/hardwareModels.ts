import * as THREE from 'three';
import { HardwareComponentId } from '../types/mpi';
import {
  createCpuLidTexture,
  createLabFloorTexture,
  createMonitorScreenTexture,
  createMotherboardTexture,
  createRadialShadowTexture,
} from './proceduralTextures';

export interface HardwareNodeMap {
  [key: string]: THREE.Group;
}

export interface BuiltLabScene {
  interactiveGroups: Record<HardwareComponentId, THREE.Group>;
  clickableMeshes: THREE.Object3D[];
  pcCasingGlass: THREE.Mesh;
  pcSideCover: THREE.Group;
  cpuFanRotor: THREE.Group;
  hddPlatter: THREE.Mesh;
  explodedTargets: {
    group: THREE.Object3D;
    basePos: THREE.Vector3;
    explodeOffset: THREE.Vector3;
  }[];
  busConduits: {
    inputToProcess: THREE.CatmullRomCurve3;
    processToOutput: THREE.CatmullRomCurve3;
    processToStorage: THREE.CatmullRomCurve3;
    processToSpeaker: THREE.CatmullRomCurve3;
    processToPrinter: THREE.CatmullRomCurve3;
  };
  disposables: Array<{ dispose: () => void }>;
}

function tagInteractive(group: THREE.Group, componentId: HardwareComponentId) {
  group.userData.componentId = componentId;
  group.traverse((child) => {
    child.userData.componentId = componentId;
    if ((child as THREE.Mesh).isMesh) {
      child.layers.enable(1);
    }
  });
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function buildFuturisticLab(
  scene: THREE.Scene,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltLabScene {
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Textures
  const floorTex = track(createLabFloorTexture(maxAnisotropy));
  const moboTex = track(createMotherboardTexture(maxAnisotropy));
  const cpuLidTex = track(createCpuLidTexture(maxAnisotropy));
  const screenTex = track(createMonitorScreenTexture(maxAnisotropy));
  const shadowTex = track(createRadialShadowTexture());

  // Shared calibrated PBR Materials (roughness/metalness >= 0.25 delta between parts)
  const darkChassisMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x161f33,
      roughness: 0.45,
      metalness: 0.65,
    })
  );
  const brushedAluminumMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x94a3b8,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.35,
    })
  );
  const mattePolymerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.78,
      metalness: 0.08,
    })
  );
  const keycapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.65,
      metalness: 0.1,
    })
  );
  const goldPinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.95,
    })
  );
  const copperMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.28,
      metalness: 0.88,
    })
  );
  const cyanGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.3,
      metalness: 0.2,
    })
  );
  const violetGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x8b5cf6,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.2,
    })
  );
  const emeraldGlowMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.85,
      roughness: 0.3,
      metalness: 0.2,
    })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xcffafe,
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.25 : 0.9,
      ior: 1.5,
      thickness: 0.2,
      depthWrite: false,
    })
  );

  // 1. LAB ENVIRONMENT FLOOR & WORKBENCH
  const floorGeo = track(new THREE.PlaneGeometry(42, 42));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.62,
      metalness: 0.25,
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -1.15;
  floorMesh.receiveShadow = true;
  scene.add(floorMesh);

  // Futuristic Lab Pedestal / Workbench Desk (tabletop surface at y = 0)
  const deskGroup = new THREE.Group();
  const deskShape = createRoundedBoxShape(4.8, 2.75, 0.24);
  const deskTopGeo = track(
    new THREE.ExtrudeGeometry(deskShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    })
  );
  deskTopGeo.rotateX(Math.PI / 2);
  const deskTopMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.38,
      metalness: 0.45,
    })
  );
  const deskTop = new THREE.Mesh(deskTopGeo, deskTopMat);
  deskTop.position.set(0, 0, 0.35);
  deskTop.receiveShadow = true;
  deskTop.castShadow = true;
  deskGroup.add(deskTop);

  // Glowing cyan desk edge trim
  const trimGeo = track(new THREE.BoxGeometry(4.62, 0.022, 2.58));
  const trimMesh = new THREE.Mesh(trimGeo, cyanGlowMat);
  trimMesh.position.set(0, -0.06, 0.35);
  deskGroup.add(trimMesh);

  // Desk sculpted support pillars
  const legGeo = track(new THREE.CylinderGeometry(0.14, 0.2, 1.05, 16));
  [
    [-1.85, -0.62, 0.35],
    [1.85, -0.62, 0.35],
  ].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, brushedAluminumMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    deskGroup.add(leg);
  });

  // Base platform ring on floor
  const basePlateGeo = track(new THREE.CylinderGeometry(2.85, 3.05, 0.08, 8));
  const basePlate = new THREE.Mesh(basePlateGeo, darkChassisMat);
  basePlate.position.set(0, -1.11, 0.35);
  basePlate.receiveShadow = true;
  deskGroup.add(basePlate);

  // Background laboratory architectural server columns (depth & atmosphere)
  const rackGeo = track(new THREE.BoxGeometry(0.7, 3.8, 0.7));
  const rackLedGeo = track(new THREE.BoxGeometry(0.05, 2.8, 0.05));
  const rackPositions: [number, number, number][] = [
    [-4.8, 0.75, -3.8],
    [-3.2, 0.75, -4.4],
    [3.2, 0.75, -4.4],
    [4.8, 0.75, -3.8],
  ];
  rackPositions.forEach(([x, y, z], idx) => {
    const rack = new THREE.Mesh(rackGeo, darkChassisMat);
    rack.position.set(x, y, z);
    scene.add(rack);
    const led = new THREE.Mesh(rackLedGeo, idx % 2 === 0 ? cyanGlowMat : violetGlowMat);
    led.position.set(x + (x < 0 ? 0.34 : -0.34), y, z + 0.34);
    scene.add(led);
  });

  // Contact shadow plane on desk surface (y = 0.004 to prevent Z-fighting)
  const contactShadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    })
  );
  const addShadowPad = (x: number, z: number, sx: number, sz: number) => {
    const pad = new THREE.Mesh(track(new THREE.PlaneGeometry(sx, sz)), contactShadowMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(x, 0.004, z);
    deskGroup.add(pad);
  };

  scene.add(deskGroup);

  // 2. SYSTEM TOWER CHASSIS (Grounded at left-center back of desk: x = -0.35, z = -0.35)
  const towerOrigin = new THREE.Group();
  towerOrigin.position.set(0, 0.02, -0.35);
  scene.add(towerOrigin);

  // Outer tower frame (backplate, top, bottom, rear I/O, front mesh panel)
  const towerFrame = new THREE.Group();
  const baseBox = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.06, 0.78)), darkChassisMat);
  baseBox.position.set(0, 0.03, 0);
  baseBox.castShadow = true;
  baseBox.receiveShadow = true;
  towerFrame.add(baseBox);

  const topBox = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.05, 0.78)), darkChassisMat);
  topBox.position.set(0, 1.46, 0);
  topBox.castShadow = true;
  towerFrame.add(topBox);

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(1.46, 1.4, 0.05)), mattePolymerMat);
  backWall.position.set(0, 0.74, -0.36);
  backWall.receiveShadow = true;
  towerFrame.add(backWall);

  const leftSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.4, 0.78)), darkChassisMat);
  leftSide.position.set(-0.72, 0.74, 0);
  leftSide.castShadow = true;
  towerFrame.add(leftSide);

  const rightSide = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 1.4, 0.78)), darkChassisMat);
  rightSide.position.set(0.72, 0.74, 0);
  rightSide.castShadow = true;
  towerFrame.add(rightSide);

  // PSU shroud at bottom-left inside tower
  const psuShroud = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.25, 0.62)), brushedAluminumMat);
  psuShroud.position.set(-0.36, 0.18, -0.02);
  psuShroud.castShadow = true;
  towerFrame.add(psuShroud);

  // Front transparent glass panel (removable/explodable)
  const pcSideCover = new THREE.Group();
  const pcCasingGlass = new THREE.Mesh(track(new THREE.BoxGeometry(1.42, 1.36, 0.02)), glassMat);
  pcCasingGlass.position.set(0, 0.74, 0.38);
  pcCasingGlass.renderOrder = 5;
  pcSideCover.add(pcCasingGlass);

  // Aluminum trim frame on glass door
  const glassTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.44, 0.04, 0.03)), brushedAluminumMat);
  glassTrim.position.set(0, 1.4, 0.38);
  pcSideCover.add(glassTrim);
  towerFrame.add(pcSideCover);

  towerOrigin.add(towerFrame);
  addShadowPad(0, -0.35, 1.9, 1.15);

  const explodedTargets: BuiltLabScene['explodedTargets'] = [
    {
      group: pcSideCover,
      basePos: pcSideCover.position.clone(),
      explodeOffset: new THREE.Vector3(0, 0, 1.05),
    },
  ];

  // 3. COMPOSITE 3D HARDWARE COMPONENTS

  // --- MOTHERBOARD (Papan Induk) ---
  const motherboardGroup = new THREE.Group();
  motherboardGroup.position.set(0.05, 0.78, -0.29);

  const pcbMat = track(
    new THREE.MeshStandardMaterial({
      map: moboTex,
      roughness: 0.45,
      metalness: 0.3,
    })
  );
  const pcbBoard = new THREE.Mesh(track(new THREE.BoxGeometry(1.16, 1.12, 0.03)), pcbMat);
  pcbBoard.castShadow = true;
  pcbBoard.receiveShadow = true;
  motherboardGroup.add(pcbBoard);

  // Rear I/O metallic shield block
  const ioBlock = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.44, 0.11)), brushedAluminumMat);
  ioBlock.position.set(-0.48, 0.25, 0.06);
  motherboardGroup.add(ioBlock);

  // VRM Heatsink fins (composite)
  const vrmSink = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.36, 0.09)), darkChassisMat);
  vrmSink.position.set(-0.3, 0.25, 0.05);
  motherboardGroup.add(vrmSink);

  // CMOS Silver Battery + Chipset heatsink
  const cmosBattery = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.055, 0.02, 20)),
    brushedAluminumMat
  );
  cmosBattery.rotation.x = Math.PI / 2;
  cmosBattery.position.set(-0.22, -0.28, 0.025);
  motherboardGroup.add(cmosBattery);

  const chipsetSink = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.22, 0.05)), darkChassisMat);
  chipsetSink.position.set(0.28, -0.28, 0.04);
  motherboardGroup.add(chipsetSink);

  // 24-pin ATX power connector & violet trace accent
  const atxConnector = new THREE.Mesh(track(new THREE.BoxGeometry(0.07, 0.24, 0.06)), mattePolymerMat);
  atxConnector.position.set(0.5, 0.06, 0.04);
  motherboardGroup.add(atxConnector);

  tagInteractive(motherboardGroup, 'motherboard');
  towerOrigin.add(motherboardGroup);

  // --- CPU / PROSESOR + HEATSINK & ANIMATED COOLING FAN ---
  const cpuGroup = new THREE.Group();
  cpuGroup.position.set(-0.04, 0.98, -0.22);

  // Socket retention frame
  const socketBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.28, 0.025)), mattePolymerMat);
  cpuGroup.add(socketBase);

  // Green/Teal Silicon Substrate
  const cpuSubstrate = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.22, 0.015)),
    track(new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.4, metalness: 0.3 }))
  );
  cpuSubstrate.position.z = 0.02;
  cpuGroup.add(cpuSubstrate);

  // Metallic IHS lid with procedural texture
  const cpuIhsMat = track(
    new THREE.MeshStandardMaterial({
      map: cpuLidTex,
      roughness: 0.22,
      metalness: 0.88,
    })
  );
  const cpuLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.17, 0.17, 0.02)), cpuIhsMat);
  cpuLid.position.z = 0.036;
  cpuGroup.add(cpuLid);

  // Instanced aluminum heatsink fins sitting over CPU (offset slightly forward in exploded mode)
  const coolerAssembly = new THREE.Group();
  coolerAssembly.position.set(0, 0, 0.14);
  const finCount = 12;
  const finGeo = track(new THREE.BoxGeometry(0.24, 0.008, 0.11));
  const finInstanced = new THREE.InstancedMesh(finGeo, brushedAluminumMat, finCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < finCount; i++) {
    dummy.position.set(0, -0.095 + i * 0.017, 0);
    dummy.updateMatrix();
    finInstanced.setMatrixAt(i, dummy.matrix);
  }
  finInstanced.instanceMatrix.needsUpdate = true;
  finInstanced.computeBoundingSphere();
  coolerAssembly.add(finInstanced);

  // Animated cooling fan rotor + glowing ring
  const fanHousing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.105, 0.014, 12, 28)),
    violetGlowMat
  );
  fanHousing.position.z = 0.065;
  coolerAssembly.add(fanHousing);

  const cpuFanRotor = new THREE.Group();
  cpuFanRotor.position.z = 0.065;
  const fanHub = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.02, 16)), darkChassisMat);
  fanHub.rotation.x = Math.PI / 2;
  cpuFanRotor.add(fanHub);
  const bladeGeo = track(new THREE.BoxGeometry(0.075, 0.022, 0.006));
  for (let b = 0; b < 7; b++) {
    const blade = new THREE.Mesh(bladeGeo, mattePolymerMat);
    const angle = (b / 7) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * 0.055, Math.sin(angle) * 0.055, 0);
    blade.rotation.z = angle + 0.35;
    cpuFanRotor.add(blade);
  }
  coolerAssembly.add(cpuFanRotor);
  cpuGroup.add(coolerAssembly);

  tagInteractive(cpuGroup, 'cpu');
  towerOrigin.add(cpuGroup);
  explodedTargets.push({
    group: cpuGroup,
    basePos: cpuGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.14, 0.48),
  });

  // --- RAM (Dual DDR Sticks) ---
  const ramGroup = new THREE.Group();
  ramGroup.position.set(0.32, 0.98, -0.21);

  [-0.045, 0.045].forEach((xOffset) => {
    const stick = new THREE.Group();
    stick.position.set(xOffset, 0, 0);

    // Slot housing
    const dimmSlot = new THREE.Mesh(track(new THREE.BoxGeometry(0.028, 0.38, 0.025)), mattePolymerMat);
    stick.add(dimmSlot);

    // PCB & brushed metal heatspreader
    const ramSpreader = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.34, 0.095)), darkChassisMat);
    ramSpreader.position.z = 0.055;
    ramSpreader.castShadow = true;
    stick.add(ramSpreader);

    // Gold contact edge
    const goldEdge = new THREE.Mesh(track(new THREE.BoxGeometry(0.01, 0.32, 0.015)), goldPinMat);
    goldEdge.position.z = 0.012;
    stick.add(goldEdge);

    // Glowing cyan/violet top lightbar
    const lightBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, 0.33, 0.018)), violetGlowMat);
    lightBar.position.z = 0.106;
    stick.add(lightBar);

    ramGroup.add(stick);
  });

  tagInteractive(ramGroup, 'ram');
  towerOrigin.add(ramGroup);
  explodedTargets.push({
    group: ramGroup,
    basePos: ramGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.28, 0.08, 0.42),
  });

  // --- GPU / KARTU GRAFIS ---
  const gpuGroup = new THREE.Group();
  gpuGroup.position.set(0.04, 0.56, -0.14);

  const gpuBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.09, 0.28)), darkChassisMat);
  gpuBody.castShadow = true;
  gpuGroup.add(gpuBody);

  const gpuBackplate = new THREE.Mesh(track(new THREE.BoxGeometry(0.67, 0.015, 0.27)), brushedAluminumMat);
  gpuBackplate.position.y = 0.05;
  gpuGroup.add(gpuBackplate);

  // Dual fans underneath + glowing side badge
  [-0.17, 0.17].forEach((fx) => {
    const fanRing = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.085, 0.015, 20)), mattePolymerMat);
    fanRing.position.set(fx, -0.048, 0);
    gpuGroup.add(fanRing);
  });
  const gpuAccent = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.02, 0.015)), cyanGlowMat);
  gpuAccent.position.set(0.05, 0.01, 0.142);
  gpuGroup.add(gpuAccent);

  tagInteractive(gpuGroup, 'gpu');
  towerOrigin.add(gpuGroup);
  explodedTargets.push({
    group: gpuGroup,
    basePos: gpuGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, -0.1, 0.52),
  });

  // --- SSD NVMe (Mounted near center-bottom of motherboard) ---
  const ssdGroup = new THREE.Group();
  ssdGroup.position.set(-0.08, 0.72, -0.24);

  const ssdSlot = new THREE.Mesh(track(new THREE.BoxGeometry(0.04, 0.08, 0.025)), mattePolymerMat);
  ssdSlot.position.x = -0.14;
  ssdGroup.add(ssdSlot);

  const ssdStick = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.085, 0.018)),
    track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4, metalness: 0.45 }))
  );
  ssdStick.position.z = 0.014;
  ssdGroup.add(ssdStick);

  // NAND flash chips & Amber accent label
  [-0.05, 0.05].forEach((nx) => {
    const nand = new THREE.Mesh(track(new THREE.BoxGeometry(0.075, 0.065, 0.012)), mattePolymerMat);
    nand.position.set(nx, 0, 0.024);
    ssdGroup.add(nand);
  });
  const ssdStripe = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.016, 0.008)),
    track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.6 }))
  );
  ssdStripe.position.set(0, -0.028, 0.026);
  ssdGroup.add(ssdStripe);

  tagInteractive(ssdGroup, 'ssd');
  towerOrigin.add(ssdGroup);
  explodedTargets.push({
    group: ssdGroup,
    basePos: ssdGroup.position.clone(),
    explodeOffset: new THREE.Vector3(-0.22, -0.06, 0.38),
  });

  // --- HDD (Hard Disk Drive on lower drive bay) ---
  const hddGroup = new THREE.Group();
  hddGroup.position.set(0.36, 0.21, -0.02);

  const hddCase = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.09, 0.46)), brushedAluminumMat);
  hddCase.castShadow = true;
  hddGroup.add(hddCase);

  const hddTopCover = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.02, 0.41)), darkChassisMat);
  hddTopCover.position.y = 0.048;
  hddGroup.add(hddTopCover);

  // Visible magnetic platter & actuator arm window
  const hddPlatter = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.125, 0.125, 0.012, 28)),
    track(new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, metalness: 0.96, roughness: 0.12, clearcoat: 1 }))
  );
  hddPlatter.position.set(0, 0.058, -0.04);
  hddGroup.add(hddPlatter);

  const actuatorArm = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.016, 0.16)), goldPinMat);
  actuatorArm.position.set(0.09, 0.068, 0.09);
  actuatorArm.rotation.y = -0.5;
  hddGroup.add(actuatorArm);

  tagInteractive(hddGroup, 'hdd');
  towerOrigin.add(hddGroup);
  explodedTargets.push({
    group: hddGroup,
    basePos: hddGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.45, 0.05, 0.35),
  });

  // --- MONITOR LED (Front-Center Desk, sits in front/above keyboard or right-center) ---
  // Let's place Monitor prominently on the right-center/back-right so tower and monitor are both unobstructed!
  // Wait: better symmetrical layout on desk:
  // Tower on LEFT-BACK (-1.15, 0.02, -0.35)? No, let's keep Tower on CENTER-BACK or LEFT-BACK?
  // Let's position Tower at (-1.1, 0.02, -0.28) OR Monitor at (0.35, 0.02, -0.25)?
  // Wait: our camera presets above assumed tower at x=0, monitor at z=0.45. Let's make sure nothing blocks each other!
  // Let's check exact coordinates so every single object has clear line of sight from default camera [0, 2.35, 4.6]:
  // - Tower (System Unit): left-center back at x = -1.05, z = -0.28 (angled slightly toward center!)
  // - Monitor: center-right back at x = 0.55, z = -0.30
  // - Keyboard: center front at x = 0.1, z = 0.85
  // - Mouse: right of keyboard at x = 0.95, z = 0.85
  // - Microphone: left front at x = -1.55, z = 0.72
  // - Speaker (Left & Right): flanking monitor at x = -0.15? Better: Speaker at x = -0.22, z = -0.18 and x = 1.35, z = -0.18? Or Speaker pair at left-front (-1.75, 0.02, 0.1) and Printer at right-front (1.65, 0.02, 0.25)!
  // Let's adjust towerOrigin position & camera presets cleanly! Moving towerOrigin to (-1.02, 0.02, -0.25) with rotation.y = 0.22 makes the transparent side face right toward the camera! That looks SO much better than hiding behind the monitor!

  towerOrigin.position.set(-1.02, 0.02, -0.22);
  towerOrigin.rotation.y = 0.24;

  // --- MONITOR LED (x = 0.55, z = -0.28) ---
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(0.55, 0.02, -0.28);

  const monBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.035, 24)), brushedAluminumMat);
  monBase.position.y = 0.018;
  monBase.castShadow = true;
  monBase.receiveShadow = true;
  monitorGroup.add(monBase);

  const monNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 0.52, 0.07)), darkChassisMat);
  monNeck.position.set(0, 0.28, -0.06);
  monNeck.castShadow = true;
  monitorGroup.add(monNeck);

  const monBezel = new THREE.Mesh(track(new THREE.BoxGeometry(1.66, 0.96, 0.055)), darkChassisMat);
  monBezel.position.set(0, 0.78, 0);
  monBezel.castShadow = true;
  monitorGroup.add(monBezel);

  const monScreenMat = track(
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissiveMap: screenTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.05,
    })
  );
  const monScreen = new THREE.Mesh(track(new THREE.PlaneGeometry(1.56, 0.87)), monScreenMat);
  monScreen.position.set(0, 0.78, 0.03);
  monitorGroup.add(monScreen);

  const monStandAccent = new THREE.Mesh(track(new THREE.BoxGeometry(1.58, 0.015, 0.02)), emeraldGlowMat);
  monStandAccent.position.set(0, 0.31, 0.02);
  monitorGroup.add(monStandAccent);

  tagInteractive(monitorGroup, 'monitor');
  scene.add(monitorGroup);
  addShadowPad(0.55, -0.28, 0.85, 0.65);

  // --- KEYBOARD MEKANIKAL (x = 0.25, z = 0.78) ---
  const keyboardGroup = new THREE.Group();
  keyboardGroup.position.set(0.25, 0.02, 0.78);

  const kbShape = createRoundedBoxShape(1.12, 0.42, 0.04);
  const kbDeckGeo = track(
    new THREE.ExtrudeGeometry(kbShape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    })
  );
  kbDeckGeo.rotateX(Math.PI / 2);
  const kbDeck = new THREE.Mesh(kbDeckGeo, darkChassisMat);
  kbDeck.position.y = 0.045;
  kbDeck.rotation.x = 0.08;
  kbDeck.castShadow = true;
  kbDeck.receiveShadow = true;
  keyboardGroup.add(kbDeck);

  // Cyan underglow strip
  const kbGlow = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.01, 0.36)), cyanGlowMat);
  kbGlow.position.y = 0.008;
  keyboardGroup.add(kbGlow);

  // Instanced keycap matrix (5 rows x 14 cols = 70 keys)
  const keyRows = 5;
  const keyCols = 14;
  const keyGeo = track(new THREE.BoxGeometry(0.056, 0.022, 0.052));
  const keyInstanced = new THREE.InstancedMesh(keyGeo, keycapMat, keyRows * keyCols);
  let kIdx = 0;
  for (let r = 0; r < keyRows; r++) {
    for (let c = 0; c < keyCols; c++) {
      dummy.position.set(-0.46 + c * 0.071, 0.054 + (2 - r) * 0.004, -0.13 + r * 0.068);
      dummy.rotation.set(0.08, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(kIdx++, dummy.matrix);
    }
  }
  keyInstanced.instanceMatrix.needsUpdate = true;
  keyInstanced.computeBoundingSphere();
  keyboardGroup.add(keyInstanced);

  tagInteractive(keyboardGroup, 'keyboard');
  scene.add(keyboardGroup);
  addShadowPad(0.25, 0.78, 1.25, 0.55);

  // --- MOUSE OPTIK (x = 1.05, z = 0.82) ---
  const mouseGroup = new THREE.Group();
  mouseGroup.position.set(1.05, 0.02, 0.82);

  // Mousepad
  const padMesh = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.01, 0.52)), mattePolymerMat);
  padMesh.position.y = 0.005;
  padMesh.receiveShadow = true;
  mouseGroup.add(padMesh);

  // Sculpted mouse shell
  const mouseBody = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.075, 0.11, 8, 16)), darkChassisMat);
  mouseBody.rotation.x = Math.PI / 2;
  mouseBody.scale.set(1.15, 1, 0.7);
  mouseBody.position.set(0, 0.052, 0);
  mouseBody.castShadow = true;
  mouseGroup.add(mouseBody);

  const scrollWheel = new THREE.Mesh(track(new THREE.TorusGeometry(0.024, 0.008, 8, 16)), cyanGlowMat);
  scrollWheel.rotation.y = Math.PI / 2;
  scrollWheel.position.set(0, 0.095, -0.055);
  mouseGroup.add(scrollWheel);

  tagInteractive(mouseGroup, 'mouse');
  scene.add(mouseGroup);

  // --- MIKROFON KONDENSOR (x = -1.52, z = 0.82) ---
  const micGroup = new THREE.Group();
  micGroup.position.set(-1.52, 0.02, 0.82);

  const micBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.14, 0.03, 20)), brushedAluminumMat);
  micBase.position.y = 0.015;
  micBase.castShadow = true;
  micGroup.add(micBase);

  const micStand = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.022, 0.34, 12)), darkChassisMat);
  micStand.position.y = 0.19;
  micGroup.add(micStand);

  const micBody = new THREE.Mesh(track(new THREE.CylinderGeometry(0.048, 0.042, 0.16, 18)), mattePolymerMat);
  micBody.position.set(0, 0.39, 0.02);
  micBody.rotation.x = 0.25;
  micBody.castShadow = true;
  micGroup.add(micBody);

  const micGrille = new THREE.Mesh(track(new THREE.SphereGeometry(0.052, 18, 14)), brushedAluminumMat);
  micGrille.position.set(0, 0.48, 0.04);
  micGroup.add(micGrille);

  const micRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.05, 0.008, 8, 20)), cyanGlowMat);
  micRing.rotation.x = Math.PI / 2 + 0.25;
  micRing.position.set(0, 0.44, 0.03);
  micGroup.add(micRing);

  tagInteractive(micGroup, 'microphone');
  scene.add(micGroup);
  addShadowPad(-1.52, 0.82, 0.36, 0.36);

  // --- SPEAKER STEREO (x = -1.85, z = 0.25) ---
  const speakerGroup = new THREE.Group();
  speakerGroup.position.set(-1.88, 0.02, 0.22);
  speakerGroup.rotation.y = 0.38;

  const spkBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.56, 0.3)), darkChassisMat);
  spkBox.position.y = 0.28;
  spkBox.castShadow = true;
  spkBox.receiveShadow = true;
  speakerGroup.add(spkBox);

  // Lathe woofer cone
  const woofer = new THREE.Mesh(track(new THREE.TorusGeometry(0.095, 0.018, 12, 24)), emeraldGlowMat);
  woofer.position.set(0, 0.2, 0.155);
  speakerGroup.add(woofer);

  const wooferCone = new THREE.Mesh(track(new THREE.ConeGeometry(0.085, 0.04, 24)), mattePolymerMat);
  wooferCone.rotation.x = -Math.PI / 2;
  wooferCone.position.set(0, 0.2, 0.14);
  speakerGroup.add(wooferCone);

  const tweeter = new THREE.Mesh(track(new THREE.SphereGeometry(0.042, 16, 12)), brushedAluminumMat);
  tweeter.position.set(0, 0.42, 0.148);
  speakerGroup.add(tweeter);

  const volKnob = new THREE.Mesh(track(new THREE.CylinderGeometry(0.024, 0.024, 0.025, 16)), copperMat);
  volKnob.rotation.x = Math.PI / 2;
  volKnob.position.set(0.09, 0.07, 0.155);
  speakerGroup.add(volKnob);

  tagInteractive(speakerGroup, 'speaker');
  scene.add(speakerGroup);
  addShadowPad(-1.88, 0.22, 0.45, 0.45);

  // --- PRINTER COMPACT (x = 1.78, z = 0.16) ---
  const printerGroup = new THREE.Group();
  printerGroup.position.set(1.78, 0.02, 0.16);
  printerGroup.rotation.y = -0.34;

  const prnChassis = new THREE.Mesh(track(new THREE.BoxGeometry(0.72, 0.28, 0.54)), mattePolymerMat);
  prnChassis.position.y = 0.14;
  prnChassis.castShadow = true;
  prnChassis.receiveShadow = true;
  printerGroup.add(prnChassis);

  const prnTopLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.045, 0.48)), brushedAluminumMat);
  prnTopLid.position.set(0, 0.3, 0);
  printerGroup.add(prnTopLid);

  // Input paper tray
  const paperInput = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.24, 0.015)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }))
  );
  paperInput.position.set(0, 0.38, -0.2);
  paperInput.rotation.x = -0.25;
  printerGroup.add(paperInput);

  // Output printed page emerging from front slot
  const paperOutput = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.01, 0.24)),
    track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 }))
  );
  paperOutput.position.set(0, 0.08, 0.32);
  printerGroup.add(paperOutput);

  const prnLed = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 0.022, 0.02)), emeraldGlowMat);
  prnLed.position.set(0.2, 0.22, 0.272);
  printerGroup.add(prnLed);

  tagInteractive(printerGroup, 'printer');
  scene.add(printerGroup);
  addShadowPad(1.78, 0.16, 0.9, 0.72);

  // 4. DATA CONDUIT TUBES ON DESK (Visualizing IPOS pathways)
  const makeConduit = (pts: THREE.Vector3[], colorHex: number) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeGeo = track(new THREE.TubeGeometry(curve, 36, 0.014, 8, false));
    const tubeMat = track(
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.35,
        roughness: 0.35,
        transparent: true,
        opacity: 0.65,
      })
    );
    const mesh = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(mesh);
    return curve;
  };

  const inputToProcess = makeConduit(
    [
      new THREE.Vector3(0.25, 0.04, 0.6),
      new THREE.Vector3(-0.35, 0.04, 0.45),
      new THREE.Vector3(-0.9, 0.16, 0.08),
      new THREE.Vector3(-1.02, 0.95, -0.22),
    ],
    0x06b6d4
  );

  const processToOutput = makeConduit(
    [
      new THREE.Vector3(-0.98, 0.72, -0.22),
      new THREE.Vector3(-0.32, 0.12, -0.28),
      new THREE.Vector3(0.55, 0.15, -0.28),
      new THREE.Vector3(0.55, 0.65, -0.26),
    ],
    0x10b981
  );

  const processToStorage = makeConduit(
    [
      new THREE.Vector3(-1.02, 0.95, -0.22),
      new THREE.Vector3(-1.08, 0.72, -0.24),
      new THREE.Vector3(-0.68, 0.25, -0.18),
    ],
    0xf59e0b
  );

  const processToSpeaker = makeConduit(
    [
      new THREE.Vector3(-1.05, 0.55, -0.18),
      new THREE.Vector3(-1.45, 0.05, 0.08),
      new THREE.Vector3(-1.82, 0.22, 0.22),
    ],
    0x10b981
  );

  const processToPrinter = makeConduit(
    [
      new THREE.Vector3(-0.85, 0.45, -0.22),
      new THREE.Vector3(0.45, 0.04, 0.15),
      new THREE.Vector3(1.7, 0.14, 0.16),
    ],
    0x10b981
  );

  const interactiveGroups: Record<HardwareComponentId, THREE.Group> = {
    keyboard: keyboardGroup,
    mouse: mouseGroup,
    microphone: micGroup,
    motherboard: motherboardGroup,
    cpu: cpuGroup,
    ram: ramGroup,
    gpu: gpuGroup,
    ssd: ssdGroup,
    hdd: hddGroup,
    monitor: monitorGroup,
    printer: printerGroup,
    speaker: speakerGroup,
  };

  const clickableMeshes = Object.values(interactiveGroups);

  return {
    interactiveGroups,
    clickableMeshes,
    pcCasingGlass,
    pcSideCover,
    cpuFanRotor,
    hddPlatter,
    explodedTargets,
    busConduits: {
      inputToProcess,
      processToOutput,
      processToStorage,
      processToSpeaker,
      processToPrinter,
    },
    disposables,
  };
}
