import React, { useEffect, useRef } from 'react';
import heroLagoonImg from '../assets/images/hero_lagoon_title_1798319770460.jpg';

interface AmbientFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  species: 'clown' | 'tang' | 'gold' | 'puffer';
  phase: number;
  depth: number; // 0.45..1.15 -> separates far/mid/near underwater planes!
  plane: 0 | 1 | 2;
  leaping: boolean;
}

interface MistPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface FallDrop {
  lane: number;
  x: number;
  y: number;
  vy: number;
  len: number;
  alpha: number;
}

interface Bird {
  x: number;
  y: number;
  speed: number;
  phase: number;
  scale: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

interface RippleRing {
  x: number;
  y: number;
  rx: number;
  life: number;
  maxLife: number;
}

interface Bubble {
  x: number;
  y: number;
  vy: number;
  r: number;
  wobble: number;
}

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
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      pointerRef.current.tx = nx;
      pointerRef.current.ty = ny;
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
    const fishScaleBase = () => Math.max(0.65, Math.min(1.08, Math.min(width, height) / 680));

    // Seed 3 distinct underwater depth planes so fish genuinely blend beneath/between waves
    const fishSchool: AmbientFish[] = Array.from({ length: 18 }, (_, i) => {
      const speciesList: AmbientFish['species'][] = ['clown', 'tang', 'gold', 'puffer'];
      const plane: 0 | 1 | 2 = i < 6 ? 0 : i < 13 ? 1 : 2;
      const depth = plane === 0 ? 0.5 : plane === 1 ? 0.78 : 1.04;
      const dir = i % 2 === 0 ? 1 : -1;
      return {
        x: Math.random() * width,
        y: height * (plane === 0 ? 0.64 : plane === 1 ? 0.7 : 0.76) + Math.random() * 28,
        vx: dir * (26 + Math.random() * 44) * depth,
        vy: 0,
        size: (7.5 + Math.random() * 6.5) * depth * fishScaleBase(),
        species: speciesList[i % speciesList.length],
        phase: Math.random() * Math.PI * 2,
        depth,
        plane,
        leaping: false,
      };
    });

    const falls: FallDrop[] = Array.from({ length: 115 }, (_, i) => ({
      lane: i % 3,
      x: (Math.random() - 0.5) * 0.05,
      y: Math.random(),
      vy: 0.48 + Math.random() * 0.58,
      len: 14 + Math.random() * 34,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const mist: MistPuff[] = [];
    const splashes: SplashDrop[] = [];
    const ripples: RippleRing[] = [];
    const bubbles: Bubble[] = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: height * (0.66 + Math.random() * 0.34),
      vy: 16 + Math.random() * 34,
      r: 1.8 + Math.random() * 4.5,
      wobble: Math.random() * Math.PI * 2,
    }));

