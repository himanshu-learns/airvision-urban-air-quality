import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cloud, Pause, Play, RotateCcw } from 'lucide-react';
import {
  ANDAMAN_NICOBAR_COORDS,
  INDIA_MAINLAND_COORDS,
  INDIA_STATE_BOUNDARIES,
  LAKSHADWEEP_COORDS,
  projectLonLat,
  type LonLat,
} from '../data/indiaGeoData';

function createShapeFromCoords(coords: LonLat[]): THREE.Shape {
  const shape = new THREE.Shape();
  coords.forEach(([lon, lat], idx) => {
    const [x, y] = projectLonLat(lon, lat);
    if (idx === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  return shape;
}

function createSurfaceGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#132a42');
  grad.addColorStop(0.5, '#0f2236');
  grad.addColorStop(1, '#11273d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cartographic graticule lines
  ctx.strokeStyle = 'rgba(45, 212, 191, 0.12)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(153, 246, 228, 0.22)';
  for (let x = 64; x < 512; x += 128) {
    for (let y = 64; y < 512; y += 128) {
      ctx.beginPath();
      ctx.moveTo(x - 4, y);
      ctx.lineTo(x + 4, y);
      ctx.moveTo(x, y - 4);
      ctx.lineTo(x, y + 4);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(0.32, 0.32);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  return texture;
}

function createCloudTexture(seed: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 256);

  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };

  for (let i = 0; i < 18; i++) {
    const cx = 100 + rand() * 312;
    const cy = 68 + rand() * 120;
    const rx = 55 + rand() * 88;
    const ry = rx * (0.4 + rand() * 0.28);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, 'rgba(250, 248, 245, 0.24)');
    grad.addColorStop(0.5, 'rgba(186, 230, 253, 0.11)');
    grad.addColorStop(1, 'rgba(14, 116, 144, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(240, 253, 250, 0.95)');
  grad.addColorStop(0.4, 'rgba(94, 234, 212, 0.45)');
  grad.addColorStop(1, 'rgba(15, 118, 110, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function IndiaMap3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const autoRotateRef = useRef<boolean>(true);
  const cloudsVisibleRef = useRef<boolean>(true);
  const resetSignalRef = useRef<(() => void) | null>(null);
  const cloudsGroupRef = useRef<THREE.Group | null>(null);

  const [autoOrbit, setAutoOrbit] = useState(true);
  const [showClouds, setShowClouds] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    autoRotateRef.current = autoOrbit;
  }, [autoOrbit]);

  useEffect(() => {
    cloudsVisibleRef.current = showClouds;
    if (cloudsGroupRef.current) {
      cloudsGroupRef.current.visible = showClouds;
    }
  }, [showClouds]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      autoRotateRef.current = false;
      setAutoOrbit(false);
    }

    const isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 520;

    // Refined deep slate-teal observatory canvas paired with warm ivory page framing
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0d1b2a);
    scene.fog = new THREE.FogExp2(0x0d1b2a, 0.03);

    const camera = new THREE.PerspectiveCamera(37, width / height, 0.1, 100);
    const INITIAL_CAM_POS = new THREE.Vector3(0.1, -1.5, 10.6);
    camera.position.copy(INITIAL_CAM_POS);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmremGenerator.dispose();

    // Balanced warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0x99f6e4, 0x0d1b2a, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.75);
    keyLight.position.set(5, 8, 9);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 1.7);
    rimLight.position.set(-7, -3, -6);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight(0x38bdf8, 4.5, 22, 1.8);
    accentLight.position.set(0.5, 1.2, 3.8);
    scene.add(accentLight);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const gridTexture = createSurfaceGridTexture(maxAniso);
    textures.push(gridTexture);

    const indiaGroup = new THREE.Group();
    indiaGroup.rotation.x = -0.2;
    scene.add(indiaGroup);

    const extrudeDepth = 0.32;
    const bevelThickness = 0.045;
    const extrudeSettings: THREE.ExtrudeGeometryOptions = {
      steps: 1,
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelThickness,
      bevelSize: 0.032,
      bevelSegments: 3,
      curveSegments: 6,
    };

    const mainlandShape = createShapeFromCoords(INDIA_MAINLAND_COORDS);
    const andamanShape = createShapeFromCoords(ANDAMAN_NICOBAR_COORDS);
    const lakshadweepShape = createShapeFromCoords(LAKSHADWEEP_COORDS);

    const topSurfaceMat = new THREE.MeshPhysicalMaterial({
      color: 0x16334d,
      map: gridTexture,
      metalness: 0.45,
      roughness: 0.4,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
      emissive: 0x071a26,
      emissiveIntensity: 0.4,
    });
    const sideBevelMat = new THREE.MeshStandardMaterial({
      color: 0x115e59,
      metalness: 0.65,
      roughness: 0.32,
      emissive: 0x0f766e,
      emissiveIntensity: 0.22,
    });
    materials.push(topSurfaceMat, sideBevelMat);

    const mainlandGeo = new THREE.ExtrudeGeometry(mainlandShape, extrudeSettings);
    const andamanGeo = new THREE.ExtrudeGeometry(andamanShape, {
      ...extrudeSettings,
      depth: 0.2,
      bevelSize: 0.014,
      bevelThickness: 0.022,
    });
    const lakshadweepGeo = new THREE.ExtrudeGeometry(lakshadweepShape, {
      ...extrudeSettings,
      depth: 0.2,
      bevelSize: 0.014,
      bevelThickness: 0.022,
    });
    geometries.push(mainlandGeo, andamanGeo, lakshadweepGeo);

    const mainlandMesh = new THREE.Mesh(mainlandGeo, [topSurfaceMat, sideBevelMat]);
    mainlandMesh.castShadow = !isSoftwareGl;
    mainlandMesh.receiveShadow = !isSoftwareGl;
    indiaGroup.add(mainlandMesh);

    const andamanMesh = new THREE.Mesh(andamanGeo, [topSurfaceMat, sideBevelMat]);
    const lakshadweepMesh = new THREE.Mesh(lakshadweepGeo, [topSurfaceMat, sideBevelMat]);
    indiaGroup.add(andamanMesh, lakshadweepMesh);

    // Refined glowing teal-cyan perimeter & internal state boundaries
    const frontSurfaceZ = extrudeDepth + bevelThickness + 0.014;
    const buildOutlineLoop = (coords: LonLat[], zOffset: number, colorHex: number, opacity: number) => {
      const pts = coords.map(([lon, lat]) => {
        const [x, y] = projectLonLat(lon, lat);
        return new THREE.Vector3(x, y, zOffset);
      });
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity,
      });
      geometries.push(geo);
      materials.push(mat);
      return new THREE.LineLoop(geo, mat);
    };

    indiaGroup.add(buildOutlineLoop(INDIA_MAINLAND_COORDS, frontSurfaceZ, 0x5eead4, 0.95));
    indiaGroup.add(buildOutlineLoop(INDIA_MAINLAND_COORDS, frontSurfaceZ + 0.007, 0xbae6fd, 0.45));
    indiaGroup.add(buildOutlineLoop(INDIA_MAINLAND_COORDS, -bevelThickness - 0.01, 0x0f766e, 0.35));
    indiaGroup.add(buildOutlineLoop(ANDAMAN_NICOBAR_COORDS, 0.2 + 0.032, 0x5eead4, 0.85));
    indiaGroup.add(buildOutlineLoop(LAKSHADWEEP_COORDS, 0.2 + 0.032, 0x5eead4, 0.85));

    const stateCoreMat = new THREE.LineBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const stateHaloMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    materials.push(stateCoreMat, stateHaloMat);

    INDIA_STATE_BOUNDARIES.forEach((polyline) => {
      const corePts = polyline.map(([lon, lat]) => {
        const [x, y] = projectLonLat(lon, lat);
        return new THREE.Vector3(x, y, frontSurfaceZ + 0.005);
      });
      const coreGeo = new THREE.BufferGeometry().setFromPoints(corePts);
      geometries.push(coreGeo);
      indiaGroup.add(new THREE.Line(coreGeo, stateCoreMat));

      const haloPts = polyline.map(([lon, lat]) => {
        const [x, y] = projectLonLat(lon, lat);
        return new THREE.Vector3(x, y, frontSurfaceZ + 0.016);
      });
      const haloGeo = new THREE.BufferGeometry().setFromPoints(haloPts);
      geometries.push(haloGeo);
      indiaGroup.add(new THREE.Line(haloGeo, stateHaloMat));
    });

    // Subtle spatial calibration rings behind the relief
    const ringMatOuter = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ringMatInner = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    materials.push(ringMatOuter, ringMatInner);

    const outerRingGeo = new THREE.RingGeometry(4.45, 4.48, 96);
    const innerRingGeo = new THREE.RingGeometry(3.55, 3.57, 96);
    geometries.push(outerRingGeo, innerRingGeo);

    const outerRing = new THREE.Mesh(outerRingGeo, ringMatOuter);
    outerRing.position.z = -0.35;
    const innerRing = new THREE.Mesh(innerRingGeo, ringMatInner);
    innerRing.position.z = -0.25;
    indiaGroup.add(outerRing, innerRing);

    // Subtle drifting semi-transparent atmospheric cloud layers
    const cloudsGroup = new THREE.Group();
    cloudsGroupRef.current = cloudsGroup;
    cloudsGroup.visible = cloudsVisibleRef.current;
    scene.add(cloudsGroup);

    interface CloudLayerState {
      mesh: THREE.Mesh;
      baseX: number;
      baseY: number;
      speed: number;
      phase: number;
      ampY: number;
    }
    const cloudLayers: CloudLayerState[] = [];

    const cloudConfigs = [
      { seed: 11, x: -3.2, y: 1.5, z: -1.8, w: 7.4, h: 3.7, speed: 0.09, opacity: 0.36, order: 1 },
      { seed: 23, x: 2.8, y: -1.2, z: -1.4, w: 6.8, h: 3.4, speed: -0.075, opacity: 0.32, order: 2 },
      { seed: 37, x: 0.4, y: 2.4, z: -2.2, w: 8.6, h: 4.1, speed: 0.06, opacity: 0.3, order: 3 },
      { seed: 53, x: -2.0, y: -2.1, z: 0.72, w: 5.8, h: 2.8, speed: 0.11, opacity: 0.2, order: 5 },
      { seed: 71, x: 2.4, y: 0.9, z: 0.85, w: 5.4, h: 2.6, speed: -0.095, opacity: 0.19, order: 6 },
      { seed: 89, x: -0.5, y: 0.1, z: -0.9, w: 7.2, h: 3.5, speed: 0.065, opacity: 0.28, order: 4 },
    ];

    cloudConfigs.forEach((cfg) => {
      const tex = createCloudTexture(cfg.seed);
      textures.push(tex);
      const geo = new THREE.PlaneGeometry(cfg.w, cfg.h);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: cfg.opacity,
        depthWrite: false,
        blending: THREE.NormalBlending,
      });
      geometries.push(geo);
      materials.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.x, cfg.y, cfg.z);
      mesh.renderOrder = cfg.order;
      cloudsGroup.add(mesh);

      cloudLayers.push({
        mesh,
        baseX: cfg.x,
        baseY: cfg.y,
        speed: cfg.speed,
        phase: cfg.seed * 0.4,
        ampY: 0.14,
      });
    });

    // Lightweight floating atmospheric particles
    const particleCount = 160;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 13;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.5;
      particleSpeeds[i] = 0.06 + Math.random() * 0.14;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleTex = createParticleTexture();
    textures.push(particleTex);

    const particleMat = new THREE.PointsMaterial({
      size: 0.11,
      map: particleTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      color: 0x99f6e4,
    });
    geometries.push(particleGeo);
    materials.push(particleMat);

    const particles = new THREE.Points(particleGeo, particleMat);
    particles.renderOrder = 7;
    scene.add(particles);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 6.2;
    controls.maxDistance = 15.5;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.minAzimuthAngle = -Math.PI * 0.42;
    controls.maxAzimuthAngle = Math.PI * 0.42;
    controls.target.set(0, 0.1, 0);
    controls.update();

    let userInteracting = false;
    let resettingCamera = false;
    const _targetCam = INITIAL_CAM_POS.clone();

    const handleControlStart = () => {
      userInteracting = true;
      resettingCamera = false;
    };
    const handleControlEnd = () => {
      userInteracting = false;
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('end', handleControlEnd);

    resetSignalRef.current = () => {
      resettingCamera = true;
      controls.target.set(0, 0.1, 0);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        if (autoRotateRef.current && !userInteracting && !resettingCamera) {
          indiaGroup.rotation.y = Math.sin(elapsed * 0.24) * 0.24;
          indiaGroup.position.y = Math.sin(elapsed * 0.5) * 0.06;
        } else {
          indiaGroup.rotation.y = THREE.MathUtils.damp(indiaGroup.rotation.y, 0, 3.2, dt);
          indiaGroup.position.y = THREE.MathUtils.damp(indiaGroup.position.y, 0, 3.2, dt);
        }

        if (resettingCamera) {
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 4.5, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 4.5, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 4.5, dt);
          if (camera.position.distanceTo(_targetCam) < 0.03) {
            camera.position.copy(_targetCam);
            resettingCamera = false;
          }
        }

        for (let i = 0; i < cloudLayers.length; i++) {
          const cl = cloudLayers[i];
          const offset = ((elapsed * cl.speed + cl.phase) % 10) - 5;
          cl.mesh.position.x = cl.baseX * 0.4 + offset * 0.7;
          cl.mesh.position.y = cl.baseY + Math.sin(elapsed * 0.35 + cl.phase) * cl.ampY;
        }

        const posAttr = particleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let py = posAttr.getY(i) + particleSpeeds[i] * dt;
          let px = posAttr.getX(i) + Math.sin(elapsed * 0.4 + i) * 0.035 * dt;
          if (py > 5) py = -5;
          if (px > 6.5) px = -6.5;
          if (px < -6.5) px = 6.5;
          posAttr.setXY(i, px, py);
        }
        posAttr.needsUpdate = true;

        outerRing.rotation.z = elapsed * 0.03;
        innerRing.rotation.z = -elapsed * 0.05;
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('end', handleControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      envTexture.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[430px] sm:h-[500px] lg:h-[540px] rounded-2xl overflow-hidden border border-stone-300/80 bg-[#0D1B2A] shadow-[0_12px_36px_rgba(28,25,23,0.08)]">
      {/* Isolated WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D extruded map of India with state boundaries and drifting atmospheric cloud layers"
      />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0D1B2A]/95 text-center p-6">
          <div>
            <p className="text-sm font-medium text-teal-200">WebGL Context Suspended</p>
            <p className="text-xs text-stone-300 mt-1">
              Graphics hardware context is restoring automatically.
            </p>
          </div>
        </div>
      )}

      {/* Subtle corner spatial note (solid surface — no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-4">
        <div className="bg-[#0D1B2A]/90 border border-teal-400/20 px-3 py-1.5 rounded-lg">
          <p className="text-[11px] font-mono text-teal-200/90">
            Visual Spatial Element · Not Indian Station Data
          </p>
        </div>
        <div className="hidden sm:block bg-[#0D1B2A]/90 border border-slate-700/70 px-3 py-1.5 rounded-lg">
          <p className="text-[11px] font-mono text-slate-300">
            Drag to rotate · Scroll to zoom
          </p>
        </div>
      </div>

      {/* Compact Bottom Viewport Controls Dock */}
      <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-[#FAF8F5]/95 border border-stone-300/90 px-2 py-1.5 rounded-xl shadow-sm">
        <button
          type="button"
          onClick={() => setAutoOrbit((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            autoOrbit
              ? 'bg-teal-700 text-white'
              : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70'
          }`}
        >
          {autoOrbit ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoOrbit ? 'Pause Drift' : 'Auto Drift'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowClouds((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showClouds
              ? 'bg-teal-700/12 text-teal-800'
              : 'text-stone-700 hover:text-stone-950 hover:bg-stone-200/70'
          }`}
        >
          <Cloud className="w-3.5 h-3.5" />
          <span>{showClouds ? 'Clouds On' : 'Clouds Off'}</span>
        </button>

        <button
          type="button"
          onClick={() => resetSignalRef.current?.()}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 hover:text-stone-950 hover:bg-stone-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
