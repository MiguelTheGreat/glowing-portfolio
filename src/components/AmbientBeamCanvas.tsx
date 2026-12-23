import { useEffect, useRef } from 'react';

interface Mote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

function spectrumColor(progress: number): [number, number, number] {
  // 380nm cool slate-violet -> 510nm cyan-teal -> 560nm pearl-violet -> 610nm warm amber -> 700nm gold-dawn
  if (progress < 0.25) {
    const t = progress / 0.25;
    return [
      Math.round(108 + (88 - 108) * t),
      Math.round(118 + (166 - 118) * t),
      Math.round(168 + (214 - 168) * t),
    ];
  }
  if (progress < 0.5) {
    const t = (progress - 0.25) / 0.25;
    return [
      Math.round(88 + (148 - 88) * t),
      Math.round(166 + (206 - 166) * t),
      Math.round(214 + (204 - 214) * t),
    ];
  }
  if (progress < 0.78) {
    const t = (progress - 0.5) / 0.28;
    return [
      Math.round(148 + (232 - 148) * t),
      Math.round(206 + (168 - 206) * t),
      Math.round(204 + (90 - 204) * t),
    ];
  }
  const t = (progress - 0.78) / 0.22;
  return [
    Math.round(232 + (212 - 232) * t),
    Math.round(168 + (146 - 168) * t),
    Math.round(90 + (72 - 90) * t),
  ];
}

export function AmbientBeamCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isPaused = document.hidden;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isNarrow = width < 800;

    const createMotes = (count: number): Mote[] =>
      Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 1.8,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.08 - Math.random() * 0.18,
        alpha: 0.12 + Math.random() * 0.24,
        phase: Math.random() * Math.PI * 2,
      }));

    let motes = createMotes(isNarrow ? 12 : 28);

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
      motes = createMotes(isNarrow ? 12 : 28);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onVisibility = () => {
      isPaused = document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibility);

    let tick = 0;
    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (isPaused) return;

      tick += 0.012;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const [r, g, b] = spectrumColor(progress);

      ctx.clearRect(0, 0, width, height);

      // Subtle continuous optical beam aura during dark & warm story bands
      const beamVisibility =
        progress < 0.08
          ? progress / 0.08
          : progress > 0.86
            ? Math.max(0, (1 - progress) / 0.14)
            : 1;

      if (beamVisibility > 0.01) {
        const cx = isNarrow ? width * 0.5 : width * 0.31;
        const grad = ctx.createRadialGradient(cx, height * 0.48, 8, cx, height * 0.48, Math.min(width, height) * 0.42);
        grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${(0.11 * beamVisibility).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, ${(0.035 * beamVisibility).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Drifting caustic dust motes
        for (const m of motes) {
          m.x += m.vx + Math.sin(tick + m.phase) * 0.09;
          m.y += m.vy;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;

          const shimmer = 0.65 + 0.35 * Math.sin(tick * 1.4 + m.phase);
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(m.alpha * shimmer * beamVisibility).toFixed(3)})`;
          ctx.fill();
        }
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="ambient-beam-canvas" aria-hidden="true" />;
}
