import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { NoirWandererRig } from '../three/NoirWandererRig';
import { BlackoutWorld } from '../three/BlackoutWorld';
import { disposeSceneResources } from '../three/toonMaterials';
import { ROUTE_LENGTH, ROUTE_MILESTONES, type RouteMilestone } from '../data/storyBeats';
import { glassAudio } from '../lib/glassAudio';

interface BlackoutStage3DProps {
  runContainerRef: React.RefObject<HTMLDivElement | null>;
  onActiveMilestoneChange: (milestone: RouteMilestone, progress: number) => void;
  onSelectMilestone: (milestone: RouteMilestone) => void;
}

interface CameraKeyframe {
  p: number;
  offset: [number, number, number];
  lookOffset: [number, number, number];
  roll: number;
  fov: number;
}

/**
 * Full Anime Camera Choreography:
 * 0.00: Over-the-shoulder Dusk Overpass start
 * 0.25: Low-angle 3/4 tracking highlighting the swinging brass hip lamp (Alley)
 * 0.50: Wide side-profile silhouette sprint across mirror puddles (Train Platform)
 * 0.72: Tight dramatic Dutch-tilted close-up on the flickering hip lamp (Bridge Climax)
 * 0.96: Sweeping crane pull-back into golden sunrise sky (Hilltop)
 */
const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { p: 0.0, offset: [-3.1, 1.95, 4.1], lookOffset: [2.8, 1.65, -0.8], roll: 0.0, fov: 44 },
  { p: 0.24, offset: [1.65, 1.02, 4.15], lookOffset: [0.35, 1.38, -0.5], roll: -0.025, fov: 42 },
  { p: 0.5, offset: [1.5, 1.62, 8.2], lookOffset: [1.4, 1.75, -1.0], roll: 0.0, fov: 46 },
  { p: 0.72, offset: [0.72, 1.05, 2.55], lookOffset: [0.15, 0.98, 0.05], roll: 0.045, fov: 36 },
  { p: 0.84, offset: [1.9, 1.55, 6.2], lookOffset: [2.2, 1.65, -0.8], roll: -0.015, fov: 45 },
  { p: 1.0, offset: [-1.4, 3.15, 9.6], lookOffset: [3.2, 2.0, -1.8], roll: 0.0, fov: 48 },
];

