import React, { useEffect, useRef } from 'react';
import heroLagoonImg from '../assets/images/hero_lagoon_title_1798319770460.jpg';

interface LagoonFish {
  // Normalized artwork-space coordinates inside the painted open lagoon!
  u: number;
  v: number;
  vu: number;
  vv: number;
  size: number;
  species: 'clown' | 'tang' | 'gold' | 'teal';
  phase: number;
  depth: number; // 0 = very deep/faint, 1 = nearer surface (still UNDER water!)
  leaping: boolean;
  leapBaseV: number;
}

interface FallRibbon {
  lane: 0 | 1 | 2;
  t: number; // 0..1 progress down the exact painted waterfall stream
  offset: number; // -0.5..0.5 across stream width
  speed: number;
  len: number;
  width: number;
  alpha: number;
}

interface MistPlume {
  u: number;
  v: number;
  vu: number;
  vv: number;
  r: number;
  life: number;
  maxLife: number;
}

interface WaterSparkle {
  u: number;
  v: number;
  vu: number;
  w: number;
  phase: number;
  speed: number;
}

interface SplashDrop {
  u: number;
  v: number;
  vu: number;
  vv: number;
  life: number;
  maxLife: number;
  size: number;
}

interface RippleRing {
  u: number;
  v: number;
  ru: number;
  life: number;
  maxLife: number;
}

interface Bird {
  x: number;
  y: number;
  speed: number;
  phase: number;
  scale: number;
}

// Exact normalized coordinates measured directly from hero_lagoon_title_1798319770460.jpg
const WATERFALL_PATHS = [
  // 0: Upper right cliff waterfall -> upper pool splash basin
  { x0: 0.886, y0: 0.082, x1: 0.858, y1: 0.285, halfW: 0.015 },
  // 1: Main wide lower waterfall -> lagoon splash basin
  { x0: 0.708, y0: 0.348, x1: 0.672, y1: 0.752, halfW: 0.022 },
  // 2: Right secondary lower waterfall
  { x0: 0.788, y0: 0.382, x1: 0.768, y1: 0.575, halfW: 0.012 },
];

// Open painted turquoise lagoon polygon (excludes left brown cliff, pier deck, and right jungle)
const LAGOON_WATER_POLY: Array<[number, number]> = [
  [0.105, 0.654],
  [0.495, 0.654],
  [0.48, 0.695],
  [0.39, 0.735],
  [0.46, 0.76],
  [0.54, 0.785],
  [0.64, 0.79],
  [0.695, 0.765],
  [0.725, 0.8],
  [0.525, 0.805],
  [0.52, 0.875],
  [0.675, 0.875],
  [0.66, 0.999],
  [0.08, 0.999],
  [0.14, 0.88],
  [0.135, 0.78],
];

