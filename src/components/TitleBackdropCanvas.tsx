import React, { useEffect, useRef } from 'react';
import heroLagoonImg from '../assets/images/hero_lagoon_title_1798319770460.jpg';
import { sound } from '../game/audio';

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

interface CascadeFish {
  lane: 0 | 1; // 0 = upper cliff waterfall, 1 = main wide waterfall
  t: number; // 0..1 progress pouring down the waterfall
  speed: number;
  lateral: number; // -1..1 offset across cascade width
  wobbleAmp: number;
  wobbleFreq: number;
  arcOut: number; // natural outward tumble parabola
  phase: number;
  size: number;
  species: 'clown' | 'tang' | 'gold' | 'teal';
  spin: number;
  dropletTimer: number;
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

interface FloatingBubble {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  life: number;
  maxLife: number;
  fish: Array<{
    ox: number;
    oy: number;
    species: LagoonFish['species'];
    phase: number;
    size: number;
    facing: number;
  }>;
}

interface DroppedFish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  species: LagoonFish['species'];
  phase: number;
  facing: number;
  rot: number;
  vr: number;
  toGlass: boolean;
  scale: number;
  age: number;
}

interface ScreenSplat {
  x: number;
  y: number;
  size: number;
  species: LagoonFish['species'];
  rot: number;
  age: number;
  holdTime: number;
  fadeTime: number;
  droplets: Array<{ dx: number; dy: number; r: number; speed: number }>;
  ringRadius: number;
}

interface BubblePopRing {
  x: number;
  y: number;
  r: number;
  life: number;
  maxLife: number;
}

interface AmbientBubble {
  xNorm: number;
  yNorm: number;
  r: number;
  speed: number;
  wobbleAmp: number;
  wobbleFreq: number;
  phase: number;
  hue: number;
}

