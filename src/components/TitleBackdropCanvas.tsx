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
  depth: number;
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

    const fishScaleBase = () => Math.max(0.68, Math.min(1.1, Math.min(width, height) / 650));

    const fishSchool: AmbientFish[] = Array.from({ length: 16 }, (_, i) => {
      const speciesList: AmbientFish['species'][] = ['clown', 'tang', 'gold', 'puffer'];
      const dir = i % 2 === 0 ? 1 : -1;
      const depth = 0.55 + (i % 5) * 0.13;
      return {
        x: Math.random() * width,
        y: height * (0.64 + Math.random() * 0.18),
        vx: dir * (34 + Math.random() * 62) * depth,
        vy: 0,
        size: (8 + Math.random() * 8) * depth * fishScaleBase(),
        species: speciesList[i % speciesList.length],
        phase: Math.random() * Math.PI * 2,
        depth,
        leaping: false,
      };
    });

    const falls: FallDrop[] = Array.from({ length: 100 }, (_, i) => ({
      lane: i % 3,
      x: (Math.random() - 0.5) * 0.05,
      y: Math.random(),
      vy: 0.45 + Math.random() * 0.55,
      len: 14 + Math.random() * 34,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const mist: MistPuff[] = [];
    const splashes: SplashDrop[] = [];
    const bubbles: Bubble[] = Array.from({ length: 22 }, () => ({
      x: Math.random() * width,
      y: height * (0.65 + Math.random() * 0.35),
      vy: 18 + Math.random() * 38,
      r: 2 + Math.random() * 5,
      wobble: Math.random() * Math.PI * 2,
    }));

    const birds: Bird[] = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.08 + Math.random() * 0.22),
      speed: 20 + Math.random() * 26,
      phase: i * 1.1,
      scale: 0.5 + Math.random() * 0.55,
    }));

    const motes: Mote[] = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.82,
      vx: 7 + Math.random() * 12,
      vy: -5 - Math.random() * 9,
      r: 1.4 + Math.random() * 2.6,
      phase: Math.random() * Math.PI * 2,
    }));

    /**
     * Responsive framing that preserves the entire painted scenery (island, cliffs,
     * waterfalls, sky, and lagoon) on portrait phones, tablets, laptops, and ultrawides.
     */
    const drawBgScenic = (t: number, px: number, py: number) => {
      if (!bg.complete || bg.naturalWidth === 0) {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, '#0ea5e9');
        g.addColorStop(0.55, '#0891b2');
        g.addColorStop(1, '#04232a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        return { ox: 0, oy: 0, drawW: width, drawH: height, waterLine: height * 0.68 };
      }

      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = width / height;
      const zoom = 1.03 + Math.sin(t * 0.18) * 0.012;

      let drawW: number;
      let drawH: number;
      let ox: number;
      let oy: number;

      if (viewAspect < imgAspect * 0.78) {
        // Tall portrait phone / tablet: fit the FULL painting width so the entire island,
        // cliffs, and all 3 waterfalls are visible at once, feathered seamlessly into
        // an animated sunlit sky above and deep flowing lagoon waves below!
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.56);
        skyGrad.addColorStop(0, '#1e8bb8');
        skyGrad.addColorStop(0.45, '#59bed8');
        skyGrad.addColorStop(1, '#a9e7f2');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        const deepGrad = ctx.createLinearGradient(0, height * 0.42, 0, height);
        deepGrad.addColorStop(0, '#0f86a6');
        deepGrad.addColorStop(0.55, '#07485c');
        deepGrad.addColorStop(1, '#032028');
        ctx.fillStyle = deepGrad;
        ctx.fillRect(0, height * 0.42, width, height * 0.58);

        // Fit 100% of the scenic artwork across the viewport width (tiny zoom for gentle parallax)
        const fitScale = (width / bg.naturalWidth) * (1.06 + Math.sin(t * 0.18) * 0.01);
        drawW = bg.naturalWidth * fitScale;
        drawH = bg.naturalHeight * fitScale;

        ox = (width - drawW) * 0.5 - px * 8 + Math.sin(t * 0.22) * 4;
        ox = Math.max(width - drawW, Math.min(0, ox));
        oy = height * 0.42 - drawH * 0.5 - py * 5 + Math.cos(t * 0.16) * 3;

        ctx.drawImage(bg, ox, oy, drawW, drawH);

        // Soft sky feather at top edge of painting
        if (oy > 0) {
          const topFade = ctx.createLinearGradient(0, oy - 2, 0, oy + drawH * 0.18);
          topFade.addColorStop(0, 'rgba(116, 207, 228, 1)');
          topFade.addColorStop(1, 'rgba(116, 207, 228, 0)');
          ctx.fillStyle = topFade;
          ctx.fillRect(0, oy - 2, width, drawH * 0.18 + 2);
        }

        // Soft lagoon feather at bottom edge of painting
        const imgBottom = oy + drawH;
        const botFade = ctx.createLinearGradient(0, imgBottom - drawH * 0.2, 0, imgBottom + 4);
        botFade.addColorStop(0, 'rgba(11, 114, 142, 0)');
        botFade.addColorStop(1, '#0c7694');
        ctx.fillStyle = botFade;
        ctx.fillRect(0, imgBottom - drawH * 0.2, width, drawH * 0.2 + 4);
      } else {
        // Landscape, tablet, square & desktop: classic full-bleed cover with focal point
        // keeping the sunlit island & 3 waterfalls visible at every aspect ratio.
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

      const rawWater = oy + drawH * 0.75;
      const waterLine = Math.max(height * 0.56, Math.min(height * 0.78, rawWater));
      return { ox, oy, drawW, drawH, waterLine };
    };

    const drawFish3D = (f: AmbientFish, t: number) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      const facing = f.vx >= 0 ? 1 : -1;
      const pitch = Math.max(-0.8, Math.min(0.8, f.vy * 0.0022 * facing));
      ctx.rotate(pitch);
      ctx.scale(facing, 1);

      const s = f.size;
      const wag = Math.sin(t * 14 + f.phase) * s * 0.32;

      const palette =
        f.species === 'gold'
          ? { top: '#fef08a', mid: '#facc15', deep: '#ca8a04', stripe: '#fffbeb' }
          : f.species === 'tang'
            ? { top: '#93c5fd', mid: '#2563eb', deep: '#1e3a8a', stripe: '#fde047' }
            : f.species === 'puffer'
              ? { top: '#fbcfe8', mid: '#ec4899', deep: '#9d174d', stripe: '#fdf2f8' }
              : { top: '#fed7aa', mid: '#f97316', deep: '#c2410c', stripe: '#ffffff' };

      ctx.fillStyle = 'rgba(2, 24, 34, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-2, s * 0.45, s * 0.9, s * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.deep;
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.45 + wag * 0.5, -s * 1.55, -s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.32, wag * 0.4, -s * 1.55, s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.15, s * 0.45 + wag * 0.5, -s * 0.72, 0);
      ctx.fill();

      ctx.fillStyle = palette.mid;
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, -s * 0.58);
      ctx.quadraticCurveTo(0, -s * 1.05, s * 0.38, -s * 0.55);
      ctx.closePath();
      ctx.fill();

      const grad = ctx.createRadialGradient(s * 0.15, -s * 0.28, s * 0.12, 0, 0, s * 1.15);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      if (f.species === 'clown') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.ellipse(-s * 0.08, 0, s * 0.16, s * 0.64, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'tang') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.arc(-s * 0.55, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(s * 0.1, -s * 0.3, s * 0.48, s * 0.14, -0.15, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(-s * 0.02, s * 0.15);
      ctx.rotate(Math.sin(t * 16 + f.phase) * 0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, s * 0.1, s * 0.26, s * 0.13, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.45, -s * 0.16, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.5, -s * 0.16, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.54, -s * 0.21, s * 0.055, 0, Math.PI * 2);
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

      const { ox, oy, drawW, drawH, waterLine } = drawBgScenic(elapsed, p.x, p.y);

      // 1. Volumetric golden god-rays
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(elapsed * 0.28 + i * 1.4) * 40;
        const rx = width * (0.16 + i * 0.22) + sway;
        const rw = width * (0.08 + (i % 2) * 0.035);
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 110, height * 0.8);
        rayGrad.addColorStop(0, 'rgba(255, 246, 200, 0.2)');
        rayGrad.addColorStop(0.55, 'rgba(186, 245, 255, 0.08)');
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

      // 3. Flowing animated waterfalls locked to the painting coordinates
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
            if (Math.random() < 0.36 && mist.length < 64) {
              mist.push({
                x: lane.x + (Math.random() - 0.5) * drawW * lane.spread,
                y: lane.y1,
                vx: (Math.random() - 0.5) * 32,
                vy: -10 - Math.random() * 22,
                r: 10 + Math.random() * 20,
                life: 1.1 + Math.random() * 1.0,
                maxLife: 2.1,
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

      // Mist puffs
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life -= dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.r += dt * 12;
        if (m.life <= 0) {
          mist.splice(i, 1);
          continue;
        }
        const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.28;
        const mg = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r);
        mg.addColorStop(0, `rgba(224, 252, 255, ${a})`);
        mg.addColorStop(1, 'rgba(224, 252, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Shimmering water caustics across the lagoon
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 32; i++) {
        const cx = ((i * 97 + elapsed * (22 + (i % 4) * 9)) % (width + 120)) - 60;
        const cy = waterLine - 10 + ((i * 43) % Math.max(24, height - waterLine + 10));
        const pulse = (Math.sin(elapsed * 3.5 + i * 1.9) + 1) * 0.5;
        const sw = 16 + pulse * 30;
        ctx.fillStyle = `rgba(190, 250, 255, ${0.12 + pulse * 0.3})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, sw, 2 + pulse * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const drawWaveLayer = (
        yBase: number,
        amp: number,
        freq: number,
        speed: number,
        fillTop: string,
        fillBot: string,
        foam: boolean
      ) => {
        const wg = ctx.createLinearGradient(0, yBase - amp, 0, height);
        wg.addColorStop(0, fillTop);
        wg.addColorStop(1, fillBot);
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + 24; x += 20) {
          const wy =
            yBase +
            Math.sin(x * freq + elapsed * speed) * amp +
            Math.cos(x * freq * 1.8 - elapsed * speed * 0.7) * (amp * 0.45);
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();

        if (foam) {
          ctx.strokeStyle = 'rgba(224, 252, 255, 0.5)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let x = 0; x <= width + 24; x += 20) {
            const wy =
              yBase +
              Math.sin(x * freq + elapsed * speed) * amp +
              Math.cos(x * freq * 1.8 - elapsed * speed * 0.7) * (amp * 0.45);
            if (x === 0) ctx.moveTo(x, wy);
            else ctx.lineTo(x, wy);
          }
          ctx.stroke();
        }
      };

      const backWaveY = waterLine + 4;
      const frontWaveY = Math.min(height * 0.88, waterLine + Math.max(22, (height - waterLine) * 0.34));

      drawWaveLayer(
        backWaveY,
        6,
        0.009,
        1.7,
        'rgba(14, 165, 194, 0.34)',
        'rgba(5, 48, 62, 0.58)',
        true
      );

      // 5. Swimming & leaping 3D fish school clearly visible above compact dock
      const scaleF = fishScaleBase();
      for (const f of fishSchool) {
        if (!reducedMotion) {
          f.x += f.vx * dt;
          if (f.leaping) {
            f.vy += 400 * dt;
            f.y += f.vy * dt;
            if (f.y >= backWaveY + 12 && f.vy > 0) {
              f.leaping = false;
              f.vy = 0;
              for (let k = 0; k < 7; k++) {
                splashes.push({
                  x: f.x,
                  y: backWaveY + 6,
                  vx: (Math.random() - 0.5) * 120,
                  vy: -60 - Math.random() * 115,
                  life: 0.5 + Math.random() * 0.2,
                  maxLife: 0.7,
                  size: 2 + Math.random() * 3,
                });
              }
            }
          } else {
            const minFishY = backWaveY + 10;
            const maxFishY = Math.min(height * 0.84, frontWaveY + 26);
            if (f.y < minFishY) f.y += (minFishY - f.y) * Math.min(1, dt * 3);
            if (f.y > maxFishY) f.y -= (f.y - maxFishY) * Math.min(1, dt * 3);
            f.y += Math.sin(elapsed * 2.4 + f.phase) * 14 * dt;

            if (Math.random() < 0.0038 && f.y < backWaveY + 34) {
              f.leaping = true;
              f.vy = -(165 + Math.random() * 75) * scaleF;
              for (let k = 0; k < 5; k++) {
                splashes.push({
                  x: f.x,
                  y: f.y,
                  vx: (Math.random() - 0.5) * 80,
                  vy: -50 - Math.random() * 75,
                  life: 0.42,
                  maxLife: 0.42,
                  size: 1.8 + Math.random() * 2.6,
                });
              }
            }
          }

          if (f.x > width + 50) f.x = -50;
          if (f.x < -50) f.x = width + 50;
        }
        drawFish3D(f, elapsed);
      }

      // Splash droplets
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.life -= dt;
        s.vy += 360 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.life <= 0) {
          splashes.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(224, 252, 255, ${(s.life / s.maxLife) * 0.9})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Front translucent wave glass sheet
      drawWaveLayer(
        frontWaveY,
        8,
        0.011,
        2.3,
        'rgba(8, 128, 158, 0.3)',
        'rgba(4, 30, 40, 0.72)',
        true
      );

      // Rising ocean bubbles
      for (const bub of bubbles) {
        if (!reducedMotion) {
          bub.y -= bub.vy * dt;
          bub.x += Math.sin(elapsed * 2 + bub.wobble) * 12 * dt;
          if (bub.y < waterLine - 18) {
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
        bgGrad.addColorStop(0, 'rgba(255,255,255,0.72)');
        bgGrad.addColorStop(0.6, 'rgba(103,232,249,0.2)');
        bgGrad.addColorStop(1, 'rgba(56,189,248,0.06)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating sun-motes
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x > width + 10) m.x = -10;
          if (m.y < -10) m.y = waterLine;
        }
        const pulse = (Math.sin(elapsed * 3.2 + m.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 243, 199, ${0.18 + pulse * 0.5})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (0.7 + pulse * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      // Lightweight edge scrims ONLY at top bar & bottom compact dock so the whole scenery stays bright & vivid!
      const topScrim = ctx.createLinearGradient(0, 0, 0, Math.min(90, height * 0.16));
      topScrim.addColorStop(0, 'rgba(3, 24, 32, 0.38)');
      topScrim.addColorStop(1, 'rgba(3, 24, 32, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, width, Math.min(90, height * 0.16));

      const bottomScrim = ctx.createLinearGradient(0, height * 0.62, 0, height);
      bottomScrim.addColorStop(0, 'rgba(3, 22, 28, 0)');
      bottomScrim.addColorStop(0.55, 'rgba(3, 22, 28, 0.35)');
      bottomScrim.addColorStop(1, 'rgba(3, 20, 26, 0.78)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, height * 0.62, width, height * 0.38);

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
