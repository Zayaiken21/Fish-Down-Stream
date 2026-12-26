import biomeTropical from '../assets/images/biome_tropical_sky_1798319770590.jpg';
import biomeCanyon from '../assets/images/biome_canyon_sky_1798319771499.jpg';
import biomeArctic from '../assets/images/biome_arctic_sky_1798319771677.jpg';
import { sound } from './audio';
import { WORLD_H, WORLD_W } from './levels';
import {
  MAT_DIRT,
  MAT_EMPTY,
  MAT_GATE,
  MAT_ICE,
  MAT_PLANT,
  MAT_ROCK,
  TOOL_META,
  TOOL_ORDER,
  type ActiveBoulder,
  type ActiveCloud,
  type ActiveCoin,
  type ActiveHazard,
  type ActiveSwitch,
  type BiomeId,
  type Fish,
  type FishSpecies,
  type GameMode,
  type HudSnapshot,
  type LevelDef,
  type Particle,
  type PlacedFan,
  type PlacedNet,
  type PlacedVortex,
  type PlayerCommand,
  type Projectile,
  type TerrainShape,
  type ToolId,
  type WaterDrop,
} from './types';

const CELL = 4;
const GW = Math.floor(WORLD_W / CELL); // 250
const GH = Math.floor(WORLD_H / CELL); // 155
const MAX_WATER = 680;
const HASH_CELL = 18;
const HASH_W = Math.ceil(WORLD_W / HASH_CELL) + 1;
const HASH_H = Math.ceil(WORLD_H / HASH_CELL) + 1;

interface SpawnerRuntime {
  x: number;
  y: number;
  remainingFish: number;
  waterAcc: number;
  fishAcc: number;
  waterRate: number;
  fishRate: number;
  spreadX: number;
  popped: boolean;
  bubblePulse: number;
}

const BIOME_PALETTE: Record<
  BiomeId,
  {
    rockBase: [number, number, number];
    rockShade: [number, number, number];
    dirtBase: [number, number, number];
    dirtTop: [number, number, number];
    oceanTop: string;
    oceanBottom: string;
    waterCore: string;
    waterEdge: string;
  }
> = {
  tropical: {
    rockBase: [58, 79, 88],
    rockShade: [37, 53, 60],
    dirtBase: [168, 121, 78],
    dirtTop: [76, 175, 92],
    oceanTop: 'rgba(14, 165, 194, 0.72)',
    oceanBottom: 'rgba(6, 78, 99, 0.96)',
    waterCore: 'rgba(56, 224, 250, 0.88)',
    waterEdge: 'rgba(14, 165, 233, 0.42)',
  },
  canyon: {
    rockBase: [86, 62, 54],
    rockShade: [54, 37, 32],
    dirtBase: [204, 122, 68],
    dirtTop: [232, 168, 96],
    oceanTop: 'rgba(20, 148, 178, 0.72)',
    oceanBottom: 'rgba(12, 62, 82, 0.96)',
    waterCore: 'rgba(52, 211, 240, 0.88)',
    waterEdge: 'rgba(14, 148, 210, 0.42)',
  },
  arctic: {
    rockBase: [50, 68, 92],
    rockShade: [30, 44, 62],
    dirtBase: [195, 220, 238],
    dirtTop: [240, 250, 255],
    oceanTop: 'rgba(16, 138, 178, 0.72)',
    oceanBottom: 'rgba(8, 42, 68, 0.97)',
    waterCore: 'rgba(103, 232, 249, 0.88)',
    waterEdge: 'rgba(34, 211, 238, 0.42)',
  },
};

export interface PointerAimState {
  active: boolean;
  startX: number;
  startY: number;
  curX: number;
  curY: number;
  isTouch: boolean;
}