// Exact normalized coordinates measured directly from hero_lagoon_title_1798319770460.jpg
const WATERFALL_PATHS = [
  // 0: Upper right cliff waterfall -> upper pool splash basin
  { x0: 0.886, y0: 0.082, x1: 0.858, y1: 0.285, halfW: 0.017 },
  // 1: Main wide lower waterfall -> lagoon splash basin
  { x0: 0.708, y0: 0.348, x1: 0.672, y1: 0.752, halfW: 0.025 },
  // 2: Right secondary lower waterfall
  { x0: 0.788, y0: 0.382, x1: 0.768, y1: 0.575, halfW: 0.014 },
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

const SPECIES_LIST: LagoonFish['species'][] = ['clown', 'tang', 'gold', 'teal'];

export const TitleBackdropCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; tx: number; ty: number }>({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
  });
  const tapHandlerRef = useRef<((x: number, y: number) => void) | null>(null);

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
    const ribbons: FallRibbon[] = Array.from({ length: 165 }, (_, i) => {
      const lane: 0 | 1 | 2 = i < 48 ? 0 : i < 130 ? 1 : 2;
      return {
        lane,
        t: Math.random(),
        offset: (Math.random() - 0.5) * 2.0,
        speed: lane === 1 ? 0.78 + Math.random() * 0.65 : 0.92 + Math.random() * 0.62,
        len: 0.09 + Math.random() * 0.16,
        width: lane === 1 ? 2.4 + Math.random() * 3.0 : 1.6 + Math.random() * 2.0,
        alpha: 0.28 + Math.random() * 0.54,
      };
    });

    // Dedicated glossy 3D fish pouring & tumbling right down the falling waterfalls!
    const cascadeFish: CascadeFish[] = Array.from({ length: 11 }, (_, i) => {
      const lane: 0 | 1 = i < 3 ? 0 : 1;
      return {
        lane,
        t: (i / 11 + Math.random() * 0.08) % 1,
        speed: lane === 1 ? 0.42 + Math.random() * 0.22 : 0.55 + Math.random() * 0.25,
        lateral: (Math.random() - 0.5) * 1.45,
        wobbleAmp: 0.005 + Math.random() * 0.006,
        wobbleFreq: 7 + Math.random() * 5,
        arcOut: lane === 1 ? 0.012 + Math.random() * 0.02 : 0.007 + Math.random() * 0.01,
        phase: Math.random() * Math.PI * 2,
        size: lane === 1 ? 0.012 + Math.random() * 0.0045 : 0.0085 + Math.random() * 0.0025,
        species: SPECIES_LIST[i % SPECIES_LIST.length],
        spin: (Math.random() - 0.5) * 0.35,
        dropletTimer: Math.random() * 0.08,
      };
    });

    const mist: MistPlume[] = [];
    const splashes: SplashDrop[] = [];
    const ripples: RippleRing[] = [];
    let basinRippleTimer = 0;

    // Underwater fish swim strictly inside the open left-center lagoon (never over cliffs or pier!)
    const fishSchool: LagoonFish[] = Array.from({ length: 14 }, (_, i) => {
      const depth = i < 5 ? 0.25 : i < 10 ? 0.58 : 0.9;
      const v = 0.7 + (i % 6) * 0.045 + Math.random() * 0.014;
      const dir = i % 2 === 0 ? 1 : -1;
      return {
        u: 0.16 + Math.random() * 0.34,
        v,
        vu: dir * (0.02 + Math.random() * 0.026) * (0.58 + depth * 0.58),
        vv: 0,
        size: (0.0095 + Math.random() * 0.0042) * (0.68 + depth * 0.45),
        species: SPECIES_LIST[i % SPECIES_LIST.length],
        phase: Math.random() * Math.PI * 2,
        depth,
        leaping: false,
        leapBaseV: v,
      };
    });

    // Shimmering animated water surface glints & flowing current streaks strictly in open water
    const sparkles: WaterSparkle[] = Array.from({ length: 56 }, (_, i) => {
      const v = 0.66 + Math.pow(i / 56, 0.92) * 0.32;
      const depthT = (v - 0.654) / 0.346;
      return {
        u: 0.12 + Math.random() * (0.4 + depthT * 0.18),
        v,
        vu: 0.012 + depthT * 0.032,
        w: 0.014 + depthT * 0.04,
        phase: Math.random() * Math.PI * 2,
        speed: 2.4 + Math.random() * 3.0,
      };
    });

    const birds: Bird[] = Array.from({ length: 5 }, (_, i) => ({
      x: Math.random() * width,
      y: height * (0.09 + Math.random() * 0.18),
      speed: 18 + Math.random() * 20,
      phase: i * 1.3,
      scale: 0.52 + Math.random() * 0.42,
    }));

    // Abundant moving iridescent bubbles drifting across the whole screen
    const ambientBubbles: AmbientBubble[] = Array.from({ length: 40 }, (_, i) => ({
      xNorm: Math.random(),
      yNorm: Math.random(),
      r: 2.2 + Math.pow(Math.random(), 1.6) * 8.5,
      speed: 0.025 + Math.random() * 0.055,
      wobbleAmp: 8 + Math.random() * 18,
      wobbleFreq: 0.9 + Math.random() * 1.5,
      phase: i * 0.77 + Math.random() * Math.PI * 2,
      hue: 175 + (i % 5) * 18,
    }));

    // Interactive floating giant bubbles carrying little fish -> pop & playfully splat on glass (PG, zero blood!)
    const floatingBubbles: FloatingBubble[] = [];
    const droppedFish: DroppedFish[] = [];
    const screenSplats: ScreenSplat[] = [];
    const popRings: BubblePopRing[] = [];
    let nextBubbleTimer = 1.8;
    let popCounter = 0;

    const spawnFloatingBubble = () => {
      const fromLeft = Math.random() < 0.5;
      const r = Math.max(30, Math.min(48, Math.min(width, height) * 0.072));
      const startX = fromLeft ? -r - 12 : width + r + 12;
      const startY = height * (0.18 + Math.random() * 0.34);
      const fishCount = 2 + (Math.random() < 0.55 ? 1 : 0);
      floatingBubbles.push({
        x: startX,
        y: startY,
        vx: (fromLeft ? 1 : -1) * (28 + Math.random() * 22),
        vy: -5 + Math.random() * 10,
        r,
        phase: Math.random() * Math.PI * 2,
        life: 0,
        maxLife: 6.2 + Math.random() * 3.0,
        fish: Array.from({ length: fishCount }, (_, k) => ({
          ox: (k - (fishCount - 1) / 2) * r * 0.42,
          oy: (Math.random() - 0.5) * r * 0.38,
          species: SPECIES_LIST[(popCounter + k) % SPECIES_LIST.length],
          phase: Math.random() * Math.PI * 2,
          size: r * (0.24 + Math.random() * 0.06),
          facing: k % 2 === 0 ? 1 : -1,
        })),
      });
    };

    const popFloatingBubble = (idx: number, userTapped: boolean) => {
      const b = floatingBubbles[idx];
      if (!b) return;
      floatingBubbles.splice(idx, 1);
      popCounter += 1;
      if (userTapped) {
        sound.unlock();
        sound.bubblePop();
      }
      popRings.push({ x: b.x, y: b.y, r: b.r * 0.8, life: 0.45, maxLife: 0.45 });
      const sendToGlass = userTapped || popCounter % 2 === 1;
      b.fish.forEach((f, i) => {
        const isGlassFish = sendToGlass && i === 0 && screenSplats.length < 3;
        droppedFish.push({
          x: b.x + f.ox,
          y: b.y + f.oy,
          vx: isGlassFish ? (width * (0.24 + Math.random() * 0.52) - (b.x + f.ox)) * 1.15 : (Math.random() - 0.5) * 90,
          vy: isGlassFish ? -110 - Math.random() * 40 : -95 - Math.random() * 55,
          size: f.size,
          species: f.species,
          phase: f.phase,
          facing: f.facing,
          rot: 0,
          vr: (Math.random() - 0.5) * 5.2,
          toGlass: isGlassFish,
          scale: 1,
          age: 0,
        });
      });
    };

    tapHandlerRef.current = (x: number, y: number) => {
      for (let i = floatingBubbles.length - 1; i >= 0; i--) {
        const b = floatingBubbles[i];
        const dist = Math.hypot(x - b.x, y - b.y);
        if (dist <= b.r * 1.35) {
          popFloatingBubble(i, true);
          return;
        }
      }
    };

    const computeArtFrame = (t: number, px: number, py: number) => {
      if (!bg.complete || bg.naturalWidth === 0) {
        return { ox: 0, oy: 0, drawW: width, drawH: height, isPortrait: width < height };
      }
      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = width / height;
      const isPortrait = viewAspect < imgAspect * 0.78;

      if (isPortrait) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.52);
        skyGrad.addColorStop(0, '#279bc2');
        skyGrad.addColorStop(0.55, '#68c8de');
        skyGrad.addColorStop(1, '#b8f0f7');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, width, height);

        const deepGrad = ctx.createLinearGradient(0, height * 0.46, 0, height);
        deepGrad.addColorStop(0, '#16a3be');
        deepGrad.addColorStop(0.42, '#08677f');
        deepGrad.addColorStop(1, '#031e28');
        ctx.fillStyle = deepGrad;
        ctx.fillRect(0, height * 0.46, width, height * 0.54);

        const fitScale = (width / bg.naturalWidth) * (1.035 + Math.sin(t * 0.18) * 0.008);
        const drawW = bg.naturalWidth * fitScale;
        const drawH = bg.naturalHeight * fitScale;
        let ox = (width - drawW) * 0.5 - px * 6;
        ox = Math.max(width - drawW, Math.min(0, ox));
        const oy = height * 0.44 - drawH * 0.5 - py * 4;
        ctx.drawImage(bg, ox, oy, drawW, drawH);

        // Soft seamless sky feather above the painting
        if (oy > 0) {
          const topFade = ctx.createLinearGradient(0, oy - 2, 0, oy + drawH * 0.16);
          topFade.addColorStop(0, 'rgba(130, 218, 234, 1)');
          topFade.addColorStop(1, 'rgba(130, 218, 234, 0)');
          ctx.fillStyle = topFade;
          ctx.fillRect(0, oy - 2, width, drawH * 0.16 + 2);
        }

        // Soft seamless ocean feather below the painting into deep flowing animated water
        const imgBot = oy + drawH;
        const botFade = ctx.createLinearGradient(0, imgBot - drawH * 0.15, 0, imgBot + 10);
        botFade.addColorStop(0, 'rgba(18, 152, 178, 0)');
        botFade.addColorStop(1, '#1298b2');
        ctx.fillStyle = botFade;
        ctx.fillRect(0, imgBot - drawH * 0.15, width, drawH * 0.15 + 10);

        return { ox, oy, drawW, drawH, isPortrait: true };
      } else {
        const zoom = 1.03 + Math.sin(t * 0.18) * 0.008;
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

    const getPalette = (species: LagoonFish['species']) =>
      species === 'gold'
        ? { top: '#fef08a', mid: '#eab308', deep: '#854d0e', fin: '#facc15', stripe: '#fffbeb' }
        : species === 'tang'
          ? { top: '#7dd3fc', mid: '#0284c7', deep: '#082f49', fin: '#fde047', stripe: '#facc15' }
          : species === 'teal'
            ? { top: '#99f6e4', mid: '#0d9488', deep: '#042f2e', fin: '#5eead4', stripe: '#ccfbf1' }
            : { top: '#fed7aa', mid: '#f97316', deep: '#7c2d12', fin: '#fb923c', stripe: '#f8fafc' };

    const drawGlossyFish = (
      x: number,
      y: number,
      s: number,
      species: LagoonFish['species'],
      pitch: number,
      facing: number,
      wag: number,
      alpha: number,
      t: number,
      phase: number,
      submergedDepth?: number // 0..1 when underwater, undefined when airborne/pouring
    ) => {
      const palette = getPalette(species);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(pitch);
      ctx.scale(facing, 1);
      ctx.globalAlpha = alpha;

      // Soft contact shadow on sandy lagoon bed beneath submerged fish
      if (submergedDepth !== undefined) {
        ctx.fillStyle = 'rgba(4, 38, 52, 0.24)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.1, s * 0.78, s * 0.88, s * 0.24, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Gentle cool water rim halo so tumbling fish blend organically
        ctx.shadowColor = 'rgba(8, 72, 94, 0.18)';
        ctx.shadowBlur = 3;
      }

      // Dorsal & ventral articulated fins
      ctx.fillStyle = palette.fin;
      ctx.beginPath();
      ctx.moveTo(-s * 0.25, -s * 0.42);
      ctx.quadraticCurveTo(-s * 0.05, -s * 0.96, s * 0.32, -s * 0.48);
      ctx.closePath();
      ctx.fill();

      // Tail fin
      ctx.fillStyle = palette.deep;
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, 0);
      ctx.quadraticCurveTo(-s * 1.18, -s * 0.46 + wag * 0.5, -s * 1.56, -s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.24, wag * 0.35, -s * 1.56, s * 0.72 + wag);
      ctx.quadraticCurveTo(-s * 1.18, s * 0.46 + wag * 0.5, -s * 0.7, 0);
      ctx.fill();

      // Volumetric 3D body gradient
      ctx.shadowBlur = 0;
      const grad = ctx.createRadialGradient(s * 0.18, -s * 0.24, s * 0.08, 0, 0, s * 1.15);
      grad.addColorStop(0, palette.top);
      grad.addColorStop(0.5, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();

      // Species markings
      if (species === 'clown') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.ellipse(-s * 0.1, 0, s * 0.14, s * 0.55, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(s * 0.34, 0, s * 0.09, s * 0.48, -0.06, 0, Math.PI * 2);
        ctx.fill();
      } else if (species === 'tang') {
        ctx.fillStyle = palette.stripe;
        ctx.beginPath();
        ctx.ellipse(-s * 0.52, 0, s * 0.16, s * 0.34, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Water absorption veil right OVER submerged fish so they sit genuinely UNDER water
      if (submergedDepth !== undefined) {
        const absorb = 0.58 - submergedDepth * 0.34;
        ctx.fillStyle = `rgba(18, 178, 206, ${absorb})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Wet specular highlight / sunlight caustic gleam across back
      const caustic = submergedDepth !== undefined ? 0.22 + (Math.sin(t * 5.2 + phase) + 1) * 0.18 : 0.62;
      ctx.fillStyle = `rgba(240, 253, 255, ${caustic})`;
      ctx.beginPath();
      ctx.ellipse(s * 0.1, -s * 0.24, s * 0.46, s * 0.12, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Crisp glossy eye
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(s * 0.46, -s * 0.11, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.5, -s * 0.11, s * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.53, -s * 0.15, s * 0.04, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const drawWaterSwells = (
      xStart: number,
      yTop: number,
      spanW: number,
      spanH: number,
      t: number,
      layers: number,
      alphaScale: number
    ) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      // 1. Animated caustic interference mesh ribbons
      for (let i = 0; i < layers; i++) {
        const yBase = yTop + ((i + 0.5) / layers) * spanH;
        const speed = 22 + (i % 3) * 14;
        const amp = 2.6 + (i / layers) * 4.2;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(186, 250, 255, ${0.14 * alphaScale})`
            : `rgba(103, 232, 249, ${0.12 * alphaScale})`;
        ctx.lineWidth = 1.4 + (i / layers) * 1.4;
        ctx.beginPath();
        for (let x = xStart; x <= xStart + spanW + 18; x += 18) {
          const wave =
            Math.sin((x - t * speed) * 0.028 + i * 1.7) * amp +
            Math.cos((x + t * speed * 0.6) * 0.052 + i * 0.9) * (amp * 0.45);
          if (x === xStart) ctx.moveTo(x, yBase + wave);
          else ctx.lineTo(x, yBase + wave);
        }
        ctx.stroke();
      }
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

      // 1. Animated golden sunbeams drifting from upper-left sky
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(elapsed * 0.28 + i * 1.4) * 34;
        const rx = ox + drawW * (0.1 + i * 0.17) + sway;
        const rw = drawW * 0.075;
        const rayGrad = ctx.createLinearGradient(rx, oy, rx + 70, oy + drawH * 0.85);
        rayGrad.addColorStop(0, 'rgba(255, 250, 220, 0.18)');
        rayGrad.addColorStop(0.55, 'rgba(186, 248, 255, 0.08)');
        rayGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.3, oy);
        ctx.lineTo(rx + rw * 0.7, oy);
        ctx.lineTo(rx + rw * 2.2 + 60, oy + drawH * 0.85);
        ctx.lineTo(rx - rw * 0.1 + 40, oy + drawH * 0.85);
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
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.lineWidth = Math.max(1.1, 1.7 * b.scale);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12 * b.scale, flap);
        ctx.quadraticCurveTo(-5 * b.scale, -4.5 * b.scale, 0, 0);
        ctx.quadraticCurveTo(5 * b.scale, -4.5 * b.scale, 12 * b.scale, flap);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Surging animated waterfall sheets + bright foam ribbons flowing inside the 3 exact painted streams
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      // Soft glowing animated translucent water-column body pulsing down each waterfall
      for (let lane = 0; lane < 3; lane++) {
        const path = WATERFALL_PATHS[lane];
        const colW = path.halfW * drawW * (1.85 + Math.sin(elapsed * 6 + lane) * 0.14);
        const colGrad = ctx.createLinearGradient(
          ox + path.x0 * drawW,
          oy + path.y0 * drawH,
          ox + path.x1 * drawW,
          oy + path.y1 * drawH
        );
        colGrad.addColorStop(0, 'rgba(224, 254, 255, 0.22)');
        colGrad.addColorStop(0.5, 'rgba(125, 232, 250, 0.12)');
        colGrad.addColorStop(1, 'rgba(240, 254, 255, 0.34)');
        ctx.strokeStyle = colGrad;
        ctx.lineWidth = colW;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox + path.x0 * drawW, oy + path.y0 * drawH);
        ctx.lineTo(ox + path.x1 * drawW, oy + path.y1 * drawH);
        ctx.stroke();
      }

      for (const r of ribbons) {
        const path = WATERFALL_PATHS[r.lane];
        if (!reducedMotion) {
          r.t += r.speed * dt;
          if (r.t > 1) {
            r.t -= 1;
            if (r.lane < 2 && Math.random() < 0.42 && mist.length < 62) {
              mist.push({
                u: path.x1 + (Math.random() - 0.5) * path.halfW * 2.5,
                v: path.y1,
                vu: (Math.random() - 0.5) * 0.018,
                vv: -0.016 - Math.random() * 0.02,
                r: (0.011 + Math.random() * 0.018) * drawW,
                life: 0.85 + Math.random() * 0.8,
                maxLife: 1.65,
              });
            }
            if (r.lane === 1 && Math.random() < 0.28 && splashes.length < 85) {
              splashes.push({
                u: path.x1 + (Math.random() - 0.5) * path.halfW * 2.0,
                v: path.y1,
                vu: (Math.random() - 0.5) * 0.09,
                vv: -0.1 - Math.random() * 0.1,
                life: 0.42 + Math.random() * 0.22,
                maxLife: 0.64,
                size: 1.3 + Math.random() * 2.2,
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
        sg.addColorStop(0.5, `rgba(240, 255, 255, ${r.alpha})`);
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

      // Continuous concentric impact ripples radiating out of the main waterfall basin
      if (!reducedMotion) {
        basinRippleTimer += dt;
        if (basinRippleTimer > 0.45) {
          basinRippleTimer = 0;
          const mainFall = WATERFALL_PATHS[1];
          ripples.push({
            u: mainFall.x1 + (Math.random() - 0.5) * 0.025,
            v: mainFall.y1 + 0.02,
            ru: 0.012,
            life: 1.05,
            maxLife: 1.05,
          });
        }
      }

      // Embedded splash mist plumes right at the painted pool basins
      for (let i = mist.length - 1; i >= 0; i--) {
        const m = mist[i];
        m.life -= dt;
        m.u += m.vu * dt;
        m.v += m.vv * dt;
        m.r += dt * 11;
        if (m.life <= 0) {
          mist.splice(i, 1);
          continue;
        }
        const a = Math.sin((m.life / m.maxLife) * Math.PI) * 0.34;
        const mx = ox + m.u * drawW;
        const my = oy + m.v * drawH;
        const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r);
        mg.addColorStop(0, `rgba(244, 254, 255, ${a})`);
        mg.addColorStop(1, 'rgba(240, 253, 255, 0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3b. REALISTIC 3D FISH BLENDED INSIDE THE FALLING WATERFALL!
      for (const cf of cascadeFish) {
        const path = WATERFALL_PATHS[cf.lane];
        if (!reducedMotion) {
          cf.t += cf.speed * dt;
          cf.dropletTimer -= dt;
          if (cf.t >= 1) {
            const sx = path.x1 + cf.lateral * path.halfW * 0.65;
            const sy = path.y1;
            ripples.push({ u: sx, v: sy + 0.012, ru: 0.01, life: 0.9, maxLife: 0.9 });
            for (let k = 0; k < 8; k++) {
              splashes.push({
                u: sx,
                v: sy,
                vu: (Math.random() - 0.5) * 0.11,
                vv: -0.11 - Math.random() * 0.11,
                life: 0.48 + Math.random() * 0.2,
                maxLife: 0.68,
                size: 1.5 + Math.random() * 2.4,
              });
            }
            cf.t = -Math.random() * 0.12;
            cf.lateral = (Math.random() - 0.5) * 1.15;
            cf.species = SPECIES_LIST[Math.floor(Math.random() * SPECIES_LIST.length)];
          }
        }
        if (cf.t < 0) continue;

        const tt = cf.t;
        const arcShift = Math.sin(tt * Math.PI) * cf.arcOut * 0.6;
        const wobble = Math.sin(elapsed * cf.wobbleFreq + cf.phase) * cf.wobbleAmp * 0.7;
        const u = path.x0 + (path.x1 - path.x0) * tt + cf.lateral * path.halfW * 0.54 - arcShift + wobble;
        const v = path.y0 + (path.y1 - path.y0) * (tt * tt * 0.48 + tt * 0.52);

        if (!reducedMotion && cf.dropletTimer <= 0 && splashes.length < 95) {
          cf.dropletTimer = 0.07 + Math.random() * 0.06;
          splashes.push({
            u,
            v,
            vu: (Math.random() - 0.5) * 0.03,
            vv: -0.02 + Math.random() * 0.02,
            life: 0.28,
            maxLife: 0.28,
            size: 1.2 + Math.random() * 1.4,
          });
        }

        const fx = ox + u * drawW;
        const fy = oy + v * drawH;
        const fs = cf.size * drawW * 0.94;
        const fadeEdges = Math.min(1, tt * 4.2) * (tt > 0.8 ? Math.max(0.18, (1 - tt) * 5) : 1);
        const alpha = fadeEdges * 0.78;
        const pitch = Math.PI * 0.46 + Math.sin(elapsed * 8 + cf.phase) * 0.18 + cf.spin * 0.7;
        const wag = Math.sin(elapsed * 22 + cf.phase) * fs * 0.44;
        // Pass soft submergedDepth so fish get translucent turquoise water-absorption blending
        drawGlossyFish(fx, fy, fs, cf.species, pitch, cf.lateral >= 0 ? -1 : 1, wag, alpha, elapsed, cf.phase, 0.72);
      }

      // Translucent foreground waterfall spray & foam veil drawn RIGHT OVER the fish for authentic depth!
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let lane = 0; lane < 3; lane++) {
        const path = WATERFALL_PATHS[lane];
        const veilGrad = ctx.createLinearGradient(
          ox + path.x0 * drawW,
          oy + path.y0 * drawH,
          ox + path.x1 * drawW,
          oy + path.y1 * drawH
        );
        veilGrad.addColorStop(0, 'rgba(235, 254, 255, 0.14)');
        veilGrad.addColorStop(0.45, 'rgba(186, 246, 255, 0.26)');
        veilGrad.addColorStop(0.85, 'rgba(235, 254, 255, 0.34)');
        veilGrad.addColorStop(1, 'rgba(255, 255, 255, 0.42)');
        ctx.strokeStyle = veilGrad;
        ctx.lineWidth = path.halfW * drawW * 1.95;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ox + path.x0 * drawW, oy + path.y0 * drawH);
        ctx.lineTo(ox + path.x1 * drawW, oy + path.y1 * drawH);
        ctx.stroke();
      }
      // Subtle foreground shimmer streaks over pouring fish
      for (let i = 0; i < ribbons.length; i += 3) {
        const r = ribbons[i];
        const path = WATERFALL_PATHS[r.lane];
        const t0 = r.t;
        const t1 = Math.min(1, r.t + r.len * 0.85);
        const x0 = ox + (path.x0 + (path.x1 - path.x0) * t0 + r.offset * path.halfW * 0.78) * drawW;
        const y0 = oy + (path.y0 + (path.y1 - path.y0) * t0) * drawH;
        const x1 = ox + (path.x0 + (path.x1 - path.x0) * t1 + r.offset * path.halfW * 0.78) * drawW;
        const y1 = oy + (path.y0 + (path.y1 - path.y0) * t1) * drawH;
        ctx.strokeStyle = `rgba(244, 255, 255, ${r.alpha * 0.5})`;
        ctx.lineWidth = Math.max(1.2, r.width * 0.7);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      ctx.restore();

      // 4. UPPER pool animated shimmering ripples
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 10; i++) {
        const u = 0.72 + ((i * 0.02 + elapsed * 0.018) % 0.16);
        const v = 0.275 + (i % 3) * 0.022;
        const pulse = (Math.sin(elapsed * 3.8 + i * 1.4) + 1) * 0.5;
        ctx.fillStyle = `rgba(224, 252, 255, ${0.16 + pulse * 0.3})`;
        ctx.beginPath();
        ctx.ellipse(
          ox + u * drawW,
          oy + v * drawH,
          (9 + pulse * 11) * (drawW / 1000),
          2.0,
          0,
          0,
          Math.PI * 2
        );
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
          f.v = f.leapBaseV + Math.sin(elapsed * 2.0 + f.phase) * 0.012;
          if (f.u < 0.15) {
            f.u = 0.15;
            f.vu = Math.abs(f.vu);
          } else if (f.u > 0.52) {
            f.u = 0.52;
            f.vu = -Math.abs(f.vu);
          }
          if (f.depth > 0.65 && f.u > 0.2 && f.u < 0.45 && Math.random() < 0.003) {
            f.leaping = true;
            f.vv = -0.35;
            ripples.push({ u: f.u, v: f.leapBaseV, ru: 0.006, life: 0.75, maxLife: 0.75 });
          }
        }
      }

      // 5. EMBEDDED OPEN LAGOON WATER: animated 3D wave swells, caustics, fish & ripples strictly inside water!
      ctx.save();
      traceLagoonClip(ox, oy, drawW, drawH);
      ctx.clip();

      // Animated moving caustic light mesh behind and across the lagoon water
      drawWaterSwells(
        ox + 0.08 * drawW,
        oy + 0.66 * drawH,
        drawW * 0.66,
        drawH * 0.34,
        elapsed,
        9,
        1.15
      );

      // Sort back-to-front so deep faint fish swim behind nearer fish
      const sorted = [...fishSchool].sort((a, b) => a.depth - b.depth);
      for (const f of sorted) {
        if (!f.leaping) {
          const wag = Math.sin(elapsed * (f.depth < 0.4 ? 9 : 13) + f.phase) * f.size * drawW * 0.36;
          drawGlossyFish(
            ox + f.u * drawW,
            oy + f.v * drawH,
            f.size * drawW,
            f.species,
            Math.sin(elapsed * 2 + f.phase) * 0.08,
            f.vu >= 0 ? 1 : -1,
            wag,
            0.34 + f.depth * 0.48,
            elapsed,
            f.phase,
            f.depth
          );
        }
      }

      // Translucent shimmering water-surface film flowing across all submerged fish!
      ctx.globalCompositeOperation = 'screen';
      for (const sp of sparkles) {
        if (!reducedMotion) {
          sp.u += sp.vu * dt;
          if (sp.u > 0.68) sp.u = 0.1;
        }
        const pulse = (Math.sin(elapsed * sp.speed + sp.phase) + 1) * 0.5;
        ctx.fillStyle = `rgba(220, 254, 255, ${0.14 + pulse * 0.36})`;
        ctx.beginPath();
        ctx.ellipse(
          ox + sp.u * drawW,
          oy + sp.v * drawH,
          sp.w * drawW * (0.65 + pulse * 0.55),
          1.4 + pulse * 1.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      // Ripple rings on water surface where waterfall crashes & fish breach
      ctx.globalCompositeOperation = 'source-over';
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.life -= dt;
        r.ru += dt * 0.05;
        if (r.life <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        const a = (r.life / r.maxLife) * 0.72;
        ctx.strokeStyle = `rgba(235, 254, 255, ${a})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(
          ox + r.u * drawW,
          oy + r.v * drawH,
          r.ru * drawW,
          r.ru * drawW * 0.25,
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }
      ctx.restore();

      // 6. Portrait-only living extended deep ocean window below painting (3D waves, underwater light shafts, rising bubbles!)
      if (isPortrait) {
        const extTop = oy + drawH - 18;
        if (extTop < height) {
          const extH = height - extTop;

          // Plunging translucent underwater sun shafts
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          for (let i = 0; i < 4; i++) {
            const sx = width * (0.14 + i * 0.24) + Math.sin(elapsed * 0.45 + i * 1.8) * 28;
            const sg = ctx.createLinearGradient(sx, extTop, sx + 28, height);
            sg.addColorStop(0, 'rgba(125, 240, 255, 0.2)');
            sg.addColorStop(0.55, 'rgba(34, 211, 238, 0.08)');
            sg.addColorStop(1, 'rgba(6, 78, 99, 0)');
            ctx.fillStyle = sg;
            ctx.beginPath();
            ctx.moveTo(sx - 18, extTop);
            ctx.lineTo(sx + 26, extTop);
            ctx.lineTo(sx + 68, height);
            ctx.lineTo(sx - 22, height);
            ctx.closePath();
            ctx.fill();
          }
          ctx.restore();

          // Rolling layered 3D ocean swell bands
          for (let layer = 0; layer < 3; layer++) {
            const yBase = extTop + 12 + layer * (extH * 0.26);
            const speed = (layer % 2 === 0 ? 1 : -1) * (28 + layer * 14);
            const amp = 6 + layer * 3.5;
            ctx.fillStyle =
              layer === 0
                ? 'rgba(14, 165, 194, 0.22)'
                : layer === 1
                  ? 'rgba(8, 114, 146, 0.26)'
                  : 'rgba(4, 62, 86, 0.34)';
            ctx.beginPath();
            ctx.moveTo(-10, height + 4);
            for (let x = -10; x <= width + 20; x += 18) {
              const wy =
                yBase +
                Math.sin((x + elapsed * speed) * 0.02 + layer * 1.5) * amp +
                Math.cos((x - elapsed * speed * 0.55) * 0.042 + layer) * (amp * 0.45);
              ctx.lineTo(x, wy);
            }
            ctx.lineTo(width + 20, height + 4);
            ctx.closePath();
            ctx.fill();
          }

          drawWaterSwells(0, extTop + 4, width, extH, elapsed, 8, 1.0);

          // Rising iridescent underwater pearl bubbles
          for (let i = 0; i < 20; i++) {
            const bx = ((i * 53 + Math.sin(elapsed * 1.4 + i) * 14) % width + width) % width;
            const by =
              extTop + (((i * 39 - elapsed * (22 + (i % 4) * 10)) % extH) + extH) % extH;
            const br = 1.6 + (i % 3) * 1.4;
            ctx.strokeStyle = 'rgba(207, 250, 254, 0.48)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(bx, by, br, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
            ctx.beginPath();
            ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.28, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 7. Rare leaping fish breaking gracefully above the lagoon surface + splash crown droplets
      for (const f of fishSchool) {
        if (f.leaping) {
          const facing = f.vu >= 0 ? 1 : -1;
          const pitch = Math.max(-0.75, Math.min(0.75, f.vv * 2.2 * facing));
          const wag = Math.sin(elapsed * 18 + f.phase) * f.size * drawW * 0.42;
          drawGlossyFish(
            ox + f.u * drawW,
            oy + f.v * drawH,
            f.size * drawW,
            f.species,
            pitch,
            facing,
            wag,
            0.96,
            elapsed,
            f.phase
          );
        }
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
        ctx.fillStyle = `rgba(235, 253, 255, ${(s.life / s.maxLife) * 0.92})`;
        ctx.beginPath();
        ctx.arc(ox + s.u * drawW, oy + s.v * drawH, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 8. Abundant moving iridescent bubbles drifting across the whole viewport!
      for (const ab of ambientBubbles) {
        if (!reducedMotion) {
          ab.yNorm -= ab.speed * dt;
          if (ab.yNorm < -0.06) {
            ab.yNorm = 1.06;
            ab.xNorm = Math.random();
          }
        }
        const bx = ab.xNorm * width + Math.sin(elapsed * ab.wobbleFreq + ab.phase) * ab.wobbleAmp;
        const by = ab.yNorm * height;
        const br = ab.r;
        ctx.save();
        const bGrad = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, br * 0.1, bx, by, br);
        bGrad.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
        bGrad.addColorStop(0.65, `hsla(${ab.hue}, 90%, 82%, 0.08)`);
        bGrad.addColorStop(1, `hsla(${(ab.hue + 40) % 360}, 95%, 86%, 0.38)`);
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(224, 252, 255, 0.55)';
        ctx.lineWidth = Math.max(0.8, br * 0.12);
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 9. Interactive floating giant soap bubbles carrying cute fish (tap to pop or auto-pop!)
      if (!reducedMotion) {
        nextBubbleTimer -= dt;
        if (nextBubbleTimer <= 0 && floatingBubbles.length < 2) {
          spawnFloatingBubble();
          nextBubbleTimer = 4.6 + Math.random() * 2.8;
        }
      }

      for (let i = floatingBubbles.length - 1; i >= 0; i--) {
        const b = floatingBubbles[i];
        if (!reducedMotion) {
          b.life += dt;
          b.x += b.vx * dt;
          b.y += (b.vy + Math.sin(elapsed * 1.9 + b.phase) * 16) * dt;
          if (b.y < b.r + 36) b.vy = Math.abs(b.vy) + 6;
          if (b.y > height * 0.6) b.vy = -Math.abs(b.vy) - 4;
          const wellInside = b.x > b.r * 1.6 && b.x < width - b.r * 1.6;
          if (b.life >= b.maxLife || (wellInside && b.life > b.maxLife * 0.72 && Math.random() < dt * 0.45)) {
            popFloatingBubble(i, false);
            continue;
          }
          if (b.x < -b.r * 3 || b.x > width + b.r * 3) {
            floatingBubbles.splice(i, 1);
            continue;
          }
        }

        // Draw tiny swimming fish inside the soap bubble
        for (const f of b.fish) {
          const fx = b.x + f.ox + Math.sin(elapsed * 3.1 + f.phase) * 4;
          const fy = b.y + f.oy + Math.cos(elapsed * 2.6 + f.phase) * 3;
          const wag = Math.sin(elapsed * 14 + f.phase) * f.size * 0.35;
          drawGlossyFish(fx, fy, f.size, f.species, Math.sin(elapsed * 2.5 + f.phase) * 0.12, f.facing, wag, 0.94, elapsed, f.phase);
        }

        // Iridescent soap-bubble shell
        ctx.save();
        const wobbleR = b.r * (1 + Math.sin(elapsed * 4.2 + b.phase) * 0.03);
        const sg = ctx.createRadialGradient(
          b.x - wobbleR * 0.3,
          b.y - wobbleR * 0.35,
          wobbleR * 0.1,
          b.x,
          b.y,
          wobbleR
        );
        sg.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
        sg.addColorStop(0.58, 'rgba(186, 245, 255, 0.08)');
        sg.addColorStop(0.86, 'rgba(249, 168, 212, 0.24)');
        sg.addColorStop(1, 'rgba(103, 232, 249, 0.52)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(b.x, b.y, wobbleR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(240, 253, 255, 0.78)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Rainbow shimmer rim arc
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(b.x, b.y, wobbleR - 3, Math.PI * 1.15, Math.PI * 1.55);
        ctx.stroke();

        // Crisp glossy window highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.ellipse(
          b.x - wobbleR * 0.34,
          b.y - wobbleR * 0.34,
          wobbleR * 0.2,
          wobbleR * 0.11,
          -0.65,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();
      }

      // Pop burst rings
      for (let i = popRings.length - 1; i >= 0; i--) {
        const pr = popRings[i];
        pr.life -= dt;
        pr.r += dt * 115;
        if (pr.life <= 0) {
          popRings.splice(i, 1);
          continue;
        }
        const a = pr.life / pr.maxLife;
        ctx.strokeStyle = `rgba(224, 252, 255, ${a * 0.85})`;
        ctx.lineWidth = 2.5 * a;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Falling fish released from popped bubbles
      for (let i = droppedFish.length - 1; i >= 0; i--) {
        const df = droppedFish[i];
        if (!reducedMotion) {
          df.age += dt;
          df.vy += 420 * dt;
          df.x += df.vx * dt;
          df.y += df.vy * dt;
          df.rot += df.vr * dt;
          if (df.toGlass) {
            df.scale += dt * 3.1;
            if (df.age >= 0.42 || df.scale >= 2.25) {
              // Playful PG water-splash splat onto the front glass screen! (Zero blood!)
              screenSplats.push({
                x: Math.max(48, Math.min(width - 48, df.x)),
                y: Math.max(76, Math.min(height * 0.62, df.y)),
                size: df.size * 2.15,
                species: df.species,
                rot: (Math.random() - 0.5) * 0.7,
                age: 0,
                holdTime: 1.15,
                fadeTime: 0.9,
                ringRadius: df.size * 1.1,
                droplets: Array.from({ length: 6 }, () => ({
                  dx: (Math.random() - 0.5) * df.size * 4.4,
                  dy: (Math.random() - 0.5) * df.size * 2.8,
                  r: 3 + Math.random() * 5,
                  speed: 26 + Math.random() * 34,
                })),
              });
              droppedFish.splice(i, 1);
              continue;
            }
          } else if (df.y > height + 80) {
            droppedFish.splice(i, 1);
            continue;
          }
        }
        const wag = Math.sin(elapsed * 20 + df.phase) * df.size * 0.4;
        drawGlossyFish(
          df.x,
          df.y,
          df.size * df.scale,
          df.species,
          df.rot,
          df.facing,
          wag,
          0.98,
          elapsed,
          df.phase
        );
      }

      // 10. Playful PG cartoon fish playfully splatted on the front glass (clear water splash ONLY — zero blood!)
      for (let i = screenSplats.length - 1; i >= 0; i--) {
        const sp = screenSplats[i];
        if (!reducedMotion) {
          sp.age += dt;
          sp.ringRadius += dt * 95;
          if (sp.age > sp.holdTime) {
            sp.y += (sp.age - sp.holdTime) * 145 * dt + 22 * dt; // gently slips downward off the glass!
          }
          if (sp.age >= sp.holdTime + sp.fadeTime || sp.y > height + 100) {
            screenSplats.splice(i, 1);
            continue;
          }
        }
        const fade =
          sp.age > sp.holdTime
            ? Math.max(0, 1 - (sp.age - sp.holdTime) / sp.fadeTime)
            : 1;
        const pal = getPalette(sp.species);
        const s = sp.size;
        const squish = sp.age < 0.14 ? 1.18 - sp.age * 1.2 : 1.0 + Math.sin(sp.age * 14) * 0.03 * fade;

        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.globalAlpha = fade;

        // Expanding clear water ring on glass
        if (sp.age < 0.55) {
          ctx.strokeStyle = `rgba(224, 252, 255, ${(1 - sp.age / 0.55) * 0.72})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, sp.ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Clear sliding water droplets around the fish (strictly water, zero blood!)
        for (const d of sp.droplets) {
          const slide = sp.age > sp.holdTime * 0.45 ? (sp.age - sp.holdTime * 0.45) * d.speed : 0;
          ctx.fillStyle = 'rgba(214, 250, 255, 0.65)';
          ctx.beginPath();
          ctx.ellipse(d.dx, d.dy + slide, d.r * 0.85, d.r * 1.18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.beginPath();
          ctx.arc(d.dx - d.r * 0.25, d.dy + slide - d.r * 0.3, d.r * 0.26, 0, Math.PI * 2);
          ctx.fill();
        }

        // Squished cute fish pressed against glass
        ctx.rotate(sp.rot);
        ctx.scale(squish, 1 / Math.max(0.82, squish));

        // Splayed tail & fins
        ctx.fillStyle = pal.fin;
        ctx.beginPath();
        ctx.moveTo(-s * 0.65, 0);
        ctx.lineTo(-s * 1.45, -s * 0.68);
        ctx.lineTo(-s * 1.28, 0);
        ctx.lineTo(-s * 1.45, s * 0.68);
        ctx.closePath();
        ctx.fill();

        const bGrad = ctx.createRadialGradient(-s * 0.1, -s * 0.15, s * 0.1, 0, 0, s * 1.15);
        bGrad.addColorStop(0, pal.top);
        bGrad.addColorStop(0.65, pal.mid);
        bGrad.addColorStop(1, pal.deep);
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 1.04, s * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();

        // Stripes for clown/tang
        if (sp.species === 'clown') {
          ctx.fillStyle = pal.stripe;
          ctx.beginPath();
          ctx.ellipse(-s * 0.12, 0, s * 0.16, s * 0.66, 0.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(s * 0.34, 0, s * 0.1, s * 0.56, -0.05, 0, Math.PI * 2);
          ctx.fill();
        }

        // Big silly cartoon wide eyes pressed flat on glass!
        for (const ey of [-s * 0.22, s * 0.22]) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(s * 0.44, ey, s * 0.23, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(s * 0.47, ey, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(s * 0.51, ey - s * 0.05, s * 0.04, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cute tiny surprised "O" mouth pressed on the glass
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s * 0.82, 0, s * 0.1, 0, Math.PI * 2);
        ctx.stroke();

        // Glass sheen across flattened fish
        ctx.fillStyle = 'rgba(240, 253, 255, 0.36)';
        ctx.beginPath();
        ctx.ellipse(-s * 0.06, -s * 0.26, s * 0.58, s * 0.18, -0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      // Subtle soft edge fade strictly beneath bottom edge for crisp button readability
      const botFade = ctx.createLinearGradient(0, height * 0.72, 0, height);
      botFade.addColorStop(0, 'rgba(3, 22, 28, 0)');
      botFade.addColorStop(0.55, 'rgba(3, 22, 28, 0.24)');
      botFade.addColorStop(1, 'rgba(3, 18, 24, 0.62)');
      ctx.fillStyle = botFade;
      ctx.fillRect(0, height * 0.72, width, height * 0.28);

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('resize', resize);
      tapHandlerRef.current = null;
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    tapHandlerRef.current?.(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      onPointerDown={handlePointerDown}
      className="absolute inset-0 w-full h-full"
    />
  );
};
