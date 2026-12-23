import { useEffect, useRef } from 'react';

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface PaletteStop {
  at: number;
  top: RGB;
  mid: RGB;
  bot: RGB;
}

const PALETTES: PaletteStop[] = [
  // Act I: Copper Dusk
  {
    at: 0.0,
    top: { r: 30, g: 22, b: 40 },
    mid: { r: 126, g: 58, b: 52 },
    bot: { r: 228, g: 136, b: 82 },
  },
  // Act II: The Silent Crossing (Indigo River)
  {
    at: 0.25,
    top: { r: 11, g: 18, b: 36 },
    mid: { r: 20, g: 40, b: 64 },
    bot: { r: 34, g: 68, b: 88 },
  },
  // Act III: The Rainy Glass City
  {
    at: 0.5,
    top: { r: 11, g: 15, b: 25 },
    mid: { r: 22, g: 31, b: 47 },
    bot: { r: 35, g: 49, b: 70 },
  },
  // Act IV: The Amber Room
  {
    at: 0.75,
    top: { r: 26, g: 18, b: 14 },
    mid: { r: 58, g: 34, b: 22 },
    bot: { r: 146, g: 84, b: 40 },
  },
  // Act V: Sunrise Desk
  {
    at: 1.0,
    top: { r: 220, g: 190, b: 184 },
    mid: { r: 245, g: 211, b: 172 },
    bot: { r: 250, g: 244, b: 232 },
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function bellCurve(p: number, start: number, peak: number, end: number): number {
  if (p <= start || p >= end) return 0;
  if (p < peak) return smoothstep(start, peak, p);
  return 1 - smoothstep(peak, end, p);
}

function samplePalette(p: number): { top: string; mid: string; bot: string } {
  const clamped = clamp01(p);
  let i = 0;
  while (i < PALETTES.length - 2 && clamped > PALETTES[i + 1].at) {
    i++;
  }
  const a = PALETTES[i];
  const b = PALETTES[i + 1];
  const localT = smoothstep(a.at, b.at, clamped);

  const mix = (c1: RGB, c2: RGB) =>
    `rgb(${Math.round(lerp(c1.r, c2.r, localT))}, ${Math.round(lerp(c1.g, c2.g, localT))}, ${Math.round(lerp(c1.b, c2.b, localT))})`;

  return {
    top: mix(a.top, b.top),
    mid: mix(a.mid, b.mid),
    bot: mix(a.bot, b.bot),
  };
}

/**
 * C0-continuous flight path for the Paper Lantern, staying strictly in open sky
 * opposite the editorial text lane so it never obscures a single word.
 */
function lanternAnchor(p: number, width: number, height: number, isNarrow: boolean): { x: number; y: number } {
  if (isNarrow) {
    // On mobile, keep lantern softly nestled in the upper open sky
    const xFrac = 0.5 + Math.sin(p * Math.PI * 2.5) * 0.22;
    const yFrac = lerp(0.19, 0.16, p);
    return { x: width * xFrac, y: height * yFrac };
  }

  const waypoints: [number, number, number][] = [
    [0.0, 0.74, 0.45], // Act I opening & stanzas: Right open sky (text left)
    [0.18, 0.74, 0.47], // Hold right until Act I finishes
    [0.27, 0.26, 0.46], // Act II: Left open river sky (text right)
    [0.39, 0.26, 0.48], // Hold left through Act II
    [0.48, 0.74, 0.44], // Act III: Right rainy glass lane (text left)
    [0.62, 0.74, 0.46], // Hold right through Act III
    [0.71, 0.26, 0.46], // Act IV: Left amber room (text right)
    [0.83, 0.26, 0.44], // Hold left through Act IV
    [0.93, 0.5, 0.22], // Act V: Centered sunrise halo (text centered below)
    [1.0, 0.5, 0.22],
  ];

  const clamped = clamp01(p);
  let i = 0;
  while (i < waypoints.length - 2 && clamped > waypoints[i + 1][0]) {
    i++;
  }
  const [p0, x0, y0] = waypoints[i];
  const [p1, x1, y1] = waypoints[i + 1];
  const t = smoothstep(p0, p1, clamped);

  return {
    x: width * lerp(x0, x1, t),
    y: height * lerp(y0, y1, t),
  };
}

interface Firefly {
  x: number;
  y: number;
  phase: number;
  speed: number;
  radius: number;
}

interface Raindrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface FolioPage {
  x: number;
  y: number;
  rot: number;
  vx: number;
  vy: number;
  vr: number;
  scale: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface StorybookCanvasProps {
  filmContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function StorybookCanvas({ filmContainerRef }: StorybookCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isNarrow = width < 800;
    let isPaused = document.hidden;
    let rafId = 0;

    // Smoothly damped scroll progress so lantern physics glide organically
    let targetP = 0;
    let smoothP = 0;
    let prevLanternX = width * 0.72;
    let pointerX = width * 0.5;
    let pointerY = height * 0.5;

    const fireflies: Firefly[] = Array.from({ length: 34 }, () => ({
      x: Math.random(),
      y: 0.14 + Math.random() * 0.68,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.8,
      radius: 1.4 + Math.random() * 2.2,
    }));

    const raindrops: Raindrop[] = Array.from({ length: 85 }, () => ({
      x: Math.random(),
      y: Math.random(),
      len: 16 + Math.random() * 26,
      speed: 0.012 + Math.random() * 0.014,
    }));

    const folios: FolioPage[] = Array.from({ length: 12 }, () => ({
      x: Math.random(),
      y: Math.random(),
      rot: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: -0.00018 - Math.random() * 0.00025,
      vr: (Math.random() - 0.5) * 0.008,
      scale: 0.65 + Math.random() * 0.65,
    }));

    const sparks: Spark[] = [];

    // Deterministic city towers for Act III
    const towers = [
      { x: 0.04, w: 0.09, h: 0.44 },
      { x: 0.14, w: 0.07, h: 0.58 },
      { x: 0.22, w: 0.11, h: 0.36 },
      { x: 0.36, w: 0.08, h: 0.52 },
      { x: 0.54, w: 0.1, h: 0.48 },
      { x: 0.66, w: 0.08, h: 0.62 },
      { x: 0.77, w: 0.11, h: 0.42 },
      { x: 0.89, w: 0.09, h: 0.54 },
    ];

    const stars = Array.from({ length: 56 }, (_, idx) => ({
      x: ((idx * 137.5) % 100) / 100,
      y: ((idx * 53.7) % 58) / 100,
      r: idx % 5 === 0 ? 1.5 : 0.9,
      phase: idx * 0.9,
    }));

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isNarrow = width < 800;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const computeFilmProgress = (): number => {
      const filmEl = filmContainerRef.current;
      if (!filmEl) return 0;
      const rect = filmEl.getBoundingClientRect();
      const totalScrollable = Math.max(1, filmEl.offsetHeight - window.innerHeight);
      const scrolled = -rect.top;
      return clamp01(scrolled / totalScrollable);
    };

    const drawPaperLantern = (
      x: number,
      y: number,
      tiltRad: number,
      time: number,
      dawnFactor: number
    ) => {
      ctx.save();
      ctx.translate(x, y);

      // 1. Multi-layer volumetric warm light halo
      const breath = 1 + Math.sin(time * 2.6) * 0.045;
      const haloRadius = (isNarrow ? 135 : 210) * breath;
      const haloAlpha = lerp(0.36, 0.22, dawnFactor);
      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, haloRadius);
      halo.addColorStop(0, `rgba(255, 224, 152, ${haloAlpha})`);
      halo.addColorStop(0.35, `rgba(244, 156, 78, ${haloAlpha * 0.5})`);
      halo.addColorStop(1, 'rgba(244, 156, 78, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(tiltRad);

      const scale = isNarrow ? 0.78 : 1.0;
      ctx.scale(scale, scale);

      // 2. Delicate top hanging wire & ring
      ctx.strokeStyle = `rgba(246, 232, 206, ${lerp(0.65, 0.45, dawnFactor)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, -48, 5, 0, Math.PI * 2);
      ctx.stroke();

      // 3. Glowing handmade paper lantern body
      const bodyGrad = ctx.createRadialGradient(0, 2, 4, 0, 0, 44);
      bodyGrad.addColorStop(0, '#FFFDF5');
      bodyGrad.addColorStop(0.45, '#FFD98E');
      bodyGrad.addColorStop(0.85, '#E88F4B');
      bodyGrad.addColorStop(1, '#B85432');

      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, 31, 39, 0, 0, Math.PI * 2);
      ctx.fill();

      // 4. Fine storybook bamboo ribs
      ctx.strokeStyle = 'rgba(72, 34, 22, 0.34)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 38.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, 24, 38, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Horizontal paper creases
      ctx.strokeStyle = 'rgba(72, 34, 22, 0.18)';
      ctx.beginPath();
      ctx.moveTo(-29, -12);
      ctx.quadraticCurveTo(0, -8, 29, -12);
      ctx.moveTo(-29, 12);
      ctx.quadraticCurveTo(0, 16, 29, 12);
      ctx.stroke();

      // 5. Crisp ink outline (storybook warmth)
      ctx.strokeStyle = 'rgba(34, 18, 14, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 31, 39, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 6. Top & bottom wooden caps
      ctx.fillStyle = '#2B1B17';
      ctx.beginPath();
      ctx.roundRect(-15, -43, 30, 8, 3);
      ctx.roundRect(-13, 35, 26, 7, 3);
      ctx.fill();

      // 7. Swaying silk tassel beneath
      const tasselSway = Math.sin(time * 2.1) * 5 - tiltRad * 18;
      ctx.strokeStyle = '#C95B3C';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 42);
      ctx.quadraticCurveTo(tasselSway * 0.5, 56, tasselSway, 72);
      ctx.stroke();

      ctx.strokeStyle = '#E89B54';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 42);
      ctx.quadraticCurveTo(tasselSway * 0.4 + 3, 56, tasselSway + 4, 68);
      ctx.moveTo(0, 42);
      ctx.quadraticCurveTo(tasselSway * 0.4 - 3, 56, tasselSway - 4, 68);
      ctx.stroke();

      ctx.restore();
    };

    const drawFrame = (time: number, p: number) => {
      // Fade canvas cleanly as user enters the Morning Epilogue below the film
      const filmEl = filmContainerRef.current;
      let epilogueFade = 1;
      if (filmEl) {
        const rect = filmEl.getBoundingClientRect();
        if (rect.bottom < window.innerHeight) {
          epilogueFade = clamp01(rect.bottom / (window.innerHeight * 0.85));
        }
      }

      ctx.clearRect(0, 0, width, height);
      if (epilogueFade <= 0.01) return;

      ctx.save();
      ctx.globalAlpha = epilogueFade;

      // 1. Continuous Painterly Sky Backdrop
      const pal = samplePalette(p);
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, pal.top);
      skyGrad.addColorStop(0.54, pal.mid);
      skyGrad.addColorStop(1, pal.bot);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Twinkling Nocturnal Stars (Acts I -> IV, fading at dawn)
      const starAlpha = (1 - smoothstep(0.76, 0.94, p)) * 0.72;
      if (starAlpha > 0.02) {
        for (const s of stars) {
          const twinkle = 0.45 + 0.55 * Math.sin(time * 1.4 + s.phase);
          ctx.fillStyle = `rgba(255, 245, 224, ${(starAlpha * twinkle).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. ACT I: Copper Dusk Rolling Hills & Horizon Sun Glow (p: 0 -> 0.30)
      const duskWeight = 1 - smoothstep(0.14, 0.32, p);
      if (duskWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = epilogueFade * duskWeight;

        // Warm setting sun glow behind hills
        const sunGrad = ctx.createRadialGradient(width * 0.74, height * 0.74, 10, width * 0.74, height * 0.74, width * 0.38);
        sunGrad.addColorStop(0, 'rgba(255, 198, 128, 0.45)');
        sunGrad.addColorStop(0.5, 'rgba(232, 122, 74, 0.16)');
        sunGrad.addColorStop(1, 'rgba(232, 122, 74, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);

        // Distant mountain ridge
        ctx.fillStyle = 'rgba(58, 30, 42, 0.72)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height * 0.74);
        ctx.quadraticCurveTo(width * 0.25, height * 0.62, width * 0.52, height * 0.72);
        ctx.quadraticCurveTo(width * 0.78, height * 0.8, width, height * 0.67);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        // Foreground warm dark silhouette hill
        ctx.fillStyle = 'rgba(28, 17, 26, 0.9)';
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, height * 0.82);
        ctx.quadraticCurveTo(width * 0.34, height * 0.75, width * 0.68, height * 0.85);
        ctx.quadraticCurveTo(width * 0.86, height * 0.9, width, height * 0.8);
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 4. ACT II: The Silent Crossing — Still River & Firefly Constellations (p: 0.15 -> 0.46)
      const riverWeight = bellCurve(p, 0.14, 0.28, 0.46);
      if (riverWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = epilogueFade * riverWeight;

        const waterY = height * 0.7;
        const waterGrad = ctx.createLinearGradient(0, waterY, 0, height);
        waterGrad.addColorStop(0, 'rgba(12, 24, 42, 0.86)');
        waterGrad.addColorStop(1, 'rgba(8, 14, 26, 0.96)');
        ctx.fillStyle = waterGrad;
        ctx.fillRect(0, waterY, width, height - waterY);

        // Gentle lantern reflection ripples on water
        const lan = lanternAnchor(p, width, height, isNarrow);
        for (let r = 0; r < 9; r++) {
          const ry = waterY + 18 + r * 22;
          const rw = Math.max(12, 78 - r * 7 + Math.sin(time * 2 + r) * 8);
          ctx.fillStyle = `rgba(255, 208, 130, ${(0.24 - r * 0.022).toFixed(3)})`;
          ctx.beginPath();
          ctx.roundRect(lan.x - rw / 2, ry, rw, 2.2, 2);
          ctx.fill();
        }

        // Dancing fireflies tracing silent arcs
        for (const f of fireflies) {
          const fx = ((f.x + Math.sin(time * 0.25 * f.speed + f.phase) * 0.04 + 1) % 1) * width;
          const fy = (f.y + Math.cos(time * 0.35 * f.speed + f.phase) * 0.03) * height;
          const glow = 0.45 + 0.55 * Math.sin(time * 2.2 * f.speed + f.phase);
          ctx.fillStyle = `rgba(176, 242, 224, ${(glow * 0.85).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. ACT III: The Rainy Glass City (p: 0.36 -> 0.68)
      const rainWeight = bellCurve(p, 0.36, 0.52, 0.68);
      if (rainWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = epilogueFade * rainWeight;

        // Nocturnal glass towers
        for (let idx = 0; idx < towers.length; idx++) {
          const t = towers[idx];
          const tx = t.x * width;
          const tw = t.w * width;
          const th = t.h * height;
          const ty = height - th;

          ctx.fillStyle = 'rgba(13, 19, 31, 0.88)';
          ctx.fillRect(tx, ty, tw, th);

          // Crisp glass reflection edge
          ctx.strokeStyle = 'rgba(136, 174, 214, 0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(tx, ty, tw, th);

          // A few warm windows blinking gently off during the storm
          const cols = 3;
          const rows = 7;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const seed = idx * 31 + r * 7 + c * 3;
              if (seed % 4 === 0) {
                const flick = Math.sin(time * 0.9 + seed) > -0.2 ? 0.35 : 0.06;
                ctx.fillStyle = `rgba(244, 196, 128, ${flick})`;
                ctx.fillRect(tx + 10 + c * ((tw - 20) / cols), ty + 16 + r * 24, 7, 11);
              }
            }
          }
        }

        // Diagonal rain streaks illuminated warmly near the lantern
        const lan = lanternAnchor(p, width, height, isNarrow);
        ctx.lineCap = 'round';
        const rainCount = isNarrow ? 45 : raindrops.length;
        for (let i = 0; i < rainCount; i++) {
          const drop = raindrops[i];
          if (!prefersReduced) {
            drop.y += drop.speed;
            drop.x -= drop.speed * 0.22;
            if (drop.y > 1.05) {
              drop.y = -0.05;
              drop.x = Math.random() * 1.15;
            }
          }
          const rx = drop.x * width;
          const ry = drop.y * height;
          const dist = Math.hypot(rx - lan.x, ry - lan.y);
          const warmCatch = clamp01(1 - dist / 240);

          ctx.strokeStyle =
            warmCatch > 0.15
              ? `rgba(255, 206, 134, ${(0.22 + warmCatch * 0.45).toFixed(3)})`
              : 'rgba(164, 196, 228, 0.22)';
          ctx.lineWidth = warmCatch > 0.2 ? 1.35 : 0.9;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - drop.len * 0.22, ry + drop.len);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 6. ACT IV: The Amber Poetry Room — Drifting Paper Folios & Warm Lamp Pool (p: 0.58 -> 0.88)
      const roomWeight = bellCurve(p, 0.58, 0.74, 0.88);
      if (roomWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = epilogueFade * roomWeight;

        // Warm interior lamp glow
        const lampGrad = ctx.createRadialGradient(width * 0.28, height * 0.48, 20, width * 0.28, height * 0.48, width * 0.52);
        lampGrad.addColorStop(0, 'rgba(244, 172, 92, 0.24)');
        lampGrad.addColorStop(0.6, 'rgba(176, 98, 42, 0.08)');
        lampGrad.addColorStop(1, 'rgba(176, 98, 42, 0)');
        ctx.fillStyle = lampGrad;
        ctx.fillRect(0, 0, width, height);

        // Gently drifting translucent archival paper folios
        for (const page of folios) {
          if (!prefersReduced) {
            page.x += page.vx;
            page.y += page.vy;
            page.rot += page.vr;
            if (page.y < -0.1) {
              page.y = 1.1;
              page.x = Math.random();
            }
          }
          ctx.save();
          ctx.translate(page.x * width, page.y * height);
          ctx.rotate(page.rot);
          ctx.scale(page.scale, page.scale);
          ctx.fillStyle = 'rgba(250, 238, 218, 0.13)';
          ctx.strokeStyle = 'rgba(255, 224, 178, 0.24)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(-18, -24, 36, 48, 3);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      // 7. ACT V: Sunrise Desk — Soft Morning Rays (p: 0.78 -> 1.0)
      const dawnWeight = smoothstep(0.78, 0.98, p);
      if (dawnWeight > 0.01) {
        ctx.save();
        ctx.globalAlpha = epilogueFade * dawnWeight;
        const sunGrad = ctx.createRadialGradient(width * 0.5, height * 0.24, 14, width * 0.5, height * 0.24, width * 0.55);
        sunGrad.addColorStop(0, 'rgba(255, 245, 218, 0.7)');
        sunGrad.addColorStop(0.45, 'rgba(246, 200, 140, 0.22)');
        sunGrad.addColorStop(1, 'rgba(250, 244, 232, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // 8. Living Paper Lantern Protagonist + Trailing Ember Sparks + Companion Firefly
      const anchor = lanternAnchor(p, width, height, isNarrow);
      const bobY = prefersReduced ? 0 : Math.sin(time * 1.65) * 9;
      const bobX = prefersReduced ? 0 : Math.cos(time * 0.9) * 5;
      const lx = anchor.x + bobX;
      const ly = anchor.y + bobY;

      // Pendulum tilt driven by horizontal velocity
      const velX = lx - prevLanternX;
      prevLanternX = lx;
      const tilt = Math.max(-0.22, Math.min(0.22, -velX * 0.015 + Math.sin(time * 1.1) * 0.035));

      // Spawn tiny warm ember sparks trailing behind the lantern
      if (!prefersReduced && Math.random() < 0.22 && sparks.length < 24) {
        sparks.push({
          x: lx + (Math.random() - 0.5) * 18,
          y: ly + 18 + Math.random() * 14,
          vx: (Math.random() - 0.5) * 0.35 - velX * 0.08,
          vy: -0.25 - Math.random() * 0.45,
          life: 1,
        });
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.015;
        if (sp.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 220, 146, ${(sp.life * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.6 * sp.life + 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      drawPaperLantern(lx, ly, tilt, time, dawnWeight);

      // Companion firefly orbiting gently near the lantern (leaning softly toward pointer on desktop)
      if (!prefersReduced) {
        const orbitX = lx + Math.cos(time * 1.7) * 56 + (pointerX - lx) * 0.035;
        const orbitY = ly + Math.sin(time * 2.1) * 32 + (pointerY - ly) * 0.035;
        const ffGlow = ctx.createRadialGradient(orbitX, orbitY, 0.5, orbitX, orbitY, 14);
        ffGlow.addColorStop(0, 'rgba(255, 250, 224, 0.95)');
        ffGlow.addColorStop(0.4, 'rgba(255, 212, 128, 0.45)');
        ffGlow.addColorStop(1, 'rgba(255, 212, 128, 0)');
        ctx.fillStyle = ffGlow;
        ctx.beginPath();
        ctx.arc(orbitX, orbitY, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onVisibility = () => {
      isPaused = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    if (prefersReduced) {
      const renderStatic = () => drawFrame(0, computeFilmProgress());
      renderStatic();
      window.addEventListener('scroll', renderStatic, { passive: true });
      return () => {
        window.removeEventListener('scroll', renderStatic);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('pointermove', onPointerMove);
      };
    }

    let start = performance.now();
    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (isPaused) return;

      const time = (now - start) / 1000;
      targetP = computeFilmProgress();
      smoothP += (targetP - smoothP) * 0.1;

      drawFrame(time, smoothP);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [filmContainerRef]);

  return <canvas ref={canvasRef} className="storybook-canvas" aria-hidden="true" />;
}
