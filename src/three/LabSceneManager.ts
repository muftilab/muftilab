import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CameraViewPreset, HardwareComponentId, IPOSFlowType } from '../types/mpi';
import { audioSynth } from './audioSynth';
import { buildFuturisticLab, BuiltLabScene } from './hardwareModels';

const _vec3 = new THREE.Vector3();
const _boxCenter = new THREE.Vector3();
const _box = new THREE.Box3();

export interface LabSceneCallbacks {
  onSelectComponent?: (id: HardwareComponentId | null) => void;
  onHoverComponent?: (id: HardwareComponentId | null) => void;
  onContextLost?: (lost: boolean) => void;
}

const VIEW_PRESETS: Record<
  CameraViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: { pos: [0.1, 2.35, 4.35], target: [-0.05, 0.65, 0.05] },
  internals: { pos: [-0.35, 1.45, 1.95], target: [-1.02, 0.85, -0.22] },
  input: { pos: [0.05, 1.55, 2.65], target: [0.0, 0.15, 0.78] },
  output: { pos: [0.75, 1.65, 2.75], target: [0.55, 0.58, -0.05] },
};

export class LabSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private built: BuiltLabScene;
  private callbacks: LabSceneCallbacks;
  private isSoftwareGl: boolean;

  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private lastHoverCheck = 0;
  private pointerDownPos = { x: 0, y: 0 };

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Animated states
  private targetExplode = 0;
  private currentExplode = 0;
  private selectedId: HardwareComponentId | null = null;
  private hoveredId: HardwareComponentId | null = null;
  private autoRotateBackdrop = false;

  // Smooth camera transition
  private camTransitionActive = false;
  private desiredCamPos = new THREE.Vector3(0.1, 2.35, 4.35);
  private desiredTarget = new THREE.Vector3(-0.05, 0.65, 0.05);

  // Selection highlight ring
  private highlightRing: THREE.Mesh;

  // IPOS Data flow packets
  private iposMode: IPOSFlowType = 'idle';
  private packetMeshes: {
    mesh: THREE.Mesh;
    curveKey: keyof BuiltLabScene['busConduits'];
    phase: number;
    speed: number;
    activeFor: IPOSFlowType[];
  }[] = [];

  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    callbacks: LabSceneCallbacks = {},
    options: { interactive?: boolean; autoOrbit?: boolean } = {}
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.autoRotateBackdrop = Boolean(options.autoOrbit);

    // 1. Software WebGL detection
    this.isSoftwareGl = (() => {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 2. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    // 3. Scene & Fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b16);
    this.scene.fog = new THREE.FogExp2(0x070b16, 0.085);

    // Studio Environment Map (PMREM + RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // 4. Camera & OrbitControls
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    this.camera.position.copy(this.desiredCamPos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.copy(this.desiredTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 1.15;
    this.controls.maxDistance = 7.8;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minPolarAngle = 0.18;
    this.controls.autoRotate = this.autoRotateBackdrop && !this.isSoftwareGl;
    this.controls.autoRotateSpeed = 0.85;
    this.controls.enabled = options.interactive !== false;

    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
    });

    // 5. Three-Point Studio Lighting Rig (Warm Key + Cool Hemi Fill + Violet Rim)
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.72);
    this.scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(4.5, 6.5, 4.2);
    if (!this.isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      const d = 4.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimLight.position.set(-4.5, 3.2, -3.5);
    this.scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x8b5cf6, 1.4, 8, 2);
    accentPoint.position.set(-1.1, 1.6, 0.5);
    this.scene.add(accentPoint);

    // 6. Build Futuristic 3D Lab & Hardware
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.built = buildFuturisticLab(this.scene, maxAniso, this.isSoftwareGl);

    // Selection indicator ring
    const ringGeo = new THREE.RingGeometry(0.18, 0.22, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
    });
    this.highlightRing = new THREE.Mesh(ringGeo, ringMat);
    this.highlightRing.rotation.x = -Math.PI / 2;
    this.highlightRing.visible = false;
    this.highlightRing.renderOrder = 20;
    this.scene.add(this.highlightRing);

    // 7. IPOS Glowing Data Packets
    this.initDataPackets();

    // Raycaster layer 1
    this.raycaster.layers.set(1);

    // Pre-compile shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Event Listeners
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('webglcontextlost', this.handleContextLost);
    dom.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.startLoop();
  }

  private initDataPackets() {
    const configs: {
      curveKey: keyof BuiltLabScene['busConduits'];
      color: number;
      activeFor: IPOSFlowType[];
      phase: number;
    }[] = [
      { curveKey: 'inputToProcess', color: 0x22d3ee, activeFor: ['typing', 'saving'], phase: 0 },
      { curveKey: 'inputToProcess', color: 0x22d3ee, activeFor: ['typing', 'saving'], phase: 0.5 },
      { curveKey: 'processToOutput', color: 0x34d399, activeFor: ['typing'], phase: 0.2 },
      { curveKey: 'processToOutput', color: 0x34d399, activeFor: ['typing'], phase: 0.7 },
      { curveKey: 'processToPrinter', color: 0x34d399, activeFor: ['typing'], phase: 0.35 },
      { curveKey: 'processToSpeaker', color: 0x34d399, activeFor: ['audio'], phase: 0.1 },
      { curveKey: 'processToSpeaker', color: 0x34d399, activeFor: ['audio'], phase: 0.55 },
      { curveKey: 'processToStorage', color: 0xfbbf24, activeFor: ['saving', 'typing'], phase: 0.15 },
      { curveKey: 'processToStorage', color: 0xfbbf24, activeFor: ['saving'], phase: 0.65 },
    ];

    const sphereGeo = new THREE.SphereGeometry(0.036, 12, 12);
    configs.forEach((cfg) => {
      const mat = new THREE.MeshBasicMaterial({ color: cfg.color });
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.packetMeshes.push({
        mesh,
        curveKey: cfg.curveKey,
        phase: cfg.phase,
        speed: 0.42,
        activeFor: cfg.activeFor,
      });
    });
  }

  public setExplode(amount: number) {
    this.targetExplode = THREE.MathUtils.clamp(amount, 0, 1);
  }

  public setIPOSFlow(mode: IPOSFlowType) {
    this.iposMode = mode;
  }

  public setCameraPreset(preset: CameraViewPreset) {
    const p = VIEW_PRESETS[preset];
    this.desiredCamPos.set(...p.pos);
    this.desiredTarget.set(...p.target);
    this.camTransitionActive = true;
  }

  public focusComponent(id: HardwareComponentId | null, silent = false) {
    this.selectedId = id;
    if (!id) {
      this.highlightRing.visible = false;
      this.setCameraPreset('overview');
      return;
    }

    const group = this.built.interactiveGroups[id];
    if (!group) return;

    // Auto-explode casing if inspecting internal tower component
    const isInternal = ['cpu', 'ram', 'gpu', 'ssd', 'hdd', 'motherboard'].includes(id);
    if (isInternal && this.targetExplode < 0.75) {
      this.targetExplode = 0.85;
    }

    _box.setFromObject(group);
    _box.getCenter(_boxCenter);

    this.desiredTarget.copy(_boxCenter);
    // Position camera nicely in front-right-top of target
    if (isInternal) {
      this.desiredCamPos.set(_boxCenter.x + 0.65, _boxCenter.y + 0.42, _boxCenter.z + 1.45);
    } else if (id === 'monitor') {
      this.desiredCamPos.set(_boxCenter.x + 0.05, _boxCenter.y + 0.25, _boxCenter.z + 1.95);
    } else if (id === 'printer') {
      this.desiredCamPos.set(_boxCenter.x + 0.45, _boxCenter.y + 0.75, _boxCenter.z + 1.35);
    } else if (id === 'speaker' || id === 'microphone') {
      this.desiredCamPos.set(_boxCenter.x + 0.35, _boxCenter.y + 0.65, _boxCenter.z + 1.25);
    } else {
      this.desiredCamPos.set(_boxCenter.x + 0.15, _boxCenter.y + 0.95, _boxCenter.z + 1.25);
    }
    this.camTransitionActive = true;

    this.highlightRing.position.set(_boxCenter.x, Math.max(0.03, _box.min.y + 0.01), _boxCenter.z);
    this.highlightRing.visible = true;

    if (!silent) {
      audioSynth.playSelect3D();
    }
  }

  private updatePointer(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickComponent(): HardwareComponentId | null {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.built.clickableMeshes, true);
    if (hits.length > 0) {
      let curr: THREE.Object3D | null = hits[0].object;
      while (curr) {
        if (curr.userData.componentId) {
          return curr.userData.componentId as HardwareComponentId;
        }
        curr = curr.parent;
      }
    }
    return null;
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (!this.controls.enabled) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Was a drag/orbit, not a tap/click

    this.updatePointer(e);
    const picked = this.pickComponent();
    if (picked) {
      this.focusComponent(picked);
      this.callbacks.onSelectComponent?.(picked);
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.controls.enabled) return;
    const now = performance.now();
    if (now - this.lastHoverCheck < 50) return;
    this.lastHoverCheck = now;

    this.updatePointer(e);
    const hovered = this.pickComponent();
    if (hovered !== this.hoveredId) {
      this.hoveredId = hovered;
      this.renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
      this.callbacks.onHoverComponent?.(hovered);
    }
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLost?.(false);
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.getElapsedTime();

      // Spin CPU cooling fan & HDD platter
      this.built.cpuFanRotor.rotation.z -= dt * 7.5;
      this.built.hddPlatter.rotation.y += dt * 3.2;

      // Smooth exploded-view damping
      if (Math.abs(this.currentExplode - this.targetExplode) > 0.001) {
        this.currentExplode = THREE.MathUtils.damp(this.currentExplode, this.targetExplode, 7, dt);
        this.built.explodedTargets.forEach((item) => {
          item.group.position.copy(item.basePos).addScaledVector(item.explodeOffset, this.currentExplode);
        });
      }

      // Smooth camera preset damping
      if (this.camTransitionActive) {
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.desiredCamPos.x, 6, dt);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.desiredCamPos.y, 6, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.desiredCamPos.z, 6, dt);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.desiredTarget.x, 6, dt);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.desiredTarget.y, 6, dt);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.desiredTarget.z, 6, dt);

        if (
          this.camera.position.distanceTo(this.desiredCamPos) < 0.02 &&
          this.controls.target.distanceTo(this.desiredTarget) < 0.02
        ) {
          this.camTransitionActive = false;
        }
      }

      // Subtle selection ring breath
      if (this.highlightRing.visible) {
        const s = 1 + Math.sin(elapsed * 4) * 0.08;
        this.highlightRing.scale.set(s, s, 1);
      }

      // Animate IPOS glowing data packets along conduits
      this.packetMeshes.forEach((p) => {
        const shouldShow =
          this.iposMode !== 'idle' && p.activeFor.includes(this.iposMode);
        p.mesh.visible = shouldShow;
        if (shouldShow) {
          p.phase = (p.phase + dt * p.speed) % 1;
          this.built.busConduits[p.curveKey].getPointAt(p.phase, _vec3);
          p.mesh.position.copy(_vec3);
        }
      });

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    if (this.isSoftwareGl) {
      this.renderer.render(this.scene, this.camera);
      this.afterDraw(tick);
    } else {
      this.frameId = requestAnimationFrame(tick);
    }
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('webglcontextlost', this.handleContextLost);
    dom.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.built.disposables.forEach((d) => d.dispose());
    this.highlightRing.geometry.dispose();
    (this.highlightRing.material as THREE.Material).dispose();
    this.packetMeshes.forEach((p) => {
      p.mesh.geometry.dispose();
      (p.mesh.material as THREE.Material).dispose();
    });
    if (this.scene.environment) {
      this.scene.environment.dispose();
    }
    this.controls.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}