const SKY_STOPS: { p: number; sky: THREE.Color; fog: THREE.Color; dir: THREE.Color; dirInt: number }[] = [
  { p: 0.0, sky: new THREE.Color(0x281e34), fog: new THREE.Color(0x3a2638), dir: new THREE.Color(0xf09d6b), dirInt: 1.15 },
  { p: 0.25, sky: new THREE.Color(0x0d1526), fog: new THREE.Color(0x131f33), dir: new THREE.Color(0x6389ba), dirInt: 0.65 },
  { p: 0.5, sky: new THREE.Color(0x0b101b), fog: new THREE.Color(0x121b2c), dir: new THREE.Color(0x7ca2cc), dirInt: 0.6 },
  { p: 0.72, sky: new THREE.Color(0x0a0d16), fog: new THREE.Color(0x141a26), dir: new THREE.Color(0x6a83a8), dirInt: 0.45 },
  { p: 1.0, sky: new THREE.Color(0xdcb4a4), fog: new THREE.Color(0xf2cfa8), dir: new THREE.Color(0xffdfa6), dirInt: 1.85 },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function sampleCamera(p: number): {
  offset: [number, number, number];
  lookOffset: [number, number, number];
  roll: number;
  fov: number;
} {
  const c = clamp01(p);
  let i = 0;
  while (i < CAMERA_KEYFRAMES.length - 2 && c > CAMERA_KEYFRAMES[i + 1].p) i++;
  const a = CAMERA_KEYFRAMES[i];
  const b = CAMERA_KEYFRAMES[i + 1];
  const t = smoothstep(a.p, b.p, c);
  return {
    offset: [
      lerp(a.offset[0], b.offset[0], t),
      lerp(a.offset[1], b.offset[1], t),
      lerp(a.offset[2], b.offset[2], t),
    ],
    lookOffset: [
      lerp(a.lookOffset[0], b.lookOffset[0], t),
      lerp(a.lookOffset[1], b.lookOffset[1], t),
      lerp(a.lookOffset[2], b.lookOffset[2], t),
    ],
    roll: lerp(a.roll, b.roll, t),
    fov: lerp(a.fov, b.fov, t),
  };
}

export function BlackoutStage3D({
  runContainerRef,
  onActiveMilestoneChange,
  onSelectMilestone,
}: BlackoutStage3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const milestoneCallbackRef = useRef(onActiveMilestoneChange);
  const selectCallbackRef = useRef(onSelectMilestone);
  milestoneCallbackRef.current = onActiveMilestoneChange;
  selectCallbackRef.current = onSelectMilestone;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Desktop-only 3D experience (mobile < 800px shows dedicated "Open on PC" screen)
    if (window.innerWidth < 800) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(0x281e34);
    scene.background = bgColor;
    const fog = new THREE.FogExp2(0x3a2638, 0.026);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 140);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    // Makoto Shinkai Rim + Hemisphere + Directional Lighting
    const hemiLight = new THREE.HemisphereLight(0x88a4d4, 0x1b1620, 0.62);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xf09d6b, 1.15);
    dirLight.position.set(14, 18, -10);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x76b0ff, 0.45);
    rimLight.position.set(-10, 8, -12);
    scene.add(rimLight);

    // Build World & Articulated Noir Wanderer
    const world = new BlackoutWorld();
    scene.add(world.root);

    const wanderer = new NoirWandererRig();
    scene.add(wanderer.root);

    // Raycaster for clicking illuminated 3D signs directly
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;

      // Subtle pointer cursor affordance when hovering a 3D sign
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(world.clickableMeshes, false);
      document.body.style.cursor = hits.length > 0 ? 'pointer' : '';
    };

    const onClick = (e: MouseEvent) => {
      // Ignore clicks on UI chrome / dialogs / buttons
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, dialog, .explorer-section, .chrome-header, .chapter-dots, .cinema-caption-bar')) {
        return;
      }
      pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(world.clickableMeshes, false);
      if (hits.length > 0) {
        const id = hits[0].object.userData.milestoneId as string | undefined;
        const found = ROUTE_MILESTONES.find((m) => m.id === id);
        if (found) {
          glassAudio.playTick();
          selectCallbackRef.current(found);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

    let isPaused = document.hidden;
    const onVisibility = () => {
      isPaused = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const computeScrollProgress = (): { p: number; epilogueFade: number } => {
      const runEl = runContainerRef.current;
      if (!runEl) return { p: 0, epilogueFade: 1 };
      const rect = runEl.getBoundingClientRect();
      const totalScrollable = Math.max(1, runEl.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / totalScrollable);
      let epilogueFade = 1;
      if (rect.bottom < window.innerHeight) {
        epilogueFade = clamp01(rect.bottom / (window.innerHeight * 0.78));
      }
      return { p, epilogueFade };
    };

    let smoothP = 0;
    let lastTime = performance.now();
    let lastMilestoneId = ROUTE_MILESTONES[0].id;
    let rafId = 0;

    const skyTmp = new THREE.Color();
    const fogTmp = new THREE.Color();
    const dirTmp = new THREE.Color();

    const renderLoop = (now: number) => {
      rafId = window.requestAnimationFrame(renderLoop);
      if (isPaused) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = now / 1000;

      const { p: targetP, epilogueFade } = computeScrollProgress();
      const prevP = smoothP;
      smoothP += (targetP - smoothP) * (prefersReduced ? 1 : 0.11);

      // Hide canvas smoothly when inside Morning Archive below the run
      container.style.opacity = epilogueFade.toFixed(3);
      if (epilogueFade <= 0.01) return;

      const runnerX = smoothP * ROUTE_LENGTH;
      const scrollVelocity = Math.abs(smoothP - prevP) / Math.max(dt, 0.008);

      // Dynamic Human Locomotion Arc:
      // Idle -> Walk (Overpass) -> Brisk Jog (Alley) -> Full Sprint (Platform)
      // -> Exhausted Slowdown & Hand-Cupping Climax (Bridge 0.67..0.76)
      // -> Re-ignition Sprint (0.76..0.88) -> Calm Stride into Sunrise (0.88..1.0)
      let storyBaseGait = 0.05;
      if (smoothP < 0.05) {
        storyBaseGait = lerp(0.0, 0.28, smoothP / 0.05);
      } else if (smoothP < 0.28) {
        storyBaseGait = lerp(0.28, 0.62, (smoothP - 0.05) / 0.23);
      } else if (smoothP < 0.63) {
        storyBaseGait = lerp(0.62, 0.96, (smoothP - 0.28) / 0.35);
      } else if (smoothP < 0.75) {
        // Slows down in the bridge downpour to cup hand over flickering lamp
        storyBaseGait = lerp(0.92, 0.22, smoothstep(0.63, 0.72, smoothP));
      } else if (smoothP < 0.87) {
        // Lamp roars back bright -> final sprint!
        storyBaseGait = lerp(0.26, 0.98, smoothstep(0.75, 0.82, smoothP));
      } else {
        // Calm stride into the sunrise hilltop
        storyBaseGait = lerp(0.85, 0.18, smoothstep(0.87, 0.98, smoothP));
      }

      // Blend scroll responsiveness so active scrolling adds realistic urgency
      const gaitSpeed = prefersReduced
        ? 0
        : Math.min(1.05, storyBaseGait * 0.78 + Math.min(0.45, scrollVelocity * 1.4));

      // Bridge Climax: Lamp flickers to tiny ember (0.65..0.74), Wanderer cups hand over it, then roars bright (0.75+)
      const climaxCupFactor =
        smoothP > 0.64 && smoothP < 0.78
          ? Math.sin(clamp01((smoothP - 0.64) / 0.14) * Math.PI)
          : 0;

      let lampStrength = 1.0;
      if (smoothP > 0.64 && smoothP < 0.73) {
        lampStrength = lerp(1.0, 0.24, smoothstep(0.64, 0.71, smoothP));
      } else if (smoothP >= 0.73 && smoothP < 0.8) {
        lampStrength = lerp(0.24, 1.38, smoothstep(0.73, 0.78, smoothP));
      }

      // Rain intensity across zones (peaks on Steel Suspension Bridge)
      let rainIntensity = 0;
      if (smoothP > 0.16 && smoothP < 0.86) {
        if (smoothP < 0.68) {
          rainIntensity = lerp(0.15, 1.0, smoothstep(0.16, 0.66, smoothP));
        } else {
          rainIntensity = lerp(1.0, 0.0, smoothstep(0.76, 0.88, smoothP));
        }
      }
      const dawnFactor = smoothstep(0.82, 0.98, smoothP);

      glassAudio.setRainLevel(rainIntensity);

      // Update Articulated Noir Wanderer
      wanderer.update({
        dt,
        time: elapsed,
        worldX: runnerX,
        gaitSpeed,
        climaxCupFactor,
        lampStrength,
        onFootstep: () => glassAudio.playFootstep(smoothP > 0.22 && smoothP < 0.84),
      });

      // Update 5-Zone Architectural World & Physical 3D Signs
      world.update(dt, runnerX, lampStrength, rainIntensity, dawnFactor);

      // Sky & Makoto Shinkai Atmosphere Interpolation
      let sIdx = 0;
      while (sIdx < SKY_STOPS.length - 2 && smoothP > SKY_STOPS[sIdx + 1].p) sIdx++;
      const sA = SKY_STOPS[sIdx];
      const sB = SKY_STOPS[sIdx + 1];
      const sT = smoothstep(sA.p, sB.p, smoothP);

      skyTmp.copy(sA.sky).lerp(sB.sky, sT);
      fogTmp.copy(sA.fog).lerp(sB.fog, sT);
      dirTmp.copy(sA.dir).lerp(sB.dir, sT);

      scene.background = skyTmp;
      fog.color.copy(fogTmp);
      fog.density = lerp(0.024, 0.015, dawnFactor);
      dirLight.color.copy(dirTmp);
      dirLight.intensity = lerp(sA.dirInt, sB.dirInt, sT);
      dirLight.position.set(runnerX + 12, 16, -10);
      hemiLight.intensity = lerp(0.55, 1.15, dawnFactor);

      // Shifting Anime Camera Rig + Subtle Pointer Parallax
      smoothPointerX += (pointerNdc.x - smoothPointerX) * 0.06;
      smoothPointerY += (pointerNdc.y - smoothPointerY) * 0.06;

      const camSpec = sampleCamera(smoothP);
      if (Math.abs(camera.fov - camSpec.fov) > 0.05) {
        camera.fov = camSpec.fov;
        camera.updateProjectionMatrix();
      }

      camera.position.set(
        runnerX + camSpec.offset[0] + smoothPointerX * 0.35,
        camSpec.offset[1] + smoothPointerY * 0.18,
        camSpec.offset[2]
      );
      camera.lookAt(
        runnerX + camSpec.lookOffset[0],
        camSpec.lookOffset[1],
        camSpec.lookOffset[2]
      );
      camera.rotation.z += camSpec.roll;

      // Notify UI of active closest milestone
      let closest = ROUTE_MILESTONES[0];
      let minDist = Infinity;
      for (const m of ROUTE_MILESTONES) {
        const d = Math.abs(runnerX - m.worldX);
        if (d < minDist) {
          minDist = d;
          closest = m;
        }
      }
      if (closest.id !== lastMilestoneId) {
        lastMilestoneId = closest.id;
        glassAudio.playActChime(closest.isClimax ? 293.66 : 392.0);
      }
      milestoneCallbackRef.current(closest, smoothP);

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      document.body.style.cursor = '';
      disposeSceneResources(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [runContainerRef]);

  return <div ref={mountRef} className="blackout-stage-3d" aria-hidden="true" />;
}