export class DownstreamEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private terrainCanvas: HTMLCanvasElement;
  private terrainCtx: CanvasRenderingContext2D;
  private terrainImg: ImageData;

  private grid: Uint8Array = new Uint8Array(GW * GH);
  private hashHeads: Int32Array = new Int32Array(HASH_W * HASH_H);
  private hashNext: Int32Array = new Int32Array(MAX_WATER);

  private level!: LevelDef;
  private mode: GameMode = 'adventure';
  private survivalWave = 1;

  private drops: WaterDrop[] = [];
  private fish: Fish[] = [];
  private spawners: SpawnerRuntime[] = [];
  private hazards: ActiveHazard[] = [];
  private boulders: ActiveBoulder[] = [];
  private clouds: ActiveCloud[] = [];
  private switches: ActiveSwitch[] = [];
  private coins: ActiveCoin[] = [];
  private fans: PlacedFan[] = [];
  private vortices: PlacedVortex[] = [];
  private nets: PlacedNet[] = [];
  private projectiles: Projectile[] = [];
  private particles: Particle[] = [];

  private tools: Record<ToolId, number> = {
    bomb: 0,
    plant: 0,
    harpoon: 0,
    fan: 0,
    freeze: 0,
    vortex: 0,
    net: 0,
  };
  private selectedTool: ToolId = 'bomb';
  private aim: PointerAimState = {
    active: false,
    startX: 0,
    startY: 0,
    curX: 0,
    curY: 0,
    isTouch: false,
  };

  private nextId = 1;
  private tick = 0;
  private elapsed = 0;
  private speed: 1 | 2 = 1;
  private paused = false;
  private outcome: 'playing' | 'won' | 'lost' = 'playing';
  private outcomeDelay = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitstop = 0;
  private showHint = true;

  private spawnedFish = 0;
  private savedFish = 0;
  private lostFish = 0;
  private coinsEarned = 0;
  private totalCoinsBank = 0;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;

  private rafId = 0;
  private lastFrame = 0;
  private lastHudEmit = 0;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private onOutcome: (snapshot: HudSnapshot) => void;
  private onSpendCoin: (amount: number) => boolean;

  private bgImages: Partial<Record<BiomeId, HTMLImageElement>> = {};
  private bgSources: Record<BiomeId, string> = {
    tropical: biomeTropical,
    canyon: biomeCanyon,
    arctic: biomeArctic,
  };

  private terrainDirty = true;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onHudUpdate: (snapshot: HudSnapshot) => void;
      onOutcome: (snapshot: HudSnapshot) => void;
      onSpendCoin: (amount: number) => boolean;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;

    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = GW;
    this.terrainCanvas.height = GH;
    const tCtx = this.terrainCanvas.getContext('2d');
    if (!tCtx) throw new Error('Offscreen terrain canvas unavailable');
    this.terrainCtx = tCtx;
    this.terrainImg = tCtx.createImageData(GW, GH);

    this.onHudUpdate = callbacks.onHudUpdate;
    this.onOutcome = callbacks.onOutcome;
    this.onSpendCoin = callbacks.onSpendCoin;

    this.preloadBackgrounds();
  }

  private preloadBackgrounds() {
    (Object.keys(this.bgSources) as BiomeId[]).forEach((biome) => {
      const img = new Image();
      img.src = this.bgSources[biome];
      this.bgImages[biome] = img;
    });
  }

  startLoop() {
    if (this.rafId) return;
    this.lastFrame = performance.now();
    const frame = (now: number) => {
      const rawDt = Math.min(0.033, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      if (!this.paused) {
        const aimSlow = this.aim.active && this.aim.isTouch && this.outcome === 'playing' ? 0.45 : 1;
        const simSteps = this.speed === 2 ? 2 : 1;
        for (let s = 0; s < simSteps; s++) {
          this.step(rawDt * aimSlow);
        }
      }

      this.render();

      if (now - this.lastHudEmit > 85) {
        this.emitHud();
        this.lastHudEmit = now;
      }

      this.rafId = requestAnimationFrame(frame);
    };
    this.rafId = requestAnimationFrame(frame);
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  loadLevel(level: LevelDef, mode: GameMode, coinsBank: number, survivalWave = 1) {
    this.level = level;
    this.mode = mode;
    this.survivalWave = survivalWave;
    this.totalCoinsBank = coinsBank;

    this.drops = [];
    this.fish = [];
    this.fans = [];
    this.vortices = [];
    this.nets = [];
    this.projectiles = [];
    this.particles = [];

    this.nextId = 1;
    this.tick = 0;
    this.elapsed = 0;
    this.outcome = 'playing';
    this.outcomeDelay = 0;
    this.paused = false;
    this.shakeTimer = 0;
    this.hitstop = 0;
    this.showHint = true;

    this.spawnedFish = 0;
    this.savedFish = 0;
    this.lostFish = 0;
    this.coinsEarned = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;

    // Reset tools
    for (const id of TOOL_ORDER) {
      if (mode === 'freeplay') {
        this.tools[id] = 99;
      } else {
        this.tools[id] = level.tools[id] ?? 0;
      }
    }
    const firstAvailable = TOOL_ORDER.find((t) => this.tools[t] > 0) ?? 'bomb';
    this.selectedTool = firstAvailable;

    // Build terrain bitmap
    this.grid.fill(MAT_EMPTY);
    for (const shape of level.terrain) {
      this.rasterizeShape(shape);
    }

    // Build switches & draw their closed gates
    this.switches = level.switches.map((sw) => {
      this.fillRectGrid(sw.gateRect.x, sw.gateRect.y, sw.gateRect.w, sw.gateRect.h, MAT_GATE);
      return { ...sw, progress: 0, activated: false, angle: 0 };
    });

    this.hazards = level.hazards.map((h) => ({
      ...h,
      vx: h.speed,
      vy: 0,
      facing: 1,
      phase: Math.random() * Math.PI * 2,
      alive: true,
      stunTimer: 0,
      awake: !h.dormant,
      swoopTarget: null,
      jawOpen: 0,
    }));

    this.boulders = level.boulders.map((b) => ({
      ...b,
      vx: 0,
      vy: 0,
      angle: 0,
      resting: false,
    }));

    this.clouds = level.clouds.map((c) => ({
      ...c,
      hp: 1.4,
      vx: 0,
      phase: Math.random() * Math.PI * 2,
      zapTimer: 2.2 + Math.random() * 1.5,
    }));

    this.coins = level.coins.map((c, idx) => ({
      ...c,
      collected: false,
      phase: idx * 0.65,
    }));

    this.spawners = level.spawners.map((sp) => ({
      x: sp.x,
      y: sp.y,
      remainingFish: sp.fishCount,
      waterAcc: sp.initialBurst ? 14 : 0,
      fishAcc: 0,
      waterRate: sp.waterRate,
      fishRate: sp.fishRate,
      spreadX: sp.spreadX,
      popped: false,
      bubblePulse: 0,
    }));

    this.rebuildTerrainImage();
    this.terrainDirty = false;
    this.aim.active = false;
    this.emitHud();
  }

  setCoinsBank(coins: number) {
    this.totalCoinsBank = coins;
  }

  setSelectedTool(tool: ToolId) {
    this.selectedTool = tool;
    this.aim.active = false;
    sound.click();
    this.emitHud();
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    this.emitHud();
  }

  toggleSpeed() {
    this.speed = this.speed === 1 ? 2 : 1;
    sound.click();
    this.emitHud();
  }

  triggerRainBurst() {
    if (this.mode !== 'freeplay' && this.outcome !== 'playing') return;
    sound.splash();
    for (const sp of this.spawners) {
      for (let i = 0; i < 28; i++) {
        if (this.drops.length >= MAX_WATER) break;
        this.drops.push({
          x: sp.x + (Math.random() - 0.5) * sp.spreadX * 1.6,
          y: sp.y + (Math.random() - 0.5) * 18,
          vx: (Math.random() - 0.5) * 80,
          vy: 60 + Math.random() * 80,
          age: 0,
        });
      }
    }
    this.addFloatingText(WORLD_W / 2, 110, 'RAIN BURST', '#67e8f9');
  }

  buyTool(tool: ToolId): boolean {
    const cost = TOOL_META[tool].coinCost;
    if (this.onSpendCoin(cost)) {
      this.tools[tool] = (this.tools[tool] || 0) + 1;
      this.selectedTool = tool;
      sound.coin();
      this.emitHud();
      return true;
    }
    return false;
  }

  // Unified pointer input from Canvas (in world coords 0..1000, 0..620)
  onPointerDown(wx: number, wy: number, isTouch: boolean) {
    sound.unlock();
    if (this.paused || this.outcome !== 'playing') return;
    if (this.tools[this.selectedTool] <= 0 && this.mode !== 'freeplay') {
      return;
    }

    const meta = TOOL_META[this.selectedTool];
    if (!meta.draggable) {
      this.dispatchToolCommand(this.selectedTool, wx, wy);
      return;
    }

    this.aim = {
      active: true,
      startX: wx,
      startY: wy,
      curX: wx,
      curY: wy,
      isTouch,
    };
  }

  onPointerMove(wx: number, wy: number) {
    if (!this.aim.active) return;
    this.aim.curX = wx;
    this.aim.curY = wy;
  }

  onPointerUp(wx: number, wy: number) {
    if (!this.aim.active) return;
    const { startX, startY } = this.aim;
    this.aim.active = false;
    this.dispatchToolCommand(this.selectedTool, startX, startY, wx, wy);
  }

  onPointerCancel() {
    this.aim.active = false;
  }

  private dispatchToolCommand(tool: ToolId, x1: number, y1: number, x2?: number, y2?: number) {
    const cmd: PlayerCommand = {
      id: `local-${this.tick}-${this.nextId}`,
      playerId: 'local-player',
      tick: this.tick,
      tool,
      x1,
      y1,
      x2,
      y2,
      timestamp: Date.now(),
    };
    this.executeCommand(cmd);
  }

  /**
   * Authoritative command entry point — designed so future single-host
   * multiplayer can route remote player commands through this exact method.
   */
  public executeCommand(cmd: PlayerCommand): boolean {
    const { tool, x1, y1 } = cmd;
    const x2 = cmd.x2 ?? x1 + 60;
    const y2 = cmd.y2 ?? y1;

    if (this.outcome !== 'playing') return false;
    if (this.mode !== 'freeplay' && (this.tools[tool] ?? 0) <= 0) return false;

    if (this.mode !== 'freeplay') {
      this.tools[tool] = Math.max(0, this.tools[tool] - 1);
    }
    this.showHint = false;

    switch (tool) {
      case 'bomb': {
        this.projectiles.push({
          id: this.nextId++,
          type: 'bomb',
          x: x1,
          y: Math.max(10, y1 - 120),
          vx: 0,
          vy: 140,
          targetX: x1,
          targetY: y1,
          life: 0.24,
          angle: 0,
        });
        break;
      }
      case 'plant': {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 22) {
          // Single tap sprouts a horizontal dam leaf wall
          this.sproutPlantSegment(x1 - 44, y1, x1 + 44, y1);
        } else {
          const clamped = Math.min(185, len);
          const nx = dx / len;
          const ny = dy / len;
          this.sproutPlantSegment(x1, y1, x1 + nx * clamped, y1 + ny * clamped);
        }
        sound.plant();
        this.terrainDirty = true;
        break;
      }
      case 'harpoon': {
        const startX = x1 < WORLD_W * 0.5 ? 0 : WORLD_W;
        const startY = Math.max(40, Math.min(WORLD_H - 80, y1 + 40));
        const ang = Math.atan2(y1 - startY, x1 - startX);
        const speed = 980;
        this.projectiles.push({
          id: this.nextId++,
          type: 'harpoon',
          x: x1,
          y: y1,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          targetX: x1,
          targetY: y1,
          life: 0.14,
          angle: ang,
        });
        // Immediate forgiving hit check around tap point for great mobile feel
        this.triggerHarpoonStrike(x1, y1);
        sound.harpoon();
        break;
      }
      case 'fan': {
        let dx = x2 - x1;
        let dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 16) {
          dx = 1;
          dy = -0.15;
        } else {
          dx /= len;
          dy /= len;
        }
        this.fans.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          dx,
          dy,
          range: 210,
          strength: 470,
          phase: 0,
          life: 14,
        });
        if (this.fans.length > 4) this.fans.shift();
        sound.fan();
        this.particles.push({
          x: x1,
          y: y1,
          vx: 0,
          vy: 0,
          life: 0.3,
          maxLife: 0.3,
          size: 28,
          color: '#38bdf8',
          kind: 'ring',
        });
        break;
      }
      case 'freeze': {
        this.triggerFreezeBlast(x1, y1, TOOL_META.freeze.radius);
        sound.freeze();
        break;
      }
      case 'vortex': {
        let dx = x2 - x1;
        let dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 18) {
          dx = 0.52;
          dy = -0.85;
        } else {
          dx /= len;
          dy /= len;
        }
        this.vortices.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          radius: 108,
          launchX: dx,
          launchY: dy,
          phase: 0,
          life: 13,
        });
        if (this.vortices.length > 3) this.vortices.shift();
        sound.vortex();
        break;
      }
      case 'net': {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 30) {
          this.nets.push({
            id: this.nextId++,
            x1: x1 - 72,
            y1: y1 + 8,
            x2: x1 + 72,
            y2: y1 - 8,
            bouncePhase: 0,
          });
        } else {
          const clamped = Math.min(240, len);
          const nx = dx / len;
          const ny = dy / len;
          this.nets.push({
            id: this.nextId++,
            x1,
            y1,
            x2: x1 + nx * clamped,
            y2: y1 + ny * clamped,
            bouncePhase: 0,
          });
        }
        if (this.nets.length > 5) this.nets.shift();
        sound.net();
        break;
      }
    }

    // Auto-switch if current tool ran out
    if (this.mode !== 'freeplay' && this.tools[tool] === 0) {
      const nextTool = TOOL_ORDER.find((t) => this.tools[t] > 0);
      if (nextTool) this.selectedTool = nextTool;
    }

    this.emitHud();
    return true;
  }

  private detonateBomb(x: number, y: number) {
    const radius = TOOL_META.bomb.radius;
    const gr = Math.ceil(radius / CELL);
    const gx0 = Math.floor(x / CELL);
    const gy0 = Math.floor(y / CELL);

    for (let dy = -gr; dy <= gr; dy++) {
      for (let dx = -gr; dx <= gr; dx++) {
        if (dx * dx + dy * dy > gr * gr) continue;
        const gx = gx0 + dx;
        const gy = gy0 + dy;
        if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) continue;
        const mat = this.grid[gy * GW + gx];
        if (mat === MAT_DIRT || mat === MAT_PLANT || mat === MAT_ICE) {
          this.grid[gy * GW + gx] = MAT_EMPTY;
        }
      }
    }
    this.terrainDirty = true;

    // Knock nearby boulders, water, and fish slightly
    for (const b of this.boulders) {
      const dx = b.x - x;
      const dy = b.y - y;
      const d = Math.hypot(dx, dy);
      if (d < radius + 55 && d > 1) {
        const push = (1 - d / (radius + 55)) * 260;
        b.vx += (dx / d) * push;
        b.vy += (dy / d) * push - 90;
        b.resting = false;
      }
    }
    for (const drop of this.drops) {
      const dx = drop.x - x;
      const dy = drop.y - y;
      const d = Math.hypot(dx, dy);
      if (d < radius + 40 && d > 1) {
        const push = (1 - d / (radius + 40)) * 220;
        drop.vx += (dx / d) * push;
        drop.vy += (dy / d) * push - 80;
      }
    }
    for (const f of this.fish) {
      if (!f.alive || f.saved) continue;
      const dx = f.x - x;
      const dy = f.y - y;
      const d = Math.hypot(dx, dy);
      if (d < radius + 35 && d > 1) {
        const push = (1 - d / (radius + 35)) * 180;
        f.vx += (dx / d) * push;
        f.vy += (dy / d) * push - 70;
      }
    }

    // Stun any hazard caught in blast
    for (const h of this.hazards) {
      if (!h.alive) continue;
      if (Math.hypot(h.x - x, h.y - y) < radius + 24) {
        if (h.type === 'shark') {
          h.stunTimer = 6.0;
          this.addFloatingText(h.x, h.y - 26, 'STUNNED', '#fde047');
        } else {
          h.alive = false;
          this.score += 150;
          this.coinsEarned += 10;
          this.addFloatingText(h.x, h.y - 16, '+10', '#fde047');
        }
      }
    }

    sound.bomb();
    this.shakeTimer = 0.24;
    this.shakeIntensity = 7;
    this.hitstop = 0.03;

    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.32,
      maxLife: 0.32,
      size: radius * 1.15,
      color: '#fb923c',
      kind: 'ring',
    });

    for (let i = 0; i < 20; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 240;
      this.particles.push({
        x: x + Math.cos(a) * 8,
        y: y + Math.sin(a) * 8,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        size: 4 + Math.random() * 6,
        color: i % 3 === 0 ? '#fde047' : i % 2 === 0 ? '#fb923c' : '#9a6b48',
        kind: 'debris',
      });
    }
  }

  private sproutPlantSegment(x1: number, y1: number, x2: number, y2: number) {
    const steps = Math.max(8, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      this.paintCircle(px, py, 10, MAT_PLANT, true);
      if (i % 3 === 0) {
        this.particles.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 70,
          vy: -30 - Math.random() * 60,
          life: 0.55,
          maxLife: 0.55,
          size: 5 + Math.random() * 3,
          color: i % 6 === 0 ? '#4ade80' : '#10b981',
          kind: 'leaf',
        });
      }
    }
  }

  private triggerHarpoonStrike(x: number, y: number) {
    const hitRadius = TOOL_META.harpoon.radius + 14;
    let hit = false;

    for (const h of this.hazards) {
      if (!h.alive) continue;
      if (Math.hypot(h.x - x, h.y - y) <= hitRadius + (h.type === 'shark' ? 18 : 8)) {
        hit = true;
        if (h.type === 'shark') {
          h.stunTimer = 8.0;
          this.score += 100;
          this.addFloatingText(h.x, h.y - 26, 'STUNNED', '#fde047');
        } else {
          h.alive = false;
          this.score += 200;
          this.coinsEarned += 15;
          this.addFloatingText(h.x, h.y - 16, '+15', '#fde047');
        }
        this.spawnBurst(h.x, h.y, '#ef4444', 12, 'spark');
      }
    }

    // Harpoon can also pop a stormy cloud slightly
    for (const c of this.clouds) {
      if (c.hp > 0 && Math.hypot(c.x - x, c.y - y) <= c.radius + 16) {
        c.hp -= 0.55;
        hit = true;
        this.spawnBurst(c.x, c.y, '#cbd5e1', 8, 'bubble');
      }
    }

    if (hit) {
      this.shakeTimer = 0.14;
      this.shakeIntensity = 4;
    } else {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0.22,
        maxLife: 0.22,
        size: hitRadius,
        color: '#fca5a5',
        kind: 'ring',
      });
    }
  }

  private triggerFreezeBlast(x: number, y: number, radius: number) {
    let frozeAny = false;
    // Turn water drops in radius into crystalline ice bridge cells
    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      if (Math.hypot(d.x - x, d.y - y) <= radius) {
        this.paintCircle(d.x, d.y, 12, MAT_ICE, true);
        this.drops.splice(i, 1);
        frozeAny = true;
      }
    }

    // Always form a handy thin ice crystal shelf where tapped if little water was present
    if (!frozeAny) {
      this.paintCircle(x - 24, y, 10, MAT_ICE, true);
      this.paintCircle(x, y, 11, MAT_ICE, true);
      this.paintCircle(x + 24, y, 10, MAT_ICE, true);
    }

    // Also briefly freeze piranhas/bugs in radius
    for (const h of this.hazards) {
      if (!h.alive) continue;
      if (Math.hypot(h.x - x, h.y - y) <= radius + 16) {
        h.stunTimer = 6.5;
        this.addFloatingText(h.x, h.y - 20, 'FROZEN', '#67e8f9');
      }
    }

    this.terrainDirty = true;
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0.35,
      maxLife: 0.35,
      size: radius,
      color: '#67e8f9',
      kind: 'ring',
    });
    this.spawnBurst(x, y, '#cffafe', 14, 'ice');
  }

  private spawnBurst(
    x: number,
    y: number,
    color: string,
    count: number,
    kind: Particle['kind']
  ) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 3 + Math.random() * 4,
        color,
        kind,
      });
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string) {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: -42,
      life: 0.95,
      maxLife: 0.95,
      size: 14,
      color,
      kind: 'text',
      text,
    });
  }

  private step(dt: number) {
    this.tick++;
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    if (this.outcome === 'playing') {
      this.elapsed += dt;
    }

    // 1. Update spawners (bubble bursts releasing water + school of fish)
    this.updateSpawners(dt);

    // 2. Update projectiles
    this.updateProjectiles(dt);

    // 3. Update placed tools (fans, vortices, nets)
    this.updateTools(dt);

    // 4. Update clouds & switches
    this.updateClouds(dt);
    this.updateSwitches(dt);

    // 5. Build spatial hash for water drops
    this.rebuildWaterHash();

    // 6. Update water fluid simulation
    this.updateWater(dt);

    // 7. Update rolling boulders
    this.updateBoulders(dt);

    // 8. Update fish school
    this.updateFish(dt);

    // 9. Update hazards (sharks, piranhas, seagulls, bugs)
    this.updateHazards(dt);

    // 10. Update coins & particles
    this.updateCoins(dt);
    this.updateParticles(dt);

    // 11. Rebuild terrain bitmap only when dirty
    if (this.terrainDirty) {
      this.rebuildTerrainImage();
      this.terrainDirty = false;
    }

    // 12. Check win/loss outcome
    this.checkOutcome(dt);
  }

  private updateSpawners(dt: number) {
    for (const sp of this.spawners) {
      sp.bubblePulse += dt * 4;
      if (sp.remainingFish > 0 || this.drops.length < 180) {
        if (!sp.popped && this.elapsed > 0.25) {
          sp.popped = true;
          sound.bubblePop();
          this.spawnBurst(sp.x, sp.y, '#a5f3fc', 16, 'bubble');
        }
        sp.waterAcc += dt * (sp.remainingFish > 0 ? sp.waterRate : sp.waterRate * 0.22);
        while (sp.waterAcc >= 1) {
          sp.waterAcc -= 1;
          if (this.drops.length < MAX_WATER) {
            this.drops.push({
              x: sp.x + (Math.random() - 0.5) * sp.spreadX,
              y: sp.y + (Math.random() - 0.5) * 14,
              vx: (Math.random() - 0.5) * 45,
              vy: 45 + Math.random() * 55,
              age: 0,
            });
          }
        }
      }

      if (sp.remainingFish > 0 && sp.popped) {
        sp.fishAcc += dt * sp.fishRate;
        while (sp.fishAcc >= 1 && sp.remainingFish > 0) {
          sp.fishAcc -= 1;
          sp.remainingFish--;
          this.spawnedFish++;
          const golden = this.spawnedFish % 13 === 0;
          const speciesList: FishSpecies[] = ['clown', 'tang', 'gold', 'puffer'];
          const species = golden
            ? 'gold'
            : speciesList[this.spawnedFish % speciesList.length];
          this.fish.push({
            id: this.nextId++,
            x: sp.x + (Math.random() - 0.5) * sp.spreadX,
            y: sp.y + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 55,
            vy: 30 + Math.random() * 40,
            species,
            golden,
            dryTime: 0,
            maxDryTime: 7.5,
            airTime: 0,
            inWater: true,
            facing: Math.random() > 0.5 ? 1 : -1,
            wagPhase: Math.random() * Math.PI * 2,
            alive: true,
            saved: false,
            size: golden ? 10.5 : 8.8 + (Math.random() - 0.5) * 1.4,
          });
        }
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.type === 'bomb') {
        p.vy += 420 * dt;
        p.angle += dt * 8;
      }
      if (p.life <= 0) {
        if (p.type === 'bomb') {
          this.detonateBomb(p.targetX, p.targetY);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateTools(dt: number) {
    for (let i = this.fans.length - 1; i >= 0; i--) {
      const fan = this.fans[i];
      fan.phase += dt * 16;
      fan.life -= dt;
      if (fan.life <= 0) {
        this.fans.splice(i, 1);
      } else if (Math.random() < 0.35) {
        const dist = 20 + Math.random() * (fan.range - 30);
        const perp = (Math.random() - 0.5) * 44;
        this.particles.push({
          x: fan.x + fan.dx * dist - fan.dy * perp,
          y: fan.y + fan.dy * dist + fan.dx * perp,
          vx: fan.dx * 220,
          vy: fan.dy * 220,
          life: 0.28,
          maxLife: 0.28,
          size: 3,
          color: 'rgba(186, 230, 253, 0.85)',
          kind: 'spark',
        });
      }
    }

    for (let i = this.vortices.length - 1; i >= 0; i--) {
      const v = this.vortices[i];
      v.phase += dt * 7;
      v.life -= dt;
      if (v.life <= 0) this.vortices.splice(i, 1);
    }

    for (const net of this.nets) {
      if (net.bouncePhase > 0) {
        net.bouncePhase = Math.max(0, net.bouncePhase - dt * 5);
      }
    }
  }

  private updateClouds(dt: number) {
    for (let i = this.clouds.length - 1; i >= 0; i--) {
      const c = this.clouds[i];
      c.phase += dt * 2;
      c.x += c.vx * dt;
      c.vx *= 0.94;

      // Fans push and disperse clouds!
      for (const fan of this.fans) {
        const toX = c.x - fan.x;
        const toY = c.y - fan.y;
        const proj = toX * fan.dx + toY * fan.dy;
        const perp = Math.abs(-toX * fan.dy + toY * fan.dx);
        if (proj > 0 && proj < fan.range + c.radius && perp < 68) {
          c.vx += fan.dx * 260 * dt;
          c.hp -= dt * 0.75;
        }
      }

      if (c.hp <= 0) {
        this.spawnBurst(c.x, c.y, '#e2e8f0', 14, 'bubble');
        this.addFloatingText(c.x, c.y, 'CLEARED', '#bae6fd');
        this.coinsEarned += 10;
        this.clouds.splice(i, 1);
        continue;
      }

      if (c.stormy) {
        c.zapTimer -= dt;
        if (c.zapTimer <= 0) {
          c.zapTimer = 2.6 + Math.random() * 1.4;
          // Zap only if fish passes very close beneath
          for (const f of this.fish) {
            if (!f.alive || f.saved) continue;
            if (Math.hypot(f.x - c.x, f.y - (c.y + 34)) < c.radius + 18) {
              this.killFish(f, 'ZAP!', '#fde047');
              this.spawnBurst(f.x, f.y, '#fde047', 6, 'spark');
              break;
            }
          }
        }
      }
    }
  }

  private updateSwitches(dt: number) {
    for (const sw of this.switches) {
      if (sw.activated) {
        sw.angle += dt * 4;
        continue;
      }
      if (sw.type === 'wind') {
        let blown = false;
        for (const fan of this.fans) {
          const toX = sw.x - fan.x;
          const toY = sw.y - fan.y;
          const proj = toX * fan.dx + toY * fan.dy;
          const perp = Math.abs(-toX * fan.dy + toY * fan.dx);
          if (proj > 0 && proj < fan.range + 40 && perp < 62) {
            blown = true;
          }
        }
        if (blown) {
          sw.progress += dt;
          sw.angle += dt * 11;
        } else {
          sw.progress = Math.max(0, sw.progress - dt * 0.25);
        }
      } else {
        // Water switch activates as drops hit it
        let hitDrops = 0;
        for (let i = 0; i < this.drops.length; i += 2) {
          const d = this.drops[i];
          if (Math.hypot(d.x - sw.x, d.y - sw.y) < 38) {
            hitDrops++;
          }
        }
        if (hitDrops > 0) {
          sw.progress += dt * (1.2 + hitDrops * 0.45);
          sw.angle += dt * 6;
        }
      }

      if (sw.progress >= sw.threshold) {
        sw.activated = true;
        this.fillRectGrid(sw.gateRect.x, sw.gateRect.y, sw.gateRect.w, sw.gateRect.h, MAT_EMPTY);
        this.terrainDirty = true;
        sound.switchOn();
        this.spawnBurst(
          sw.gateRect.x + sw.gateRect.w / 2,
          sw.gateRect.y + sw.gateRect.h / 2,
          '#fbbf24',
          16,
          'spark'
        );
        this.addFloatingText(sw.x, sw.y - 26, 'GATE OPEN', '#fde047');
      }
    }
  }

  private rebuildWaterHash() {
    this.hashHeads.fill(-1);
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      const hx = Math.max(0, Math.min(HASH_W - 1, Math.floor(d.x / HASH_CELL)));
      const hy = Math.max(0, Math.min(HASH_H - 1, Math.floor(d.y / HASH_CELL)));
      const idx = hy * HASH_W + hx;
      this.hashNext[i] = this.hashHeads[idx];
      this.hashHeads[idx] = i;
    }
  }

  private updateWater(dt: number) {
    const gravity = 520;
    const wl = this.level.waterLineY;

    for (let i = this.drops.length - 1; i >= 0; i--) {
      const d = this.drops[i];
      d.age += dt;
      d.vy += gravity * dt;

      // Neighbor water pressure repulsion for realistic pooling & spreading
      const hx = Math.max(0, Math.min(HASH_W - 1, Math.floor(d.x / HASH_CELL)));
      const hy = Math.max(0, Math.min(HASH_H - 1, Math.floor(d.y / HASH_CELL)));
      for (let oy = -1; oy <= 1; oy++) {
        const ny = hy + oy;
        if (ny < 0 || ny >= HASH_H) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = hx + ox;
          if (nx < 0 || nx >= HASH_W) continue;
          let j = this.hashHeads[ny * HASH_W + nx];
          let checked = 0;
          while (j !== -1 && checked < 6) {
            checked++;
            if (j !== i) {
              const o = this.drops[j];
              const dx = d.x - o.x;
              const dy = d.y - o.y;
              const distSq = dx * dx + dy * dy;
              if (distSq > 0.01 && distSq < 196) {
                const dist = Math.sqrt(distSq);
                const push = ((14 - dist) / 14) * 380 * dt;
                d.vx += (dx / dist) * push;
                d.vy += (dy / dist) * push * 0.55;
              }
            }
            j = this.hashNext[j];
          }
        }
      }

      // Fans push water
      for (const fan of this.fans) {
        const toX = d.x - fan.x;
        const toY = d.y - fan.y;
        const proj = toX * fan.dx + toY * fan.dy;
        const perp = Math.abs(-toX * fan.dy + toY * fan.dx);
        if (proj > 0 && proj < fan.range && perp < 54) {
          const falloff = 1 - proj / fan.range;
          d.vx += fan.dx * fan.strength * falloff * dt * 1.4;
          d.vy += fan.dy * fan.strength * falloff * dt * 1.4;
        }
      }

      // Vortices swirl & launch water
      for (const v of this.vortices) {
        const dx = d.x - v.x;
        const dy = d.y - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < v.radius && dist > 1) {
          const pull = (1 - dist / v.radius);
          if (dist < 30) {
            d.vx += v.launchX * 720 * dt;
            d.vy += v.launchY * 720 * dt;
          } else {
            d.vx += (-dx / dist * 290 - dy / dist * 160) * pull * dt;
            d.vy += (-dy / dist * 290 + dx / dist * 160) * pull * dt;
          }
        }
      }

      // Geysers lift water upward
      for (const g of this.level.geysers) {
        if (!this.isGeyserActive(g)) continue;
        if (
          Math.abs(d.x - g.x) < g.width * 0.55 &&
          d.y <= g.y + 18 &&
          d.y >= g.y - g.height
        ) {
          d.vy -= g.strength * dt * 1.9;
        }
      }

      // Damping & max speed
      d.vx *= 0.985;
      d.vy *= 0.992;
      const spd = Math.hypot(d.vx, d.vy);
      if (spd > 490) {
        d.vx = (d.vx / spd) * 490;
        d.vy = (d.vy / spd) * 490;
      }

      // Move & collide with terrain using smooth normal slide
      const nx = d.x + d.vx * dt;
      const ny = d.y + d.vy * dt;

      if (nx < 8) {
        d.x = 8;
        d.vx = Math.abs(d.vx) * 0.35;
      } else if (nx > WORLD_W - 8) {
        d.x = WORLD_W - 8;
        d.vx = -Math.abs(d.vx) * 0.35;
      } else if (this.isSolidAt(nx, ny)) {
        const normal = this.getTerrainNormal(d.x, d.y);
        const dot = d.vx * normal.nx + d.vy * normal.ny;
        if (dot < 0) {
          d.vx -= 1.15 * dot * normal.nx;
          d.vy -= 1.15 * dot * normal.ny;
        }
        d.vx *= 0.93;
        d.x += normal.nx * 2.2;
        d.y += normal.ny * 2.2;
        // Slight downhill slip so water never stagnates on slopes
        if (Math.abs(d.vx) < 28 && Math.abs(normal.nx) > 0.12) {
          d.vx += Math.sign(normal.nx) * 24;
        }
      } else {
        d.x = nx;
        d.y = ny;
      }

      // Collide with rolling boulders
      for (const b of this.boulders) {
        const bx = d.x - b.x;
        const by = d.y - b.y;
        const bd = Math.hypot(bx, by);
        if (bd < b.radius + 4 && bd > 0.1) {
          d.x = b.x + (bx / bd) * (b.radius + 4);
          d.y = b.y + (by / bd) * (b.radius + 4);
          d.vx += (bx / bd) * 25;
        }
      }

      // Remove water that hits the bottom ocean
      if (d.y > wl + 8 || d.age > 32) {
        if (d.y > wl + 8 && Math.random() < 0.08) {
          this.particles.push({
            x: d.x,
            y: wl,
            vx: (Math.random() - 0.5) * 40,
            vy: -30 - Math.random() * 45,
            life: 0.3,
            maxLife: 0.3,
            size: 3.5,
            color: '#bae6fd',
            kind: 'splash',
          });
        }
        this.drops.splice(i, 1);
      }
    }
  }

  private updateBoulders(dt: number) {
    for (const b of this.boulders) {
      b.vy += 580 * dt;
      b.vx *= 0.99;

      const nx = b.x + b.vx * dt;
      const ny = b.y + b.vy * dt;

      if (this.isSolidCircle(nx, ny, b.radius)) {
        const normal = this.getTerrainNormal(b.x, b.y + b.radius * 0.65);
        const dot = b.vx * normal.nx + b.vy * normal.ny;
        if (dot < 0) {
          b.vx -= 1.25 * dot * normal.nx;
          b.vy -= 1.25 * dot * normal.ny;
        }
        if (Math.abs(normal.nx) > 0.15) {
          b.vx += normal.nx * 140 * dt;
        }
        b.x += normal.nx * 1.6;
        b.y += normal.ny * 1.6;
        b.resting = Math.hypot(b.vx, b.vy) < 12;
      } else {
        b.x = Math.max(b.radius + 6, Math.min(WORLD_W - b.radius - 6, nx));
        b.y = ny;
        b.resting = false;
      }

      b.angle += (b.vx / b.radius) * dt;

      // Clamp boulder above ocean floor so it acts as a plug against sharks
      if (b.y > this.level.waterLineY - 2) {
        b.y = this.level.waterLineY - 2;
        b.vy *= -0.18;
        b.vx *= 0.8;
      }
    }
  }

  private updateFish(dt: number) {
    const wl = this.level.waterLineY;

    for (let i = 0; i < this.fish.length; i++) {
      const f = this.fish[i];
      if (!f.alive || f.saved) continue;

      f.wagPhase += dt * (f.inWater ? 14 : 22);

      // Check surrounding water drops using spatial hash
      const hx = Math.max(0, Math.min(HASH_W - 1, Math.floor(f.x / HASH_CELL)));
      const hy = Math.max(0, Math.min(HASH_H - 1, Math.floor(f.y / HASH_CELL)));
      let nearWater = 0;
      let wvx = 0;
      let wvy = 0;
      for (let oy = -1; oy <= 1; oy++) {
        const ny = hy + oy;
        if (ny < 0 || ny >= HASH_H) continue;
        for (let ox = -1; ox <= 1; ox++) {
          const nx = hx + ox;
          if (nx < 0 || nx >= HASH_W) continue;
          let j = this.hashHeads[ny * HASH_W + nx];
          while (j !== -1) {
            const d = this.drops[j];
            if (Math.hypot(d.x - f.x, d.y - f.y) < 26) {
              nearWater++;
              wvx += d.vx;
              wvy += d.vy;
            }
            j = this.hashNext[j];
          }
        }
      }

      f.inWater = nearWater >= 1;
      if (f.inWater) {
        f.dryTime = Math.max(0, f.dryTime - dt * 2.2);
        f.airTime = 0;
        const avgVx = wvx / nearWater;
        const avgVy = wvy / nearWater;
        f.vx += (avgVx - f.vx) * Math.min(1, dt * 4.5);
        f.vy += (avgVy - f.vy) * Math.min(1, dt * 3.8);
        f.vy += 170 * dt;
      } else {
        f.dryTime += dt;
        f.airTime += dt;
        f.vy += 430 * dt;
      }

      // Fans lift & steer fish
      for (const fan of this.fans) {
        const toX = f.x - fan.x;
        const toY = f.y - fan.y;
        const proj = toX * fan.dx + toY * fan.dy;
        const perp = Math.abs(-toX * fan.dy + toY * fan.dx);
        if (proj > 0 && proj < fan.range + 20 && perp < 60) {
          const falloff = 1 - proj / (fan.range + 20);
          f.vx += fan.dx * fan.strength * falloff * dt * 1.65;
          f.vy += fan.dy * fan.strength * falloff * dt * 1.65;
          f.airTime = Math.min(f.airTime, 0.35);
        }
      }

      // Vortices capture & launch fish!
      for (const v of this.vortices) {
        const dx = f.x - v.x;
        const dy = f.y - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < v.radius && dist > 1) {
          const pull = 1 - dist / v.radius;
          if (dist < 32) {
            f.vx = v.launchX * 365 + (Math.random() - 0.5) * 40;
            f.vy = v.launchY * 365 + (Math.random() - 0.5) * 40;
            f.airTime = 0;
          } else {
            f.vx += (-dx / dist * 350 - dy / dist * 165) * pull * dt;
            f.vy += (-dy / dist * 350 + dx / dist * 165) * pull * dt;
          }
          f.dryTime = Math.max(0, f.dryTime - dt * 2);
        }
      }

      // Geysers boost fish upward!
      for (const g of this.level.geysers) {
        if (!this.isGeyserActive(g)) continue;
        if (
          Math.abs(f.x - g.x) < g.width * 0.55 &&
          f.y <= g.y + 18 &&
          f.y >= g.y - g.height
        ) {
          f.vy -= g.strength * dt * 2.15;
          f.airTime = 0;
          f.dryTime = 0;
        }
      }

      // Buoyant Safety Nets cushion & bounce fish!
      for (const net of this.nets) {
        const closest = this.closestPointOnSegment(f.x, f.y, net.x1, net.y1, net.x2, net.y2);
        const dx = f.x - closest.x;
        const dy = f.y - closest.y;
        const d = Math.hypot(dx, dy);
        if (d < f.size + 8) {
          const nx = net.y1 - net.y2;
          const ny = net.x2 - net.x1;
          const nlen = Math.hypot(nx, ny) || 1;
          let unx = nx / nlen;
          let uny = ny / nlen;
          if (uny > 0) {
            unx = -unx;
            uny = -uny;
          }
          // Slope direction pushes fish gently downhill across the net
          const tx = net.x2 - net.x1;
          const ty = net.y2 - net.y1;
          const tlen = Math.hypot(tx, ty) || 1;
          const downhillSign = ty >= 0 ? 1 : -1;
          f.vx = (tx / tlen) * downhillSign * 195 + unx * 160;
          f.vy = uny * 290;
          f.x = closest.x + unx * (f.size + 9);
          f.y = closest.y + uny * (f.size + 9);
          f.airTime = 0;
          net.bouncePhase = 1;
          sound.netBounce();
        }
      }

      // Velocity clamp
      const spd = Math.hypot(f.vx, f.vy);
      if (spd > 440) {
        f.vx = (f.vx / spd) * 440;
        f.vy = (f.vy / spd) * 440;
      }

      // Terrain collision
      const nextX = f.x + f.vx * dt;
      const nextY = f.y + f.vy * dt;

      if (nextX < f.size + 4) {
        f.x = f.size + 4;
        f.vx = Math.abs(f.vx) * 0.5;
      } else if (nextX > WORLD_W - f.size - 4) {
        f.x = WORLD_W - f.size - 4;
        f.vx = -Math.abs(f.vx) * 0.5;
      } else if (this.isSolidAt(nextX, nextY)) {
        // Hard dry impact check (generous so fun jumps don't unfairly kill fish)
        if (!f.inWater && f.airTime > 1.45 && f.vy > 370) {
          this.killFish(f, 'BONK', '#fca5a5');
          continue;
        }
        const normal = this.getTerrainNormal(f.x, f.y);
        const dot = f.vx * normal.nx + f.vy * normal.ny;
        if (dot < 0) {
          f.vx -= 1.25 * dot * normal.nx;
          f.vy -= 1.25 * dot * normal.ny;
        }
        f.x += normal.nx * 2.5;
        f.y += normal.ny * 2.5;
        if (Math.abs(f.vx) < 35 && Math.abs(normal.nx) > 0.08) {
          f.vx += Math.sign(normal.nx) * 48;
        } else if (Math.abs(f.vx) < 18) {
          // Gentle wiggle so fish can slide off near-flat rims
          f.vx += (f.facing || 1) * 28;
        }
        f.airTime = 0;
      } else {
        f.x = nextX;
        f.y = nextY;
      }

      // Boulders push fish gently away
      for (const b of this.boulders) {
        const bx = f.x - b.x;
        const by = f.y - b.y;
        const bd = Math.hypot(bx, by);
        if (bd < b.radius + f.size && bd > 0.1) {
          f.x = b.x + (bx / bd) * (b.radius + f.size);
          f.y = b.y + (by / bd) * (b.radius + f.size);
          f.vx += (bx / bd) * 65;
        }
      }

      if (Math.abs(f.vx) > 12) f.facing = f.vx >= 0 ? 1 : -1;

      // Dry-out check
      if (f.dryTime >= f.maxDryTime) {
        this.killFish(f, 'DRY', '#fdba74');
        continue;
      }

      // Ocean splashdown! Check if inside a safe buoy zone!
      if (f.y >= wl - 4) {
        const inSafe = this.level.safeZones.some(
          (z) => f.x >= z.x + 6 && f.x <= z.x + z.width - 6
        );
        if (inSafe) {
          f.saved = true;
          this.savedFish++;
          this.combo++;
          this.comboTimer = 2.2;
          const pts = f.golden ? 250 : 100 + Math.min(this.combo, 10) * 10;
          this.score += pts;
          if (f.golden) {
            this.coinsEarned += 20;
            this.addFloatingText(f.x, wl - 26, 'GOLDEN +20', '#fde047');
          } else if (this.combo % 5 === 0) {
            this.addFloatingText(f.x, wl - 24, `${this.combo}× COMBO`, '#5eead4');
          }
          sound.fishSaved(this.combo);
          this.spawnBurst(f.x, wl, f.golden ? '#fde047' : '#5eead4', 8, 'bubble');
        } else {
          // Near a shark or outside buoys
          const sharkClose = this.hazards.some(
            (h) => h.alive && h.type === 'shark' && h.stunTimer <= 0 && Math.abs(h.x - f.x) < 95
          );
          this.killFish(f, sharkClose ? 'CHOMP!' : 'SPLASH OUT', '#f87171');
          sound.splash();
        }
      }
    }
  }

  private killFish(f: Fish, label: string, color: string) {
    if (!f.alive) return;
    f.alive = false;
    this.lostFish++;
    this.combo = 0;
    sound.fishLost();
    this.spawnBurst(f.x, f.y, color, 5, 'bubble');
    if (this.lostFish <= 6 || this.lostFish % 4 === 0) {
      this.addFloatingText(f.x, f.y - 12, label, color);
    }
  }

  private updateHazards(dt: number) {
    for (const h of this.hazards) {
      if (!h.alive) continue;
      h.phase += dt * 4.2;
      if (h.jawOpen > 0) h.jawOpen = Math.max(0, h.jawOpen - dt * 3.5);

      if (h.stunTimer > 0) {
        h.stunTimer -= dt;
        continue;
      }

      if (h.type === 'piranha' && !h.awake) {
        // Wake up when water or fish touches near the piranha
        const wet = this.drops.some((d) => Math.hypot(d.x - h.x, d.y - h.y) < 42);
        const nearFish = this.fish.some(
          (f) => f.alive && !f.saved && Math.hypot(f.x - h.x, f.y - h.y) < 46
        );
        if (wet || nearFish) {
          h.awake = true;
          this.addFloatingText(h.x, h.y - 20, 'AWAKE!', '#fca5a5');
        } else {
          continue;
        }
      }

      // Patrol horizontally
      h.x += h.vx * dt;
      if (h.x <= h.minX) {
        h.x = h.minX;
        h.vx = Math.abs(h.speed);
        h.facing = 1;
      } else if (h.x >= h.maxX) {
        h.x = h.maxX;
        h.vx = -Math.abs(h.speed);
        h.facing = -1;
      }

      // Gentle bob for flying & swimming predators
      if (h.type === 'seagull' || h.type === 'bug') {
        h.y += Math.sin(h.phase * 1.3) * 18 * dt;
      }

      // Eat fish that get too close!
      const eatRadius = h.type === 'shark' ? 30 : h.type === 'piranha' ? 21 : 22;
      for (const f of this.fish) {
        if (!f.alive || f.saved) continue;
        if (Math.hypot(f.x - h.x, f.y - h.y) < eatRadius) {
          h.jawOpen = 1;
          this.killFish(f, h.type === 'shark' ? 'CHOMP!' : 'SNATCH!', '#f87171');
          break;
        }
      }
    }
  }

  private updateCoins(dt: number) {
    for (const coin of this.coins) {
      if (coin.collected) continue;
      coin.phase += dt * 3.8;
      for (const f of this.fish) {
        if (!f.alive || f.saved) continue;
        if (Math.hypot(f.x - coin.x, f.y - coin.y) < 28) {
          coin.collected = true;
          this.coinsEarned += 10;
          this.score += 120;
          sound.coin();
          this.spawnBurst(coin.x, coin.y, '#fde047', 10, 'spark');
          this.addFloatingText(coin.x, coin.y - 12, '+10', '#fde047');
          break;
        }
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'debris' || p.kind === 'splash') {
        p.vy += 380 * dt;
      } else if (p.kind === 'leaf') {
        p.vy += 80 * dt;
        p.vx *= 0.96;
      }
    }
  }

  private checkOutcome(dt: number) {
    if (this.outcome !== 'playing') return;
    const remainingToSpawn = this.spawners.reduce((s, sp) => s + sp.remainingFish, 0);
    const activeFish = this.fish.filter((f) => f.alive && !f.saved).length;

    // Wait until all fish have finished or player can no longer meet quota
    const impossible =
      this.mode !== 'freeplay' &&
      this.savedFish + remainingToSpawn + activeFish < this.level.quota;

    if ((remainingToSpawn === 0 && activeFish === 0 && this.elapsed > 2) || impossible) {
      this.outcomeDelay += dt;
      if (this.outcomeDelay >= 0.7) {
        if (this.savedFish >= this.level.quota) {
          this.outcome = 'won';
          sound.win();
          if (this.elapsed < this.level.timeBonusSec) {
            this.score += Math.round((this.level.timeBonusSec - this.elapsed) * 10);
          }
        } else {
          this.outcome = 'lost';
          sound.lose();
        }
        const snap = this.buildHudSnapshot();
        this.onOutcome(snap);
      }
    }
  }

  private isGeyserActive(g: { cyclePeriod: number; phaseOffset?: number }): boolean {
    if (!g.cyclePeriod || g.cyclePeriod <= 0) return true;
    const t = (this.elapsed + (g.phaseOffset || 0)) % g.cyclePeriod;
    return t < g.cyclePeriod * 0.65;
  }

  private isSolidAt(x: number, y: number): boolean {
    const gx = Math.floor(x / CELL);
    const gy = Math.floor(y / CELL);
    if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return false;
    return this.grid[gy * GW + gx] !== MAT_EMPTY;
  }

  private isSolidCircle(cx: number, cy: number, r: number): boolean {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      if (this.isSolidAt(cx + Math.cos(a) * r, cy + Math.sin(a) * r)) return true;
    }
    return false;
  }

  private getTerrainNormal(x: number, y: number): { nx: number; ny: number } {
    const gx = Math.floor(x / CELL);
    const gy = Math.floor(y / CELL);
    let nx = 0;
    let ny = 0;
    for (let oy = -2; oy <= 2; oy++) {
      for (let ox = -2; ox <= 2; ox++) {
        if (ox === 0 && oy === 0) continue;
        const ix = gx + ox;
        const iy = gy + oy;
        if (ix >= 0 && ix < GW && iy >= 0 && iy < GH && this.grid[iy * GW + ix] !== MAT_EMPTY) {
          nx -= ox;
          ny -= oy;
        }
      }
    }
    const len = Math.hypot(nx, ny);
    if (len < 0.001) return { nx: 0, ny: -1 };
    return { nx: nx / len, ny: ny / len };
  }

  private closestPointOnSegment(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    if (l2 === 0) return { x: x1, y: y1 };
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { x: x1 + t * dx, y: y1 + t * dy };
  }

  private rasterizeShape(shape: TerrainShape) {
    if (shape.kind === 'rect') {
      this.fillRectGrid(shape.x, shape.y, shape.w, shape.h, shape.mat);
    } else if (shape.kind === 'circle') {
      this.paintCircle(shape.cx, shape.cy, shape.r, shape.mat, false);
    } else if (shape.kind === 'capsule') {
      const steps = Math.max(
        4,
        Math.ceil(Math.hypot(shape.x2 - shape.x1, shape.y2 - shape.y1) / (CELL * 0.8))
      );
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        this.paintCircle(
          shape.x1 + (shape.x2 - shape.x1) * t,
          shape.y1 + (shape.y2 - shape.y1) * t,
          shape.r,
          shape.mat,
          false
        );
      }
    } else if (shape.kind === 'poly') {
      const pts = shape.points;
      let minY = WORLD_H;
      let maxY = 0;
      let minX = WORLD_W;
      let maxX = 0;
      for (const [px, py] of pts) {
        minX = Math.min(minX, px);
        maxX = Math.max(maxX, px);
        minY = Math.min(minY, py);
        maxY = Math.max(maxY, py);
      }
      const x0 = Math.max(0, Math.floor(minX / CELL));
      const x1 = Math.min(GW - 1, Math.ceil(maxX / CELL));
      const y0 = Math.max(0, Math.floor(minY / CELL));
      const y1 = Math.min(GH - 1, Math.ceil(maxY / CELL));
      for (let gy = y0; gy <= y1; gy++) {
        const wy = gy * CELL + CELL * 0.5;
        for (let gx = x0; gx <= x1; gx++) {
          const wx = gx * CELL + CELL * 0.5;
          if (this.pointInPoly(wx, wy, pts)) {
            this.grid[gy * GW + gx] = shape.mat;
          }
        }
      }
    }
  }

  private pointInPoly(x: number, y: number, pts: Array<[number, number]>): boolean {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-6) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  private fillRectGrid(x: number, y: number, w: number, h: number, mat: number) {
    const x0 = Math.max(0, Math.floor(x / CELL));
    const y0 = Math.max(0, Math.floor(y / CELL));
    const x1 = Math.min(GW - 1, Math.ceil((x + w) / CELL));
    const y1 = Math.min(GH - 1, Math.ceil((y + h) / CELL));
    for (let gy = y0; gy <= y1; gy++) {
      for (let gx = x0; gx <= x1; gx++) {
        this.grid[gy * GW + gx] = mat;
      }
    }
  }

  private paintCircle(cx: number, cy: number, r: number, mat: number, onlyEmpty: boolean) {
    const gr = Math.ceil(r / CELL);
    const gx0 = Math.floor(cx / CELL);
    const gy0 = Math.floor(cy / CELL);
    for (let dy = -gr; dy <= gr; dy++) {
      for (let dx = -gr; dx <= gr; dx++) {
        if (dx * dx + dy * dy > gr * gr) continue;
        const gx = gx0 + dx;
        const gy = gy0 + dy;
        if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) continue;
        const idx = gy * GW + gx;
        if (onlyEmpty && this.grid[idx] !== MAT_EMPTY) continue;
        this.grid[idx] = mat;
      }
    }
  }

  private rebuildTerrainImage() {
    const data = this.terrainImg.data;
    const pal = BIOME_PALETTE[this.level.biome];

    for (let gy = 0; gy < GH; gy++) {
      for (let gx = 0; gx < GW; gx++) {
        const idx = gy * GW + gx;
        const mat = this.grid[idx];
        const p = idx * 4;
        if (mat === MAT_EMPTY) {
          data[p + 3] = 0;
          continue;
        }

        const aboveEmpty = gy === 0 || this.grid[(gy - 1) * GW + gx] === MAT_EMPTY;
        const belowEmpty = gy === GH - 1 || this.grid[(gy + 1) * GW + gx] === MAT_EMPTY;
        const stripe = ((gx * 3 + gy * 7) & 15) === 0 ? 10 : 0;
        const strata = Math.sin(gy * 0.45 + gx * 0.08) * 10;

        let r = 0;
        let g = 0;
        let b = 0;
        let a = 255;

        if (mat === MAT_ROCK) {
          const edge = aboveEmpty || belowEmpty ? 16 : 0;
          r = pal.rockBase[0] + strata * 0.6 + edge;
          g = pal.rockBase[1] + strata * 0.6 + edge;
          b = pal.rockBase[2] + strata * 0.6 + edge;
          if (!aboveEmpty && gy > 1 && this.grid[(gy - 2) * GW + gx] === MAT_EMPTY) {
            r = pal.rockShade[0] + 24;
            g = pal.rockShade[1] + 24;
            b = pal.rockShade[2] + 24;
          }
        } else if (mat === MAT_DIRT) {
          if (aboveEmpty || (gy > 0 && this.grid[(gy - 1) * GW + gx] === MAT_EMPTY)) {
            r = pal.dirtTop[0];
            g = pal.dirtTop[1];
            b = pal.dirtTop[2];
          } else {
            r = pal.dirtBase[0] + stripe + strata;
            g = pal.dirtBase[1] + stripe * 0.7 + strata * 0.7;
            b = pal.dirtBase[2] + strata * 0.5;
          }
        } else if (mat === MAT_PLANT) {
          const shade = ((gx + gy) % 3 === 0 ? 22 : 0) + (aboveEmpty ? 28 : 0);
          r = 18 + shade * 0.4;
          g = 138 + shade;
          b = 84 + shade * 0.35;
        } else if (mat === MAT_ICE) {
          const glint = (gx + gy) % 5 === 0 ? 32 : 0;
          r = 135 + glint + (aboveEmpty ? 45 : 0);
          g = 224 + glint * 0.6 + (aboveEmpty ? 25 : 0);
          b = 246 + (aboveEmpty ? 8 : 0);
          a = 238;
        } else if (mat === MAT_GATE) {
          const hazardStripe = Math.floor((gx + gy) / 3) % 2 === 0;
          r = hazardStripe ? 245 : 71;
          g = hazardStripe ? 158 : 85;
          b = hazardStripe ? 11 : 105;
        }

        data[p] = Math.max(0, Math.min(255, r));
        data[p + 1] = Math.max(0, Math.min(255, g));
        data[p + 2] = Math.max(0, Math.min(255, b));
        data[p + 3] = a;
      }
    }

    this.terrainCtx.putImageData(this.terrainImg, 0, 0);
  }

  private render() {
    if (!this.level) return;
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.24);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Background illustration
    const bg = this.bgImages[this.level.biome];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.drawImage(bg, 0, 0, WORLD_W, WORLD_H);
      // Soft atmospheric scrim so bright foreground water & fish pop
      ctx.fillStyle =
        this.level.biome === 'tropical'
          ? 'rgba(7, 45, 58, 0.18)'
          : this.level.biome === 'canyon'
            ? 'rgba(42, 22, 14, 0.2)'
            : 'rgba(6, 20, 38, 0.26)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // 2. Geysers (behind terrain lips & fish)
    this.renderGeysers(ctx);

    // 3. Water drops (two-pass luminous fluid look!)
    this.renderWater(ctx);

    // 4. Terrain canvas
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.terrainCanvas, 0, 0, WORLD_W, WORLD_H);
    ctx.imageSmoothingEnabled = true;

    // 5. Switches & Boulders
    this.renderSwitches(ctx);
    this.renderBoulders(ctx);

    // 6. Safety nets
    this.renderNets(ctx);

    // 7. Placed Fans & Vortices
    this.renderFansAndVortices(ctx);

    // 8. Coins
    this.renderCoins(ctx);

    // 9. Fish School
    this.renderFish(ctx);

    // 10. Clouds & Hazards
    this.renderClouds(ctx);
    this.renderHazards(ctx);

    // 11. Spawner sky bubbles
    this.renderSpawners(ctx);

    // 12. Bottom ocean & glowing Safe Buoy Zones
    this.renderOceanAndBuoys(ctx);

    // 13. Projectiles & Particles
    this.renderProjectiles(ctx);
    this.renderParticles(ctx);

    // 14. Active aim preview (desktop & mobile thumb-friendly)
    this.renderAimPreview(ctx);

    ctx.restore();
  }

  private renderGeysers(ctx: CanvasRenderingContext2D) {
    for (const g of this.level.geysers) {
      const active = this.isGeyserActive(g);
      ctx.save();
      if (active) {
        const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y - g.height);
        grad.addColorStop(0, 'rgba(103, 232, 249, 0.55)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0.02)');
        ctx.fillStyle = grad;
        ctx.fillRect(g.x - g.width * 0.45, g.y - g.height, g.width * 0.9, g.height);

        // Rising chevron puffs
        for (let i = 0; i < 4; i++) {
          const t = ((this.elapsed * 2.2 + i * 0.25) % 1);
          const py = g.y - t * g.height;
          ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - t) * 0.7})`;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(g.x - 16, py + 8);
          ctx.lineTo(g.x, py);
          ctx.lineTo(g.x + 16, py + 8);
          ctx.stroke();
        }
      }
      // Vent base
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(g.x - g.width * 0.45, g.y - 6, g.width * 0.9, 14, 6);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderWater(ctx: CanvasRenderingContext2D) {
    const pal = BIOME_PALETTE[this.level.biome];
    // Outer soft body
    ctx.fillStyle = pal.waterEdge;
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 10, d.y);
      ctx.arc(d.x, d.y, 10, 0, Math.PI * 2);
    }
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = pal.waterCore;
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 6.2, d.y);
      ctx.arc(d.x, d.y, 6.2, 0, Math.PI * 2);
    }
    ctx.fill();

    // Subtle specular glint on fast drops
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i += 3) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 2, d.y - 2);
      ctx.arc(d.x - 1, d.y - 2, 2.2, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  private renderSwitches(ctx: CanvasRenderingContext2D) {
    for (const sw of this.switches) {
      ctx.save();
      ctx.translate(sw.x, sw.y);
      // Base halo
      ctx.strokeStyle = sw.activated ? '#4ade80' : '#fbbf24';
      ctx.lineWidth = 4;
      ctx.beginPath();
      const pct = Math.min(1, sw.progress / sw.threshold);
      ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(sw.angle);
      if (sw.type === 'wind') {
        ctx.fillStyle = sw.activated ? '#4ade80' : '#38bdf8';
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(10, -8, 16, 0);
          ctx.quadraticCurveTo(8, 5, 0, 0);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = sw.activated ? '#4ade80' : '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.quadraticCurveTo(10, 0, 0, 12);
        ctx.quadraticCurveTo(-10, 0, 0, -12);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderBoulders(ctx: CanvasRenderingContext2D) {
    for (const b of this.boulders) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      const grad = ctx.createRadialGradient(-b.radius * 0.3, -b.radius * 0.3, 4, 0, 0, b.radius);
      grad.addColorStop(0, '#94a3b8');
      grad.addColorStop(0.6, '#475569');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-b.radius * 0.5, -b.radius * 0.2);
      ctx.lineTo(0, b.radius * 0.1);
      ctx.lineTo(b.radius * 0.45, -b.radius * 0.35);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderNets(ctx: CanvasRenderingContext2D) {
    for (const net of this.nets) {
      const mx = (net.x1 + net.x2) / 2;
      const my = (net.y1 + net.y2) / 2 + 10 + Math.sin(net.bouncePhase * Math.PI * 2) * 10;

      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(net.x1, net.y1);
      ctx.quadraticCurveTo(mx, my, net.x2, net.y2);
      ctx.stroke();

      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(net.x1, net.y1);
      ctx.quadraticCurveTo(mx, my + 4, net.x2, net.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Wooden anchor pegs
      for (const [px, py] of [
        [net.x1, net.y1],
        [net.x2, net.y2],
      ]) {
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderFansAndVortices(ctx: CanvasRenderingContext2D) {
    for (const fan of this.fans) {
      ctx.save();
      ctx.translate(fan.x, fan.y);
      const ang = Math.atan2(fan.dy, fan.dx);
      ctx.rotate(ang);

      // Subtle wind cone
      const grad = ctx.createLinearGradient(0, 0, fan.range * 0.75, 0);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(fan.range * 0.75, -52);
      ctx.lineTo(fan.range * 0.75, 52);
      ctx.lineTo(0, 18);
      ctx.closePath();
      ctx.fill();

      // Fan housing
      ctx.fillStyle = '#0284c7';
      ctx.beginPath();
      ctx.roundRect(-14, -22, 24, 44, 10);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Animated blade blur
      const blade = Math.sin(fan.phase) * 16;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(10, -Math.abs(blade) - 2, 5, Math.abs(blade) * 2 + 4);
      ctx.restore();
    }

    for (const v of this.vortices) {
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.rotate(v.phase);

      // Swirling rings
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = i === 0 ? 'rgba(167, 139, 250, 0.85)' : 'rgba(196, 181, 253, 0.5)';
        ctx.lineWidth = 4 - i;
        ctx.beginPath();
        const r = 20 + i * 18;
        ctx.arc(0, 0, r, i * 1.4, i * 1.4 + Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();

      // Launch direction arrow
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.strokeStyle = '#ede9fe';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(v.launchX * 36, v.launchY * 36);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderCoins(ctx: CanvasRenderingContext2D) {
    for (const c of this.coins) {
      if (c.collected) continue;
      const bob = Math.sin(c.phase) * 4;
      const sx = 0.65 + Math.abs(Math.cos(c.phase * 0.9)) * 0.35;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.scale(sx, 1);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(-3, -3, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderFish(ctx: CanvasRenderingContext2D) {
    for (const f of this.fish) {
      if (!f.alive || f.saved) continue;
      ctx.save();
      ctx.translate(f.x, f.y);
      const tilt = Math.max(-0.65, Math.min(0.65, f.vy * 0.0022 * f.facing));
      ctx.rotate(tilt);
      ctx.scale(f.facing, 1);

      const s = f.size;
      const tailSwing = Math.sin(f.wagPhase) * 3.2;

      const bodyColor =
        f.species === 'gold'
          ? '#facc15'
          : f.species === 'tang'
            ? '#3b82f6'
            : f.species === 'puffer'
              ? '#f472b6'
              : '#fb923c';
      const finColor = f.species === 'tang' ? '#fde047' : '#ffffff';

      // Tail
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(-s * 0.7, 0);
      ctx.lineTo(-s * 1.45, -s * 0.65 + tailSwing);
      ctx.lineTo(-s * 1.45, s * 0.65 + tailSwing);
      ctx.closePath();
      ctx.fill();

      // Body
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      // Stripe for clownfish or shimmer for golden
      if (f.species === 'clown') {
        ctx.fillStyle = finColor;
        ctx.fillRect(-s * 0.2, -s * 0.6, s * 0.3, s * 1.2);
      } else if (f.golden) {
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.42, -s * 0.16, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.47, -s * 0.22, s * 0.08, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Gasping dry-out indicator ring above stranded fish
      if (f.dryTime > 1.8) {
        const pct = Math.min(1, f.dryTime / f.maxDryTime);
        ctx.strokeStyle = pct > 0.7 ? '#ef4444' : '#fdba74';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(f.x, f.y - f.size - 8, 5, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  private renderClouds(ctx: CanvasRenderingContext2D) {
    for (const c of this.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y + Math.sin(c.phase) * 4);
      ctx.fillStyle = c.stormy ? '#475569' : '#f1f5f9';
      ctx.beginPath();
      ctx.arc(-c.radius * 0.42, 4, c.radius * 0.55, 0, Math.PI * 2);
      ctx.arc(0, -6, c.radius * 0.65, 0, Math.PI * 2);
      ctx.arc(c.radius * 0.44, 4, c.radius * 0.5, 0, Math.PI * 2);
      ctx.fill();

      if (c.stormy) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(2, 8);
        ctx.lineTo(-8, 24);
        ctx.lineTo(0, 24);
        ctx.lineTo(-4, 38);
        ctx.lineTo(10, 19);
        ctx.lineTo(2, 19);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderHazards(ctx: CanvasRenderingContext2D) {
    for (const h of this.hazards) {
      if (!h.alive) continue;
      ctx.save();
      ctx.translate(h.x, h.y);
      ctx.scale(h.facing, 1);

      if (h.stunTimer > 0) {
        ctx.globalAlpha = 0.55;
      }

      if (h.type === 'shark') {
        // Dorsal fin + body peeking out of ocean
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.moveTo(-22, -6);
        ctx.lineTo(-6, -28);
        ctx.lineTo(8, -6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(0, 4, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // White teeth mouth
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(20, 4, 6 + h.jawOpen * 5, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(16, -2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'piranha') {
        ctx.fillStyle = h.awake ? '#dc2626' : '#64748b';
        ctx.beginPath();
        ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-24, -8);
        ctx.lineTo(-24, 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef2f2';
        ctx.beginPath();
        ctx.arc(7, -3, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(8, -3, 1.5, 0, Math.PI * 2);
        ctx.fill();
        if (!h.awake) {
          ctx.scale(h.facing, 1);
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('zZ', 8, -12);
        }
      } else if (h.type === 'seagull') {
        const wing = Math.sin(h.phase * 2.2) * 14;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, wing);
        ctx.quadraticCurveTo(-8, -10, 0, 0);
        ctx.quadraticCurveTo(8, -10, 22, wing);
        ctx.stroke();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(4, -2);
        ctx.lineTo(15, 2);
        ctx.lineTo(4, 6);
        ctx.closePath();
        ctx.fill();
      } else if (h.type === 'bug') {
        const wing = Math.sin(h.phase * 5) * 6;
        ctx.fillStyle = '#a3e635';
        ctx.beginPath();
        ctx.ellipse(-4, -8 + wing * 0.4, 9, 5, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#4d7c0f';
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(9, -2, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (h.stunTimer > 0) {
        ctx.scale(h.facing, 1);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -18, 12, 4, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  private renderSpawners(ctx: CanvasRenderingContext2D) {
    for (const sp of this.spawners) {
      const pulse = Math.sin(sp.bubblePulse) * 4;
      ctx.save();
      ctx.translate(sp.x, sp.y);

      const grad = ctx.createRadialGradient(-10, -12, 5, 0, 0, 38 + pulse);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.45)');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0.15)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + pulse * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.8)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Remaining count badge
      if (sp.remainingFish > 0) {
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(sp.remainingFish), 0, 1);
      }
      ctx.restore();
    }
  }

  private renderOceanAndBuoys(ctx: CanvasRenderingContext2D) {
    const pal = BIOME_PALETTE[this.level.biome];
    const wl = this.level.waterLineY;

    // Animated wave band
    const grad = ctx.createLinearGradient(0, wl - 10, 0, WORLD_H);
    grad.addColorStop(0, pal.oceanTop);
    grad.addColorStop(1, pal.oceanBottom);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = 0; x <= WORLD_W; x += 25) {
      const wave = Math.sin(x * 0.03 + this.elapsed * 3.2) * 4;
      ctx.lineTo(x, wl + wave);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fill();

    // Glowing Safe Buoy Zones
    for (const z of this.level.safeZones) {
      const glow = ctx.createLinearGradient(0, wl - 40, 0, WORLD_H);
      glow.addColorStop(0, 'rgba(45, 212, 191, 0)');
      glow.addColorStop(0.55, 'rgba(45, 212, 191, 0.34)');
      glow.addColorStop(1, 'rgba(16, 185, 129, 0.55)');
      ctx.fillStyle = glow;
      ctx.fillRect(z.x, wl - 40, z.width, WORLD_H - wl + 40);

      // Buoy line
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(z.x, wl + 2);
      ctx.lineTo(z.x + z.width, wl + 2);
      ctx.stroke();

      // Label
      ctx.fillStyle = 'rgba(240, 253, 250, 0.92)';
      ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE ZONE', z.x + z.width / 2, wl + 32);

      // Red-and-white bobbing buoys at each edge
      for (const bx of [z.x, z.x + z.width]) {
        const bob = Math.sin(this.elapsed * 3.4 + bx) * 3;
        ctx.save();
        ctx.translate(bx, wl + bob);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-10, 6);
        ctx.lineTo(-5, -18);
        ctx.lineTo(5, -18);
        ctx.lineTo(10, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-7, -9, 14, 6);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, -21, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.type === 'bomb') {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(6, -12, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'harpoon') {
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(14, -7);
        ctx.lineTo(28, 0);
        ctx.lineTo(14, 7);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      if (p.kind === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4 * alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.2 - alpha * 0.6), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'text' && p.text) {
        ctx.font = '800 15px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        ctx.fillText(p.text, p.x + 1, p.y + 1);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderAimPreview(ctx: CanvasRenderingContext2D) {
    if (!this.aim.active) return;
    const meta = TOOL_META[this.selectedTool];
    ctx.save();
    ctx.strokeStyle = meta.accent;
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(this.aim.startX, this.aim.startY);
    ctx.lineTo(this.aim.curX, this.aim.curY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = meta.accent;
    ctx.beginPath();
    ctx.arc(this.aim.startX, this.aim.startY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.aim.curX, this.aim.curY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private buildHudSnapshot(): HudSnapshot {
    const aliveFish = this.fish.filter((f) => f.alive && !f.saved).length;
    let stars = 0;
    if (this.savedFish >= this.level.quota) stars = 1;
    if (this.savedFish >= this.level.star2) stars = 2;
    if (this.savedFish >= this.level.star3) stars = 3;

    return {
      levelId: this.level.id,
      levelName: this.level.name,
      biome: this.level.biome,
      mode: this.mode,
      totalFish: this.level.totalFish,
      spawnedFish: this.spawnedFish,
      aliveFish,
      savedFish: this.savedFish,
      lostFish: this.lostFish,
      quota: this.level.quota,
      coinsEarned: this.coinsEarned,
      totalCoins: this.totalCoinsBank + this.coinsEarned,
      score: this.score,
      combo: this.combo,
      elapsed: this.elapsed,
      speed: this.speed,
      tools: { ...this.tools },
      selectedTool: this.selectedTool,
      outcome: this.outcome,
      stars,
      hint: this.level.hint,
      showHint: this.showHint && this.elapsed < 10,
      survivalWave: this.survivalWave,
      waterCount: this.drops.length,
    };
  }

  private emitHud() {
    if (!this.level) return;
    this.onHudUpdate(this.buildHudSnapshot());
  }
}
