import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, Sun, Sunset } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { BuildingMeta } from './BuildingDetailsDrawer';

interface LiveBuilding3DProps {
  buildingMeta: BuildingMeta;
  onJumpToExplorer: () => void;
}

const TOTAL_FLOORS = 12;
const FLOOR_HEIGHT = 1.6;
const PODIUM_HEIGHT = 2.6;

interface BuildStageInfo {
  label: string;
  headline: string;
  detail: string;
}

function getStageInfo(progress: number): BuildStageInfo {
  if (progress < 8) {
    return {
      label: 'BARE LAND',
      headline: 'A clear plot. A new project begins.',
      detail: 'Site survey, excavation grid, and boundary layout ready for substructure works.',
    };
  }
  if (progress < 22) {
    return {
      label: 'FOUNDATION',
      headline: 'Raft slab & shear core anchored.',
      detail: 'Excavation complete with reinforced concrete mat footing and central lift core rising.',
    };
  }
  if (progress < 58) {
    return {
      label: 'RCC SUPERSTRUCTURE',
      headline: 'Columns & cantilevered slabs rising.',
      detail: 'Reinforced concrete frame, perimeter beams, and cantilevered decks cast floor by floor.',
    };
  }
  if (progress < 84) {
    return {
      label: 'FACADE & GLAZING',
      headline: 'Curtain wall & mullions installed.',
      detail: 'Double-glazed facade panels, anodized fins, and warm interior fit-out enclosed.',
    };
  }
  if (progress < 98) {
    return {
      label: 'CROWN & MEP',
      headline: 'Roof crown & crane demobilisation.',
      detail: 'Mechanical penthouse, architectural parapet, and final plaza landscaping installed.',
    };
  }
  return {
    label: 'FINISHED TOWER',
    headline: 'Ready for handover & occupancy.',
    detail: '12-storey cantilevered commercial tower complete with illuminated podium and plaza.',
  };
}

function createPlazaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#363b40';
    ctx.fillRect(0, 0, 512, 512);
    // Subtle architectural stone paver grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 512; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }
    // Slight tonal variation across pavers
    for (let x = 0; x < 512; x += 64) {
      for (let y = 0; y < 512; y += 64) {
        const shade = ((x * 7 + y * 13) % 18) - 9;
        ctx.fillStyle =
          shade > 0
            ? `rgba(255,255,255,${shade * 0.0022})`
            : `rgba(0,0,0,${-shade * 0.003})`;
        ctx.fillRect(x + 1, y + 1, 62, 62);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createConcreteTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8c4bc';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 650; i++) {
      const x = (i * 53) % 256;
      const y = (i * 97) % 256;
      const a = 0.025 + ((i * 19) % 10) * 0.003;
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,255,255,${a})` : `rgba(40,42,44,${a})`;
      ctx.fillRect(x, y, 3, 2);
    }
    ctx.strokeStyle = 'rgba(60,62,64,0.08)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

interface FloorAssembly {
  index: number;
  baseY: number;
  columnsGroup: THREE.Group;
  slabGroup: THREE.Group;
  facadeGroup: THREE.Group;
  interiorGlowMesh: THREE.Mesh;
}

export default function LiveBuilding3D({
  buildingMeta,
  onJumpToExplorer,
}: LiveBuilding3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(64);
  const [isPlaying, setIsPlaying] = useState(false);
  const [lighting, setLighting] = useState<'twilight' | 'daylight'>('twilight');
  const [controlsOpen, setControlsOpen] = useState(true);
  const [webglError, setWebglError] = useState(false);

  const progressRef = useRef(progress);
  const isPlayingRef = useRef(isPlaying);
  const lightingRef = useRef(lighting);
  const resetCamFlagRef = useRef(false);

  progressRef.current = progress;
  isPlayingRef.current = isPlaying;
  lightingRef.current = lighting;

  const stageInfo = getStageInfo(progress);
  const builtFloors = Math.min(
    TOTAL_FLOORS,
    Math.max(0, Math.floor(((progress - 18) / 48) * TOTAL_FLOORS))
  );
  const estConcreteM3 = Math.round(1450 * clamp01(progress / 72));
  const estSteelTonnes = Math.round(168 * clamp01(progress / 68));

  useEffect(() => {
    if (!isPlaying) return;
    let last = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      setProgress((prev) => {
        const next = prev + dt * 9.5;
        if (next >= 100) {
          setIsPlaying(false);
          return 100;
        }
        return next;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly for rendering cost
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Scene & Fog
    const scene = new THREE.Scene();
    const bgTwilight = new THREE.Color('#0c1726');
    const bgDaylight = new THREE.Color('#c8d4dc');
    scene.background = bgTwilight.clone();
    scene.fog = new THREE.FogExp2(bgTwilight.getHex(), 0.0115);

    // Environment reflection map (mandatory RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Camera
    const defaultCamPos = new THREE.Vector3(28, 17, 34);
    const defaultTarget = new THREE.Vector3(0, 10, 0);
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.2, 260);
    camera.position.copy(defaultCamPos);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 16;
    controls.maxDistance = 72;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.35;
    controls.update();

    // Studio 3-point warm/cool lighting rig
    const hemiLight = new THREE.HemisphereLight('#8cb8df', '#3b352d', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffd8ad', 2.2);
    keyLight.position.set(28, 36, 22);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 110;
    const d = 26;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.025;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#7cc0f5', 0.9);
    rimLight.position.set(-24, 22, -26);
    scene.add(rimLight);

    // Procedural Textures
    const plazaTex = createPlazaTexture(maxAnisotropy);
    const concreteTex = createConcreteTexture(maxAnisotropy);

    // Materials (varied roughness & metalness)
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#5a6066',
      map: plazaTex,
      roughness: 0.92,
      metalness: 0.04,
    });

    const plotSoilMat = new THREE.MeshStandardMaterial({
      color: '#5c5246',
      roughness: 0.96,
      metalness: 0,
    });

    const concreteMat = new THREE.MeshStandardMaterial({
      color: '#cdc8bf',
      map: concreteTex,
      roughness: 0.82,
      metalness: 0.05,
    });

    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: '#a9a49c',
      roughness: 0.72,
      metalness: 0.08,
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: '#8f9296',
      roughness: 0.85,
      metalness: 0.05,
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#1e242a',
      roughness: 0.38,
      metalness: 0.82,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#6ca4c8',
      roughness: 0.14,
      metalness: 0.1,
      transparent: true,
      opacity: 0.52,
      reflectivity: 0.9,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
      depthWrite: false,
    });

    const warmInteriorMat = new THREE.MeshStandardMaterial({
      color: '#ffd99e',
      emissive: '#ffbc6b',
      emissiveIntensity: 0.85,
      roughness: 0.6,
      metalness: 0,
    });

    const craneYellowMat = new THREE.MeshStandardMaterial({
      color: '#d99a26',
      roughness: 0.45,
      metalness: 0.48,
    });

    const trunkMat = new THREE.MeshStandardMaterial({
      color: '#4e3f32',
      roughness: 0.95,
      metalness: 0,
    });

    const foliageMat = new THREE.MeshStandardMaterial({
      color: '#3f5a44',
      roughness: 0.88,
      metalness: 0,
    });

    const accentStripMat = new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      emissive: '#38bdf8',
      emissiveIntensity: 1.2,
      roughness: 0.3,
      metalness: 0.5,
    });

    // Extended Horizon Ground
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), groundMat);
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.y = -0.02;
    terrain.receiveShadow = true;
    scene.add(terrain);

    // Site Plot Boundary & Survey Stakes (visible even on bare land)
    const sitePad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 18), plotSoilMat);
    sitePad.position.set(0, 0.05, 0);
    sitePad.receiveShadow = true;
    scene.add(sitePad);

    const gridHelper = new THREE.GridHelper(32, 16, 0x5c7588, 0x2c3c48);
    gridHelper.position.y = 0.02;
    scene.add(gridHelper);

    // Foundation / Raft Slab
    const foundationGroup = new THREE.Group();
    const raft = new THREE.Mesh(new THREE.BoxGeometry(20.6, 0.9, 14.6), concreteMat);
    raft.position.y = 0.45;
    raft.castShadow = true;
    raft.receiveShadow = true;
    foundationGroup.add(raft);

    // Foundation Retaining Lip
    const retaining = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.35, 15.4), slabEdgeMat);
    retaining.position.y = 0.175;
    retaining.receiveShadow = true;
    foundationGroup.add(retaining);
    scene.add(foundationGroup);

    // Central Reinforced Concrete Shear Core
    const coreHeight = PODIUM_HEIGHT + TOTAL_FLOORS * FLOOR_HEIGHT + 1.4;
    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.BoxGeometry(5.6, coreHeight, 4.2);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.y = coreHeight / 2;
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    coreGroup.add(coreMesh);
    scene.add(coreGroup);

    // Ground Podium Lobby & Wide Canopy
    const podiumGroup = new THREE.Group();
    const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(22.4, 0.36, 16.4), concreteMat);
    podiumBase.position.y = 0.9 + 0.18;
    podiumBase.castShadow = true;
    podiumBase.receiveShadow = true;
    podiumGroup.add(podiumBase);

    const podiumGlow = new THREE.Mesh(new THREE.BoxGeometry(17.6, PODIUM_HEIGHT - 0.5, 11.4), warmInteriorMat);
    podiumGlow.position.y = 0.9 + PODIUM_HEIGHT / 2;
    podiumGroup.add(podiumGlow);

    const podiumGlass = new THREE.Mesh(new THREE.BoxGeometry(19.6, PODIUM_HEIGHT - 0.3, 12.6), glassMat);
    podiumGlass.position.y = 0.9 + PODIUM_HEIGHT / 2;
    podiumGlass.renderOrder = 2;
    podiumGroup.add(podiumGlass);

    // Wide Architectural Podium Canopy
    const podiumCanopy = new THREE.Mesh(new THREE.BoxGeometry(24.2, 0.42, 16.6), concreteMat);
    podiumCanopy.position.y = 0.9 + PODIUM_HEIGHT;
    podiumCanopy.castShadow = true;
    podiumCanopy.receiveShadow = true;
    podiumGroup.add(podiumCanopy);

    // Podium Perimeter Columns
    const podColGeo = new THREE.BoxGeometry(0.42, PODIUM_HEIGHT, 0.42);
    for (const cx of [-11, -5.5, 0, 5.5, 11]) {
      for (const cz of [-7.4, 7.4]) {
        const col = new THREE.Mesh(podColGeo, slabEdgeMat);
        col.position.set(cx, 0.9 + PODIUM_HEIGHT / 2, cz);
        col.castShadow = true;
        podiumGroup.add(col);
      }
    }
    scene.add(podiumGroup);

    // Reusable geometries for all 12 cantilevered stories
    const colPositions: [number, number][] = [];
    for (const x of [-6.4, -3.2, 0, 3.2, 6.4]) {
      for (const z of [-4.2, 4.2]) {
        colPositions.push([x, z]);
      }
    }
    const columnGeo = new THREE.BoxGeometry(0.44, FLOOR_HEIGHT, 0.44);
    const slabGeo = new THREE.BoxGeometry(16.8, 0.24, 11.4);
    const beamTrimGeo = new THREE.BoxGeometry(17.1, 0.12, 11.7);
    const glassBoxGeo = new THREE.BoxGeometry(13.6, FLOOR_HEIGHT - 0.24, 9.0);
    const interiorGeo = new THREE.BoxGeometry(12.8, FLOOR_HEIGHT - 0.45, 8.2);
    const mullionGeo = new THREE.BoxGeometry(0.1, FLOOR_HEIGHT - 0.24, 0.18);
    const mullionSideGeo = new THREE.BoxGeometry(0.18, FLOOR_HEIGHT - 0.24, 0.1);

    const floors: FloorAssembly[] = [];
    const baseStartY = 0.9 + PODIUM_HEIGHT;

    for (let i = 0; i < TOTAL_FLOORS; i++) {
      const floorY = baseStartY + i * FLOOR_HEIGHT;

      const columnsGroup = new THREE.Group();
      for (const [cx, cz] of colPositions) {
        const col = new THREE.Mesh(columnGeo, concreteMat);
        col.position.set(cx, floorY + FLOOR_HEIGHT / 2, cz);
        col.castShadow = true;
        col.receiveShadow = true;
        columnsGroup.add(col);
      }
      scene.add(columnsGroup);

      const slabGroup = new THREE.Group();
      const slab = new THREE.Mesh(slabGeo, concreteMat);
      slab.position.set(0, floorY + FLOOR_HEIGHT, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      slabGroup.add(slab);

      const trim = new THREE.Mesh(beamTrimGeo, slabEdgeMat);
      trim.position.set(0, floorY + FLOOR_HEIGHT + 0.08, 0);
      slabGroup.add(trim);
      scene.add(slabGroup);

      const facadeGroup = new THREE.Group();
      const interiorGlowMesh = new THREE.Mesh(interiorGeo, warmInteriorMat);
      interiorGlowMesh.position.set(0, floorY + FLOOR_HEIGHT / 2, 0);
      facadeGroup.add(interiorGlowMesh);

      const glassMesh = new THREE.Mesh(glassBoxGeo, glassMat);
      glassMesh.position.set(0, floorY + FLOOR_HEIGHT / 2, 0);
      glassMesh.renderOrder = 2;
      facadeGroup.add(glassMesh);

      // Vertical mullions (front & back)
      for (let mx = -6.0; mx <= 6.0; mx += 2.0) {
        const mf = new THREE.Mesh(mullionGeo, darkMetalMat);
        mf.position.set(mx, floorY + FLOOR_HEIGHT / 2, 4.5);
        facadeGroup.add(mf);

        const mb = new THREE.Mesh(mullionGeo, darkMetalMat);
        mb.position.set(mx, floorY + FLOOR_HEIGHT / 2, -4.5);
        facadeGroup.add(mb);
      }
      // Side mullions
      for (let mz = -3.6; mz <= 3.6; mz += 1.8) {
        const ml = new THREE.Mesh(mullionSideGeo, darkMetalMat);
        ml.position.set(-6.8, floorY + FLOOR_HEIGHT / 2, mz);
        facadeGroup.add(ml);

        const mr = new THREE.Mesh(mullionSideGeo, darkMetalMat);
        mr.position.set(6.8, floorY + FLOOR_HEIGHT / 2, mz);
        facadeGroup.add(mr);
      }
      scene.add(facadeGroup);

      floors.push({
        index: i,
        baseY: floorY,
        columnsGroup,
        slabGroup,
        facadeGroup,
        interiorGlowMesh,
      });
    }

    // Roof Crown & Penthouse
    const roofGroup = new THREE.Group();
    const roofBaseY = baseStartY + TOTAL_FLOORS * FLOOR_HEIGHT;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.72, 12.2), concreteMat);
    crown.position.y = roofBaseY + 0.45;
    crown.castShadow = true;
    roofGroup.add(crown);

    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.8, 6.2), darkMetalMat);
    penthouse.position.y = roofBaseY + 1.6;
    penthouse.castShadow = true;
    roofGroup.add(penthouse);

    const crownStrip = new THREE.Mesh(new THREE.BoxGeometry(17.7, 0.08, 12.3), accentStripMat);
    crownStrip.position.y = roofBaseY + 0.82;
    roofGroup.add(crownStrip);
    scene.add(roofGroup);

    // Plaza Trees (multi-part trunk + canopy)
    const landscapeGroup = new THREE.Group();
    const treePositions: [number, number, number][] = [
      [-14.5, 0, 8.8],
      [-15.2, 0, -4.5],
      [14.4, 0, 8.4],
      [15.6, 0, -5.2],
      [-11.5, 0, 10.6],
      [11.8, 0, 10.2],
    ];
    for (const [tx, ty, tz] of treePositions) {
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.6, 8), trunkMat);
      trunk.position.y = 0.8;
      trunk.castShadow = true;
      tree.add(trunk);

      const canopy1 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.05, 1), foliageMat);
      canopy1.position.y = 2.1;
      canopy1.scale.set(1, 0.9, 1);
      canopy1.castShadow = true;
      tree.add(canopy1);

      const canopy2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), foliageMat);
      canopy2.position.set(0.42, 2.55, -0.2);
      canopy2.castShadow = true;
      tree.add(canopy2);

      tree.position.set(tx, ty, tz);
      landscapeGroup.add(tree);
    }
    scene.add(landscapeGroup);

    // Articulated Tower Crane
    const craneGroup = new THREE.Group();
    craneGroup.position.set(12.2, 0, -3.5);
    const mastGeo = new THREE.BoxGeometry(0.78, 1, 0.78);
    const mastMesh = new THREE.Mesh(mastGeo, craneYellowMat);
    mastMesh.position.y = 0.5;
    mastMesh.castShadow = true;
    craneGroup.add(mastMesh);

    const jibPivot = new THREE.Group();
    const jib = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.55, 0.65), craneYellowMat);
    jib.position.set(-6.0, 0.4, 0);
    jib.castShadow = true;
    jibPivot.add(jib);

    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.1, 1.3), slabEdgeMat);
    counterWeight.position.set(3.2, 0.3, 0);
    jibPivot.add(counterWeight);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.2, 1.1), darkMetalMat);
    cab.position.set(0, -0.4, 0.55);
    jibPivot.add(cab);

    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.2, 4), craneYellowMat);
    apex.position.set(0, 1.5, 0);
    jibPivot.add(apex);

    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 6.2, 6), darkMetalMat);
    cable.position.set(-9.5, -2.9, 0);
    jibPivot.add(cable);

    const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), craneYellowMat);
    hookBlock.position.set(-9.5, -6.1, 0);
    jibPivot.add(hookBlock);

    craneGroup.add(jibPivot);
    scene.add(craneGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Apply construction state to every mesh
    const applyBuildProgress = (pct: number, elapsedSec: number, dt: number) => {
      const p = clamp01(pct / 100);

      // Lighting mood smooth transition
      const isDay = lightingRef.current === 'daylight';
      const targetBg = isDay ? bgDaylight : bgTwilight;
      (scene.background as THREE.Color).lerp(targetBg, Math.min(1, dt * 4));
      (scene.fog as THREE.FogExp2).color.copy(scene.background as THREE.Color);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, isDay ? 2.5 : 1.9, 4, dt);
      keyLight.color.lerp(new THREE.Color(isDay ? '#fff6e5' : '#ffc991'), Math.min(1, dt * 4));
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, isDay ? 1.25 : 0.72, 4, dt);
      warmInteriorMat.emissiveIntensity = THREE.MathUtils.damp(
        warmInteriorMat.emissiveIntensity,
        isDay ? 0.12 : 0.92,
        4,
        dt
      );
      glassMat.color.lerp(new THREE.Color(isDay ? '#88b4cc' : '#507d9e'), Math.min(1, dt * 4));

      // Foundation (0.04 - 0.18)
      const fProg = easeOutCubic((p - 0.04) / 0.14);
      foundationGroup.visible = fProg > 0.01;
      foundationGroup.scale.set(1, Math.max(0.01, fProg), 1);

      // Shear Core (0.08 - 0.56)
      const coreProg = easeOutCubic((p - 0.08) / 0.48);
      coreGroup.visible = coreProg > 0.01;
      coreGroup.scale.set(1, Math.max(0.01, coreProg), 1);

      // Podium (0.14 - 0.28)
      const podProg = easeOutCubic((p - 0.14) / 0.14);
      podiumGroup.visible = podProg > 0.01;
      podiumGroup.scale.set(1, Math.max(0.01, podProg), 1);

      // Floors 1..12
      for (const floor of floors) {
        const startC = 0.18 + (floor.index / TOTAL_FLOORS) * 0.42;
        const cProg = easeOutCubic((p - startC) / 0.06);
        floor.columnsGroup.visible = cProg > 0.01;
        floor.columnsGroup.scale.set(1, Math.max(0.01, cProg), 1);
        floor.columnsGroup.position.y = floor.baseY * (1 - Math.max(0.01, cProg));

        const startS = startC + 0.03;
        const sProg = easeOutCubic((p - startS) / 0.055);
        floor.slabGroup.visible = sProg > 0.01;
        floor.slabGroup.scale.set(sProg, 1, sProg);

        const startF = 0.44 + (floor.index / TOTAL_FLOORS) * 0.38;
        const facProg = easeOutCubic((p - startF) / 0.07);
        floor.facadeGroup.visible = facProg > 0.01;
        floor.facadeGroup.scale.set(1, Math.max(0.01, facProg), 1);
        floor.facadeGroup.position.y = floor.baseY * (1 - Math.max(0.01, facProg));
      }

      // Roof Crown (0.78 - 0.90)
      const rProg = easeOutCubic((p - 0.78) / 0.12);
      roofGroup.visible = rProg > 0.01;
      roofGroup.scale.set(1, Math.max(0.01, rProg), 1);
      roofGroup.position.y = roofBaseY * (1 - Math.max(0.01, rProg));

      // Landscaping (0.82 - 0.96)
      const lProg = easeOutCubic((p - 0.82) / 0.14);
      landscapeGroup.visible = lProg > 0.01;
      landscapeGroup.scale.set(lProg, lProg, lProg);

      // Crane rises during construction and departs at completion (> 93%)
      const craneRise = easeOutCubic((p - 0.05) / 0.15);
      const craneExit = 1 - easeOutCubic((p - 0.91) / 0.08);
      const craneFactor = craneRise * craneExit;
      craneGroup.visible = craneFactor > 0.02;
      const desiredMastH = 6 + p * 23;
      mastMesh.scale.set(1, Math.max(0.5, desiredMastH * craneFactor), 1);
      mastMesh.position.y = (desiredMastH * craneFactor) / 2;
      jibPivot.position.y = desiredMastH * craneFactor;
      jibPivot.rotation.y = Math.sin(elapsedSec * 0.25) * 0.35 + (1 - p) * 0.4;

      if (resetCamFlagRef.current) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        resetCamFlagRef.current = false;
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const startTime = lastTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      const elapsedSec = (now - startTime) / 1000;

      applyBuildProgress(progressRef.current, elapsedSec, dt);
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    applyBuildProgress(progressRef.current, 0, 0.016);
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      plazaTex.dispose();
      concreteTex.dispose();
      envTex.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const stageButtons = [
    { label: 'Bare Land', value: 0 },
    { label: 'Foundation', value: 18 },
    { label: 'RCC Frame', value: 50 },
    { label: 'Facade', value: 78 },
    { label: 'Finished', value: 100 },
  ];

  return (
    <section
      id="live-building"
      className="no-print relative border-t border-white/10 bg-[#EAF2F5]"
    >
      <div className="relative h-[86vh] min-h-[620px] max-h-[960px] w-full overflow-hidden bg-[#0c1726]">
        {/* Dedicated empty WebGL mount ref container */}
        <div ref={mountRef} className="absolute inset-0 h-full w-full" />

        {webglError && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#EAF2F5] px-6 text-center">
            <p className="max-w-md text-sm text-[#CBD4DA]">
              WebGL is unavailable in this browser context. Please continue to the
              Interactive Elevation &amp; Floor Plate Explorer below.
            </p>
          </div>
        )}

        {/* Minimal Top-Left Spec Overlay (solid rgba, NO backdrop-filter over WebGL) */}
        <div className="pointer-events-none absolute left-5 top-20 z-10 max-w-sm border border-white/12 bg-[#F4F7F8]/82 p-5 sm:left-8 lg:left-12">
          <p className="font-mono text-[11px] tracking-[0.16em] text-[#7DD3FC]">
            {Math.round(progress)}% · {stageInfo.label}
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#18313D] sm:text-3xl">
            {stageInfo.headline}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#CBD4DA]">
            {stageInfo.detail}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/12 pt-3 font-mono text-[11px] tabular-nums">
            <div>
              <span className="block text-[#8E9BA3]">Floors</span>
              <span className="text-[#18313D]">
                {builtFloors}/{TOTAL_FLOORS}
              </span>
            </div>
            <div>
              <span className="block text-[#8E9BA3]">Concrete</span>
              <span className="text-[#18313D]">{estConcreteM3} m³</span>
            </div>
            <div>
              <span className="block text-[#8E9BA3]">Steel</span>
              <span className="text-[#18313D]">{estSteelTonnes} t</span>
            </div>
          </div>
        </div>

        {/* Minimal Top-Right Action Link (solid rgba, no backdrop-filter) */}
        <div className="absolute right-5 top-20 z-10 hidden sm:right-8 sm:block lg:right-12">
          <button
            type="button"
            onClick={onJumpToExplorer}
            className="border border-white/25 bg-[#F4F7F8]/82 px-4 py-2 text-xs font-medium text-[#18313D] transition-colors hover:bg-[#18313D] hover:text-[#FFFFFF]"
          >
            Inspect {buildingMeta.name} Plans ↓
          </button>
        </div>

        {/* Collapsible Unified Bottom Control Dock */}
        <div className="absolute bottom-5 left-1/2 z-20 w-[min(920px,94vw)] -translate-x-1/2">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setControlsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-b-0 border-white/15 bg-[#F4F7F8]/88 px-3.5 py-1.5 text-[11px] font-medium text-[#CBD4DA] transition-colors hover:text-white"
            >
              {controlsOpen ? (
                <>
                  <ChevronDown className="h-3.5 w-3.5" />
                  Hide Controls
                </>
              ) : (
                <>
                  <ChevronUp className="h-3.5 w-3.5" />
                  Show Build Controls
                </>
              )}
            </button>
          </div>

          {controlsOpen && (
            <div className="border border-white/15 bg-[#F4F7F8]/90 px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  onClick={() => {
                    if (progress >= 99) setProgress(0);
                    setIsPlaying((p) => !p);
                  }}
                  aria-label={isPlaying ? 'Pause construction animation' : 'Auto-build tower'}
                  className="inline-flex items-center justify-center gap-2 bg-[#F4F1EA] px-4 py-2 text-xs font-medium text-[#0A0F12] transition-colors hover:bg-white whitespace-nowrap shrink-0"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      {progress >= 99 ? 'Replay Build' : 'Auto-Build'}
                    </>
                  )}
                </button>

                <div className="flex flex-1 items-center gap-3">
                  <span className="hidden text-[11px] text-[#8E9BA3] sm:inline whitespace-nowrap shrink-0">
                    Bare Land
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={progress}
                    aria-label="Construction progress"
                    onChange={(e) => {
                      setIsPlaying(false);
                      setProgress(parseFloat(e.target.value));
                    }}
                    className="h-1.5 flex-1 cursor-pointer appearance-none bg-white/20 accent-[#7DD3FC]"
                  />
                  <span className="hidden text-[11px] text-[#8E9BA3] sm:inline whitespace-nowrap shrink-0">
                    Finished
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setLighting((m) => (m === 'twilight' ? 'daylight' : 'twilight'))
                    }
                    className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-2 text-xs text-[#18313D] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0"
                    aria-label="Toggle daylight or twilight lighting"
                  >
                    {lighting === 'twilight' ? (
                      <>
                        <Sun className="h-3.5 w-3.5 text-amber-300" />
                        Daylight
                      </>
                    ) : (
                      <>
                        <Sunset className="h-3.5 w-3.5 text-[#7DD3FC]" />
                        Twilight
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetCamFlagRef.current = true;
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center border border-white/20 text-[#CBD4DA] transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="Reset camera view"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 overflow-x-auto border-t border-white/10 pt-2.5">
                <div className="flex items-center gap-4">
                  {stageButtons.map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false);
                        setProgress(btn.value);
                      }}
                      className={`text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                        Math.abs(progress - btn.value) < 8
                          ? 'font-medium text-[#7DD3FC]'
                          : 'text-[#8E9BA3] hover:text-[#18313D]'
                      }`}
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
                <span className="hidden text-[11px] text-[#7F8C94] md:inline whitespace-nowrap shrink-0">
                  Drag to orbit · Scroll to zoom
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