    const birds: Bird[] = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.08 + Math.random() * 0.2),
      speed: 18 + Math.random() * 24,
      phase: i * 1.1,
      scale: 0.5 + Math.random() * 0.55,
    }));

    const motes: Mote[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.8,
      vx: 6 + Math.random() * 12,
      vy: -5 - Math.random() * 8,
      r: 1.4 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawBgScenic = (t: number, px: number, py: number) => {
      if (!bg.complete || bg.naturalWidth === 0) {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, '#0ea5e9');
        g.addColorStop(0.55, '#0891b2');
        g.addColorStop(1, '#04232a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        return { ox: 0, oy: 0, drawW: width, drawH: height, waterLine: height * 0.64 };
      }

      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = width / height;
      const zoom = 1.03 + Math.sin(t * 0.18) * 0.012;

      let drawW: number;
      let drawH: number;
      let ox: number;
      let oy: number;

      if (viewAspect < imgAspect * 0.78) {
        // Portrait mobile: keep the FULL painted island + waterfalls in view
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.56);
        skyGrad.addColorStop(0, '#187ca8');
        skyGrad.addColorStop(0.45, '#52b8d4');
        skyGrad.addColorStop(1, '#a6e5f2');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        const deepGrad = ctx.createLinearGradient(0, height * 0.42, 0, height);
        deepGrad.addColorStop(0, '#0d7e9e');
        deepGrad.addColorStop(0.5, '#064659');
        deepGrad.addColorStop(1, '#031e26');
        ctx.fillStyle = deepGrad;
        ctx.fillRect(0, height * 0.42, width, height * 0.58);

        const fitScale = (width / bg.naturalWidth) * (1.06 + Math.sin(t * 0.18) * 0.01);
        drawW = bg.naturalWidth * fitScale;
        drawH = bg.naturalHeight * fitScale;

        ox = (width - drawW) * 0.5 - px * 8 + Math.sin(t * 0.22) * 4;
        ox = Math.max(width - drawW, Math.min(0, ox));
        oy = height * 0.41 - drawH * 0.5 - py * 5 + Math.cos(t * 0.16) * 3;

        ctx.drawImage(bg, ox, oy, drawW, drawH);

        if (oy > 0) {
          const topFade = ctx.createLinearGradient(0, oy - 2, 0, oy + drawH * 0.18);
          topFade.addColorStop(0, 'rgba(104, 200, 224, 1)');
          topFade.addColorStop(1, 'rgba(104, 200, 224, 0)');
          ctx.fillStyle = topFade;
          ctx.fillRect(0, oy - 2, width, drawH * 0.18 + 2);
        }

        const imgBottom = oy + drawH;
        const botFade = ctx.createLinearGradient(0, imgBottom - drawH * 0.22, 0, imgBottom + 4);
        botFade.addColorStop(0, 'rgba(10, 116, 146, 0)');
        botFade.addColorStop(1, '#0b718f');
        ctx.fillStyle = botFade;
        ctx.fillRect(0, imgBottom - drawH * 0.22, width, drawH * 0.22 + 4);
      } else {
        const scale = Math.max(width / bg.naturalWidth, height / bg.naturalHeight) * zoom;
        drawW = bg.naturalWidth * scale;
        drawH = bg.naturalHeight * scale;
        const portraitBlend = Math.max(0, Math.min(1, (imgAspect - viewAspect) / 0.7));
        const focusX = 0.52 + portraitBlend * 0.12;
        ox = width * 0.5 - drawW * focusX - px * 14 + Math.sin(t * 0.22) * 6;
        ox = Math.max(width - drawW, Math.min(0, ox));
        oy = (height - drawH) * 0.44 - py * 10 + Math.cos(t * 0.16) * 4;
        oy = Math.max(height - drawH, Math.min(0, oy));
        ctx.drawImage(bg, ox, oy, drawW, drawH);
      }

      const rawWater = oy + drawH * 0.74;
      const waterLine = Math.max(height * 0.56, Math.min(height * 0.74, rawWater));
      return { ox, oy, drawW, drawH, waterLine };
    };

    const drawFishBlended = (f: AmbientFish, t: number, waterLine: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      const facing = f.vx >= 0 ? 1 : -1;
      const pitch = Math.max(-0.8, Math.min(0.8, f.vy * 0.0022 * facing));
      ctx.rotate(pitch);
      ctx.scale(facing, 1);

      const s = f.size;
      const wag = Math.sin(t * (f.plane === 0 ? 9 : 13) + f.phase) * s * 0.3;
      const submerged = f.y > waterLine;

      // Depth-based translucency so far fish look genuinely submerged in deep lagoon water!
      ctx.globalAlpha = f.leaping ? 0.96 : f.plane === 0 ? 0.46 : f.plane === 1 ? 0.68 : 0.86;

      // Natural muted underwater palettes blended with ambient turquoise light
      const palette =
        f.species === 'gold'
          ? { top: '#fef08a', mid: '#e0b828', deep: '#8f6b12', stripe: '#fffbeb' }
          : f.species === 'tang'
            ? { top: '#93c5fd', mid: '#1e64c8', deep: '#0f2f6a', stripe: '#facc15' }
            : f.species === 'puffer'
              ? { top: '#f9a8d4', mid: '#c84b86', deep: '#6b1d45', stripe: '#fdf2f8' }
              : { top: '#fdba74', mid: '#dc6b28', deep: '#7c2d12', stripe: '#e0f2fe' };

      // Underwater drop shadow when near surface
      if (submerged) {
        ctx.fillStyle = 'rgba(2, 26, 38, 0.25)';
        ctx.beginPath();
        ctx.ellipse(-2, s * 0.48, s * 0.9, s * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Tail fin
      ctx.fillStyle = palette.deep;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.45 + wag * 0.5, -s * 1.55, -s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.32, wag * 0.4, -s * 1.55, s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.15, s * 0.45 + wag * 0.5, -s * 0.72, 0);
      ctx.fill();

      // Dorsal fin
      ctx.fillStyle = palette.mid;
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, -s * 0.58);
      ctx.quadraticCurveTo(0, -s * 1.04, s * 0.38, -s * 0.54);
      ctx.closePath();
      ctx.fill();

      // Volumetric 3D shaded body
      const grad = ctx.createRadialGradient(s * 0.15, -s * 0.28, s * 0.12, 0, 0, s * 1.15);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      if (f.species === 'clown') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.ellipse(-s * 0.08, 0, s * 0.16, s * 0.62, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'tang') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.arc(-s * 0.55, 0, s * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      // Aquatic turquoise tint wash over submerged fish so they truly belong inside the water
      if (submerged) {
        ctx.fillStyle = f.plane === 0 ? 'rgba(14, 148, 178, 0.45)' : 'rgba(14, 148, 178, 0.22)';
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.66, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle caustic shimmer across dorsal side
      const shimmer = 0.22 + (Math.sin(t * 5 + f.phase) + 1) * 0.16;
      ctx.fillStyle = `rgba(224, 252, 255, ${shimmer})`;
      ctx.beginPath();
      ctx.ellipse(s * 0.08, -s * 0.28, s * 0.44, s * 0.12, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Side pectoral fin
      ctx.save();
      ctx.translate(-s * 0.02, s * 0.15);
      ctx.rotate(Math.sin(t * 15 + f.phase) * 0.42);
      ctx.fillStyle = 'rgba(224, 252, 255, 0.52)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, s * 0.1, s * 0.25, s * 0.12, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Eye
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(s * 0.45, -s * 0.15, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.5, -s * 0.15, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.54, -s * 0.2, s * 0.05, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawWaveLayer = (
      yBase: number,
      amp: number,
      freq: number,
      speed: number,
      fillTop: string,
      fillBot: string,
      foam: boolean,
      elapsed: number
    ) => {
      const wg = ctx.createLinearGradient(0, yBase - amp, 0, height);
      wg.addColorStop(0, fillTop);
      wg.addColorStop(1, fillBot);
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 24; x += 18) {
        const wy =
          yBase +
          Math.sin(x * freq + elapsed * speed) * amp +
          Math.cos(x * freq * 1.9 - elapsed * speed * 0.72) * (amp * 0.42);
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      if (foam) {
        ctx.strokeStyle = 'rgba(224, 252, 255, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= width + 24; x += 18) {
          const wy =
            yBase +
            Math.sin(x * freq + elapsed * speed) * amp +
            Math.cos(x * freq * 1.9 - elapsed * speed * 0.72) * (amp * 0.42);
          if (x === 0) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }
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

      const { ox, oy, drawW, drawH, waterLine } = drawBgScenic(elapsed, p.x, p.y);

      // 1. Volumetric golden god-rays
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(elapsed * 0.28 + i * 1.4) * 38;
        const rx = width * (0.16 + i * 0.22) + sway;
        const rw = width * (0.075 + (i % 2) * 0.032);
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 110, height * 0.78);
        rayGrad.addColorStop(0, 'rgba(255, 246, 200, 0.22)');
        rayGrad.addColorStop(0.55, 'rgba(186, 245, 255, 0.09)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.4, 0);
        ctx.lineTo(rx + rw * 0.6, 0);
        ctx.lineTo(rx + rw * 2.0 + 90, height * 0.88);
        ctx.lineTo(rx - rw * 0.2 + 70, height * 0.88);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Soaring seabirds
      for (const b of birds) {
        if (!reducedMotion) {
          b.x += b.speed * dt;
          if (b.x > width + 40) b.x = -40;
        }
        const by = b.y + Math.sin(elapsed * 1.6 + b.phase) * 7;
        const flap = Math.sin(elapsed * 5.2 + b.phase) * 6 * b.scale;
        ctx.save();
        ctx.translate(b.x, by);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = Math.max(1.2, 1.9 * b.scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-13 * b.scale, flap);
        ctx.quadraticCurveTo(-5 * b.scale, -5 * b.scale, 0, 0);
        ctx.quadraticCurveTo(5 * b.scale, -5 * b.scale, 13 * b.scale, flap);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Flowing animated waterfalls locked to painting cliffs
      const waterfallLanes = [
        { x: ox + drawW * 0.84, y0: oy + drawH * 0.04, y1: oy + drawH * 0.35, spread: 0.04 },
        { x: ox + drawW * 0.7, y0: oy + drawH * 0.35, y1: oy + drawH * 0.76, spread: 0.055 },
        { x: ox + drawW * 0.755, y0: oy + drawH * 0.38, y1: oy + drawH * 0.74, spread: 0.032 },
      ];

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const f of falls) {
        if (!reducedMotion) {
          f.y += f.vy * dt;
          if (f.y > 1) {
            f.y = 0;
            const lane = waterfallLanes[f.lane];
            if (Math.random() < 0.35 && mist.length < 60) {
              mist.push({
                x: lane.x + (Math.random() - 0.5) * drawW * lane.spread,
                y: lane.y1,
                vx: (Math.random() - 0.5) * 30,
                vy: -9 - Math.random() * 20,
                r: 10 + Math.random() * 18,
                life: 1.1 + Math.random() * 0.9,
                maxLife: 2.0,
              });
            }
          }
        }
        const lane = waterfallLanes[f.lane];
        const fx = lane.x + f.x * drawW * (lane.spread / 0.05);
        const fy = lane.y0 + f.y * (lane.y1 - lane.y0);
        const sg = ctx.createLinearGradient(fx, fy, fx, fy + f.len);
        sg.addColorStop(0, 'rgba(186, 245, 255, 0)');
        sg.addColorStop(0.45, `rgba(224, 252, 255, ${f.alpha})`);
        sg.addColorStop(1, 'rgba(103, 232, 249, 0)');
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.2 + (f.lane === 1 ? 1.5 : 0.7);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx - 1.5, fy + f.len);
        ctx.stroke();
      }
      ctx.restore();

      // Mist clouds
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life -= dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.r += dt * 11;
        if (m.life <= 0) {
          mist.splice(i, 1);
          continue;
        }
        const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.25;
        const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
        mg.addColorStop(0, `rgba(224, 252, 255, ${a})`);
        mg.addColorStop(1, 'rgba(224, 252, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Distant moving background water currents & perspective ripple bands!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const bandTop = Math.max(height * 0.48, waterLine - 38);
      for (let i = 0; i < 22; i++) {
        const depthT = i / 22;
        const cy = bandTop + depthT * (height - bandTop);
        const speed = 12 + depthT * 42;
        const rx = ((i * 113 + elapsed * speed) % (width + 180)) - 90;
        const rw = 26 + depthT * 62 + Math.sin(elapsed * 2.8 + i) * 14;
        ctx.fillStyle = `rgba(186, 248, 255, ${0.09 + depthT * 0.16})`;
        ctx.beginPath();
        ctx.ellipse(rx, cy, rw, 1.3 + depthT * 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Update fish motion across all 3 planes
      const scaleF = fishScaleBase();
      const backWaveY = waterLine - 6;
      const midWaveY = waterLine + Math.max(16, (height - waterLine) * 0.22);
      const frontWaveY = Math.min(height * 0.87, waterLine + Math.max(36, (height - waterLine) * 0.46));

      for (const f of fishSchool) {
        if (reducedMotion) continue;
        f.x += f.vx * dt;
        const baseMinY = f.plane === 0 ? backWaveY + 14 : f.plane === 1 ? midWaveY + 12 : frontWaveY - 2;
        const baseMaxY = Math.min(height * 0.84, baseMinY + 34);
        if (f.leaping) {
          f.vy += 380 * dt;
          f.y += f.vy * dt;
          if (f.y >= midWaveY + 4 && f.vy > 0) {
            f.leaping = false;
            f.vy = 0;
            ripples.push({ x: f.x, y: midWaveY + 2, rx: 6, life: 0.9, maxLife: 0.9 });
            for (let k = 0; k < 7; k++) {
              splashes.push({
                x: f.x,
                y: midWaveY + 2,
                vx: (Math.random() - 0.5) * 110,
                vy: -55 - Math.random() * 105,
                life: 0.48 + Math.random() * 0.2,
                maxLife: 0.68,
                size: 1.8 + Math.random() * 2.8,
              });
            }
          }
        } else {
          if (f.y < baseMinY) f.y += (baseMinY - f.y) * Math.min(1, dt * 3);
          if (f.y > baseMaxY) f.y -= (f.y - baseMaxY) * Math.min(1, dt * 3);
          f.y += Math.sin(elapsed * 2.2 + f.phase) * 12 * dt;

          // Only near/mid fish leap through the sparkling surface
          if (f.plane >= 1 && Math.random() < 0.0026 && f.y < midWaveY + 30) {
            f.leaping = true;
            f.vy = -(155 + Math.random() * 75) * scaleF;
            ripples.push({ x: f.x, y: midWaveY + 2, rx: 5, life: 0.8, maxLife: 0.8 });
            for (let k = 0; k < 5; k++) {
              splashes.push({
                x: f.x,
                y: midWaveY + 2,
                vx: (Math.random() - 0.5) * 75,
                vy: -48 - Math.random() * 72,
                life: 0.4,
                maxLife: 0.4,
                size: 1.6 + Math.random() * 2.4,
              });
            }
          }
        }
        if (f.x > width + 50) f.x = -50;
        if (f.x < -50) f.x = width + 50;
      }

      // 5. FAR wave sheet -> FAR submerged fish (plane 0)
      drawWaveLayer(
        backWaveY,
        4.5,
        0.008,
        1.15,
        'rgba(18, 152, 182, 0.28)',
        'rgba(6, 56, 72, 0.48)',
        true,
        elapsed
      );
      for (const f of fishSchool) {
        if (f.plane === 0) drawFishBlended(f, elapsed, backWaveY);
      }

      // 6. MID translucent wave sheet -> MID swimming fish (plane 1)
      drawWaveLayer(
        midWaveY,
        6,
        0.0095,
        1.75,
        'rgba(14, 158, 188, 0.36)',
        'rgba(4, 44, 58, 0.58)',
        true,
        elapsed
      );
      for (const f of fishSchool) {
        if (f.plane === 1 && !f.leaping) drawFishBlended(f, elapsed, midWaveY);
      }

      // Water surface ripple rings from splashing fish
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life -= dt;
        r.rx += dt * 48;
        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        const a = (r.life / r.maxLife) * 0.55;
        ctx.strokeStyle = `rgba(224, 252, 255, ${a})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.rx, r.rx * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 7. Foreground fish (plane 2 submerged) + front glass wave sheet
      for (const f of fishSchool) {
        if (f.plane === 2 && !f.leaping) drawFishBlended(f, elapsed, frontWaveY);
      }
      drawWaveLayer(
        frontWaveY,
        8,
        0.0115,
        2.35,
        'rgba(8, 126, 156, 0.34)',
        'rgba(3, 24, 34, 0.72)',
        true,
        elapsed
      );

      // 8. Leaping fish breaking cleanly through the front waves with splash droplets
      for (const f of fishSchool) {
        if (f.leaping) drawFishBlended(f, elapsed, midWaveY);
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.life -= dt;
        s.vy += 350 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(224, 252, 255, ${(s.life / s.maxLife) * 0.88})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rising ocean bubbles
      for (const bub of bubbles) {
        if (!reducedMotion) {
          bub.y -= bub.vy * dt;
          bub.x += Math.sin(elapsed * 2 + bub.wobble) * 11 * dt;
          if (bub.y < backWaveY - 12) {
            bub.y = height + 10;
            bub.x = Math.random() * width;
          }
        }
        const bgGrad = ctx.createRadialGradient(
          bub.x - bub.r * 0.35,
          bub.y - bub.r * 0.35,
          0.5,
          bub.x,
          bub.y,
          bub.r
        );
        bgGrad.addColorStop(0, 'rgba(255,255,255,0.68)');
        bgGrad.addColorStop(0.6, 'rgba(103,232,249,0.18)');
        bgGrad.addColorStop(1, 'rgba(56,189,248,0.05)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating golden sun-motes
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x > width + 10) m.x = -10;
          if (m.y < -10) m.y = backWaveY;
        }
        const pulse = (Math.sin(elapsed * 3.2 + m.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 243, 199, ${0.18 + pulse * 0.48})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (0.7 + pulse * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      // Light edge scrims only where HUD sits so scenery glows full-brightness
      const topScrim = ctx.createLinearGradient(0, 0, 0, Math.min(82, height * 0.14));
      topScrim.addColorStop(0, 'rgba(3, 24, 32, 0.35)');
      topScrim.addColorStop(1, 'rgba(3, 24, 32, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, width, Math.min(82, height * 0.14));

      const bottomScrim = ctx.createLinearGradient(0, height * 0.64, 0, height);
      bottomScrim.addColorStop(0, 'rgba(3, 22, 28, 0)');
      bottomScrim.addColorStop(0.55, 'rgba(3, 22, 28, 0.35)');
      bottomScrim.addColorStop(1, 'rgba(3, 20, 26, 0.78)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, height * 0.64, width, height * 0.36);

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