export const TitleBackdropCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; tx: number; ty: number }>({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
  });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerRef.current.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = new Image();
    bg.src = heroLagoonImg;

    let width = canvas.parentElement?.clientWidth || window.innerWidth;
    let height = canvas.parentElement?.clientHeight || window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = Math.max(1, canvas.parentElement?.clientWidth || window.innerWidth);
      height = Math.max(1, canvas.parentElement?.clientHeight || window.innerHeight);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', resize);

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Seed waterfall ribbons strictly inside the 3 exact painted streams
    const ribbons: FallRibbon[] = Array.from({ length: 120 }, (_, i) => {
      const lane: 0 | 1 | 2 = i < 36 ? 0 : i < 96 ? 1 : 2;
      return {
        lane,
        t: Math.random(),
        offset: (Math.random() - 0.5) * 1.9,
        speed: lane === 1 ? 0.65 + Math.random() * 0.55 : 0.78 + Math.random() * 0.5,
        len: 0.1 + Math.random() * 0.16,
        width: lane === 1 ? 2.2 + Math.random() * 2.5 : 1.5 + Math.random() * 1.8,
        alpha: 0.25 + Math.random() * 0.5,
      };
    });

    const mist: MistPlume[] = [];
    const splashes: SplashDrop[] = [];
    const ripples: RippleRing[] = [];

    // Underwater fish swim strictly inside the open left-center lagoon (never over cliffs or pier!)
    const fishSchool: LagoonFish[] = Array.from({ length: 11 }, (_, i) => {
      const speciesList: LagoonFish['species'][] = ['clown', 'tang', 'gold', 'teal'];
      const depth = i < 4 ? 0.25 : i < 8 ? 0.55 : 0.85;
      const v = 0.72 + (i % 5) * 0.048 + Math.random() * 0.015;
      const dir = i % 2 === 0 ? 1 : -1;
      return {
        u: 0.18 + Math.random() * 0.28,
        v,
        vu: dir * (0.018 + Math.random() * 0.022) * (0.55 + depth * 0.55),
        vv: 0,
        size: (0.0085 + Math.random() * 0.004) * (0.68 + depth * 0.45),
        species: speciesList[i % speciesList.length],
        phase: Math.random() * Math.PI * 2,
        depth,
        leaping: false,
        leapBaseV: v,
      };
    });

    // Shimmering animated water surface glints & flowing current streaks strictly in open water
    const sparkles: WaterSparkle[] = Array.from({ length: 42 }, (_, i) => {
      const v = 0.662 + Math.pow(i / 42, 0.9) * 0.31;
      const depthT = (v - 0.654) / 0.346;
      return {
        u: 0.12 + Math.random() * (0.36 + depthT * 0.18),
        v,
        vu: 0.008 + depthT * 0.024,
        w: 0.012 + depthT * 0.036,
        phase: Math.random() * Math.PI * 2,
        speed: 2.2 + Math.random() * 2.8,
      };
    });

    const birds: Bird[] = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.09 + Math.random() * 0.18),
      speed: 18 + Math.random() * 20,
      phase: i * 1.3,
      scale: 0.52 + Math.random() * 0.42,
    }));

    const computeArtFrame = (t: number, px: number, py: number) => {
      if (!bg.complete || bg.naturalWidth === 0) {
        return { ox: 0, oy: 0, drawW: width, drawH: height, isPortrait: width < height };
      }
      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = width / height;
      const isPortrait = viewAspect < imgAspect * 0.78;

      if (isPortrait) {
        // Fit the entire scenic island + waterfalls horizontally without cutting off sides
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.52);
        skyGrad.addColorStop(0, '#2ea4c8');
        skyGrad.addColorStop(0.55, '#6ccbe0');
        skyGrad.addColorStop(1, '#b8f0f7');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        const deepGrad = ctx.createLinearGradient(0, height * 0.48, 0, height);
        deepGrad.addColorStop(0, '#1393b0');
        deepGrad.addColorStop(0.55, '#075266');
        deepGrad.addColorStop(1, '#03202a');
        ctx.fillStyle = deepGrad;
        ctx.fillRect(0, height * 0.48, width, height * 0.52);

        const fitScale = (width / bg.naturalWidth) * (1.03 + Math.sin(t * 0.16) * 0.008);
        const drawW = bg.naturalWidth * fitScale;
        const drawH = bg.naturalHeight * fitScale;
        let ox = (width - drawW) * 0.5 - px * 6;
        ox = Math.max(width - drawW, Math.min(0, ox));
        const oy = height * 0.46 - drawH * 0.5 - py * 4;
        ctx.drawImage(bg, ox, oy, drawW, drawH);

        // Soft seamless sky feather above the painting
        if (oy > 0) {
          const topFade = ctx.createLinearGradient(0, oy - 2, 0, oy + drawH * 0.16);
          topFade.addColorStop(0, 'rgba(130, 218, 234, 1)');
          topFade.addColorStop(1, 'rgba(130, 218, 234, 0)');
          ctx.fillStyle = topFade;
          ctx.fillRect(0, oy - 2, width, drawH * 0.16 + 2);
        }

        // Soft seamless ocean feather below the painting into deep flowing water
        const imgBot = oy + drawH;
        const botFade = ctx.createLinearGradient(0, imgBot - drawH * 0.14, 0, imgBot + 6);
        botFade.addColorStop(0, 'rgba(16, 134, 160, 0)');
        botFade.addColorStop(1, '#1086a0');
        ctx.fillStyle = botFade;
        ctx.fillRect(0, imgBot - drawH * 0.14, width, drawH * 0.14 + 6);

        return { ox, oy, drawW, drawH, isPortrait: true };
      } else {
        const zoom = 1.03 + Math.sin(t * 0.16) * 0.008;
        const scale = Math.max(width / bg.naturalWidth, height / bg.naturalHeight) * zoom;
        const drawW = bg.naturalWidth * scale;
        const drawH = bg.naturalHeight * scale;
        const ox = Math.max(width - drawW, Math.min(0, (width - drawW) * 0.5 - px * 10));
        const oy = Math.max(height - drawH, Math.min(0, (height - drawH) * 0.45 - py * 8));
        ctx.drawImage(bg, ox, oy, drawW, drawH);
        return { ox, oy, drawW, drawH, isPortrait: false };
      }
    };

    const traceLagoonClip = (ox: number, oy: number, drawW: number, drawH: number) => {
      ctx.beginPath();
      LAGOON_WATER_POLY.forEach(([u, v], idx) => {
        const x = ox + u * drawW;
        const y = oy + v * drawH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    };

    const drawSubmergedFish = (
      f: LagoonFish,
      t: number,
      ox: number,
      oy: number,
      drawW: number,
      drawH: number
    ) => {
      const fx = ox + f.u * drawW;
      const fy = oy + f.v * drawH;
      const s = f.size * drawW;
      const facing = f.vu >= 0 ? 1 : -1;
      const pitch = f.leaping ? Math.max(-0.75, Math.min(0.75, f.vv * 2.2 * facing)) : Math.sin(t * 2 + f.phase) * 0.08;
      const wag = Math.sin(t * (f.depth < 0.4 ? 8 : 12) + f.phase) * s * 0.34;

      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(pitch);
      ctx.scale(facing, 1);

      // True depth-based underwater absorption — far fish fade softly into turquoise depth!
      ctx.globalAlpha = f.leaping ? 0.94 : 0.28 + f.depth * 0.4;

      const palette =
        f.species === 'gold'
          ? { top: '#fef08a', mid: '#d9b526', deep: '#7a5d0e', stripe: '#e0f2fe' }
          : f.species === 'tang'
            ? { top: '#7dd3fc', mid: '#1e66b8', deep: '#0c3568', stripe: '#facc15' }
            : f.species === 'teal'
              ? { top: '#99f6e4', mid: '#0e8ea8', deep: '#084c61', stripe: '#ccfbf1' }
              : { top: '#fdba74', mid: '#d96a2a', deep: '#6d2d0c', stripe: '#e0f2fe' };

      // Soft bottom shadow sitting on the sandy lagoon bed below submerged fish
      if (!f.leaping) {
        ctx.fillStyle = 'rgba(4, 38, 52, 0.24)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.1, s * 0.72, s * 0.85, s * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tail fin
      ctx.fillStyle = palette.deep;
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.45 + wag * 0.5, -s * 1.5, -s * 0.68 + wag);
      ctx.quadraticCurveTo(-s * 1.25, wag * 0.35, -s * 1.5, s * 0.68 + wag);
      ctx.quadraticCurveTo(-s * 1.15, s * 0.45 + wag * 0.5, -s * 0.7, 0);
      ctx.fill();

      // Volumetric body
      const grad = ctx.createRadialGradient(s * 0.14, -s * 0.24, s * 0.1, 0, 0, s * 1.1);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle markings
      if (f.species === 'clown') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.ellipse(-s * 0.08, 0, s * 0.14, s * 0.55, 0.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Water absorption veil right OVER the submerged fish body so it looks genuinely UNDERWATER!
      if (!f.leaping) {
        const absorb = 0.62 - f.depth * 0.34;
        ctx.fillStyle = `rgba(18, 178, 206, ${absorb})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shimmering sunlight caustic line dancing across the fish's back
      const caustic = 0.2 + (Math.sin(t * 5.2 + f.phase) + 1) * 0.16;
      ctx.fillStyle = `rgba(224, 253, 255, ${caustic})`;
      ctx.beginPath();
      ctx.ellipse(s * 0.08, -s * 0.22, s * 0.42, s * 0.11, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Tiny crisp eye
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(s * 0.44, -s * 0.12, s * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.48, -s * 0.12, s * 0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!reducedMotion) elapsed += dt;

      const p = pointerRef.current;
      p.x += (p.tx - p.x) * Math.min(1, dt * 4);
      p.y += (p.ty - p.y) * Math.min(1, dt * 4);

      const { ox, oy, drawW, drawH, isPortrait } = computeArtFrame(elapsed, p.x, p.y);

      // 1. Subtle animated golden sunbeams drifting from upper-left sky
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const sway = Math.sin(elapsed * 0.25 + i * 1.5) * 32;
        const rx = ox + drawW * (0.14 + i * 0.18) + sway;
        const rw = drawW * 0.07;
        const rayGrad = ctx.createLinearGradient(rx, oy, rx + 70, oy + drawH * 0.8);
        rayGrad.addColorStop(0, 'rgba(255, 250, 220, 0.16)');
        rayGrad.addColorStop(0.55, 'rgba(186, 248, 255, 0.07)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.3, oy);
        ctx.lineTo(rx + rw * 0.7, oy);
        ctx.lineTo(rx + rw * 2.2 + 60, oy + drawH * 0.82);
        ctx.lineTo(rx - rw * 0.1 + 40, oy + drawH * 0.82);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Soaring tropical seabirds
      for (const b of birds) {
        if (!reducedMotion) {
          b.x += b.speed * dt;
          if (b.x > width + 36) b.x = -36;
        }
        const by = b.y + Math.sin(elapsed * 1.5 + b.phase) * 6;
        const flap = Math.sin(elapsed * 5 + b.phase) * 5.5 * b.scale;
        ctx.save();
        ctx.translate(b.x, by);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = Math.max(1.1, 1.7 * b.scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12 * b.scale, flap);
        ctx.quadraticCurveTo(-5 * b.scale, -4.5 * b.scale, 0, 0);
        ctx.quadraticCurveTo(5 * b.scale, -4.5 * b.scale, 12 * b.scale, flap);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Embedded animated waterfalls flowing EXACTLY inside the 3 painted streams
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const r of ribbons) {
        const path = WATERFALL_PATHS[r.lane];
        if (!reducedMotion) {
          r.t += r.speed * dt;
          if (r.t > 1) {
            r.t -= 1;
            if (r.lane < 2 && Math.random() < 0.34 && mist.length < 48) {
              mist.push({
                u: path.x1 + (Math.random() - 0.5) * path.halfW * 2.2,
                v: path.y1,
                vu: (Math.random() - 0.5) * 0.015,
                vv: -0.014 - Math.random() * 0.018,
                r: (0.01 + Math.random() * 0.016) * drawW,
                life: 0.9 + Math.random() * 0.8,
                maxLife: 1.7,
              });
            }
          }
        }
        const t0 = r.t;
        const t1 = Math.min(1, r.t + r.len);
        const u0 = path.x0 + (path.x1 - path.x0) * t0 + r.offset * path.halfW;
        const v0 = path.y0 + (path.y1 - path.y0) * t0;
        const u1 = path.x0 + (path.x1 - path.x0) * t1 + r.offset * path.halfW;
        const v1 = path.y0 + (path.y1 - path.y0) * t1;

        const x0 = ox + u0 * drawW;
        const y0 = oy + v0 * drawH;
        const x1 = ox + u1 * drawW;
        const y1 = oy + v1 * drawH;

        const sg = ctx.createLinearGradient(x0, y0, x1, y1);
        sg.addColorStop(0, 'rgba(224, 252, 255, 0)');
        sg.addColorStop(0.5, `rgba(224, 254, 255, ${r.alpha})`);
        sg.addColorStop(1, 'rgba(125, 232, 250, 0)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = r.width;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();

      // Embedded splash mist plumes right at the painted pool basins
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life -= dt;
        m.u += m.vu * dt;
        m.v += m.vv * dt;
        m.r += dt * 10;
        if (m.life <= 0) {
          mist.splice(i, 1);
          continue;
        }
        const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.28;
        const mx = ox + m.u * drawW;
        const my = oy + m.v * drawH;
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r);
        mg.addColorStop(0, `rgba(240, 253, 255, ${a})`);
        mg.addColorStop(1, 'rgba(240, 253, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. UPPER pool animated shimmering ripples (exact painted upper pool basin)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 8; i++) {
        const u = 0.72 + ((i * 0.024 + elapsed * 0.015) % 0.16);
        const v = 0.28 + (i % 3) * 0.022;
        const pulse = (Math.sin(elapsed * 3.4 + i * 1.4) + 1) * 0.5;
        ctx.fillStyle = `rgba(224, 252, 255, ${0.14 + pulse * 0.28})`;
        ctx.beginPath();
        ctx.ellipse(ox + u * drawW, oy + v * drawH, (8 + pulse * 10) * (drawW / 1000), 1.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Update underwater fish & splashes inside the painted open lagoon
      for (const f of fishSchool) {
        if (reducedMotion) continue;
        f.u += f.vu * dt;
        if (f.leaping) {
          f.vv += 0.92 * dt;
          f.v += f.vv * dt;
          if (f.v >= f.leapBaseV && f.vv > 0) {
            f.leaping = false;
            f.vv = 0;
            f.v = f.leapBaseV;
            ripples.push({ u: f.u, v: f.leapBaseV, ru: 0.008, life: 0.85, maxLife: 0.85 });
            for (let k = 0; k < 6; k++) {
              splashes.push({
                u: f.u,
                v: f.leapBaseV,
                vu: (Math.random() - 0.5) * 0.07,
                vv: -0.09 - Math.random() * 0.09,
                life: 0.45,
                maxLife: 0.45,
                size: 1.5 + Math.random() * 2.2,
              });
            }
          }
        } else {
          f.v = f.leapBaseV + Math.sin(elapsed * 1.9 + f.phase) * 0.011;
          // Bounce gently inside open left-center lagoon water (keeps clear of pier & cliff!)
          if (f.u < 0.16) {
            f.u = 0.16;
            f.vu = Math.abs(f.vu);
          } else if (f.u > 0.47) {
            f.u = 0.47;
            f.vu = -Math.abs(f.vu);
          }
          // Subtle occasional leap in open lagoon center
          if (f.depth > 0.7 && f.u > 0.22 && f.u < 0.42 && Math.random() < 0.0022) {
            f.leaping = true;
            f.vv = -0.34;
            ripples.push({ u: f.u, v: f.leapBaseV, ru: 0.006, life: 0.75, maxLife: 0.75 });
          }
        }
      }

      // 5. EMBEDDED OPEN LAGOON WATER: fish, ripples, & sparkles clipped strictly INSIDE the painted water!
      ctx.save();
      traceLagoonClip(ox, oy, drawW, drawH);
      ctx.clip();

      // Sort back-to-front so deep faint fish swim behind nearer fish
      const sorted = [...fishSchool].sort((a, b) => a.depth - b.depth);
      for (const f of sorted) {
        if (!f.leaping) drawSubmergedFish(f, elapsed, ox, oy, drawW, drawH);
      }

      // Translucent shimmering water-surface film flowing across all submerged fish!
      ctx.globalCompositeOperation = 'screen';
      for (const sp of sparkles) {
        if (!reducedMotion) {
          sp.u += sp.vu * dt;
          if (sp.u > 0.65) sp.u = 0.12;
        }
        const pulse = (Math.sin(elapsed * sp.speed + sp.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(215, 253, 255, ${0.12 + pulse * 0.34})`;
        ctx.beginPath();
        ctx.ellipse(
          ox + sp.u * drawW,
          oy + sp.v * drawH,
          sp.w * drawW * (0.65 + pulse * 0.55),
          1.4 + pulse * 1.4,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Ripple rings on water surface where waterfall splashes & fish breach
      ctx.globalCompositeOperation = 'source-over';
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life -= dt;
        r.ru += dt * 0.045;
        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        const a = (r.life / r.maxLife) * 0.65;
        ctx.strokeStyle = `rgba(230, 253, 255, ${a})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(ox + r.u * drawW, oy + r.v * drawH, r.ru * drawW, r.ru * drawW * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Portrait-only extended deep ocean below painting with subtle flowing currents
      if (isPortrait) {
        const extTop = oy + drawH - 8;
        if (extTop < height) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          for (let i = 0; i < 18; i++) {
            const ry = extTop + 14 + (i / 18) * (height - extTop);
            const rx = ((i * 89 + elapsed * (18 + (i % 4) * 10)) % (width + 120)) - 60;
            const pulse = (Math.sin(elapsed * 2.8 + i) + 1) * 0.5;
            ctx.fillStyle = `rgba(186, 248, 255, ${0.08 + pulse * 0.16})`;
            ctx.beginPath();
            ctx.ellipse(rx, ry, 24 + pulse * 26, 2, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      // 7. Rare leaping fish breaking gracefully above the lagoon surface + splash crown
      for (const f of fishSchool) {
        if (f.leaping) drawSubmergedFish(f, elapsed, ox, oy, drawW, drawH);
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.life -= dt;
        s.vv += 0.85 * dt;
        s.u += s.vu * dt;
        s.v += s.vv * dt;
        if (s.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(235, 253, 255, ${(s.life / s.maxLife) * 0.9})`;
        ctx.beginPath();
        ctx.arc(ox + s.u * drawW, oy + s.v * drawH, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle soft edge fade strictly beneath top bar & bottom dock so artwork shines at full vibrancy
      const botFade = ctx.createLinearGradient(0, height * 0.68, 0, height);
      botFade.addColorStop(0, 'rgba(3, 22, 28, 0)');
      botFade.addColorStop(0.55, 'rgba(3, 22, 28, 0.28)');
      botFade.addColorStop(1, 'rgba(3, 18, 24, 0.72)');
      ctx.fillStyle = botFade;
      ctx.fillRect(0, height * 0.68, width, height * 0.32);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
