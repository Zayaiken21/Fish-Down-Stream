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
  depth: number; // 0.45..1.15 parallax scale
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

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(2, window.devicePixelRatio || 1);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Check reduced motion preference
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Seed living entities
    const fishSchool: AmbientFish[] = Array.from({ length: 18 }, (_, i) => {
      const speciesList: AmbientFish['species'][] = ['clown', 'tang', 'gold', 'puffer'];
      const dir = i % 2 === 0 ? 1 : -1;
      const depth = 0.55 + (i % 5) * 0.14;
      return {
        x: Math.random() * width,
        y: height * (0.74 + Math.random() * 0.2),
        vx: dir * (38 + Math.random() * 68) * depth,
        vy: 0,
        size: (9 + Math.random() * 9) * depth,
        species: speciesList[i % speciesList.length],
        phase: Math.random() * Math.PI * 2,
        depth,
        leaping: false,
      };
    });

    const falls: FallDrop[] = Array.from({ length: 110 }, (_, i) => ({
      lane: i % 3,
      x: (Math.random() - 0.5) * 0.05,
      y: Math.random(),
      vy: 0.45 + Math.random() * 0.55,
      len: 18 + Math.random() * 42,
      alpha: 0.25 + Math.random() * 0.55,
    }));

    const mist: MistPuff[] = [];
    const splashes: SplashDrop[] = [];
    const bubbles: Bubble[] = Array.from({ length: 24 }, () => ({
      x: Math.random() * width,
      y: height * (0.7 + Math.random() * 0.3),
      vy: 20 + Math.random() * 45,
      r: 2 + Math.random() * 6,
      wobble: Math.random() * Math.PI * 2,
    }));

    const birds: Bird[] = Array.from({ length: 6 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.1 + Math.random() * 0.24),
      speed: 22 + Math.random() * 28,
      phase: i * 1.1,
      scale: 0.55 + Math.random() * 0.65,
    }));

    const motes: Mote[] = Array.from({ length: 44 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.85,
      vx: 8 + Math.random() * 14,
      vy: -6 - Math.random() * 10,
      r: 1.5 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawBgCover = (t: number, px: number, py: number) => {
      if (!bg.complete || bg.naturalWidth === 0) {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, '#0ea5e9');
        g.addColorStop(1, '#04232a');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
        return { ox: 0, oy: 0, drawW: width, drawH: height };
      }
      const zoom = 1.07 + Math.sin(t * 0.18) * 0.015;
      const scale = Math.max(width / bg.naturalWidth, height / bg.naturalHeight) * zoom;
      const drawW = bg.naturalWidth * scale;
      const drawH = bg.naturalHeight * scale;
      const ox = (width - drawW) / 2 - px * 18 + Math.sin(t * 0.22) * 8;
      const oy = (height - drawH) / 2 - py * 12 + Math.cos(t * 0.16) * 5;
      ctx.drawImage(bg, ox, oy, drawW, drawH);
      return { ox, oy, drawW, drawH };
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

      // Soft depth shadow
      ctx.fillStyle = 'rgba(2, 24, 34, 0.24)';
      ctx.beginPath();
      ctx.ellipse(-2, s * 0.45, s * 0.9, s * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      // Articulated tail fin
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
      ctx.quadraticCurveTo(0, -s * 1.05, s * 0.38, -s * 0.55);
      ctx.closePath();
      ctx.fill();

      // Volumetric 3D body gradient
      const grad = ctx.createRadialGradient(s * 0.15, -s * 0.28, s * 0.12, 0, 0, s * 1.15);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      // Clownfish / tang markings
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

      // Glossy wet specular film highlight
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.ellipse(s * 0.1, -s * 0.3, s * 0.48, s * 0.14, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Animated side pectoral fin
      ctx.save();
      ctx.translate(-s * 0.02, s * 0.15);
      ctx.rotate(Math.sin(t * 16 + f.phase) * 0.45);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.18, s * 0.1, s * 0.26, s * 0.13, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Expressive eye with dual catchlights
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

      // Smooth pointer parallax easing
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * Math.min(1, dt * 4);
      p.y += (p.ty - p.y) * Math.min(1, dt * 4);

      const { ox, oy, drawW, drawH } = drawBgCover(elapsed, p.x, p.y);

      // 1. Volumetric Golden God-Rays sweeping from upper sky
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(elapsed * 0.28 + i * 1.4) * 55;
        const rx = width * (0.22 + i * 0.2) + sway;
        const rw = width * (0.09 + (i % 2) * 0.04);
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 140, height * 0.85);
        rayGrad.addColorStop(0, 'rgba(255, 246, 200, 0.22)');
        rayGrad.addColorStop(0.55, 'rgba(186, 245, 255, 0.09)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.4, 0);
        ctx.lineTo(rx + rw * 0.6, 0);
        ctx.lineTo(rx + rw * 2.1 + 120, height * 0.9);
        ctx.lineTo(rx - rw * 0.2 + 90, height * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Animated soaring seabirds
      for (const b of birds) {
        if (!reducedMotion) {
          b.x += b.speed * dt;
          if (b.x > width + 50) b.x = -50;
        }
        const by = b.y + Math.sin(elapsed * 1.6 + b.phase) * 8;
        const flap = Math.sin(elapsed * 5.2 + b.phase) * 7 * b.scale;
        ctx.save();
        ctx.translate(b.x, by);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.lineWidth = 2 * b.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-14 * b.scale, flap);
        ctx.quadraticCurveTo(-6 * b.scale, -6 * b.scale, 0, 0);
        ctx.quadraticCurveTo(6 * b.scale, -6 * b.scale, 14 * b.scale, flap);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Flowing animated waterfalls aligned with the cliffside painting
      const waterfallLanes = [
        { x: ox + drawW * 0.84, y0: oy + drawH * 0.04, y1: oy + drawH * 0.35, spread: 0.04 },
        { x: ox + drawW * 0.70, y0: oy + drawH * 0.35, y1: oy + drawH * 0.76, spread: 0.055 },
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
            if (Math.random() < 0.38 && mist.length < 70) {
              mist.push({
                x: lane.x + (Math.random() - 0.5) * drawW * lane.spread,
                y: lane.y1,
                vx: (Math.random() - 0.5) * 38,
                vy: -12 - Math.random() * 28,
                r: 12 + Math.random() * 24,
                life: 1.2 + Math.random() * 1.1,
                maxLife: 2.3,
              });
            }
          }
        }
        const lane = waterfallLanes[f.lane];
        const fx = lane.x + f.x * drawW * (lane.spread / 0.05);
        const fy = lane.y0 + f.y * (lane.y1 - lane.y0);
        const sg = ctx.createLinearGradient(fx, fy, fx, fy + f.len);
        sg.addColorStop(0, `rgba(186, 245, 255, 0)`);
        sg.addColorStop(0.45, `rgba(224, 252, 255, ${f.alpha})`);
        sg.addColorStop(1, `rgba(103, 232, 249, 0)`);
        ctx.strokeStyle = sg;
        ctx.lineWidth = 2.5 + (f.lane === 1 ? 1.8 : 0.8);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx - 2, fy + f.len);
        ctx.stroke();
      }
      ctx.restore();

      // Billowing waterfall mist clouds
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life -= dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        m.r += dt * 14;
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

      // 4. Shimmering animated water caustics & sparkles across the lagoon
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const waterTop = height * 0.7;
      for (let i = 0; i < 36; i++) {
        const cx = ((i * 97 + elapsed * (22 + (i % 4) * 9)) % (width + 120)) - 60;
        const cy = waterTop + ((i * 43) % (height - waterTop));
        const pulse = (Math.sin(elapsed * 3.5 + i * 1.9) + 1) * 0.5;
        const sw = 18 + pulse * 36;
        ctx.fillStyle = `rgba(190, 250, 255, ${0.12 + pulse * 0.34})`;
        ctx.beginPath();
        ctx.ellipse(cx, cy, sw, 2.2 + pulse * 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Layered foreground rolling wave ribbon & luminous crest
      const drawWaveLayer = (yBase: number, amp: number, freq: number, speed: number, fillTop: string, fillBot: string, foam: boolean) => {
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
          ctx.strokeStyle = 'rgba(224, 252, 255, 0.52)';
          ctx.lineWidth = 2.5;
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

      drawWaveLayer(
        height * 0.78,
        7,
        0.0085,
        1.7,
        'rgba(14, 165, 194, 0.36)',
        'rgba(5, 48, 62, 0.62)',
        true
      );

      // 6. Live leaping & swimming 3D fish school!
      for (const f of fishSchool) {
        if (!reducedMotion) {
          f.x += f.vx * dt;
          if (f.leaping) {
            f.vy += 420 * dt;
            f.y += f.vy * dt;
            if (f.y >= height * 0.81 && f.vy > 0) {
              f.leaping = false;
              f.vy = 0;
              // Big sparkling splash crown!
              for (let k = 0; k < 8; k++) {
                splashes.push({
                  x: f.x,
                  y: height * 0.8,
                  vx: (Math.random() - 0.5) * 140,
                  vy: -70 - Math.random() * 140,
                  life: 0.55 + Math.random() * 0.25,
                  maxLife: 0.8,
                  size: 2.5 + Math.random() * 3.5,
                });
              }
            }
          } else {
            f.y += Math.sin(elapsed * 2.4 + f.phase) * 16 * dt;
            if (Math.random() < 0.0032 && f.y < height * 0.84) {
              f.leaping = true;
              f.vy = -190 - Math.random() * 90;
              for (let k = 0; k < 5; k++) {
                splashes.push({
                  x: f.x,
                  y: f.y,
                  vx: (Math.random() - 0.5) * 90,
                  vy: -60 - Math.random() * 90,
                  life: 0.45,
                  maxLife: 0.45,
                  size: 2 + Math.random() * 3,
                });
              }
            }
          }

          if (f.x > width + 60) f.x = -60;
          if (f.x < -60) f.x = width + 60;
        }
        drawFish3D(f, elapsed);
      }

      // Splash droplet arcs
      for (let i = splashes.length - 1; i >= 0; i--) {
        const s = splashes[i];
        s.life -= dt;
        s.vy += 380 * dt;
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

      // Front translucent wave glass sheet for deep underwater 3D depth
      drawWaveLayer(
        height * 0.855,
        9,
        0.011,
        2.3,
        'rgba(8, 128, 158, 0.34)',
        'rgba(4, 32, 42, 0.78)',
        true
      );

      // Floating glowing bubbles rising from the ocean
      for (const bub of bubbles) {
        if (!reducedMotion) {
          bub.y -= bub.vy * dt;
          bub.x += Math.sin(elapsed * 2 + bub.wobble) * 14 * dt;
          if (bub.y < height * 0.62) {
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
        bgGrad.addColorStop(0, 'rgba(255,255,255,0.75)');
        bgGrad.addColorStop(0.6, 'rgba(103,232,249,0.22)');
        bgGrad.addColorStop(1, 'rgba(56,189,248,0.08)');
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating golden sun-motes in the air
      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx * dt;
          m.y += m.vy * dt;
          if (m.x > width + 10) m.x = -10;
          if (m.y < -10) m.y = height * 0.85;
        }
        const pulse = (Math.sin(elapsed * 3.2 + m.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(254, 243, 199, ${0.18 + pulse * 0.55})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * (0.7 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft cinematic scrim keeping foreground title ultra-crisp
      const scrim = ctx.createLinearGradient(0, 0, width * 0.72, 0);
      scrim.addColorStop(0, 'rgba(4, 28, 36, 0.72)');
      scrim.addColorStop(0.55, 'rgba(4, 28, 36, 0.42)');
      scrim.addColorStop(1, 'rgba(4, 28, 36, 0.14)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, width, height);

      const bottomScrim = ctx.createLinearGradient(0, height * 0.55, 0, height);
      bottomScrim.addColorStop(0, 'rgba(4, 28, 36, 0)');
      bottomScrim.addColorStop(1, 'rgba(3, 22, 28, 0.68)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, height * 0.55, width, height * 0.45);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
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
