import biomeTropical from '../assets/images/biome_tropical_sky_1798319770590.jpg';
import biomeCanyon from '../assets/images/biome_canyon_sky_1798319771499.jpg';
import biomeArctic from '../assets/images/biome_arctic_sky_1798319771677.jpg';
import biomeVolcano from '../assets/images/biome_amber_sky_1798344132686.jpg';
import biomeJungle from '../assets/images/biome_jungle_sky_1798323754893.jpg';
import biomeCoral from '../assets/images/biome_coral_sky_1798323755024.jpg';
import biomeSakura from '../assets/images/biome_sakura_sky_1798344131210.jpg';
import biomeAurora from '../assets/images/biome_aurora_sky_1798344131530.jpg';
import biomeMeadow from '../assets/images/biome_meadow_sky_1798344131888.jpg';
import biomePearl from '../assets/images/biome_pearl_sky_1798344132361.jpg';
import biomeCenote from '../assets/images/biome_cenote_sky_1798381049048.jpg';
import biomeAbyssalCanyon from '../assets/images/biome_abyssal_canyon_sky_1798381049951.jpg';
import biomeAmberGrotto from '../assets/images/biome_amber_grotto_sky_1798381049630.jpg';
import biomeOpalTrench from '../assets/images/biome_opal_trench_sky_1798381050254.jpg';
import { sound } from './audio';
import { WORLD_H, WORLD_W } from './levels';
import {
  BIOME_LOADOUTS,
  DIFFICULTY_META,
  getEscalatingToolCost,
  MAT_CRYSTAL,
  MAT_DIRT,
  MAT_EMPTY,
  MAT_GATE,
  MAT_ICE,
  MAT_PLANT,
  MAT_ROCK,
  TOOL_META,
  TOOL_ORDER,
  type ActiveBoulder,
  type ActiveBumper,
  type ActiveCloud,
  type ActiveCoin,
  type ActiveHazard,
  type ActiveLavaPool,
  type ActiveSwitch,
  type BiomeId,
  type CurrentDef,
  type DifficultyMode,
  type EddyDef,
  type Fish,
  type FishSpecies,
  type GameMode,
  type HudSnapshot,
  type LevelDef,
  type Particle,
  type PlacedBridge,
  type PlacedFan,
  type PlacedGeyser,
  type PlacedLantern,
  type PlacedMagnet,
  type PlacedNet,
  type PlacedSponge,
  type PlacedVortex,
  type PlayerCommand,
  type Projectile,
  type RemoteCursor,
  type TeamHostSyncState,
  type TeleporterDef,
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
    rockBase: [66, 94, 108],
    rockShade: [38, 62, 74],
    dirtBase: [198, 134, 72],
    dirtTop: [62, 208, 92],
    oceanTop: 'rgba(10, 204, 232, 0.72)',
    oceanBottom: 'rgba(4, 96, 128, 0.94)',
    waterCore: 'rgba(34, 234, 255, 0.9)',
    waterEdge: 'rgba(14, 184, 245, 0.46)',
  },
  canyon: {
    rockBase: [122, 68, 52],
    rockShade: [76, 40, 32],
    dirtBase: [232, 122, 54],
    dirtTop: [252, 182, 82],
    oceanTop: 'rgba(16, 190, 214, 0.74)',
    oceanBottom: 'rgba(8, 76, 104, 0.94)',
    waterCore: 'rgba(46, 226, 252, 0.9)',
    waterEdge: 'rgba(14, 174, 230, 0.46)',
  },
  arctic: {
    rockBase: [56, 86, 128],
    rockShade: [32, 52, 84],
    dirtBase: [186, 228, 252],
    dirtTop: [244, 252, 255],
    oceanTop: 'rgba(20, 176, 224, 0.74)',
    oceanBottom: 'rgba(8, 54, 96, 0.95)',
    waterCore: 'rgba(110, 242, 255, 0.9)',
    waterEdge: 'rgba(44, 216, 252, 0.46)',
  },
  volcano: {
    rockBase: [164, 114, 78],
    rockShade: [110, 68, 44],
    dirtBase: [228, 168, 92],
    dirtTop: [254, 218, 134],
    oceanTop: 'rgba(34, 198, 214, 0.78)',
    oceanBottom: 'rgba(14, 98, 118, 0.94)',
    waterCore: 'rgba(86, 238, 255, 0.92)',
    waterEdge: 'rgba(34, 196, 232, 0.48)',
  },
  jungle: {
    rockBase: [46, 86, 76],
    rockShade: [22, 50, 44],
    dirtBase: [112, 92, 56],
    dirtTop: [52, 228, 162],
    oceanTop: 'rgba(16, 214, 198, 0.76)',
    oceanBottom: 'rgba(4, 72, 86, 0.95)',
    waterCore: 'rgba(64, 250, 230, 0.92)',
    waterEdge: 'rgba(20, 196, 186, 0.48)',
  },
  coral: {
    rockBase: [112, 96, 152],
    rockShade: [56, 48, 92],
    dirtBase: [244, 152, 146],
    dirtTop: [255, 222, 204],
    oceanTop: 'rgba(34, 196, 246, 0.78)',
    oceanBottom: 'rgba(10, 62, 126, 0.96)',
    waterCore: 'rgba(116, 244, 255, 0.94)',
    waterEdge: 'rgba(56, 189, 248, 0.5)',
  },
  sakura: {
    rockBase: [128, 108, 132],
    rockShade: [82, 66, 92],
    dirtBase: [228, 162, 178],
    dirtTop: [255, 214, 226],
    oceanTop: 'rgba(72, 206, 232, 0.76)',
    oceanBottom: 'rgba(32, 92, 138, 0.94)',
    waterCore: 'rgba(156, 242, 255, 0.92)',
    waterEdge: 'rgba(249, 168, 212, 0.46)',
  },
  aurora: {
    rockBase: [78, 98, 148],
    rockShade: [42, 56, 98],
    dirtBase: [158, 218, 250],
    dirtTop: [232, 250, 255],
    oceanTop: 'rgba(52, 211, 228, 0.76)',
    oceanBottom: 'rgba(24, 62, 128, 0.95)',
    waterCore: 'rgba(128, 248, 255, 0.94)',
    waterEdge: 'rgba(167, 139, 250, 0.48)',
  },
  meadow: {
    rockBase: [118, 126, 108],
    rockShade: [72, 82, 66],
    dirtBase: [188, 144, 88],
    dirtTop: [92, 224, 118],
    oceanTop: 'rgba(42, 212, 236, 0.76)',
    oceanBottom: 'rgba(12, 108, 142, 0.94)',
    waterCore: 'rgba(104, 242, 255, 0.92)',
    waterEdge: 'rgba(52, 211, 153, 0.46)',
  },
  pearl: {
    rockBase: [176, 166, 154],
    rockShade: [118, 110, 108],
    dirtBase: [242, 214, 178],
    dirtTop: [255, 244, 218],
    oceanTop: 'rgba(45, 218, 226, 0.78)',
    oceanBottom: 'rgba(10, 104, 132, 0.94)',
    waterCore: 'rgba(144, 250, 255, 0.94)',
    waterEdge: 'rgba(253, 224, 71, 0.42)',
  },
  cenote: {
    rockBase: [112, 118, 98],
    rockShade: [56, 68, 56],
    dirtBase: [168, 152, 112],
    dirtTop: [96, 206, 138],
    oceanTop: 'rgba(20, 214, 198, 0.78)',
    oceanBottom: 'rgba(6, 76, 94, 0.96)',
    waterCore: 'rgba(94, 248, 232, 0.94)',
    waterEdge: 'rgba(45, 212, 191, 0.48)',
  },
  abyssal_canyon: {
    rockBase: [68, 86, 116],
    rockShade: [32, 46, 72],
    dirtBase: [148, 126, 108],
    dirtTop: [198, 178, 146],
    oceanTop: 'rgba(28, 148, 216, 0.8)',
    oceanBottom: 'rgba(8, 38, 82, 0.96)',
    waterCore: 'rgba(96, 214, 255, 0.94)',
    waterEdge: 'rgba(56, 189, 248, 0.48)',
  },
  amber_grotto: {
    rockBase: [138, 98, 56],
    rockShade: [84, 54, 30],
    dirtBase: [212, 158, 76],
    dirtTop: [254, 216, 112],
    oceanTop: 'rgba(34, 188, 196, 0.78)',
    oceanBottom: 'rgba(14, 72, 92, 0.95)',
    waterCore: 'rgba(125, 242, 248, 0.92)',
    waterEdge: 'rgba(251, 191, 36, 0.48)',
  },
  opal_trench: {
    rockBase: [112, 102, 148],
    rockShade: [62, 54, 96],
    dirtBase: [178, 166, 216],
    dirtTop: [232, 224, 255],
    oceanTop: 'rgba(84, 206, 242, 0.78)',
    oceanBottom: 'rgba(28, 58, 122, 0.96)',
    waterCore: 'rgba(176, 246, 255, 0.95)',
    waterEdge: 'rgba(216, 180, 254, 0.5)',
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
  private renderScale = 1.5;
  private terrainCanvas: HTMLCanvasElement;
  private terrainCtx: CanvasRenderingContext2D;
  private terrainImg: ImageData;
  private readonly tScale = 2; // 2x supersampled terrain eliminates jagged blocks

  private grid: Uint8Array = new Uint8Array(GW * GH);
  private hashHeads: Int32Array = new Int32Array(HASH_W * HASH_H);
  private hashNext: Int32Array = new Int32Array(MAX_WATER);

  private level!: LevelDef;
  private mode: GameMode = 'adventure';
  private difficulty: DifficultyMode = 'normal';
  private effectiveQuota = 25;
  private survivalWave = 1;

  private drops: WaterDrop[] = [];
  private fish: Fish[] = [];
  private spawners: SpawnerRuntime[] = [];
  private hazards: ActiveHazard[] = [];
  private boulders: ActiveBoulder[] = [];
  private clouds: ActiveCloud[] = [];
  private switches: ActiveSwitch[] = [];
  private coins: ActiveCoin[] = [];
  private currents: CurrentDef[] = [];
  private teleporters: TeleporterDef[] = [];
  private lavaPools: ActiveLavaPool[] = [];
  private tpCooldown = new Map<number, number>();
  private fans: PlacedFan[] = [];
  private vortices: PlacedVortex[] = [];
  private nets: PlacedNet[] = [];
  private magnets: PlacedMagnet[] = [];
  private placedGeysers: PlacedGeyser[] = [];
  private sponges: PlacedSponge[] = [];
  private lanterns: PlacedLantern[] = [];
  private bridges: PlacedBridge[] = [];
  private bumpers: ActiveBumper[] = [];
  private eddies: EddyDef[] = [];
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
    bubble: 0,
    magnet: 0,
    geyser: 0,
    prism: 0,
    sponge: 0,
    lantern: 0,
    bridge: 0,
  };
  private toolBuyCounts: Record<ToolId, number> = {
    bomb: 0,
    plant: 0,
    harpoon: 0,
    fan: 0,
    freeze: 0,
    vortex: 0,
    net: 0,
    bubble: 0,
    magnet: 0,
    geyser: 0,
    prism: 0,
    sponge: 0,
    lantern: 0,
    bridge: 0,
  };
  private visibleTools: ToolId[] = ['bomb', 'plant', 'harpoon'];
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
  private quotaMetTimer = 0;
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitstop = 0;
  private showHint = true;
  private previewRemaining = 10;
  private rushStarted = false;
  private visualTime = 0;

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
  private onLocalCommand?: (cmd: PlayerCommand) => void;
  private onLocalBuyTool?: (tool: ToolId, qty: number) => void;
  private onLocalCursor?: (x: number, y: number, tool: ToolId, active: boolean) => void;
  private onLocalStartRush?: () => void;
  private recentLocalBuys = new Map<ToolId, { qty: number; expiresAt: number }>();
  private localPlayerId = 'local-player';
  private localPlayerColor = '#f97316';
  private remoteCursors: RemoteCursor[] = [];
  private lastCursorEmit = 0;
  private outcomeNotified = false;

  private bgImages: Partial<Record<BiomeId, HTMLImageElement>> = {};
  private bgSources: Record<BiomeId, string> = {
    tropical: biomeTropical,
    canyon: biomeCanyon,
    arctic: biomeArctic,
    volcano: biomeVolcano,
    jungle: biomeJungle,
    coral: biomeCoral,
    sakura: biomeSakura,
    aurora: biomeAurora,
    meadow: biomeMeadow,
    pearl: biomePearl,
    cenote: biomeCenote,
    abyssal_canyon: biomeAbyssalCanyon,
    amber_grotto: biomeAmberGrotto,
    opal_trench: biomeOpalTrench,
  };

  private terrainDirty = true;

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onHudUpdate: (snapshot: HudSnapshot) => void;
      onOutcome: (snapshot: HudSnapshot) => void;
      onSpendCoin: (amount: number) => boolean;
      onLocalCommand?: (cmd: PlayerCommand) => void;
      onLocalBuyTool?: (tool: ToolId, qty: number) => void;
      onLocalCursor?: (x: number, y: number, tool: ToolId, active: boolean) => void;
      onLocalStartRush?: () => void;
      localPlayerId?: string;
      localPlayerColor?: string;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas unavailable');
    this.ctx = ctx;

    // Crisp HD backing buffer scaled cleanly for Retina phones, tablets, and desktops
    this.renderScale = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
    this.canvas.width = Math.round(WORLD_W * this.renderScale);
    this.canvas.height = Math.round(WORLD_H * this.renderScale);

    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = GW * this.tScale;
    this.terrainCanvas.height = GH * this.tScale;
    const tCtx = this.terrainCanvas.getContext('2d');
    if (!tCtx) throw new Error('Offscreen terrain canvas unavailable');
    this.terrainCtx = tCtx;
    this.terrainImg = tCtx.createImageData(GW * this.tScale, GH * this.tScale);

    this.onHudUpdate = callbacks.onHudUpdate;
    this.onOutcome = callbacks.onOutcome;
    this.onSpendCoin = callbacks.onSpendCoin;
    this.onLocalCommand = callbacks.onLocalCommand;
    this.onLocalBuyTool = callbacks.onLocalBuyTool;
    this.onLocalCursor = callbacks.onLocalCursor;
    this.onLocalStartRush = callbacks.onLocalStartRush;
    if (callbacks.localPlayerId) this.localPlayerId = callbacks.localPlayerId;
    if (callbacks.localPlayerColor) this.localPlayerColor = callbacks.localPlayerColor;

    this.preloadBackgrounds();
  }

  public setRemoteCursors(cursors: RemoteCursor[]) {
    this.remoteCursors = cursors;
  }

  public getTeamSyncState(): TeamHostSyncState {
    const aliveFish = this.fish.reduce((acc, f) => acc + (f.alive && !f.saved ? 1 : 0), 0);
    const stars =
      this.outcome === 'won' && this.level
        ? this.savedFish >= this.level.star3
          ? 3
          : this.savedFish >= this.level.star2
            ? 2
            : 1
        : 0;
    return {
      savedFish: this.savedFish,
      lostFish: this.lostFish,
      aliveFish,
      spawnedFish: this.spawnedFish,
      score: this.score,
      coinsEarned: this.coinsEarned,
      tools: { ...this.tools },
      outcome: this.outcome,
      stars,
      elapsed: this.elapsed,
      rushStarted: this.rushStarted,
    };
  }

  public applyTeamHostSync(sync: TeamHostSyncState) {
    if (!this.level) return;
    if (sync.rushStarted && !this.rushStarted) {
      this.startRush(true);
    }
    // Keep non-host teammate HUD, tool supply & final outcome locked to Host —
    // while preserving any tools this guest just purchased so host-sync never wipes them!
    const now = performance.now();
    const mergedTools = { ...sync.tools };
    for (const [toolKey, entry] of this.recentLocalBuys.entries()) {
      if (now >= entry.expiresAt) {
        this.recentLocalBuys.delete(toolKey);
      } else {
        mergedTools[toolKey] = Math.max(mergedTools[toolKey] ?? 0, (sync.tools[toolKey] ?? 0) + entry.qty);
      }
    }
    this.tools = mergedTools;
    if (sync.savedFish > this.savedFish) {
      this.savedFish = sync.savedFish;
    }
    if (sync.score > this.score) {
      this.score = sync.score;
    }
    this.lostFish = Math.max(this.lostFish, sync.lostFish);
    this.coinsEarned = Math.max(this.coinsEarned, sync.coinsEarned);
    if (sync.outcome !== 'playing' && this.outcome === 'playing') {
      this.outcome = sync.outcome;
      this.savedFish = sync.savedFish;
      this.score = sync.score;
      this.coinsEarned = sync.coinsEarned;
      if (sync.outcome === 'won') sound.win();
      else sound.lose();
      if (!this.outcomeNotified) {
        this.outcomeNotified = true;
        this.onOutcome(this.buildHudSnapshot());
      }
    }
    this.emitHud();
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
        this.visualTime += rawDt;
        if (!this.rushStarted && this.outcome === 'playing') {
          this.previewRemaining = Math.max(0, this.previewRemaining - rawDt);
          this.animatePreview(rawDt);
          if (this.previewRemaining <= 0) {
            this.startRush(false);
          }
        } else {
          const aimSlow = this.aim.active && this.aim.isTouch && this.outcome === 'playing' ? 0.45 : 1;
          const simSteps = this.speed === 2 ? 2 : 1;
          for (let s = 0; s < simSteps; s++) {
            this.step(rawDt * aimSlow);
          }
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

  loadLevel(
    level: LevelDef,
    mode: GameMode,
    coinsBank: number,
    survivalWave = 1,
    opts?: {
      difficulty?: DifficultyMode;
      loadoutTools?: ToolId[];
      reserveTools?: Partial<Record<ToolId, number>>;
    }
  ) {
    this.level = level;
    this.mode = mode;
    this.difficulty = opts?.difficulty ?? 'normal';
    const diffMeta = DIFFICULTY_META[this.difficulty];
    this.effectiveQuota = Math.min(
      level.totalFish - 2,
      Math.max(
        level.quota,
        Math.round(level.quota + level.totalFish * diffMeta.quotaAddRatio)
      )
    );
    this.survivalWave = survivalWave;
    this.totalCoinsBank = coinsBank;

    this.drops = [];
    this.fish = [];
    this.fans = [];
    this.vortices = [];
    this.nets = [];
    this.magnets = [];
    this.placedGeysers = [];
    this.sponges = [];
    this.lanterns = [];
    this.bridges = [];
    this.projectiles = [];
    this.particles = [];

    this.nextId = 1;
    this.tick = 0;
    this.elapsed = 0;
    this.visualTime = 0;
    this.previewRemaining = 10;
    this.rushStarted = false;
    this.outcome = 'playing';
    this.outcomeDelay = 0;
    this.quotaMetTimer = 0;
    this.outcomeNotified = false;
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

    // Guarantee every map's own designed tools are ALWAYS available & visible (100% beatable!),
    // while layering in player-equipped extra loadout slots on top.
    if (mode === 'freeplay') {
      this.visibleTools = [...TOOL_ORDER];
    } else {
      const mapTools = TOOL_ORDER.filter((t) => (level.tools[t] ?? 0) > 0);
      const extras =
        opts?.loadoutTools && opts.loadoutTools.length > 0
          ? opts.loadoutTools
          : BIOME_LOADOUTS[level.biome].slice(0, 3);
      const merged: ToolId[] = [...mapTools];
      for (const extra of extras) {
        if (!merged.includes(extra)) merged.push(extra);
      }
      this.visibleTools = merged.length > 0 ? merged : [...BIOME_LOADOUTS[level.biome].slice(0, 3)];
    }

    // Reset tools & per-map escalating purchase counts
    for (const id of TOOL_ORDER) {
      this.toolBuyCounts[id] = 0;
      if (mode === 'freeplay') {
        this.tools[id] = 99;
      } else {
        const baseQty = level.tools[id] ?? 0;
        const reserveQty = opts?.reserveTools?.[id] ?? 0;
        const inLoadout = this.visibleTools.includes(id);
        // Never reduce a map's designed count; give equipped extra tools at least 2 charges
        this.tools[id] = baseQty > 0 ? baseQty + reserveQty : inLoadout ? 2 + reserveQty : 0;
      }
    }
    const firstAvailable =
      this.visibleTools.find((t) => this.tools[t] > 0) ??
      this.visibleTools[0] ??
      'bomb';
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

    this.hazards = level.hazards.map((h) => {
      const scaledSpeed = h.speed * diffMeta.enemySpeedMult;
      const minX = Math.min(h.minX, h.maxX);
      const maxX = Math.max(h.minX, h.maxX);
      let sx = Math.max(minX, Math.min(maxX, h.x));
      let sy = h.y;

      if (h.type === 'crab' || h.type === 'urchin') {
        const offset = h.type === 'urchin' ? 12 : 8;
        const surf = this.findSurfaceY(sx, sy, 52, 64);
        if (surf !== -1) {
          sy = surf - offset;
        }
      } else if (h.type !== 'shark' && this.isSolidAt(sx, sy)) {
        // Nudge embedded swimming/flying creatures vertically to nearest clear space
        let foundY = sy;
        for (let d = 4; d <= 120; d += 4) {
          if (sy - d >= 44 && !this.isSolidAt(sx, sy - d)) {
            foundY = sy - d;
            break;
          }
          if (sy + d <= level.waterLineY - 20 && !this.isSolidAt(sx, sy + d)) {
            foundY = sy + d;
            break;
          }
        }
        sy = foundY;
      }

      return {
        ...h,
        x: sx,
        y: sy,
        baseY: sy,
        minX,
        maxX,
        speed: scaledSpeed,
        vx: scaledSpeed,
        vy: 0,
        facing: 1,
        phase: Math.random() * Math.PI * 2,
        alive: true,
        stunTimer: 0,
        awake: !h.dormant,
        swoopTarget: null,
        jawOpen: 0,
        groundAngle: 0,
        bubbleFloatTimer: 0,
      };
    });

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

    this.currents = (level.currents ?? []).map((cur) => ({ ...cur }));
    this.teleporters = (level.teleporters ?? []).map((tp) => ({ ...tp }));
    this.lavaPools = (level.lavaPools ?? []).map((lp, idx) => ({
      ...lp,
      frozen: false,
      phase: idx * 1.1,
    }));
    this.bumpers = (level.bumpers ?? []).map((b, idx) => ({
      ...b,
      pulse: 0,
      openPhase: idx * 1.35,
    }));
    this.eddies = (level.eddies ?? []).map((e) => ({ ...e }));
    this.tpCooldown.clear();
    this.recentLocalBuys.clear();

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
    if (this.outcome !== 'playing') return false;
    const buys = this.toolBuyCounts[tool] ?? 0;
    const cost = getEscalatingToolCost(TOOL_META[tool].coinCost, buys);
    const available = this.totalCoinsBank + this.coinsEarned;
    if (available < cost) {
      sound.fishLost();
      this.addFloatingText(WORLD_W / 2, 130, `NEED ${cost}c`, '#fbbf24');
      return false;
    }

    // Deduct instantaneously from coins earned this round first, then saved coin bank!
    const fromRound = Math.min(this.coinsEarned, cost);
    const fromBank = cost - fromRound;
    if (fromBank > 0) {
      const ok = this.onSpendCoin(fromBank);
      if (!ok) {
        sound.fishLost();
        this.addFloatingText(WORLD_W / 2, 130, `NEED ${cost}c`, '#fbbf24');
        return false;
      }
      this.totalCoinsBank = Math.max(0, this.totalCoinsBank - fromBank);
    }
    this.coinsEarned = Math.max(0, this.coinsEarned - fromRound);

    this.toolBuyCounts[tool] = buys + 1;
    this.tools[tool] = (this.tools[tool] || 0) + 1;
    this.selectedTool = tool;

    // Protect freshly purchased tool from being wiped by an in-flight Team Co-op host-sync packet
    const prev = this.recentLocalBuys.get(tool);
    this.recentLocalBuys.set(tool, {
      qty: (prev && prev.expiresAt > performance.now() ? prev.qty : 0) + 1,
      expiresAt: performance.now() + 2200,
    });

    sound.coin();
    const nextCost = getEscalatingToolCost(TOOL_META[tool].coinCost, buys + 1);
    this.addFloatingText(
      WORLD_W / 2,
      118,
      `+1 ${TOOL_META[tool].name.toUpperCase()} (NEXT ${nextCost}c)`,
      '#5eead4'
    );
    this.onLocalBuyTool?.(tool, 1);
    this.emitHud();
    return true;
  }

  public applyRemoteBuyTool(tool: ToolId, qty: number, buyerName: string) {
    if (this.outcome !== 'playing' || qty <= 0) return;
    this.tools[tool] = (this.tools[tool] || 0) + qty;
    this.addFloatingText(
      WORLD_W / 2,
      142,
      `${buyerName} +${qty} ${TOOL_META[tool].name}`,
      '#67e8f9'
    );
    sound.coin();
    this.emitHud();
  }

  public startRush(fromRemote = false) {
    if (this.rushStarted || this.outcome !== 'playing') return;
    this.rushStarted = true;
    this.previewRemaining = 0;
    this.showHint = true;
    sound.unlock();
    sound.bubblePop();
    for (const sp of this.spawners) {
      this.spawnBurst(sp.x, sp.y, '#a5f3fc', 14, 'bubble');
    }
    this.addFloatingText(WORLD_W / 2, 130, 'BUBBLE RUSH!', '#67e8f9');
    if (!fromRemote) {
      this.onLocalStartRush?.();
    }
    this.emitHud();
  }

  private animatePreview(dt: number) {
    for (const sp of this.spawners) {
      sp.bubblePulse += dt * 4.2;
    }
    for (const coin of this.coins) {
      if (!coin.collected) coin.phase += dt * 3.8;
    }
    for (const c of this.clouds) {
      c.phase += dt * 2.0;
    }
    for (const lp of this.lavaPools) {
      lp.phase += dt * 2.4;
    }
    for (const b of this.bumpers) {
      b.openPhase += dt * 2.8;
      if (b.pulse > 0) b.pulse = Math.max(0, b.pulse - dt * 4);
    }
    for (const h of this.hazards) {
      if (h.alive) h.phase += dt * 3.2;
    }
  }

  // Unified pointer input from Canvas (in world coords 0..1000, 0..620)
  onPointerDown(wx: number, wy: number, isTouch: boolean) {
    sound.unlock();
    if (this.paused || this.outcome !== 'playing') return;
    if (!this.rushStarted) return;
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
    if (this.onLocalCursor) {
      const now = performance.now();
      if (now - this.lastCursorEmit >= 55) {
        this.lastCursorEmit = now;
        this.onLocalCursor(wx, wy, this.selectedTool, this.aim.active);
      }
    }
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
      id: `${this.localPlayerId}-${this.tick}-${this.nextId}`,
      playerId: this.localPlayerId,
      tick: this.tick,
      tool,
      x1,
      y1,
      x2,
      y2,
      timestamp: Date.now(),
    };
    const executed = this.executeCommand(cmd, false);
    if (executed && this.onLocalCommand) {
      this.onLocalCommand(cmd);
    }
  }

  public applyRemoteCommand(cmd: PlayerCommand, accentColor = '#38bdf8'): boolean {
    const ok = this.executeCommand(cmd, true);
    if (ok) {
      this.particles.push({
        x: cmd.x1,
        y: cmd.y1,
        vx: 0,
        vy: 0,
        life: 0.42,
        maxLife: 0.42,
        size: 32,
        color: accentColor,
        kind: 'ring',
      });
    }
    return ok;
  }

  /**
   * Authoritative command entry point — routes both local and remote P2P
   * player commands through the exact same physics pipeline.
   */
  public executeCommand(cmd: PlayerCommand, fromRemote = false): boolean {
    const { tool, x1, y1 } = cmd;
    const x2 = cmd.x2 ?? x1 + 60;
    const y2 = cmd.y2 ?? y1;

    if (this.outcome !== 'playing') return false;
    // Never drop a remote teammate's command due to brief tool-count sync lag
    if (!fromRemote && this.mode !== 'freeplay' && (this.tools[tool] ?? 0) <= 0) return false;

    if (this.mode !== 'freeplay') {
      this.tools[tool] = Math.max(0, (this.tools[tool] ?? 0) - 1);
      if (!fromRemote) {
        const prev = this.recentLocalBuys.get(tool);
        if (prev) {
          if (prev.qty <= 1) this.recentLocalBuys.delete(tool);
          else this.recentLocalBuys.set(tool, { qty: prev.qty - 1, expiresAt: prev.expiresAt });
        }
      }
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
      case 'bubble': {
        // Pearl Shield: wrap nearby fish in bouncy safe soap bubbles!
        let wrapped = 0;
        for (const f of this.fish) {
          if (!f.alive || f.saved) continue;
          if (Math.hypot(f.x - x1, f.y - y1) <= TOOL_META.bubble.radius + 16) {
            f.shieldTimer = 9.0;
            f.dryTime = 0;
            wrapped++;
          }
        }
        this.particles.push({
          x: x1,
          y: y1,
          vx: 0,
          vy: 0,
          life: 0.42,
          maxLife: 0.42,
          size: TOOL_META.bubble.radius,
          color: '#f9a8d4',
          kind: 'ring',
        });
        this.spawnBurst(x1, y1, '#e0f2fe', 14, 'bubble');
        this.addFloatingText(
          x1,
          y1 - 18,
          wrapped > 0 ? `SHIELDED ×${wrapped}!` : 'PEARL BUBBLE!',
          '#f9a8d4'
        );
        sound.bubblePop();
        break;
      }
      case 'magnet': {
        this.magnets.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          radius: TOOL_META.magnet.radius,
          phase: 0,
          life: 14,
        });
        if (this.magnets.length > 3) this.magnets.shift();
        this.particles.push({
          x: x1,
          y: y1,
          vx: 0,
          vy: 0,
          life: 0.35,
          maxLife: 0.35,
          size: 36,
          color: '#34d399',
          kind: 'ring',
        });
        this.addFloatingText(x1, y1 - 22, 'MAGNET ON!', '#34d399');
        sound.switchOn();
        break;
      }
      case 'geyser': {
        this.placedGeysers.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          width: 68,
          height: 225,
          strength: 660,
          phase: 0,
          life: 14,
        });
        if (this.placedGeysers.length > 3) this.placedGeysers.shift();
        this.spawnBurst(x1, y1, '#a5f3fc', 12, 'bubble');
        this.addFloatingText(x1, y1 - 20, 'BUBBLE JET!', '#22d3ee');
        sound.splash();
        break;
      }
      case 'prism': {
        // Sun Prism: radiant rainbow wave cools warm springs, clears clouds & floats hazards in bubbles!
        const r = TOOL_META.prism.radius;
        for (const lp of this.lavaPools) {
          if (lp.frozen) continue;
          const cx = Math.max(lp.x, Math.min(x1, lp.x + lp.w));
          const cy = Math.max(lp.y, Math.min(y1, lp.y + lp.h));
          if (Math.hypot(x1 - cx, y1 - cy) <= r + 35) {
            lp.frozen = true;
            this.fillRectGrid(lp.x, lp.y - 3, lp.w, Math.min(12, lp.h + 2), MAT_ICE);
            this.terrainDirty = true;
          }
        }
        for (const c of this.clouds) {
          if (c.hp > 0 && Math.hypot(c.x - x1, c.y - y1) <= r + c.radius) {
            c.hp = 0;
          }
        }
        for (const h of this.hazards) {
          if (!h.alive) continue;
          if (Math.hypot(h.x - x1, h.y - y1) <= r + 24) {
            if (h.type === 'shark') {
              h.stunTimer = 7.5;
            } else {
              h.bubbleFloatTimer = 4.5;
            }
          }
        }
        this.particles.push({
          x: x1,
          y: y1,
          vx: 0,
          vy: 0,
          life: 0.52,
          maxLife: 0.52,
          size: r,
          color: '#fde047',
          kind: 'ring',
        });
        this.particles.push({
          x: x1,
          y: y1,
          vx: 0,
          vy: 0,
          life: 0.4,
          maxLife: 0.4,
          size: r * 0.72,
          color: '#67e8f9',
          kind: 'ring',
        });
        this.spawnBurst(x1, y1, '#fef08a', 18, 'spark');
        this.addFloatingText(x1, y1 - 24, 'SUN PRISM!', '#fde047');
        sound.freeze();
        break;
      }
      case 'sponge': {
        this.sponges.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          radius: TOOL_META.sponge.radius,
          squish: 0.65,
          life: 24,
        });
        if (this.sponges.length > 4) this.sponges.shift();
        this.spawnBurst(x1, y1, '#fde047', 10, 'bubble');
        this.addFloatingText(x1, y1 - 20, 'BOUNCE PAD!', '#fbbf24');
        sound.net();
        break;
      }
      case 'lantern': {
        this.lanterns.push({
          id: this.nextId++,
          x: x1,
          y: y1,
          radius: TOOL_META.lantern.radius,
          phase: 0,
          life: 16,
        });
        if (this.lanterns.length > 3) this.lanterns.shift();
        this.spawnBurst(x1, y1, '#fef08a', 14, 'spark');
        this.addFloatingText(x1, y1 - 22, 'GLOW ON!', '#fde68a');
        sound.switchOn();
        break;
      }
      case 'bridge': {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy);
        if (len < 30) {
          this.bridges.push({
            id: this.nextId++,
            x1: x1 - 78,
            y1: y1 - 12,
            x2: x1 + 78,
            y2: y1 + 14,
            shimmer: 0,
          });
        } else {
          const clamped = Math.min(220, len);
          const nx = dx / len;
          const ny = dy / len;
          this.bridges.push({
            id: this.nextId++,
            x1,
            y1,
            x2: x1 + nx * clamped,
            y2: y1 + ny * clamped,
            shimmer: 0,
          });
        }
        if (this.bridges.length > 4) this.bridges.shift();
        this.spawnBurst(x1, y1, '#67e8f9', 8, 'spark');
        this.addFloatingText(x1, y1 - 18, 'SLIDE READY!', '#67e8f9');
        sound.freeze();
        break;
      }
    }

    // Auto-switch within visible loadout if current tool ran out
    if (this.mode !== 'freeplay' && this.tools[tool] === 0) {
      const nextTool = this.visibleTools.find((t) => this.tools[t] > 0);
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
    this.shakeTimer = 0.22;
    this.shakeIntensity = 6.5;
    // No hitstop on bombs so fish & water stay fluid and never freeze mid-blast!
    this.hitstop = 0;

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
    const hitRadius = TOOL_META.harpoon.radius + 16;
    let hit = false;

    for (const h of this.hazards) {
      if (!h.alive || (h.bubbleFloatTimer ?? 0) > 0) continue;
      if (Math.hypot(h.x - x, h.y - y) <= hitRadius + (h.type === 'shark' ? 18 : 10)) {
        hit = true;
        if (h.type === 'shark') {
          h.stunTimer = 8.0;
          this.score += 100;
          this.addFloatingText(h.x, h.y - 26, 'SLEEPY!', '#fde047');
        } else {
          // Strictly PG: float the critter happily away inside an iridescent soap bubble!
          h.bubbleFloatTimer = 4.2;
          this.score += 200;
          this.coinsEarned += 15;
          this.addFloatingText(h.x, h.y - 18, 'BUBBLED +15', '#a5f3fc');
        }
        this.spawnBurst(h.x, h.y, '#a5f3fc', 12, 'bubble');
      }
    }

    // Bubble Dart can also pop a stormy cloud slightly
    for (const c of this.clouds) {
      if (c.hp > 0 && Math.hypot(c.x - x, c.y - y) <= c.radius + 16) {
        c.hp -= 0.55;
        hit = true;
        this.spawnBurst(c.x, c.y, '#e0f2fe', 8, 'bubble');
      }
    }

    if (hit) {
      this.shakeTimer = 0.12;
      this.shakeIntensity = 3.2;
    } else {
      this.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0.24,
        maxLife: 0.24,
        size: hitRadius,
        color: '#a5f3fc',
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

    // Cool overlapping molten lava pools into safe crystalline ice bridges!
    for (const lp of this.lavaPools) {
      if (lp.frozen) continue;
      const cx = Math.max(lp.x, Math.min(x, lp.x + lp.w));
      const cy = Math.max(lp.y, Math.min(y, lp.y + lp.h));
      if (Math.hypot(x - cx, y - cy) <= radius + 16) {
        lp.frozen = true;
        this.fillRectGrid(lp.x, lp.y - 3, lp.w, Math.min(12, lp.h + 2), MAT_ICE);
        this.addFloatingText(lp.x + lp.w * 0.5, lp.y - 16, 'COOLED!', '#67e8f9');
        this.spawnBurst(lp.x + lp.w * 0.5, lp.y, '#e0f2fe', 16, 'ice');
        frozeAny = true;
      }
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

    // 5. Build spatial hash for water drops & step fluid simulation
    this.rebuildWaterHash();
    this.updateWater(dt);

    // 5b. Rebuild spatial hash immediately AFTER updateWater removes drops that hit the ocean
    // so updateFish never reads stale shifted indices or freezes!
    this.rebuildWaterHash();

    // 6. Update rolling boulders
    this.updateBoulders(dt);

    // 7. Update fish school
    this.updateFish(dt);

    // 8. Update hazards (sharks, piranhas, seagulls, bugs)
    this.updateHazards(dt);

    // 9. Update coins & particles
    this.updateCoins(dt);
    this.updateParticles(dt);

    // 10. Dynamic soundtrack intensity swells with active school action
    const activeCount = this.fish.reduce((n, f) => (f.alive && !f.saved ? n + 1 : n), 0);
    sound.setIntensity(1 + Math.min(0.35, activeCount / 40));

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
            maxDryTime: 7.5 / DIFFICULTY_META[this.difficulty].drySpeedMult,
            airTime: 0,
            inWater: true,
            facing: Math.random() > 0.5 ? 1 : -1,
            wagPhase: Math.random() * Math.PI * 2,
            alive: true,
            saved: false,
            size: golden ? 10.5 : 8.8 + (Math.random() - 0.5) * 1.4,
            shieldTimer: 0,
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

    for (let i = this.magnets.length - 1; i >= 0; i--) {
      const m = this.magnets[i];
      m.phase += dt * 4.5;
      m.life -= dt;
      if (m.life <= 0) this.magnets.splice(i, 1);
    }

    for (let i = this.placedGeysers.length - 1; i >= 0; i--) {
      const g = this.placedGeysers[i];
      g.phase += dt * 6;
      g.life -= dt;
      if (g.life <= 0) {
        this.placedGeysers.splice(i, 1);
      } else if (Math.random() < 0.32 && this.particles.length < 220) {
        this.particles.push({
          x: g.x + (Math.random() - 0.5) * g.width * 0.6,
          y: g.y,
          vx: (Math.random() - 0.5) * 28,
          vy: -190 - Math.random() * 120,
          life: 0.48,
          maxLife: 0.48,
          size: 3 + Math.random() * 3.5,
          color: 'rgba(165, 243, 252, 0.85)',
          kind: 'bubble',
        });
      }
    }

    for (let i = this.sponges.length - 1; i >= 0; i--) {
      const s = this.sponges[i];
      s.life -= dt;
      if (s.squish > 0) s.squish = Math.max(0, s.squish - dt * 4.5);
      if (s.life <= 0) this.sponges.splice(i, 1);
    }

    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      l.phase += dt * 3.6;
      l.life -= dt;
      // Gently calm cave critters & disperse nearby storm clouds inside glow radius
      for (const h of this.hazards) {
        if (!h.alive) continue;
        if (Math.hypot(h.x - l.x, h.y - l.y) <= l.radius) {
          h.stunTimer = Math.max(h.stunTimer, 0.35);
        }
      }
      for (const c of this.clouds) {
        if (c.hp > 0 && Math.hypot(c.x - l.x, c.y - l.y) <= l.radius + c.radius * 0.4) {
          c.hp -= dt * 0.85;
        }
      }
      if (l.life <= 0) this.lanterns.splice(i, 1);
    }

    for (const br of this.bridges) {
      br.shimmer += dt * 3.8;
    }

    for (const b of this.bumpers) {
      b.openPhase += dt * 3.1;
      if (b.pulse > 0) b.pulse = Math.max(0, b.pulse - dt * 4.2);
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
            if (j !== i && j >= 0 && j < this.drops.length) {
              const o = this.drops[j];
              if (!o) break;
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
            const nextJ = this.hashNext[j];
            if (nextJ === j) break;
            j = nextJ;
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

      // Level & player-placed Bubble Jet geysers lift water upward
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
      for (const g of this.placedGeysers) {
        if (
          Math.abs(d.x - g.x) < g.width * 0.55 &&
          d.y <= g.y + 18 &&
          d.y >= g.y - g.height
        ) {
          d.vy -= g.strength * dt * 2.05;
        }
      }

      // Speed currents accelerate water drops
      for (const cur of this.currents) {
        if (d.x >= cur.x && d.x <= cur.x + cur.w && d.y >= cur.y && d.y <= cur.y + cur.h) {
          d.vx += cur.vx * dt * 2.2;
          d.vy += cur.vy * dt * 2.2;
        }
      }

      // Portal whirlpools warp water drops from entry to exit
      for (const tp of this.teleporters) {
        if (Math.hypot(d.x - tp.inX, d.y - tp.inY) <= tp.radius) {
          d.x = tp.outX + (Math.random() - 0.5) * 14;
          d.y = tp.outY + (Math.random() - 0.5) * 10;
          d.vx *= 0.85;
          d.vy = Math.max(d.vy, 60);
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

      // Remove water that hits the bottom ocean (never counts toward savedFish!)
      if (d.y > wl + 8 || d.age > 32) {
        if (d.y > wl + 8 && Math.random() < 0.06 && this.particles.length < 180) {
          this.particles.push({
            x: d.x,
            y: wl,
            vx: (Math.random() - 0.5) * 42,
            vy: -28 - Math.random() * 44,
            life: 0.28,
            maxLife: 0.28,
            size: 3.2,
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
          let checked = 0;
          while (j !== -1 && checked < 14) {
            checked++;
            if (j < 0 || j >= this.drops.length) break;
            const d = this.drops[j];
            if (!d) break;
            if (Math.hypot(d.x - f.x, d.y - f.y) < 26) {
              nearWater++;
              wvx += d.vx;
              wvy += d.vy;
            }
            const nextJ = this.hashNext[j];
            if (nextJ === j) break;
            j = nextJ;
          }
        }
      }

      if (f.shieldTimer && f.shieldTimer > 0) {
        f.shieldTimer = Math.max(0, f.shieldTimer - dt);
        f.dryTime = 0;
        f.airTime = 0;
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
      } else if (f.shieldTimer && f.shieldTimer > 0) {
        // Cushioned bubble float!
        f.vy += 195 * dt;
        f.vy *= 0.98;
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

      // Coral Magnets gently pull stray fish toward one safe stream!
      for (const m of this.magnets) {
        const mdx = m.x - f.x;
        const mdy = m.y - f.y;
        const dist = Math.hypot(mdx, mdy);
        if (dist < m.radius && dist > 12) {
          const pull = (1 - dist / m.radius) * 430;
          f.vx += (mdx / dist) * pull * dt;
          f.vy += (mdy / dist) * pull * dt * 0.72;
          f.dryTime = Math.max(0, f.dryTime - dt * 1.4);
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

      // Geysers & placed Bubble Jets boost fish upward!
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
      for (const g of this.placedGeysers) {
        if (
          Math.abs(f.x - g.x) < g.width * 0.55 &&
          f.y <= g.y + 18 &&
          f.y >= g.y - g.height
        ) {
          f.vy -= g.strength * dt * 2.35;
          f.airTime = 0;
          f.dryTime = 0;
        }
      }

      // Speed currents propel fish smoothly!
      for (const cur of this.currents) {
        if (f.x >= cur.x && f.x <= cur.x + cur.w && f.y >= cur.y && f.y <= cur.y + cur.h) {
          f.vx += cur.vx * dt * 2.2;
          f.vy += cur.vy * dt * 2.2;
          f.dryTime = Math.max(0, f.dryTime - dt);
        }
      }

      // Portal whirlpools warp fish cleanly with cooldown
      const cd = this.tpCooldown.get(f.id) ?? 0;
      if (cd > 0) {
        this.tpCooldown.set(f.id, Math.max(0, cd - dt));
      } else {
        for (const tp of this.teleporters) {
          if (Math.hypot(f.x - tp.inX, f.y - tp.inY) <= tp.radius + 4) {
            this.spawnBurst(tp.inX, tp.inY, tp.color, 8, 'bubble');
            f.x = tp.outX;
            f.y = tp.outY;
            f.vx = f.vx * 0.65 + (Math.random() - 0.5) * 35;
            f.vy = Math.max(45, f.vy * 0.5 + 35);
            f.airTime = 0;
            f.dryTime = 0;
            this.tpCooldown.set(f.id, 0.9);
            this.particles.push({
              x: tp.outX,
              y: tp.outY,
              vx: 0,
              vy: 0,
              life: 0.35,
              maxLife: 0.35,
              size: tp.radius * 1.4,
              color: tp.color,
              kind: 'ring',
            });
            sound.bubblePop();
            break;
          }
        }
      }

      // Bouncy Reef Sponges launch fish safely upward over cave ledges!
      for (const sp of this.sponges) {
        const dx = f.x - sp.x;
        const dy = f.y - sp.y;
        const dist = Math.hypot(dx, dy);
        if (dist < sp.radius + f.size * 0.8) {
          f.vy = -420;
          f.vx += Math.max(-140, Math.min(140, dx * 3.1));
          f.y = sp.y - sp.radius - f.size * 0.45;
          f.dryTime = 0;
          f.airTime = 0;
          sp.squish = 1;
          this.spawnBurst(f.x, sp.y - sp.radius * 0.4, '#fde047', 6, 'bubble');
          sound.bubblePop();
        }
      }

      // Sea Lanterns soothe dry timers & give a cheerful speed shimmer
      for (const l of this.lanterns) {
        if (Math.hypot(f.x - l.x, f.y - l.y) < l.radius) {
          f.dryTime = Math.max(0, f.dryTime - dt * 3.2);
          f.vx += (f.facing || 1) * 48 * dt;
        }
      }

      // Crystal Slides provide a sleek, zero-friction downhill prism chute
      for (const br of this.bridges) {
        const closest = this.closestPointOnSegment(f.x, f.y, br.x1, br.y1, br.x2, br.y2);
        const dx = f.x - closest.x;
        const dy = f.y - closest.y;
        const d = Math.hypot(dx, dy);
        if (d < f.size + 9) {
          const sx = br.x2 - br.x1;
          const sy = br.y2 - br.y1;
          const slen = Math.hypot(sx, sy) || 1;
          const tx = sx / slen;
          const ty = sy / slen;
          const nx = -ty;
          const ny = tx;
          const sign = ny <= 0 ? 1 : -1;
          const ux = nx * sign;
          const uy = ny * sign;
          f.x = closest.x + ux * (f.size + 9.2);
          f.y = closest.y + uy * (f.size + 9.2);
          const dirSign = ty >= -0.08 ? 1 : -1;
          f.vx = f.vx * 0.55 + tx * dirSign * 225;
          f.vy = Math.max(f.vy * 0.35, ty * dirSign * 195);
          f.dryTime = Math.max(0, f.dryTime - dt * 2.5);
          f.airTime = 0;
        }
      }

      // Clam Bumpers pinball fish playfully across canyon gaps!
      for (const b of this.bumpers) {
        const dx = f.x - b.x;
        const dy = f.y - b.y;
        const d = Math.hypot(dx, dy);
        if (d < b.radius + f.size + 2 && d > 0.1) {
          const nx = dx / d;
          const ny = dy / d;
          const power = b.power ?? 330;
          f.x = b.x + nx * (b.radius + f.size + 3);
          f.y = b.y + ny * (b.radius + f.size + 3);
          f.vx = nx * power;
          f.vy = ny * power - 85;
          f.dryTime = 0;
          f.airTime = 0;
          b.pulse = 1;
          this.score += 15;
          this.spawnBurst(f.x, f.y, b.color ?? '#fde68a', 6, 'spark');
          sound.bubblePop();
        }
      }

      // Cave Eddies swirl fish gracefully and gently slingshot toward exit vector
      for (const ed of this.eddies) {
        const dx = f.x - ed.x;
        const dy = f.y - ed.y;
        const d = Math.hypot(dx, dy);
        if (d < ed.radius && d > 1) {
          const dir = ed.strength >= 0 ? 1 : -1;
          const pull = (1 - d / ed.radius) * Math.abs(ed.strength);
          const tx = (-dy / d) * dir;
          const ty = (dx / d) * dir;
          f.vx += (tx * pull - (dx / d) * pull * 0.32) * dt;
          f.vy += (ty * pull - (dy / d) * pull * 0.32) * dt;
          if (ed.ejectX !== undefined || ed.ejectY !== undefined) {
            f.vx += (ed.ejectX ?? 0) * dt * 0.8;
            f.vy += (ed.ejectY ?? 0) * dt * 0.8;
          }
          f.dryTime = Math.max(0, f.dryTime - dt * 2.5);
        }
      }

      // Active warm amber hot springs bubble fish safely away unless cooled (or Pearl Shielded!)
      let hitWarmPool = false;
      for (const lp of this.lavaPools) {
        lp.phase += dt * 2.6;
        if (lp.frozen) continue;
        if (
          f.x >= lp.x - 4 &&
          f.x <= lp.x + lp.w + 4 &&
          f.y >= lp.y - 4 &&
          f.y <= lp.y + lp.h + 4
        ) {
          if (f.shieldTimer && f.shieldTimer > 0) {
            f.vy = -210;
            f.y = lp.y - 10;
            this.spawnBurst(f.x, lp.y, '#e0f2fe', 6, 'bubble');
          } else {
            this.spawnBurst(f.x, f.y, '#fde68a', 10, 'bubble');
            this.killFish(f, 'TOO WARM!', '#fde047');
            hitWarmPool = true;
            break;
          }
        }
      }
      if (hitWarmPool) continue;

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
        if (!f.inWater && (!f.shieldTimer || f.shieldTimer <= 0) && f.airTime > 1.45 && f.vy > 370) {
          this.killFish(f, 'OOPS!', '#a5f3fc');
          continue;
        }
        const normal = this.getTerrainNormal(f.x, f.y);
        const dot = f.vx * normal.nx + f.vy * normal.ny;
        if (dot < 0) {
          const bounce = f.shieldTimer && f.shieldTimer > 0 ? 1.72 : 1.25;
          f.vx -= bounce * dot * normal.nx;
          f.vy -= bounce * dot * normal.ny;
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
            this.coinsEarned += Math.round(20 * DIFFICULTY_META[this.difficulty].coinMult);
            this.addFloatingText(
              f.x,
              wl - 26,
              `GOLDEN +${Math.round(20 * DIFFICULTY_META[this.difficulty].coinMult)}`,
              '#fde047'
            );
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
          this.killFish(f, sharkClose ? 'SPLASH!' : 'MISSED!', '#a5f3fc');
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
    this.spawnBurst(f.x, f.y, '#a5f3fc', 6, 'bubble');
    if (this.lostFish <= 6 || this.lostFish % 4 === 0) {
      this.addFloatingText(f.x, f.y - 12, label, color);
    }
  }

  /** Find top surface pixel of solid terrain at x near y (open pixel above solid pixel). */
  private findSurfaceY(x: number, y: number, scanUp = 18, scanDown = 28): number {
    const start = Math.max(8, y - scanUp);
    const end = Math.min(WORLD_H - 4, y + scanDown);
    let prevSolid = this.isSolidAt(x, start - 2);
    for (let cy = start; cy <= end; cy += 2) {
      const solid = this.isSolidAt(x, cy);
      if (solid && !prevSolid) return cy;
      prevSolid = solid;
    }
    return -1;
  }

  private turnAroundIfClear(h: ActiveHazard, prevX: number, wallPad: number, checkY: number): boolean {
    h.x = prevX;
    const oppDir = h.facing >= 0 ? -1 : 1;
    if (!this.isSolidAt(prevX + oppDir * wallPad, checkY)) {
      h.facing = oppDir;
      h.vx = oppDir * Math.abs(h.speed);
      return true;
    }
    // Boxed in on both sides: pause calmly instead of jittering left/right
    return false;
  }

  private applyZeroDriftBob(h: ActiveHazard, freq: number, amp: number, maxY: number) {
    const baseY = h.baseY ?? h.y;
    const targetY = Math.max(40, Math.min(maxY, baseY + Math.sin(h.phase * freq) * amp));
    if (!this.isSolidAt(h.x, targetY)) {
      h.y = targetY;
    } else if (!this.isSolidAt(h.x, baseY)) {
      h.y += (baseY - h.y) * 0.2;
    }
  }

  private updateHazards(dt: number) {
    const wl = this.level.waterLineY;
    for (const h of this.hazards) {
      if (!h.alive) continue;
      if (h.baseY === undefined) h.baseY = h.y;
      h.phase += dt * 4.2;
      if (h.jawOpen > 0) h.jawOpen = Math.max(0, h.jawOpen - dt * 3.5);

      // PG Bubble Trap: float critters harmlessly upward inside an iridescent bubble!
      if ((h.bubbleFloatTimer ?? 0) > 0) {
        h.bubbleFloatTimer = (h.bubbleFloatTimer ?? 0) - dt;
        h.y -= 78 * dt;
        h.x += Math.sin(h.phase * 1.6) * 24 * dt;
        if (h.bubbleFloatTimer <= 0 || h.y < -30) {
          this.spawnBurst(h.x, h.y, '#a5f3fc', 10, 'bubble');
          h.alive = false;
        }
        continue;
      }

      if (h.stunTimer > 0) {
        h.stunTimer -= dt;
        continue;
      }

      if (h.type === 'piranha' && !h.awake) {
        // Wake up when water or fish touches near the coral nipper
        const wet = this.drops.some((d) => Math.hypot(d.x - h.x, d.y - h.y) < 42);
        const nearFish = this.fish.some(
          (f) => f.alive && !f.saved && Math.hypot(f.x - h.x, f.y - h.y) < 46
        );
        if (wet || nearFish) {
          h.awake = true;
          this.addFloatingText(h.x, h.y - 20, 'AWAKE!', '#fde68a');
        } else {
          continue;
        }
      }

      // Ground walkers: crab & urchin (handle gravity if terrain is blasted away!)
      if (h.type === 'crab' || h.type === 'urchin') {
        const footOffset = h.type === 'urchin' ? 12 : 8;
        const currGround = this.findSurfaceY(h.x, h.y, 20, 26);

        if (currGround === -1) {
          // Unsupported mid-air (e.g. bombed floor): fall cleanly under gravity until landing or splashing
          h.vy = Math.min(360, h.vy + 460 * dt);
          h.y += h.vy * dt;
          const landGround = this.findSurfaceY(h.x, h.y, 14, 18);
          if (landGround !== -1) {
            h.y = landGround - footOffset;
            h.baseY = h.y;
            h.vy = 0;
          } else if (h.y > wl + 22) {
            this.spawnBurst(h.x, wl + 2, '#a5f3fc', 10, 'bubble');
            h.alive = false;
            continue;
          }
          if (h.type === 'urchin') {
            h.groundAngle = (h.groundAngle ?? 0) + (h.vx / 26) * dt;
          }
        } else {
          h.vy = 0;
          const prevX = h.x;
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

          const wallAhead = this.isSolidAt(h.x + h.facing * 14, h.y - 6);
          if (wallAhead) {
            this.turnAroundIfClear(h, prevX, 14, h.y - 6);
          } else {
            const nextGround = this.findSurfaceY(h.x, h.y, 18, 28);
            if (nextGround !== -1) {
              h.y += (nextGround - footOffset - h.y) * Math.min(1, dt * 14);
              h.baseY = h.y;
              if (h.type === 'crab') {
                const norm = this.getTerrainNormal(h.x, nextGround);
                const targetAng = Math.atan2(norm.nx, -norm.ny) * 0.65;
                h.groundAngle =
                  (h.groundAngle ?? 0) + (targetAng - (h.groundAngle ?? 0)) * Math.min(1, dt * 10);
                if (Math.random() < 0.08 && this.particles.length < 220) {
                  this.particles.push({
                    x: h.x - h.facing * 6,
                    y: nextGround - 2,
                    vx: -h.facing * 18,
                    vy: -22,
                    life: 0.25,
                    maxLife: 0.25,
                    size: 2.2,
                    color: 'rgba(255, 255, 255, 0.5)',
                    kind: 'bubble',
                  });
                }
              }
            } else {
              // Turn cleanly at ledge cliff edge when floor still exists under previous position
              const oppDir = h.facing >= 0 ? -1 : 1;
              h.x = prevX;
              if (this.findSurfaceY(prevX + oppDir * 6, h.y, 18, 28) !== -1) {
                h.facing = oppDir;
                h.vx = oppDir * Math.abs(h.speed);
              }
            }
          }
          if (h.type === 'urchin') {
            h.groundAngle = (h.groundAngle ?? 0) + (h.vx / 22) * dt;
          }
        }
      } else {
        // Swimmers & flyers patrol horizontally
        const prevX = h.x;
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

        if (h.type === 'shark') {
          const waveY = wl + Math.sin(h.x * 0.032 + this.visualTime * 3.6) * 4.5;
          if (this.isSolidAt(h.x + h.facing * 20, waveY + 14)) {
            this.turnAroundIfClear(h, prevX, 20, waveY + 14);
          }
          h.y = waveY + 14;
          h.baseY = h.y;
        } else {
          // If terrain dropped directly over creature's center, gently step upward to clear space
          if (this.isSolidAt(h.x, h.y)) {
            if (!this.isSolidAt(prevX, h.y)) {
              h.x = prevX;
            } else {
              for (let d = 4; d <= 36; d += 4) {
                if (h.y - d >= 40 && !this.isSolidAt(h.x, h.y - d)) {
                  h.y -= d;
                  h.baseY = h.y;
                  break;
                }
                if (h.y + d <= wl - 18 && !this.isSolidAt(h.x, h.y + d)) {
                  h.y += d;
                  h.baseY = h.y;
                  break;
                }
              }
            }
          }

          if (h.type === 'piranha') {
            if (this.isSolidAt(h.x + h.facing * 15, h.y)) {
              if (this.turnAroundIfClear(h, prevX, 15, h.y)) {
                this.spawnBurst(h.x, h.y, '#a5f3fc', 3, 'bubble');
              }
            }
            this.applyZeroDriftBob(h, 1.4, 8, wl - 18);
          } else if (h.type === 'jelly') {
            if (this.isSolidAt(h.x + h.facing * 14, h.y)) {
              this.turnAroundIfClear(h, prevX, 14, h.y);
            }
            this.applyZeroDriftBob(h, 2.0, 14, wl - 20);
          } else if (h.type === 'eel') {
            if (this.isSolidAt(h.x + h.facing * 18, h.y)) {
              this.turnAroundIfClear(h, prevX, 18, h.y);
            }
            this.applyZeroDriftBob(h, 2.4, 9, wl - 18);
          } else if (h.type === 'seagull' || h.type === 'bug') {
            if (this.isSolidAt(h.x + h.facing * 14, h.y)) {
              this.turnAroundIfClear(h, prevX, 14, h.y);
            }
            this.applyZeroDriftBob(h, 1.3, 10, wl - 24);
          }
        }
      }

      // Playful bump/catch fish (Pearl Shielded fish bounce right off!)
      const eatRadius =
        h.type === 'shark'
          ? 30
          : h.type === 'crab'
            ? 22
            : h.type === 'urchin'
              ? 22
              : h.type === 'jelly'
                ? 24
                : h.type === 'eel'
                  ? 23
                  : h.type === 'piranha'
                    ? 21
                    : 22;
      for (const f of this.fish) {
        if (!f.alive || f.saved) continue;
        if (Math.hypot(f.x - h.x, f.y - h.y) < eatRadius) {
          if (f.shieldTimer && f.shieldTimer > 0) {
            const dx = f.x - h.x || 1;
            const dy = f.y - h.y || -1;
            const d = Math.hypot(dx, dy) || 1;
            f.vx = (dx / d) * 240;
            f.vy = -210;
            f.shieldTimer = Math.max(0, f.shieldTimer - 2.5);
            this.spawnBurst(f.x, f.y, '#f9a8d4', 6, 'bubble');
            sound.bubblePop();
          } else {
            h.jawOpen = 1;
            this.killFish(
              f,
              h.type === 'crab' ? 'PINCHED!' : h.type === 'shark' ? 'BUBBLED!' : 'BOOPED!',
              '#a5f3fc'
            );
          }
          break;
        }
      }
    }
  }

  private updateCoins(dt: number) {
    for (const coin of this.coins) {
      if (coin.collected) continue;
      coin.phase += dt * 3.8;
      // Coral Magnets gently pull nearby coins straight in!
      for (const m of this.magnets) {
        const dx = m.x - coin.x;
        const dy = m.y - coin.y;
        const dist = Math.hypot(dx, dy);
        if (dist < m.radius && dist > 6) {
          coin.x += (dx / dist) * 185 * dt;
          coin.y += (dy / dist) * 185 * dt;
          if (dist < 22) {
            coin.collected = true;
            const amt = Math.round(10 * DIFFICULTY_META[this.difficulty].coinMult);
            this.coinsEarned += amt;
            this.score += 120;
            sound.coin();
            this.spawnBurst(coin.x, coin.y, '#fde047', 10, 'spark');
            this.addFloatingText(coin.x, coin.y - 12, `+${amt}`, '#fde047');
            break;
          }
        }
      }
      if (coin.collected) continue;
      for (const f of this.fish) {
        if (!f.alive || f.saved) continue;
        if (Math.hypot(f.x - coin.x, f.y - coin.y) < 28) {
          coin.collected = true;
          const amt = Math.round(10 * DIFFICULTY_META[this.difficulty].coinMult);
          this.coinsEarned += amt;
          this.score += 120;
          sound.coin();
          this.spawnBurst(coin.x, coin.y, '#fde047', 10, 'spark');
          this.addFloatingText(coin.x, coin.y - 12, `+${amt}`, '#fde047');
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

    const quotaMet = this.savedFish >= this.effectiveQuota;
    const allFinished = remainingToSpawn === 0 && activeFish === 0 && this.elapsed > 1.5;
    const impossible =
      this.mode !== 'freeplay' &&
      !quotaMet &&
      this.savedFish + remainingToSpawn + activeFish < this.effectiveQuota;

    // Trigger the Win Popup reliably once quota is met (even if a straggler fish is still tumbling)
    if (quotaMet && this.mode !== 'freeplay') {
      this.quotaMetTimer += dt;
      if (allFinished || this.quotaMetTimer >= 1.4) {
        this.outcome = 'won';
        sound.win();
        if (this.elapsed < this.level.timeBonusSec) {
          this.score += Math.round((this.level.timeBonusSec - this.elapsed) * 10);
        }
        if (!this.outcomeNotified) {
          this.outcomeNotified = true;
          this.onOutcome(this.buildHudSnapshot());
        }
        return;
      }
    }

    if (allFinished || impossible) {
      this.outcomeDelay += dt;
      if (this.outcomeDelay >= 0.45) {
        if (quotaMet) {
          this.outcome = 'won';
          sound.win();
          if (this.elapsed < this.level.timeBonusSec) {
            this.score += Math.round((this.level.timeBonusSec - this.elapsed) * 10);
          }
        } else {
          this.outcome = 'lost';
          sound.lose();
        }
        if (!this.outcomeNotified) {
          this.outcomeNotified = true;
          this.onOutcome(this.buildHudSnapshot());
        }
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
    const biome = this.level.biome;
    const ts = this.tScale;
    const tw = GW * ts;
    const th = GH * ts;
    const wlPy = Math.round((this.level.waterLineY / WORLD_H) * th);

    const sample = (gx: number, gy: number): number => {
      if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return MAT_EMPTY;
      return this.grid[gy * GW + gx];
    };

    for (let py = 0; py < th; py++) {
      const fy = py / ts;
      const gy = Math.floor(fy);
      const sy = fy - gy; // 0 or 0.5 within cell
      for (let px = 0; px < tw; px++) {
        const fx = px / ts;
        const gx = Math.floor(fx);
        const sx = fx - gx;
        const p = (py * tw + px) * 4;

        const mat = sample(gx, gy);
        if (mat === MAT_EMPTY) {
          data[p + 3] = 0;
          continue;
        }

        const nUp = sample(gx, gy - 1) === MAT_EMPTY;
        const nDown = sample(gx, gy + 1) === MAT_EMPTY;
        const nLeft = sample(gx - 1, gy) === MAT_EMPTY;
        const nRight = sample(gx + 1, gy) === MAT_EMPTY;

        // Smooth 2x chamfered corner rounding so cliffs feel sculpted, never blocky!
        let alpha = 255;
        if (nUp && nLeft && sx < 0.25 && sy < 0.25) alpha = 0;
        else if (nUp && nRight && sx > 0.25 && sy < 0.25) alpha = 0;
        else if (nDown && nLeft && sx < 0.25 && sy > 0.25) alpha = 0;
        else if (nDown && nRight && sx > 0.25 && sy > 0.25) alpha = 0;
        if (alpha === 0) {
          data[p + 3] = 0;
          continue;
        }

        const above2Empty = gy <= 1 || sample(gx, gy - 2) === MAT_EMPTY;
        const above3Empty = gy <= 2 || sample(gx, gy - 3) === MAT_EMPTY;
        const below2Empty = gy >= GH - 2 || sample(gx, gy + 2) === MAT_EMPTY;
        const isTopLip = nUp && sy < 0.25;
        const isBotLip = nDown && sy > 0.25;
        const isSideEdge = nLeft || nRight;

        // Cavity ambient occlusion — interior rock core is deeper, sunlit rims pop crisply
        const rockNeighbors =
          (sample(gx - 2, gy) !== MAT_EMPTY ? 1 : 0) +
          (sample(gx + 2, gy) !== MAT_EMPTY ? 1 : 0) +
          (sample(gx, gy - 2) !== MAT_EMPTY ? 1 : 0) +
          (sample(gx, gy + 2) !== MAT_EMPTY ? 1 : 0);
        const coreAO = rockNeighbors === 4 ? -16 : rockNeighbors === 3 ? -6 : 0;

        // Rich top-left 3D directional lighting & warm/cool ambient occlusion
        let light = coreAO;
        if (nUp) light += 34;
        else if (above2Empty) light += 15;
        else if (above3Empty) light += 5;
        if (nLeft) light += 22;
        if (nDown) light -= 34;
        else if (below2Empty) light -= 16;
        if (nRight) light -= 18;
        if (isTopLip) light += 18;
        if (isBotLip) light -= 18;

        // Multi-octave geological strata, fissures & organic micro-grain
        const warp = Math.sin(px * 0.055 + py * 0.025) * 4.2 + Math.cos(px * 0.13) * 1.4;
        const wave = Math.sin((py + warp) * 0.24) * 16;
        const band2 = Math.cos((py - warp * 0.7) * 0.095) * 11;
        const micro = Math.sin(px * 0.37 + py * 0.21) * 7;
        const grain = (((px * 73 + py * 151) ^ (px * 13)) & 15) - 8;
        const crack = Math.abs(Math.sin(px * 0.09 + Math.sin(py * 0.14) * 1.8));
        const fissure = crack > 0.965 && !nUp ? -28 : 0;

        // Wet darkened tide band right near the ocean surface
        const nearWater = py >= wlPy - 18 && py <= wlPy + 22 ? -18 : 0;

        let r = 0;
        let g = 0;
        let b = 0;

        if (mat === MAT_ROCK) {
          r = pal.rockBase[0] + wave * 0.72 + band2 * 0.55 + micro + grain * 0.8 + fissure + light * 0.9 + nearWater;
          g = pal.rockBase[1] + wave * 0.68 + band2 * 0.5 + micro + grain * 0.7 + fissure + light * 0.9 + nearWater * 0.7;
          b = pal.rockBase[2] + wave * 0.78 + band2 * 0.65 + micro + grain * 0.8 + fissure + light * 1.0 + nearWater * 0.4;

          // Embedded river/mineral highlights for handcrafted rock polish
          const pebbleHash = (px * 19 + py * 37) % 131;
          if (pebbleHash === 0 && !isTopLip) {
            r += 24;
            g += 26;
            b += 28;
          } else if (biome === 'canyon' && pebbleHash === 53 && !nUp) {
            // Subtle turquoise mineral vein flecks inside desert canyon rock
            r = 56;
            g = 192;
            b = 186;
          } else if (biome === 'volcano' && !nUp) {
            // Glowing molten magma crack veins etched through dark obsidian basalt
            const vein = Math.sin(px * 0.14 + Math.cos(py * 0.11) * 3.1) * Math.cos(py * 0.12 - px * 0.08);
            if (vein > 0.78) {
              r = 255;
              g = Math.min(255, 118 + (vein - 0.78) * 520);
              b = 26;
            }
          } else if (biome === 'jungle' && pebbleHash === 31 && !nUp) {
            // Carved bioluminescent jade rune flecks inside ancient temple stone
            r = 52;
            g = 248;
            b = 212;
          } else if (biome === 'coral' && pebbleHash === 17 && !nUp) {
            // Sparkling mother-of-pearl flecks inside reef limestone
            r = 255;
            g = 224;
            b = 245;
          }

          if (nUp && biome === 'tropical') {
            r += 6;
            g += 44;
            b += 14;
          } else if (nUp && biome === 'arctic') {
            r = Math.min(255, r + 114);
            g = Math.min(255, g + 132);
            b = Math.min(255, b + 148);
          } else if (nUp && biome === 'canyon') {
            r += 46;
            g += 24;
            b += 4;
          } else if (nUp && biome === 'volcano') {
            r = Math.min(255, r + 76);
            g = Math.min(255, g + 26);
            b += 6;
          } else if (nUp && biome === 'jungle') {
            r += 10;
            g = Math.min(255, g + 64);
            b += 34;
          } else if (nUp && biome === 'coral') {
            r = Math.min(255, r + 68);
            g = Math.min(255, g + 34);
            b = Math.min(255, b + 54);
          }

          // Glossy wet rim shimmer on sunlit bevels & cool cyan bounce under overhangs
          if (isTopLip) {
            r += 22;
            g += 24;
            b += 26;
          } else if (isBotLip) {
            r -= 8;
            g += 6;
            b += 16;
          }
          // Subtle crisp outer rim outline for instant figure-ground pop
          if (isSideEdge && (sx < 0.08 || sx > 0.92)) {
            r -= 16;
            g -= 14;
            b -= 10;
          }
        } else if (mat === MAT_DIRT) {
          if (
            nUp ||
            (above2Empty && (biome === 'tropical' || biome === 'arctic' || biome === 'jungle' || biome === 'coral'))
          ) {
            if (biome === 'tropical') {
              const blade = (px + py) % 4 === 0 ? 22 : (px * 3 + py) % 7 === 0 ? -12 : 0;
              r = pal.dirtTop[0] + blade * 0.7 + micro * 0.5 + light * 0.42;
              g = pal.dirtTop[1] + blade * 1.2 + micro * 0.7 + light * 0.65;
              b = pal.dirtTop[2] + light * 0.3;
              // Vivid tropical wildflowers (golden, hibiscus pink, bright coral) along grass tops
              if (isTopLip && (px * 29 + py * 7) % 37 === 0) {
                r = 254;
                g = 240;
                b = 68;
              } else if (isTopLip && (px * 19 + py * 13) % 47 === 0) {
                r = 255;
                g = 110;
                b = 152;
              } else if (isTopLip && (px * 11 + py * 23) % 59 === 0) {
                r = 255;
                g = 166;
                b = 62;
              }
            } else if (biome === 'arctic') {
              const sparkle = (px * 43 + py * 19) % 71 === 0 ? 24 : 0;
              r = 228 + grain * 0.4 + sparkle + (isTopLip ? 24 : 0);
              g = 244 + grain * 0.4 + sparkle + (isTopLip ? 12 : 0);
              b = 255;
            } else if (biome === 'volcano') {
              // Glowing ember-warmed volcanic ash crust
              const ember = (px * 17 + py * 31) % 41 === 0 ? 48 : 0;
              r = pal.dirtTop[0] + ember + wave * 0.4 + light * 0.6;
              g = pal.dirtTop[1] + ember * 0.35 + light * 0.35;
              b = pal.dirtTop[2] + (isTopLip ? 18 : 0);
            } else if (biome === 'jungle') {
              // Glowing emerald bioluminescent moss & cyan spore dots
              const spore = (px * 29 + py * 13) % 37 === 0;
              r = spore ? 104 : pal.dirtTop[0] + micro * 0.6 + light * 0.45;
              g = spore ? 255 : pal.dirtTop[1] + micro * 0.9 + light * 0.6;
              b = spore ? 236 : pal.dirtTop[2] + light * 0.4;
            } else if (biome === 'coral') {
              // Pearlescent sunlit coral sand & magenta-peach sparkles
              const pearl = (px * 23 + py * 19) % 31 === 0;
              r = pearl ? 255 : pal.dirtTop[0] + light * 0.45;
              g = pearl ? 168 : pal.dirtTop[1] + light * 0.4;
              b = pearl ? 228 : pal.dirtTop[2] + light * 0.5;
            } else {
              // Sun-baked ochre sandstone caprock
              r = pal.dirtTop[0] + wave * 0.55 + micro * 0.4 + light * 0.55;
              g = pal.dirtTop[1] + wave * 0.42 + micro * 0.3 + light * 0.45;
              b = pal.dirtTop[2] + grain * 0.9;
            }
          } else {
            // Layered sedimentary soil / terracotta sandstone / packed glacier ice-snow
            const strata = Math.sin((py + warp * 0.65) * 0.32) * 18;
            const stripe = biome === 'canyon' ? Math.sin(py * 0.58) * 12 : 0;
            const pebble = (px * 31 + py * 17) % 23 === 0 ? -22 : (px * 23 + py * 41) % 37 === 0 ? 18 : 0;
            r = pal.dirtBase[0] + strata + stripe + pebble + grain * 0.9 + light * 0.7 + nearWater;
            g = pal.dirtBase[1] + strata * 0.7 + stripe * 0.5 + pebble + grain * 0.7 + light * 0.6 + nearWater * 0.6;
            b = pal.dirtBase[2] + strata * 0.45 + pebble * 0.7 + grain * 0.5 + light * 0.5 + nearWater * 0.3;

            // Subtle crisp seam where destructible dirt touches solid bedrock so players read bombable walls effortlessly
            const touchesRock =
              sample(gx, gy - 1) === MAT_ROCK ||
              sample(gx, gy + 1) === MAT_ROCK ||
              sample(gx - 1, gy) === MAT_ROCK ||
              sample(gx + 1, gy) === MAT_ROCK;
            if (touchesRock && (px + py) % 3 === 0) {
              r -= 24;
              g -= 22;
              b -= 18;
            }
          }
        } else if (mat === MAT_PLANT) {
          const braid = Math.sin((px + py) * 0.44) * 24 + Math.cos((px - py) * 0.3) * 10;
          r = 16 + Math.max(0, braid * 0.45) + (nUp ? 34 : 0) + light * 0.45;
          g = 158 + braid + (nUp ? 46 : 0) + light * 0.75;
          b = 78 + Math.max(0, braid * 0.45) + light * 0.4;
          if (isTopLip && (px * 13) % 17 === 0) {
            r = 198;
            g = 248;
            b = 104;
          }
        } else if (mat === MAT_ICE) {
          const facet =
            ((px * 5 + py * 3) % 13 === 0 ? 44 : 0) + Math.sin(px * 0.16 - py * 0.16) * 20;
          r = 122 + facet + (nUp ? 72 : 0) + light * 0.75;
          g = 224 + facet * 0.65 + (nUp ? 30 : 0) + light * 0.65;
          b = 252 + (nUp ? 3 : 0);
          alpha = 236;
        } else if (mat === MAT_GATE) {
          const stripe = Math.floor((px + py) / 6) % 2 === 0;
          const rivet = (px % 10 === 2 || px % 10 === 3) && (py % 10 === 2 || py % 10 === 3);
          r = (rivet ? 254 : stripe ? 248 : 58) + light * 0.6;
          g = (rivet ? 240 : stripe ? 166 : 74) + light * 0.5;
          b = (rivet ? 138 : stripe ? 24 : 96) + light * 0.5;
        } else if (mat === MAT_CRYSTAL) {
          const prism = Math.sin(px * 0.14 + py * 0.19) * 32;
          const glint = (px * 7 + py * 11) % 29 === 0 ? 46 : 0;
          r = 128 + prism * 0.8 + glint + (nUp ? 64 : 0) + light * 0.5;
          g = 198 + prism * 0.35 + glint + (nUp ? 42 : 0) + light * 0.6;
          b = 248 - prism * 0.35 + glint;
          alpha = 242;
        }

        data[p] = Math.max(0, Math.min(255, r));
        data[p + 1] = Math.max(0, Math.min(255, g));
        data[p + 2] = Math.max(0, Math.min(255, b));
        data[p + 3] = alpha;
      }
    }

    this.terrainCtx.putImageData(this.terrainImg, 0, 0);
    this.decorateTerrainCanvas();
  }

  /**
   * Baked vector surface dressing (0 FPS cost during gameplay!) painted directly
   * onto the offscreen terrain canvas whenever terrain changes.
   */
  private decorateTerrainCanvas() {
    const ctx = this.terrainCtx;
    const biome = this.level.biome;
    const ts = this.tScale;

    const sample = (gx: number, gy: number): number => {
      if (gx < 0 || gx >= GW || gy < 0 || gy >= GH) return MAT_EMPTY;
      return this.grid[gy * GW + gx];
    };

    const hash = (x: number, y: number, salt: number): number => {
      const n = Math.sin(x * 12.9898 + y * 78.233 + salt * 37.719) * 43758.5453;
      return n - Math.floor(n);
    };

    ctx.save();
    for (let gy = 2; gy < GH - 4; gy++) {
      for (let gx = 2; gx < GW - 2; gx++) {
        const mat = sample(gx, gy);
        if (mat === MAT_EMPTY || mat === MAT_GATE) continue;
        const aboveEmpty = sample(gx, gy - 1) === MAT_EMPTY;
        const belowEmpty = sample(gx, gy + 1) === MAT_EMPTY;
        const px = (gx + 0.5) * ts;
        const py = gy * ts;
        const h1 = hash(gx, gy, 1);

        // TOP SURFACE FLORA & CRYSTALS
        if (aboveEmpty && sample(gx, gy - 2) === MAT_EMPTY) {
          if (mat === MAT_PLANT && h1 < 0.28) {
            // Sprouting lime leaves on player-grown plant dams
            ctx.fillStyle = h1 < 0.14 ? '#86efac' : '#4ade80';
            ctx.beginPath();
            ctx.ellipse(px - 1.5, py - 1.2, 2.2, 1.1, -0.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (biome === 'tropical' && (mat === MAT_DIRT || mat === MAT_ROCK)) {
            if (h1 < 0.34) {
              // Lush overhanging grass tufts
              ctx.strokeStyle = h1 < 0.17 ? '#4ade80' : '#22c55e';
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(px, py + 0.5);
              ctx.quadraticCurveTo(px - 1.8, py - 2.4, px - 2.8, py - 3.6);
              ctx.moveTo(px, py + 0.5);
              ctx.quadraticCurveTo(px + 1.4, py - 2.8, px + 2.4, py - 3.8);
              ctx.stroke();
            } else if (h1 > 0.945 && sample(gx + 1, gy) !== MAT_EMPTY && sample(gx - 1, gy) !== MAT_EMPTY) {
              // Miniature hibiscus / palm fern rosette on sunlit dirt
              ctx.fillStyle = '#15803d';
              ctx.beginPath();
              ctx.ellipse(px - 2.8, py - 1.6, 3.4, 1.3, -0.45, 0, Math.PI * 2);
              ctx.ellipse(px + 2.8, py - 1.6, 3.4, 1.3, 0.45, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = h1 > 0.975 ? '#fb7185' : '#fde047';
              ctx.beginPath();
              ctx.arc(px, py - 2.2, 1.7, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (biome === 'canyon' && (mat === MAT_DIRT || mat === MAT_ROCK)) {
            if (h1 > 0.955 && sample(gx + 1, gy) !== MAT_EMPTY && sample(gx - 1, gy) !== MAT_EMPTY) {
              // Cute stylized desert cactus perched on sunlit mesa top
              ctx.fillStyle = '#16a34a';
              ctx.beginPath();
              ctx.roundRect(px - 1.4, py - 6.8, 2.8, 7.2, 1.2);
              ctx.roundRect(px - 3.8, py - 4.4, 2.6, 1.5, 0.7);
              ctx.roundRect(px - 3.8, py - 6.2, 1.4, 2.6, 0.7);
              ctx.fill();
              ctx.fillStyle = '#86efac';
              ctx.fillRect(px - 0.6, py - 6.2, 0.7, 5.2);
            } else if (h1 < 0.14) {
              // Warm canyon dry grass / desert pebble
              ctx.fillStyle = '#d97706';
              ctx.beginPath();
              ctx.ellipse(px, py - 0.4, 2.1, 1.0, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (biome === 'arctic') {
            if (h1 > 0.94) {
              // Sparkling diamond snow glint on ice/snow ledges
              ctx.fillStyle = 'rgba(255,255,255,0.92)';
              ctx.beginPath();
              ctx.moveTo(px, py - 3.4);
              ctx.lineTo(px + 0.9, py - 1.0);
              ctx.lineTo(px + 3.0, py - 0.3);
              ctx.lineTo(px + 0.9, py + 0.5);
              ctx.lineTo(px, py + 2.6);
              ctx.lineTo(px - 0.9, py + 0.5);
              ctx.lineTo(px - 3.0, py - 0.3);
              ctx.lineTo(px - 0.9, py - 1.0);
              ctx.closePath();
              ctx.fill();
            } else if (h1 < 0.08 && mat === MAT_DIRT && sample(gx + 1, gy) !== MAT_EMPTY) {
              // Tiny frosted pine silhouette on wide snowy shelf
              ctx.fillStyle = '#0f766e';
              ctx.beginPath();
              ctx.moveTo(px, py - 7.8);
              ctx.lineTo(px + 3.2, py - 1.0);
              ctx.lineTo(px - 3.2, py - 1.0);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = '#e0f2fe';
              ctx.beginPath();
              ctx.moveTo(px, py - 7.8);
              ctx.lineTo(px + 1.8, py - 4.0);
              ctx.lineTo(px - 1.8, py - 4.0);
              ctx.closePath();
              ctx.fill();
            }
          } else if (biome === 'volcano' && h1 > 0.945 && sample(gx + 1, gy) !== MAT_EMPTY) {
            // Glowing tiny lava vent chimney on obsidian ridge
            ctx.fillStyle = '#451a03';
            ctx.beginPath();
            ctx.moveTo(px - 2.8, py + 0.5);
            ctx.lineTo(px - 1.4, py - 4.8);
            ctx.lineTo(px + 1.4, py - 4.8);
            ctx.lineTo(px + 2.8, py + 0.5);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fb923c';
            ctx.beginPath();
            ctx.arc(px, py - 5.2, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(px, py - 5.5, 0.9, 0, Math.PI * 2);
            ctx.fill();
          } else if (biome === 'jungle' && h1 > 0.925 && sample(gx + 1, gy) !== MAT_EMPTY) {
            // Bioluminescent glowing cyan mushroom cluster
            ctx.fillStyle = '#064e3b';
            ctx.fillRect(px - 0.6, py - 4.2, 1.2, 4.4);
            ctx.fillStyle = h1 > 0.96 ? '#2dd4bf' : '#34d399';
            ctx.beginPath();
            ctx.arc(px, py - 4.2, 2.8, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#ccfbf1';
            ctx.beginPath();
            ctx.arc(px - 0.8, py - 5.1, 0.7, 0, Math.PI * 2);
            ctx.arc(px + 1.0, py - 4.8, 0.55, 0, Math.PI * 2);
            ctx.fill();
          } else if (biome === 'coral' && h1 > 0.925 && sample(gx + 1, gy) !== MAT_EMPTY) {
            // Vibrant branching coral fan & sea anemone
            ctx.strokeStyle = h1 > 0.965 ? '#f472b6' : h1 > 0.945 ? '#fb923c' : '#facc15';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(px, py + 0.4);
            ctx.lineTo(px, py - 4.8);
            ctx.moveTo(px, py - 2.4);
            ctx.lineTo(px - 3.0, py - 5.2);
            ctx.moveTo(px, py - 2.2);
            ctx.lineTo(px + 3.0, py - 5.0);
            ctx.stroke();
            ctx.fillStyle = '#fdf2f8';
            ctx.beginPath();
            ctx.arc(px - 3.0, py - 5.2, 0.9, 0, Math.PI * 2);
            ctx.arc(px + 3.0, py - 5.0, 0.9, 0, Math.PI * 2);
            ctx.arc(px, py - 5.0, 0.9, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // UNDERSIDE OVERHANG DRESSING (Hanging vines, canyon roots, gleaming icicles, biolume lianas)
        if (belowEmpty && sample(gx, gy + 2) === MAT_EMPTY) {
          const by = (gy + 1) * ts;
          if ((biome === 'tropical' || biome === 'jungle') && h1 > 0.85) {
            const len = 4 + h1 * 11;
            ctx.strokeStyle = biome === 'jungle' ? '#0d9488' : h1 > 0.93 ? '#16a34a' : '#15803d';
            ctx.lineWidth = 1.05;
            ctx.beginPath();
            ctx.moveTo(px, by - 0.5);
            ctx.quadraticCurveTo(px + (h1 > 0.93 ? 2.2 : -2.2), by + len * 0.5, px, by + len);
            ctx.stroke();
            ctx.fillStyle = biome === 'jungle' ? '#5eead4' : '#4ade80';
            ctx.beginPath();
            ctx.arc(px, by + len, biome === 'jungle' ? 1.5 : 1.15, 0, Math.PI * 2);
            ctx.fill();
          } else if (biome === 'arctic' && h1 > 0.78) {
            // Gleaming translucent icicle hanging from underside
            const len = 3.5 + (h1 - 0.78) * 38;
            ctx.fillStyle = 'rgba(207, 250, 254, 0.88)';
            ctx.beginPath();
            ctx.moveTo(px - 1.4, by - 0.4);
            ctx.lineTo(px + 1.4, by - 0.4);
            ctx.lineTo(px, by + len);
            ctx.closePath();
            ctx.fill();
          } else if (biome === 'canyon' && h1 > 0.9) {
            const len = 3 + (h1 - 0.9) * 55;
            ctx.strokeStyle = 'rgba(120, 53, 15, 0.75)';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(px, by - 0.5);
            ctx.lineTo(px + (h1 > 0.95 ? 1.8 : -1.6), by + len);
            ctx.stroke();
          } else if (biome === 'volcano' && h1 > 0.86) {
            // Glowing magma stalactite tip
            const len = 3 + (h1 - 0.86) * 42;
            ctx.fillStyle = '#451a03';
            ctx.beginPath();
            ctx.moveTo(px - 1.4, by - 0.4);
            ctx.lineTo(px + 1.4, by - 0.4);
            ctx.lineTo(px, by + len);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#f97316';
            ctx.beginPath();
            ctx.arc(px, by + len, 1.0, 0, Math.PI * 2);
            ctx.fill();
          } else if (biome === 'coral' && h1 > 0.86) {
            // Hanging pearlescent reef kelp / glowing anemone drop
            const len = 4 + (h1 - 0.86) * 46;
            ctx.strokeStyle = h1 > 0.93 ? '#f472b6' : '#38bdf8';
            ctx.lineWidth = 1.0;
            ctx.beginPath();
            ctx.moveTo(px, by - 0.4);
            ctx.quadraticCurveTo(px + 1.8, by + len * 0.5, px, by + len);
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(px, by + len, 1.15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
    ctx.restore();
  }

  private render() {
    if (!this.level) return;
    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.renderScale, 0, 0, this.renderScale, 0, 0);

    if (this.shakeTimer > 0) {
      const mag = this.shakeIntensity * (this.shakeTimer / 0.24);
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    // 1. Background illustration with gentle cinematic breathing zoom
    const bg = this.bgImages[this.level.biome];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const breathe = 1.03 + Math.sin(this.visualTime * 0.22) * 0.012;
      const dx = Math.sin(this.visualTime * 0.19) * 8;
      const dy = Math.cos(this.visualTime * 0.15) * 4;
      ctx.drawImage(
        bg,
        -(WORLD_W * (breathe - 1)) / 2 + dx,
        -(WORLD_H * (breathe - 1)) / 2 + dy,
        WORLD_W * breathe,
        WORLD_H * breathe
      );
      ctx.fillStyle =
        this.level.biome === 'tropical'
          ? 'rgba(12, 118, 148, 0.04)'
          : this.level.biome === 'canyon'
            ? 'rgba(255, 148, 66, 0.06)'
            : this.level.biome === 'volcano'
              ? 'rgba(251, 191, 36, 0.06)'
              : this.level.biome === 'jungle'
                ? 'rgba(16, 185, 129, 0.06)'
                : this.level.biome === 'sakura'
                  ? 'rgba(249, 168, 212, 0.06)'
                  : this.level.biome === 'aurora'
                    ? 'rgba(167, 139, 250, 0.06)'
                    : this.level.biome === 'meadow'
                      ? 'rgba(74, 222, 128, 0.05)'
                      : this.level.biome === 'pearl'
                        ? 'rgba(253, 224, 71, 0.05)'
                        : this.level.biome === 'cenote'
                          ? 'rgba(20, 184, 166, 0.07)'
                          : this.level.biome === 'abyssal_canyon'
                            ? 'rgba(30, 64, 175, 0.08)'
                            : this.level.biome === 'amber_grotto'
                              ? 'rgba(245, 158, 11, 0.07)'
                              : this.level.biome === 'opal_trench'
                                ? 'rgba(192, 132, 252, 0.07)'
                                : 'rgba(56, 189, 248, 0.06)';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, WORLD_H);
      grad.addColorStop(0, '#0ea5e9');
      grad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    // 1b. Living animated atmosphere (god-rays, aurora curtains, cave shafts, coral caustics)
    this.renderAtmosphere(ctx);

    // 2. Speed Currents, Geysers, Warm Pools, Eddies & Portals
    this.renderCurrents(ctx);
    this.renderEddies(ctx);
    this.renderGeysers(ctx);
    this.renderLavaPools(ctx);
    this.renderTeleporters(ctx);

    // 3. Soft 3D contact shadow behind sculpted terrain islands
    ctx.save();
    ctx.shadowColor = 'rgba(2, 18, 28, 0.48)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 11;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.terrainCanvas, 0, 0, WORLD_W, WORLD_H);
    ctx.restore();

    // 4. Liquid-glass volumetric water
    this.renderWater(ctx);

    // 5. Smooth 2× sculpted terrain pass (zero jagged edges!)
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.terrainCanvas, 0, 0, WORLD_W, WORLD_H);

    // 6. Switches, Bumpers & Rolling Boulders
    this.renderSwitches(ctx);
    this.renderBumpers(ctx);
    this.renderBoulders(ctx);

    // 7. Safety Nets & Crystal Cave Tools (sponges, lanterns, slides)
    this.renderNets(ctx);
    this.renderCaveTools(ctx);

    // 8. Placed Fans & Swirling Vortices
    this.renderFansAndVortices(ctx);

    // 9. Spinning 3D Gold Coins
    this.renderCoins(ctx);

    // 10. 3D-Shaded Articulated Fish School
    this.renderFish(ctx);

    // 11. Storm Clouds & Animated Hazards
    this.renderClouds(ctx);
    this.renderHazards(ctx);

    // 12. Iridescent Sky Spawner Bubbles
    this.renderSpawners(ctx);

    // 13. Multi-Layer Ocean Waves, swaying kelp silhouettes & Glowing Safe Buoy Beacons
    this.renderOceanAndBuoys(ctx);

    // 14. Projectiles & Cinematic Particles
    this.renderProjectiles(ctx);
    this.renderParticles(ctx);

    // 15. Active aim preview + crisp tool radius ring
    this.renderAimPreview(ctx);

    // 16. Remote teammate cursors (Team Co-op P2P)
    this.renderRemoteCursors(ctx);

    // Subtle cinematic edge vignette for theater depth
    const vig = ctx.createRadialGradient(
      WORLD_W * 0.5,
      WORLD_H * 0.45,
      WORLD_W * 0.36,
      WORLD_W * 0.5,
      WORLD_H * 0.5,
      WORLD_W * 0.74
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2, 16, 24, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);

    ctx.restore();
  }

  private renderRemoteCursors(ctx: CanvasRenderingContext2D) {
    if (this.remoteCursors.length === 0) return;
    const now = performance.now();
    for (const c of this.remoteCursors) {
      const age = now - c.updatedAt;
      if (age > 4500) continue;
      const alpha = age > 2500 ? Math.max(0, 1 - (age - 2500) / 2000) : 1;
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.translate(c.x, c.y);

      // Outer pulsing ring when dragging
      ctx.beginPath();
      ctx.arc(0, 0, c.active ? 16 : 10, 0, Math.PI * 2);
      ctx.strokeStyle = c.color;
      ctx.lineWidth = c.active ? 2.5 : 1.75;
      ctx.stroke();

      // Center pip
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fillStyle = c.color;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Compact name badge
      ctx.font = 'bold 10px system-ui, -apple-system, sans-serif';
      const label = c.name.slice(0, 12);
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = 'rgba(4, 28, 36, 0.85)';
      ctx.beginPath();
      ctx.roundRect(8, -22, tw, 16, 5);
      ctx.fill();
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(label, 13, -10.5);

      ctx.restore();
    }
  }

  private renderAtmosphere(ctx: CanvasRenderingContext2D) {
    const t = this.visualTime;
    const biome = this.level.biome;
    const wl = this.level.waterLineY;

    // 1. Glowing celestial sun / moon halo for cinematic atmospheric lighting
    ctx.save();
    const sunX = biome === 'canyon' ? 760 : biome === 'arctic' ? 220 : 210;
    const sunY = biome === 'canyon' ? 112 : biome === 'arctic' ? 92 : 84;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
    if (biome === 'tropical') {
      sunGlow.addColorStop(0, 'rgba(255, 252, 224, 0.72)');
      sunGlow.addColorStop(0.22, 'rgba(254, 240, 138, 0.32)');
      sunGlow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    } else if (biome === 'canyon') {
      sunGlow.addColorStop(0, 'rgba(255, 237, 213, 0.72)');
      sunGlow.addColorStop(0.28, 'rgba(251, 146, 60, 0.34)');
      sunGlow.addColorStop(1, 'rgba(234, 88, 12, 0)');
    } else {
      sunGlow.addColorStop(0, 'rgba(224, 242, 254, 0.72)');
      sunGlow.addColorStop(0.28, 'rgba(103, 232, 249, 0.28)');
      sunGlow.addColorStop(1, 'rgba(15, 23, 42, 0)');
    }
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Layered parallax mountain / mesa / glacier horizon silhouettes
    ctx.save();
    const ridgeFill =
      biome === 'tropical'
        ? 'rgba(12, 74, 96, 0.36)'
        : biome === 'canyon'
          ? 'rgba(72, 36, 26, 0.4)'
          : 'rgba(15, 42, 74, 0.46)';
    const ridgeShift = Math.sin(t * 0.14) * 14;
    ctx.fillStyle = ridgeFill;
    ctx.beginPath();
    ctx.moveTo(-20, wl);
    for (let x = -20; x <= WORLD_W + 40; x += 64) {
      const h =
        biome === 'canyon'
          ? 70 + (Math.sin(x * 0.008 + 1.2) > 0.1 ? 62 : 22)
          : biome === 'arctic'
            ? 85 + Math.abs(Math.sin(x * 0.009 + 0.5)) * 78
            : 58 + Math.sin(x * 0.007 + 0.4) * 42 + Math.cos(x * 0.014) * 18;
      ctx.lineTo(x + ridgeShift, wl - h);
    }
    ctx.lineTo(WORLD_W + 40, wl);
    ctx.closePath();
    ctx.fill();

    // Soft rolling atmospheric mist hugging the horizon
    const mistGrad = ctx.createLinearGradient(0, wl - 52, 0, wl + 8);
    mistGrad.addColorStop(0, 'rgba(224, 252, 255, 0)');
    mistGrad.addColorStop(
      1,
      biome === 'canyon'
        ? 'rgba(254, 215, 170, 0.22)'
        : biome === 'arctic'
          ? 'rgba(186, 230, 253, 0.24)'
          : 'rgba(207, 250, 254, 0.26)'
    );
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, wl - 52, WORLD_W, 60);
    ctx.restore();

    if (biome === 'tropical' || biome === 'canyon') {
      // Volumetric sweeping god-rays
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const rayColor =
        biome === 'tropical' ? 'rgba(255, 248, 214, 0.18)' : 'rgba(254, 215, 140, 0.2)';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(t * 0.32 + i * 1.45) * 48;
        const rx = 140 + i * 230 + sway;
        const grad = ctx.createLinearGradient(rx, 0, rx + 95, WORLD_H * 0.88);
        grad.addColorStop(0, rayColor);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 32, 0);
        ctx.lineTo(rx + 48, 0);
        ctx.lineTo(rx + 185, WORLD_H * 0.9);
        ctx.lineTo(rx + 55, WORLD_H * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Soft drifting cumulus puffs for parallax atmospheric depth
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 290 + t * (7 + i * 2.5)) % (WORLD_W + 220)) - 110;
        const cy = 62 + (i % 2) * 34 + Math.sin(t * 0.5 + i) * 6;
        const r = 34 + (i % 3) * 12;
        ctx.fillStyle =
          biome === 'tropical' ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 237, 213, 0.16)';
        ctx.beginPath();
        ctx.arc(cx - r * 0.55, cy + 6, r * 0.62, 0, Math.PI * 2);
        ctx.arc(cx, cy - 4, r * 0.85, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.6, cy + 7, r * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Distant soaring birds
      for (let i = 0; i < 4; i++) {
        const bx = ((t * (18 + i * 5) + i * 290) % (WORLD_W + 90)) - 45;
        const by = 78 + i * 26 + Math.sin(t * 1.8 + i) * 6;
        const flap = Math.sin(t * 5.2 + i * 1.7) * 5;
        ctx.strokeStyle = biome === 'tropical' ? 'rgba(255,255,255,0.62)' : 'rgba(255,237,213,0.52)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(bx - 10, by + flap);
        ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 4, bx + 10, by + flap);
        ctx.stroke();
      }

      // Floating warm sun-motes / dust particles
      for (let i = 0; i < 28; i++) {
        const mx = ((i * 79 + t * (10 + (i % 4) * 5)) % (WORLD_W + 40)) - 20;
        const my = ((i * 53 - t * (6 + (i % 3) * 4)) % WORLD_H + WORLD_H) % WORLD_H;
        const pulse = (Math.sin(t * 3 + i) + 1) * 0.5;
        ctx.fillStyle =
          biome === 'tropical'
            ? `rgba(254, 249, 195, ${0.18 + pulse * 0.44})`
            : `rgba(253, 186, 116, ${0.18 + pulse * 0.42})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.4 + pulse * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'volcano') {
      // Bright sunlit Amber Springs: warm golden mist & shimmering floating steam bubbles
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(t * 0.35 + i * 1.4) * 44;
        const rx = 140 + i * 220 + sway;
        const grad = ctx.createLinearGradient(rx, 0, rx + 90, WORLD_H * 0.85);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
        grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 28, 0);
        ctx.lineTo(rx + 44, 0);
        ctx.lineTo(rx + 170, WORLD_H * 0.85);
        ctx.lineTo(rx + 44, WORLD_H * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 36; i++) {
        const mx = ((i * 71 + Math.sin(t * 1.2 + i) * 20) % WORLD_W + WORLD_W) % WORLD_W;
        const my = ((i * 53 - t * (22 + (i % 4) * 10)) % WORLD_H + WORLD_H) % WORLD_H;
        const r = 2 + (i % 3) * 1.5;
        ctx.strokeStyle = `rgba(254, 243, 199, ${0.32 + (i % 3) * 0.14})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (biome === 'sakura') {
      // Drifting soft pink cherry blossom petals & sunlit beams
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 3; i++) {
        const rx = 180 + i * 290 + Math.sin(t * 0.28 + i) * 40;
        const grad = ctx.createLinearGradient(rx, 0, rx + 80, WORLD_H);
        grad.addColorStop(0, 'rgba(255, 228, 230, 0.18)');
        grad.addColorStop(1, 'rgba(249, 168, 212, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 30, 0);
        ctx.lineTo(rx + 50, 0);
        ctx.lineTo(rx + 180, WORLD_H);
        ctx.lineTo(rx + 45, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 34; i++) {
        const px = ((i * 79 + t * (22 + (i % 4) * 6) + Math.sin(t * 1.8 + i) * 18) % (WORLD_W + 40)) - 20;
        const py = ((i * 47 + t * (24 + (i % 3) * 9)) % (WORLD_H + 30)) - 15;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.6 + i);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 207, 232, 0.85)' : 'rgba(255, 241, 242, 0.82)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.2, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (biome === 'aurora') {
      // Pastel twilight stars + iridescent drifting aurora ribbons
      for (let i = 0; i < 28; i++) {
        const sx = (i * 83 + 29) % WORLD_W;
        const sy = (i * 37 + 17) % 195;
        const tw = 0.28 + (Math.sin(t * 3 + i * 1.9) + 1) * 0.36;
        ctx.fillStyle = `rgba(240, 249, 255, ${tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.1 + (i % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let band = 0; band < 3; band++) {
        const yBase = 88 + band * 46;
        const grad = ctx.createLinearGradient(0, yBase - 40, 0, yBase + 90);
        grad.addColorStop(0, 'rgba(103, 232, 249, 0)');
        grad.addColorStop(0.5, band === 1 ? 'rgba(244, 114, 182, 0.24)' : 'rgba(103, 232, 249, 0.26)');
        grad.addColorStop(1, 'rgba(167, 139, 250, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase - 40);
        for (let x = 0; x <= WORLD_W; x += 32) {
          ctx.lineTo(x, yBase + Math.sin(x * 0.008 + t * (0.7 + band * 0.2) + band) * 28);
        }
        ctx.lineTo(WORLD_W, yBase + 90);
        ctx.lineTo(0, yBase + 90);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'meadow') {
      // Sunlit floating clouds & cheerful fluttering golden/sky butterflies
      for (let i = 0; i < 4; i++) {
        const cx = ((i * 280 + t * (9 + i * 2.4)) % (WORLD_W + 220)) - 110;
        const cy = 68 + (i % 2) * 32 + Math.sin(t * 0.5 + i) * 5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.beginPath();
        ctx.arc(cx - 22, cy + 5, 22, 0, Math.PI * 2);
        ctx.arc(cx, cy - 5, 30, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy + 6, 20, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < 10; i++) {
        const bx = ((i * 107 + t * 28) % (WORLD_W + 40)) - 20;
        const by = 120 + (i * 41) % 300 + Math.sin(t * 3.4 + i) * 18;
        const flap = Math.abs(Math.sin(t * 11 + i)) * 5 + 1;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#f9a8d4';
        ctx.beginPath();
        ctx.ellipse(bx - 3, by, flap, 2.8, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 3, by, flap, 2.8, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'pearl') {
      // Golden sunlit caustic rays & abundant glowing pearl bubbles
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 5; i++) {
        const rx = 90 + i * 205 + Math.sin(t * 0.38 + i) * 38;
        const grad = ctx.createLinearGradient(rx, 0, rx + 75, WORLD_H);
        grad.addColorStop(0, 'rgba(254, 249, 195, 0.2)');
        grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 22, 0);
        ctx.lineTo(rx + 42, 0);
        ctx.lineTo(rx + 150, WORLD_H);
        ctx.lineTo(rx + 36, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'jungle') {
      // Emerald canopy god-rays + drifting bioluminescent fireflies
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const sway = Math.sin(t * 0.28 + i * 1.6) * 44;
        const rx = 120 + i * 240 + sway;
        const grad = ctx.createLinearGradient(rx, 0, rx + 85, WORLD_H * 0.9);
        grad.addColorStop(0, 'rgba(94, 234, 212, 0.16)');
        grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 28, 0);
        ctx.lineTo(rx + 42, 0);
        ctx.lineTo(rx + 170, WORLD_H * 0.9);
        ctx.lineTo(rx + 50, WORLD_H * 0.9);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 36; i++) {
        const fx = ((i * 89 + Math.sin(t * 0.9 + i * 1.4) * 32) % WORLD_W + WORLD_W) % WORLD_W;
        const fy = ((i * 61 + Math.cos(t * 0.75 + i) * 26) % (WORLD_H - 60) + WORLD_H - 60) % (WORLD_H - 60);
        const pulse = (Math.sin(t * 3.8 + i * 2.1) + 1) * 0.5;
        ctx.fillStyle = `rgba(103, 232, 249, ${0.22 + pulse * 0.65})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 1.5 + pulse * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'coral') {
      // Shimmering underwater caustic light shafts + rising iridescent pearl bubbles
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 5; i++) {
        const sway = Math.sin(t * 0.4 + i * 1.25) * 40;
        const rx = 80 + i * 210 + sway;
        const grad = ctx.createLinearGradient(rx, 0, rx + 70, WORLD_H);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
        grad.addColorStop(0.5, 'rgba(103, 232, 249, 0.12)');
        grad.addColorStop(1, 'rgba(244, 114, 182, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 22, 0);
        ctx.lineTo(rx + 36, 0);
        ctx.lineTo(rx + 150, WORLD_H);
        ctx.lineTo(rx + 38, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'cenote') {
      // Sunlit sinkhole shafts plunging into turquoise limestone pools
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const rx = 180 + i * 210 + Math.sin(t * 0.32 + i) * 28;
        const grad = ctx.createLinearGradient(rx, 0, rx + 50, WORLD_H);
        grad.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
        grad.addColorStop(0.6, 'rgba(45, 212, 191, 0.12)');
        grad.addColorStop(1, 'rgba(6, 78, 59, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 20, 0);
        ctx.lineTo(rx + 36, 0);
        ctx.lineTo(rx + 140, WORLD_H);
        ctx.lineTo(rx - 10, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'abyssal_canyon') {
      // Deep sapphire canyon beams & drifting luminescent silt specks
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const rx = 140 + i * 235 + Math.cos(t * 0.26 + i * 1.3) * 36;
        const grad = ctx.createLinearGradient(rx, 0, rx + 90, WORLD_H);
        grad.addColorStop(0, 'rgba(125, 211, 252, 0.18)');
        grad.addColorStop(1, 'rgba(30, 58, 138, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 26, 0);
        ctx.lineTo(rx + 32, 0);
        ctx.lineTo(rx + 160, WORLD_H);
        ctx.lineTo(rx + 28, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    } else if (biome === 'amber_grotto') {
      // Warm golden honeycomb light shafts & floating honey motes
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 4; i++) {
        const rx = 120 + i * 240 + Math.sin(t * 0.35 + i) * 34;
        const grad = ctx.createLinearGradient(rx, 0, rx + 70, WORLD_H);
        grad.addColorStop(0, 'rgba(254, 240, 138, 0.24)');
        grad.addColorStop(0.55, 'rgba(251, 191, 36, 0.12)');
        grad.addColorStop(1, 'rgba(146, 64, 14, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(rx - 24, 0);
        ctx.lineTo(rx + 40, 0);
        ctx.lineTo(rx + 145, WORLD_H);
        ctx.lineTo(rx + 18, WORLD_H);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      for (let i = 0; i < 24; i++) {
        const mx = ((i * 97 + Math.sin(t * 0.8 + i) * 26) % WORLD_W + WORLD_W) % WORLD_W;
        const my = ((i * 53 - t * 14) % WORLD_H + WORLD_H) % WORLD_H;
        const a = 0.25 + (Math.sin(t * 3 + i) + 1) * 0.3;
        ctx.fillStyle = `rgba(254, 240, 138, ${a})`;
        ctx.beginPath();
        ctx.arc(mx, my, 1.8 + (i % 2) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (biome === 'opal_trench') {
      // Iridescent pastel prism shimmer sparkles
      for (let i = 0; i < 30; i++) {
        const sx = ((i * 83 + Math.sin(t * 0.7 + i) * 28) % WORLD_W + WORLD_W) % WORLD_W;
        const sy = ((i * 47 - t * 12) % WORLD_H + WORLD_H) % WORLD_H;
        const pulse = (Math.sin(t * 3.4 + i * 1.7) + 1) * 0.5;
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(216, 180, 254, ${0.28 + pulse * 0.55})`
            : i % 3 === 1
              ? `rgba(165, 243, 252, ${0.28 + pulse * 0.55})`
              : `rgba(253, 230, 138, ${0.28 + pulse * 0.55})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + pulse * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Arctic: Twinkling starlight behind rippling Aurora Borealis
      for (let i = 0; i < 26; i++) {
        const sx = (i * 83 + 29) % WORLD_W;
        const sy = (i * 37 + 17) % 190;
        const tw = 0.25 + (Math.sin(t * 2.8 + i * 2.1) + 1) * 0.35;
        ctx.fillStyle = `rgba(240, 249, 255, ${tw})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + (i % 2) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let band = 0; band < 3; band++) {
        const yBase = 85 + band * 48;
        const grad = ctx.createLinearGradient(0, yBase - 40, 0, yBase + 95);
        grad.addColorStop(0, 'rgba(52, 211, 153, 0)');
        grad.addColorStop(
          0.45,
          band === 1 ? 'rgba(103, 232, 249, 0.26)' : 'rgba(52, 211, 153, 0.22)'
        );
        grad.addColorStop(1, 'rgba(167, 139, 250, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase - 40);
        for (let x = 0; x <= WORLD_W; x += 32) {
          const wave = Math.sin(x * 0.008 + t * (0.65 + band * 0.2) + band) * 26;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(WORLD_W, yBase + 95);
        ctx.lineTo(0, yBase + 95);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      for (let i = 0; i < 40; i++) {
        const sx = ((i * 67 + Math.sin(t * 1.1 + i) * 26 + t * 14) % WORLD_W + WORLD_W) % WORLD_W;
        const sy = ((i * 41 + t * (28 + (i % 5) * 9)) % WORLD_H + WORLD_H) % WORLD_H;
        const r = 1.2 + (i % 3) * 1.1;
        ctx.fillStyle = `rgba(240, 249, 255, ${0.38 + (i % 3) * 0.18})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Lively rising moving iridescent bubbles across ALL biomes!
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const bx = ((i * 73 + Math.sin(t * 1.2 + i * 1.3) * 20) % WORLD_W + WORLD_W) % WORLD_W;
      const by = ((i * 49 - t * (20 + (i % 4) * 9)) % WORLD_H + WORLD_H) % WORLD_H;
      const r = 2 + (i % 4) * 1.45;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(255, 241, 242, 0.48)' : 'rgba(165, 243, 252, 0.52)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.arc(bx - r * 0.3, by - r * 0.3, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderCurrents(ctx: CanvasRenderingContext2D) {
    if (this.currents.length === 0) return;
    const t = this.visualTime;
    for (const cur of this.currents) {
      ctx.save();
      const angle = Math.atan2(cur.vy, cur.vx);
      const grad = ctx.createLinearGradient(cur.x, cur.y, cur.x + cur.w, cur.y + cur.h);
      grad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
      grad.addColorStop(0.5, 'rgba(103, 232, 249, 0.30)');
      grad.addColorStop(1, 'rgba(45, 212, 191, 0.14)');
      ctx.fillStyle = grad;
      ctx.strokeStyle = 'rgba(165, 243, 252, 0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cur.x, cur.y, cur.w, cur.h, 12);
      ctx.fill();
      ctx.stroke();

      // Animated scrolling flow chevrons
      ctx.clip();
      ctx.strokeStyle = 'rgba(224, 252, 255, 0.78)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const step = 30;
      const offset = (t * 64) % step;
      const cx0 = cur.x + cur.w * 0.5;
      const cy0 = cur.y + cur.h * 0.5;
      ctx.translate(cx0, cy0);
      ctx.rotate(angle);
      const span = Math.max(cur.w, cur.h) * 0.75;
      for (let d = -span + offset; d < span; d += step) {
        ctx.beginPath();
        ctx.moveTo(d - 6, -8);
        ctx.lineTo(d + 3, 0);
        ctx.lineTo(d - 6, 8);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderTeleporters(ctx: CanvasRenderingContext2D) {
    if (this.teleporters.length === 0) return;
    const t = this.visualTime;
    for (const tp of this.teleporters) {
      // Faint dotted energy arc linking entry & exit portals
      ctx.save();
      ctx.setLineDash([5, 7]);
      ctx.strokeStyle = tp.color + '55';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tp.inX, tp.inY);
      const mx = (tp.inX + tp.outX) * 0.5;
      const my = Math.min(tp.inY, tp.outY) - 42;
      ctx.quadraticCurveTo(mx, my, tp.outX, tp.outY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // Draw Entry & Exit glowing whirlpool rings
      const drawPortal = (x: number, y: number, isEntry: boolean) => {
        ctx.save();
        ctx.translate(x, y);
        const pulse = 1 + Math.sin(t * 5 + (isEntry ? 0 : Math.PI)) * 0.08;
        const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, tp.radius * 1.45);
        glow.addColorStop(0, '#ffffff');
        glow.addColorStop(0.45, tp.color + 'aa');
        glow.addColorStop(1, tp.color + '00');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, tp.radius * 1.45 * pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate((isEntry ? 1 : -1) * t * 3.6);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(0, 0, tp.radius * (0.45 + i * 0.2), i * 2.1, i * 2.1 + 1.4);
          ctx.stroke();
        }
        ctx.restore();
      };
      drawPortal(tp.inX, tp.inY, true);
      drawPortal(tp.outX, tp.outY, false);
    }
  }

  private renderLavaPools(ctx: CanvasRenderingContext2D) {
    if (this.lavaPools.length === 0) return;
    const t = this.visualTime;
    for (const lp of this.lavaPools) {
      ctx.save();
      if (lp.frozen) {
        // Cooled frosted ice-crystal bridge safe to cross
        const grad = ctx.createLinearGradient(lp.x, lp.y, lp.x, lp.y + lp.h);
        grad.addColorStop(0, '#cffafe');
        grad.addColorStop(1, '#38bdf8');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(lp.x, lp.y, lp.w, lp.h, 6);
        ctx.fill();
      } else {
        // Warm golden-amber geothermal hot spring (PG friendly, sunlit!)
        const grad = ctx.createLinearGradient(lp.x, lp.y, lp.x, lp.y + lp.h);
        grad.addColorStop(0, '#fef9c3');
        grad.addColorStop(0.35, '#fbbf24');
        grad.addColorStop(1, '#d97706');
        ctx.fillStyle = grad;
        ctx.shadowColor = 'rgba(251, 191, 36, 0.58)';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.roundRect(lp.x, lp.y, lp.w, lp.h, 6);
        ctx.fill();

        // Soft bubbling hot-spring steam domes
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
        const count = Math.max(2, Math.floor(lp.w / 24));
        for (let i = 0; i < count; i++) {
          const bx = lp.x + 12 + (i + 0.5) * ((lp.w - 24) / count);
          const br = 2.5 + Math.abs(Math.sin(t * 3.4 + i * 1.9 + lp.phase)) * 3.6;
          ctx.beginPath();
          ctx.arc(bx, lp.y + 3, br, Math.PI, 0);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  private renderGeysers(ctx: CanvasRenderingContext2D) {
    for (const g of this.level.geysers) {
      const active = this.isGeyserActive(g);
      ctx.save();
      if (active) {
        const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y - g.height);
        grad.addColorStop(0, 'rgba(165, 243, 252, 0.72)');
        grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.28)');
        grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(g.x - g.width * 0.42, g.y);
        ctx.lineTo(g.x - g.width * 0.68, g.y - g.height);
        ctx.lineTo(g.x + g.width * 0.68, g.y - g.height);
        ctx.lineTo(g.x + g.width * 0.42, g.y);
        ctx.closePath();
        ctx.fill();

        // Rising frothy steam rings & chevrons
        for (let i = 0; i < 6; i++) {
          const t = (this.elapsed * 2.4 + i * 0.166) % 1;
          const py = g.y - t * g.height;
          const w = 14 + t * 22;
          ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - t) * 0.8})`;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.ellipse(g.x, py, w, 5 + t * 3, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Sculpted volcanic/brass geyser vent
      const vGrad = ctx.createLinearGradient(g.x - g.width * 0.45, g.y - 8, g.x + g.width * 0.45, g.y + 8);
      vGrad.addColorStop(0, '#64748b');
      vGrad.addColorStop(0.5, '#334155');
      vGrad.addColorStop(1, '#0f172a');
      ctx.fillStyle = vGrad;
      ctx.beginPath();
      ctx.roundRect(g.x - g.width * 0.48, g.y - 8, g.width * 0.96, 16, 7);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderWater(ctx: CanvasRenderingContext2D) {
    const pal = BIOME_PALETTE[this.level.biome];
    if (this.drops.length === 0) return;

    // Pass 1: deep volumetric ocean-depth shadow skirt grounding the liquid volume
    ctx.fillStyle = 'rgba(2, 62, 92, 0.44)';
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 13.4, d.y + 3);
      ctx.arc(d.x, d.y + 3, 13.4, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 2: soft outer luminous metaball envelope (fuses droplets into smooth streams)
    ctx.fillStyle = pal.waterEdge;
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 12, d.y);
      ctx.arc(d.x, d.y, 12, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 3: rich translucent electric cyan liquid core
    ctx.fillStyle = pal.waterCore;
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i++) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 7.6, d.y);
      ctx.arc(d.x, d.y, 7.6, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 4: upper sunlit aquamarine surface sheen
    ctx.fillStyle = 'rgba(165, 243, 252, 0.42)';
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i += 2) {
      const d = this.drops[i];
      ctx.moveTo(d.x + 5, d.y - 1.6);
      ctx.arc(d.x - 0.6, d.y - 1.6, 4.6, 0, Math.PI * 2);
    }
    ctx.fill();

    // Pass 5: additive velocity-stretched whitewater foam ribbons on cascades
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.strokeStyle = 'rgba(224, 252, 255, 0.58)';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i += 2) {
      const d = this.drops[i];
      const spd = Math.hypot(d.vx, d.vy);
      if (spd > 120) {
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.vx * 0.045, d.y - d.vy * 0.045);
      }
    }
    ctx.stroke();

    // Pass 6: crisp liquid-glass specular sparkle glints
    const t = this.elapsed;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    for (let i = 0; i < this.drops.length; i += 3) {
      const d = this.drops[i];
      const shimmer = 1.6 + Math.sin(t * 7 + i) * 0.9;
      ctx.moveTo(d.x + shimmer, d.y - 2.3);
      ctx.arc(d.x - 1.4, d.y - 2.3, shimmer, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  private renderSwitches(ctx: CanvasRenderingContext2D) {
    for (const sw of this.switches) {
      ctx.save();
      ctx.translate(sw.x, sw.y);

      // Ambient pulse glow
      const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 34);
      glow.addColorStop(0, sw.activated ? 'rgba(74,222,128,0.45)' : 'rgba(251,191,36,0.4)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();

      // Base ring + progress arc
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = sw.activated ? '#4ade80' : '#fbbf24';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      const pct = Math.min(1, sw.progress / sw.threshold);
      ctx.arc(0, 0, 24, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();

      const disc = ctx.createRadialGradient(-5, -5, 2, 0, 0, 20);
      disc.addColorStop(0, '#334155');
      disc.addColorStop(1, '#0f172a');
      ctx.fillStyle = disc;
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
          ctx.quadraticCurveTo(10, -8, 17, 0);
          ctx.quadraticCurveTo(8, 5, 0, 0);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = sw.activated ? '#4ade80' : '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.quadraticCurveTo(11, 1, 0, 13);
        ctx.quadraticCurveTo(-11, 1, 0, -13);
        ctx.fill();
      }
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderBoulders(ctx: CanvasRenderingContext2D) {
    for (const b of this.boulders) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(4, b.radius * 0.72, b.radius * 0.85, b.radius * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(b.angle);
      const grad = ctx.createRadialGradient(-b.radius * 0.34, -b.radius * 0.34, 3, 0, 0, b.radius * 1.05);
      grad.addColorStop(0, '#cbd5e1');
      grad.addColorStop(0.45, '#64748b');
      grad.addColorStop(0.85, '#334155');
      grad.addColorStop(1, '#0f172a');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-b.radius * 0.55, -b.radius * 0.18);
      ctx.lineTo(-b.radius * 0.05, b.radius * 0.14);
      ctx.lineTo(b.radius * 0.5, -b.radius * 0.32);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-b.radius * 0.1, b.radius * 0.16);
      ctx.lineTo(b.radius * 0.35, b.radius * 0.52);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderEddies(ctx: CanvasRenderingContext2D) {
    if (this.eddies.length === 0) return;
    const t = this.visualTime;
    for (const ed of this.eddies) {
      ctx.save();
      ctx.translate(ed.x, ed.y);
      const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, ed.radius);
      glow.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
      glow.addColorStop(0.6, 'rgba(45, 212, 191, 0.16)');
      glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, ed.radius, 0, Math.PI * 2);
      ctx.fill();

      const dir = ed.strength >= 0 ? 1 : -1;
      ctx.rotate(t * 2.6 * dir);
      ctx.strokeStyle = 'rgba(207, 250, 254, 0.72)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const a0 = i * ((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.arc(0, 0, ed.radius * (0.38 + i * 0.16), a0, a0 + 1.55);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderBumpers(ctx: CanvasRenderingContext2D) {
    if (this.bumpers.length === 0) return;
    for (const b of this.bumpers) {
      const scale = 1 + b.pulse * 0.28 + Math.sin(b.openPhase) * 0.03;
      const r = b.radius * scale;
      ctx.save();
      ctx.translate(b.x, b.y);
      const baseColor = b.color ?? '#f472b6';
      const grad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 2, 0, 0, r);
      grad.addColorStop(0, '#fff7ed');
      grad.addColorStop(0.55, baseColor);
      grad.addColorStop(1, '#581c87');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner pearl ring
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderCaveTools(ctx: CanvasRenderingContext2D) {
    // 1. Bouncy Golden Reef Sponges
    for (const s of this.sponges) {
      const sy = 1 - s.squish * 0.36;
      const sx = 1 + s.squish * 0.28;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.scale(sx, sy);
      const grad = ctx.createRadialGradient(-8, -10, 4, 0, 0, s.radius);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.55, '#fbbf24');
      grad.addColorStop(1, '#d97706');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s.radius, s.radius * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(180, 83, 9, 0.45)';
      for (const [px, py, pr] of [
        [-14, -4, 4],
        [4, -8, 3.2],
        [16, 2, 4.2],
        [-2, 8, 3.5],
      ]) {
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Warm Glowing Sea Lanterns
    for (const l of this.lanterns) {
      const pulse = 1 + Math.sin(l.phase) * 0.06;
      ctx.save();
      ctx.translate(l.x, l.y);
      const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, l.radius * pulse);
      aura.addColorStop(0, 'rgba(254, 249, 195, 0.42)');
      aura.addColorStop(0.6, 'rgba(251, 191, 36, 0.14)');
      aura.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, l.radius * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(254, 240, 138, 0.65)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, l.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    // 3. Slick Crystal Slides
    for (const br of this.bridges) {
      ctx.save();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.36)';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(br.x1, br.y1);
      ctx.lineTo(br.x2, br.y2);
      ctx.stroke();

      const grad = ctx.createLinearGradient(br.x1, br.y1, br.x2, br.y2);
      grad.addColorStop(0, '#cffafe');
      grad.addColorStop(0.5, '#a78bfa');
      grad.addColorStop(1, '#67e8f9');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(br.x1, br.y1);
      ctx.lineTo(br.x2, br.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -br.shimmer * 18;
      ctx.beginPath();
      ctx.moveTo(br.x1, br.y1);
      ctx.lineTo(br.x2, br.y2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  private renderNets(ctx: CanvasRenderingContext2D) {
    for (const net of this.nets) {
      const mx = (net.x1 + net.x2) / 2;
      const my = (net.y1 + net.y2) / 2 + 12 + Math.sin(net.bouncePhase * Math.PI * 2) * 12;

      ctx.save();
      // Subtle glow under elastic hammock
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(net.x1, net.y1);
      ctx.quadraticCurveTo(mx, my, net.x2, net.y2);
      ctx.stroke();

      // Main braided rope
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(net.x1, net.y1);
      ctx.quadraticCurveTo(mx, my, net.x2, net.y2);
      ctx.stroke();

      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(net.x1, net.y1);
      ctx.quadraticCurveTo(mx, my + 2, net.x2, net.y2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Net hanging cross-mesh
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.6)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 1; i < 9; i++) {
        const t = i / 9;
        const bx = (1 - t) * (1 - t) * net.x1 + 2 * (1 - t) * t * mx + t * t * net.x2;
        const by = (1 - t) * (1 - t) * net.y1 + 2 * (1 - t) * t * my + t * t * net.y2;
        ctx.moveTo(bx - 5, by);
        ctx.lineTo(bx + 5, by + 11);
        ctx.moveTo(bx + 5, by);
        ctx.lineTo(bx - 5, by + 11);
      }
      ctx.stroke();

      // Brass-capped wooden anchor pegs
      for (const [px, py] of [
        [net.x1, net.y1],
        [net.x2, net.y2],
      ]) {
        ctx.fillStyle = '#78350f';
        ctx.beginPath();
        ctx.arc(px, py, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(px - 1, py - 1, 4, 0, Math.PI * 2);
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

      // Luminous wind cone + animated ribbon gusts
      const grad = ctx.createLinearGradient(0, 0, fan.range * 0.85, 0);
      grad.addColorStop(0, 'rgba(125, 211, 252, 0.36)');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(6, -18);
      ctx.lineTo(fan.range * 0.85, -56);
      ctx.lineTo(fan.range * 0.85, 56);
      ctx.lineTo(6, 18);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
      ctx.lineWidth = 2;
      for (let k = -1; k <= 1; k++) {
        const shift = ((this.elapsed * 220 + (k + 1) * 44) % (fan.range * 0.72));
        ctx.beginPath();
        ctx.moveTo(14 + shift, k * 14 + Math.sin(this.elapsed * 12 + k) * 4);
        ctx.lineTo(42 + shift, k * 14 + Math.cos(this.elapsed * 12 + k) * 4);
        ctx.stroke();
      }

      // 3D turbine housing
      const hGrad = ctx.createLinearGradient(-14, -24, 10, 24);
      hGrad.addColorStop(0, '#38bdf8');
      hGrad.addColorStop(0.5, '#0284c7');
      hGrad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.roundRect(-14, -24, 24, 48, 10);
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();

      // High-speed spinning blades
      const blade = Math.sin(fan.phase) * 19;
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, -Math.abs(blade) - 2, 5, Math.abs(blade) * 2 + 4);
      ctx.restore();
    }

    for (const v of this.vortices) {
      ctx.save();
      ctx.translate(v.x, v.y);

      const core = ctx.createRadialGradient(0, 0, 4, 0, 0, 62);
      core.addColorStop(0, 'rgba(237, 233, 254, 0.65)');
      core.addColorStop(0.45, 'rgba(139, 92, 246, 0.28)');
      core.addColorStop(1, 'rgba(76, 29, 149, 0)');
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(v.phase);
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle =
          i === 0 ? 'rgba(221, 214, 254, 0.95)' : i % 2 === 0 ? 'rgba(167, 139, 250, 0.72)' : 'rgba(103, 232, 249, 0.65)';
        ctx.lineWidth = 4.5 - i * 0.7;
        ctx.beginPath();
        const r = 16 + i * 16;
        ctx.arc(0, 0, r, i * 1.3, i * 1.3 + Math.PI * 1.38);
        ctx.stroke();
      }
      ctx.restore();

      // Glowing launch arrow
      ctx.save();
      ctx.translate(v.x, v.y);
      ctx.strokeStyle = '#f5f3ff';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(v.launchX * 42, v.launchY * 42);
      ctx.stroke();
      ctx.restore();
    }

    // Placed Coral Magnets
    for (const m of this.magnets) {
      ctx.save();
      ctx.translate(m.x, m.y);
      const pulse = 0.65 + Math.sin(m.phase * 1.2) * 0.25;
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.28 * pulse})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(0, 0, m.radius * (0.45 + (m.phase % 1) * 0.55), 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      glow.addColorStop(0, '#ecfdf5');
      glow.addColorStop(0.45, '#34d399');
      glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Placed Bubble Jets
    for (const g of this.placedGeysers) {
      ctx.save();
      const grad = ctx.createLinearGradient(g.x, g.y, g.x, g.y - g.height);
      grad.addColorStop(0, 'rgba(103, 232, 249, 0.72)');
      grad.addColorStop(0.6, 'rgba(56, 189, 248, 0.25)');
      grad.addColorStop(1, 'rgba(224, 242, 254, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(g.x - g.width * 0.42, g.y);
      ctx.lineTo(g.x - g.width * 0.65, g.y - g.height);
      ctx.lineTo(g.x + g.width * 0.65, g.y - g.height);
      ctx.lineTo(g.x + g.width * 0.42, g.y);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 5; i++) {
        const pt = (this.elapsed * 2.6 + i * 0.2) % 1;
        const py = g.y - pt * g.height;
        const w = 13 + pt * 20;
        ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - pt) * 0.85})`;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(g.x, py, w, 4.5 + pt * 2.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderCoins(ctx: CanvasRenderingContext2D) {
    for (const c of this.coins) {
      if (c.collected) continue;
      const bob = Math.sin(c.phase) * 4.5;
      const sx = 0.45 + Math.abs(Math.cos(c.phase * 0.95)) * 0.55;
      ctx.save();
      ctx.translate(c.x, c.y + bob);

      // Halo glint
      const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 22);
      halo.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
      halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(sx, 1);
      const grad = ctx.createRadialGradient(-4, -4, 1, 0, 0, 13);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.55, '#facc15');
      grad.addColorStop(1, '#a16207');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderFish(ctx: CanvasRenderingContext2D) {
    for (const f of this.fish) {
      if (!f.alive || f.saved) continue;
      ctx.save();
      ctx.translate(f.x, f.y);
      const tilt = Math.max(-0.72, Math.min(0.72, f.vy * 0.0024 * f.facing));
      ctx.rotate(tilt);
      ctx.scale(f.facing, 1);

      const s = f.size;
      const tailSwing = Math.sin(f.wagPhase) * s * 0.36;

      if (f.golden) {
        const gHalo = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 2);
        gHalo.addColorStop(0, 'rgba(254, 240, 138, 0.6)');
        gHalo.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = gHalo;
        ctx.beginPath();
        ctx.arc(0, 0, s * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      const pal =
        f.species === 'gold'
          ? { top: '#fef08a', mid: '#facc15', deep: '#ca8a04' }
          : f.species === 'tang'
            ? { top: '#93c5fd', mid: '#2563eb', deep: '#1e3a8a' }
            : f.species === 'puffer'
              ? { top: '#fbcfe8', mid: '#ec4899', deep: '#9d174d' }
              : { top: '#fed7aa', mid: '#f97316', deep: '#c2410c' };

      // Tail fin
      ctx.fillStyle = pal.deep;
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, 0);
      ctx.quadraticCurveTo(-s * 1.15, -s * 0.45 + tailSwing * 0.5, -s * 1.55, -s * 0.72 + tailSwing);
      ctx.quadraticCurveTo(-s * 1.28, tailSwing * 0.4, -s * 1.55, s * 0.72 + tailSwing);
      ctx.quadraticCurveTo(-s * 1.15, s * 0.45 + tailSwing * 0.5, -s * 0.65, 0);
      ctx.fill();

      // Dorsal fin
      ctx.fillStyle = pal.mid;
      ctx.beginPath();
      ctx.moveTo(-s * 0.42, -s * 0.52);
      ctx.quadraticCurveTo(0, -s * 1.05, s * 0.35, -s * 0.5);
      ctx.closePath();
      ctx.fill();

      // Volumetric 3D shaded body
      const bGrad = ctx.createRadialGradient(s * 0.16, -s * 0.28, s * 0.1, 0, 0, s * 1.15);
      bGrad.addColorStop(0, pal.top);
      bGrad.addColorStop(0.55, pal.mid);
      bGrad.addColorStop(1, pal.deep);
      ctx.fillStyle = bGrad;
      ctx.beginPath();
      ctx.ellipse(0, 0, s, s * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      // Markings
      if (f.species === 'clown') {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(-s * 0.08, 0, s * 0.17, s * 0.64, 0.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'tang') {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(-s * 0.55, 0, s * 0.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Glossy wet film highlight
      ctx.fillStyle = 'rgba(255,255,255,0.48)';
      ctx.beginPath();
      ctx.ellipse(s * 0.08, -s * 0.3, s * 0.45, s * 0.13, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Fluttering side pectoral fin
      ctx.save();
      ctx.translate(-s * 0.04, s * 0.16);
      ctx.rotate(Math.sin(f.wagPhase * 1.2) * 0.5);
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.16, s * 0.08, s * 0.24, s * 0.12, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Expressive glossy eye
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.44, -s * 0.16, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(s * 0.49, -s * 0.16, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s * 0.53, -s * 0.21, s * 0.055, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Shimmering Pearl Shield protective bubble
      if (f.shieldTimer && f.shieldTimer > 0) {
        ctx.save();
        const r = f.size * 1.48;
        const bg = ctx.createRadialGradient(f.x - r * 0.3, f.y - r * 0.3, 1, f.x, f.y, r);
        bg.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
        bg.addColorStop(0.65, 'rgba(249, 168, 212, 0.22)');
        bg.addColorStop(1, 'rgba(103, 232, 249, 0.48)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Gasping dry-out indicator ring above stranded fish
      if (f.dryTime > 1.8) {
        const pct = Math.min(1, f.dryTime / f.maxDryTime);
        ctx.strokeStyle = pct > 0.7 ? '#f59e0b' : '#fdba74';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(f.x, f.y - f.size - 8, 5.5, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  private renderClouds(ctx: CanvasRenderingContext2D) {
    for (const c of this.clouds) {
      ctx.save();
      ctx.translate(c.x, c.y + Math.sin(c.phase) * 5);

      if (c.stormy) {
        // Subtle falling rain streaks beneath storm cloud
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
        ctx.lineWidth = 1.6;
        for (let r = -2; r <= 2; r++) {
          const dropY = ((this.elapsed * 180 + r * 23) % 52) + 8;
          ctx.beginPath();
          ctx.moveTo(r * 13, dropY);
          ctx.lineTo(r * 13 - 3, dropY + 10);
          ctx.stroke();
        }
      }

      const cg = ctx.createLinearGradient(0, -c.radius * 0.8, 0, c.radius * 0.55);
      if (c.stormy) {
        cg.addColorStop(0, '#94a3b8');
        cg.addColorStop(0.55, '#475569');
        cg.addColorStop(1, '#1e293b');
      } else {
        cg.addColorStop(0, '#ffffff');
        cg.addColorStop(1, '#cbd5e1');
      }
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(-c.radius * 0.44, 4, c.radius * 0.55, 0, Math.PI * 2);
      ctx.arc(0, -7, c.radius * 0.68, 0, Math.PI * 2);
      ctx.arc(c.radius * 0.45, 4, c.radius * 0.52, 0, Math.PI * 2);
      ctx.fill();

      if (c.stormy) {
        const flash = Math.sin(this.elapsed * 6.5 + c.phase) > 0.72;
        ctx.fillStyle = flash ? '#fef08a' : '#facc15';
        ctx.beginPath();
        ctx.moveTo(2, 6);
        ctx.lineTo(-9, 24);
        ctx.lineTo(0, 24);
        ctx.lineTo(-5, 42);
        ctx.lineTo(12, 18);
        ctx.lineTo(2, 18);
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
      if (h.type === 'crab' && h.groundAngle) {
        ctx.rotate(h.groundAngle);
      }
      ctx.scale(h.facing, 1);

      if (h.stunTimer > 0) {
        ctx.globalAlpha = 0.62;
      }

      if (h.type === 'shark') {
        // White ocean surface wake behind shark
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-26, -2);
        ctx.lineTo(-56 - Math.sin(h.phase * 2) * 8, 2);
        ctx.stroke();

        // Sculpted 3D dorsal fin
        const finG = ctx.createLinearGradient(-16, -32, 8, -4);
        finG.addColorStop(0, '#64748b');
        finG.addColorStop(1, '#1e293b');
        ctx.fillStyle = finG;
        ctx.beginPath();
        ctx.moveTo(-24, -4);
        ctx.quadraticCurveTo(-10, -34, -2, -30);
        ctx.quadraticCurveTo(2, -16, 12, -4);
        ctx.closePath();
        ctx.fill();

        // 3D body with pale belly
        const sGrad = ctx.createLinearGradient(0, -14, 0, 20);
        sGrad.addColorStop(0, '#64748b');
        sGrad.addColorStop(0.55, '#334155');
        sGrad.addColorStop(1, '#e2e8f0');
        ctx.fillStyle = sGrad;
        ctx.beginPath();
        ctx.ellipse(0, 4, 38, 19, 0, 0, Math.PI * 2);
        ctx.fill();

        // PG playful cartoon grin & pearly teeth (zero blood!)
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(21, 5, 6.5 + h.jawOpen * 5, 0, Math.PI);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        for (let t = -1; t <= 1; t++) {
          ctx.beginPath();
          ctx.moveTo(19 + t * 5, 5);
          ctx.lineTo(21.5 + t * 5, 10 + h.jawOpen * 2.5);
          ctx.lineTo(24 + t * 5, 5);
          ctx.closePath();
          ctx.fill();
        }
        // Expressive cartoon eye
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(17, -4, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(18.2, -4, 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'piranha') {
        // Bright coral-teal PG Coral Nipper (no dark blood red!)
        const pg = ctx.createRadialGradient(4, -4, 2, 0, 0, 18);
        if (h.awake) {
          pg.addColorStop(0, '#fde047');
          pg.addColorStop(0.5, '#fb923c');
          pg.addColorStop(1, '#0f766e');
        } else {
          pg.addColorStop(0, '#bae6fd');
          pg.addColorStop(1, '#334155');
        }
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-14, 0);
        ctx.lineTo(-26, -9 + Math.sin(h.phase * 3) * 3);
        ctx.lineTo(-26, 9 + Math.sin(h.phase * 3) * 3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(7, -3, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(8.1, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
        if (!h.awake) {
          ctx.scale(h.facing, 1);
          ctx.fillStyle = '#e2e8f0';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('zZ', 8, -13 + Math.sin(this.elapsed * 2.5) * 3);
        }
      } else if (h.type === 'crab') {
        // Realistic terrain-hugging sand crab with animated scuttling legs!
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.beginPath();
        ctx.ellipse(0, 9, 17, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const step = Math.sin(h.phase * 4.5);
        ctx.strokeStyle = '#ea580c';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        for (let l = -1; l <= 1; l++) {
          const swing = l === 0 ? -step * 3 : step * 3;
          ctx.beginPath();
          ctx.moveTo(-10 + l * 4, 3);
          ctx.lineTo(-17 + l * 5, 8 + swing * 0.5);
          ctx.moveTo(10 + l * 4, 3);
          ctx.lineTo(17 + l * 5, 8 - swing * 0.5);
          ctx.stroke();
        }
        // Shell body
        const cg = ctx.createRadialGradient(-3, -5, 2, 0, 0, 16);
        cg.addColorStop(0, '#fdba74');
        cg.addColorStop(0.55, '#f97316');
        cg.addColorStop(1, '#c2410c');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cute raised claws
        const snap = h.jawOpen > 0 ? 4 : Math.sin(h.phase * 2) * 1.6;
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(14, -7 - snap * 0.3, 5.5, 0.3, Math.PI * 1.85);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-14, -7 + snap * 0.3, 5.5, -Math.PI * 0.85, Math.PI * 0.7);
        ctx.fill();
        // Eye stalks
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-4.5, -10, 3.2, 0, Math.PI * 2);
        ctx.arc(4.5, -10, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-4, -10, 1.5, 0, Math.PI * 2);
        ctx.arc(5, -10, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'seagull') {
        const wing = Math.sin(h.phase * 2.4) * 15;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-24, wing);
        ctx.quadraticCurveTo(-9, -12, 0, 0);
        ctx.quadraticCurveTo(9, -12, 24, wing);
        ctx.stroke();
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(0, 1, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(6, -2);
        ctx.lineTo(18, 2);
        ctx.lineTo(6, 6);
        ctx.closePath();
        ctx.fill();
      } else if (h.type === 'bug') {
        const wing = Math.sin(h.phase * 6) * 7;
        ctx.fillStyle = 'rgba(217, 249, 157, 0.78)';
        ctx.beginPath();
        ctx.ellipse(-4, -9 + wing * 0.45, 11, 5.5, -0.4, 0, Math.PI * 2);
        ctx.fill();
        const bg = ctx.createRadialGradient(4, -3, 2, 0, 0, 15);
        bg.addColorStop(0, '#bef264');
        bg.addColorStop(0.55, '#65a30d');
        bg.addColorStop(1, '#365314');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(9, -2, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'urchin') {
        // Playful Star Urchin with rotating pastel spines & cute eyes
        ctx.save();
        ctx.rotate(h.groundAngle ?? 0);
        ctx.fillStyle = '#a855f7';
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.18) * 9, Math.sin(a - 0.18) * 9);
          ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
          ctx.lineTo(Math.cos(a + 0.18) * 9, Math.sin(a + 0.18) * 9);
          ctx.closePath();
          ctx.fill();
        }
        const ug = ctx.createRadialGradient(-3, -3, 2, 0, 0, 12);
        ug.addColorStop(0, '#e879f9');
        ug.addColorStop(1, '#581c87');
        ctx.fillStyle = ug;
        ctx.beginPath();
        ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(4, -2, 3.2, 0, Math.PI * 2);
        ctx.arc(-2, -2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(5, -2, 1.4, 0, Math.PI * 2);
        ctx.arc(-1, -2, 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'jelly') {
        // Luminous PG Neon Jelly with translucent dome & swaying tentacles
        const pulse = 1 + Math.sin(h.phase * 2.8) * 0.1;
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.72)';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        for (let k = -2; k <= 2; k++) {
          const tx = k * 5.5;
          const sway = Math.sin(h.phase * 3.4 + k) * 5;
          ctx.beginPath();
          ctx.moveTo(tx, 3);
          ctx.quadraticCurveTo(tx + sway, 14, tx - sway * 0.6, 24);
          ctx.stroke();
        }
        const jg = ctx.createRadialGradient(-4, -8, 2, 0, -2, 18 * pulse);
        jg.addColorStop(0, '#ffffff');
        jg.addColorStop(0.45, 'rgba(103, 232, 249, 0.85)');
        jg.addColorStop(1, 'rgba(244, 114, 182, 0.85)');
        ctx.fillStyle = jg;
        ctx.beginPath();
        ctx.arc(0, 2, 15 * pulse, Math.PI, 0);
        ctx.quadraticCurveTo(0, 8, -15 * pulse, 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(-5, -4, 1.9, 0, Math.PI * 2);
        ctx.arc(5, -4, 1.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.type === 'eel') {
        // Friendly undulating turquoise-gold ribbon Volt Eel
        ctx.strokeStyle = '#14b8a6';
        ctx.lineWidth = 11;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(14, 0);
        for (let i = 1; i <= 5; i++) {
          const sx = 14 - i * 8;
          const sy = Math.sin(h.phase * 5.2 + i * 0.9) * (2.5 + i * 1.1);
          ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.ellipse(14, 0, 10, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(17, -2.5, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(18, -2.5, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      if (h.stunTimer > 0) {
        ctx.scale(h.facing, 1);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(0, -20, 13, 4.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Iridescent floating soap bubble when trapped safely by Bubble Dart / Sun Prism!
      if ((h.bubbleFloatTimer ?? 0) > 0) {
        const br = h.type === 'shark' ? 42 : 28;
        const trap = ctx.createRadialGradient(-br * 0.3, -br * 0.3, 2, 0, 0, br);
        trap.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        trap.addColorStop(0.65, 'rgba(165, 243, 252, 0.25)');
        trap.addColorStop(1, 'rgba(249, 168, 212, 0.55)');
        ctx.fillStyle = trap;
        ctx.beginPath();
        ctx.arc(0, 0, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.lineWidth = 2.2;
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

      // Iridescent soap-bubble glow
      const halo = ctx.createRadialGradient(0, 0, 16, 0, 0, 48 + pulse);
      halo.addColorStop(0, 'rgba(103, 232, 249, 0.35)');
      halo.addColorStop(0.7, 'rgba(167, 139, 250, 0.16)');
      halo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 48 + pulse, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createRadialGradient(-12, -14, 4, 0, 0, 36 + pulse * 0.5);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.48)');
      grad.addColorStop(0.85, 'rgba(192, 132, 252, 0.32)');
      grad.addColorStop(1, 'rgba(14, 165, 233, 0.18)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 34 + pulse * 0.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(224, 242, 254, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.stroke();

      // Curved glossy soap-bubble glint
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, 26 + pulse * 0.3, Math.PI * 1.12, Math.PI * 1.48);
      ctx.stroke();

      if (sp.remainingFish > 0) {
        ctx.fillStyle = '#04232a';
        ctx.font = '800 14px "JetBrains Mono", monospace';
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

    // Back wave layer
    ctx.fillStyle = 'rgba(8, 120, 150, 0.46)';
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = 0; x <= WORLD_W; x += 22) {
      const wave = Math.sin(x * 0.024 - this.visualTime * 2.4) * 5;
      ctx.lineTo(x, wl - 4 + wave);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fill();

    // Glowing Safe Buoy Vertical Beacon Columns
    for (const z of this.level.safeZones) {
      const pulse = 0.24 + Math.sin(this.visualTime * 3.2) * 0.08;
      const col = ctx.createLinearGradient(0, wl - 110, 0, WORLD_H);
      col.addColorStop(0, 'rgba(45, 212, 191, 0)');
      col.addColorStop(0.5, `rgba(45, 212, 191, ${pulse})`);
      col.addColorStop(1, 'rgba(16, 185, 129, 0.62)');
      ctx.fillStyle = col;
      ctx.fillRect(z.x, wl - 110, z.width, WORLD_H - wl + 110);
    }

    // Main luminous ocean wave sheet
    const grad = ctx.createLinearGradient(0, wl - 10, 0, WORLD_H);
    grad.addColorStop(0, pal.oceanTop);
    grad.addColorStop(1, pal.oceanBottom);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, WORLD_H);
    for (let x = 0; x <= WORLD_W; x += 22) {
      const wave = Math.sin(x * 0.032 + this.visualTime * 3.6) * 4.5;
      ctx.lineTo(x, wl + wave);
    }
    ctx.lineTo(WORLD_W, WORLD_H);
    ctx.closePath();
    ctx.fill();

    // Shimmering foam crest
    ctx.strokeStyle = 'rgba(224, 252, 255, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 22) {
      const wave = Math.sin(x * 0.032 + this.visualTime * 3.6) * 4.5;
      if (x === 0) ctx.moveTo(x, wl + wave);
      else ctx.lineTo(x, wl + wave);
    }
    ctx.stroke();

    // Vivid colorful swaying underwater kelp, coral branches & anemones!
    ctx.save();
    for (let i = 0; i < 14; i++) {
      const kx = 32 + i * 74;
      const kh = 26 + (i % 3) * 14;
      const sway = Math.sin(this.visualTime * 2.2 + i * 0.9) * 8;
      if (i % 3 === 0) {
        // Coral fan cluster
        ctx.strokeStyle =
          this.level.biome === 'arctic'
            ? 'rgba(192, 132, 252, 0.45)'
            : this.level.biome === 'canyon'
              ? 'rgba(251, 146, 60, 0.48)'
              : 'rgba(251, 113, 133, 0.5)';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        for (let b = -1; b <= 1; b++) {
          ctx.beginPath();
          ctx.moveTo(kx, WORLD_H + 2);
          ctx.quadraticCurveTo(kx + b * 8, WORLD_H - kh * 0.45, kx + b * 14 + sway * 0.3, WORLD_H - kh * 0.72);
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle =
          this.level.biome === 'arctic'
            ? 'rgba(103, 232, 249, 0.36)'
            : this.level.biome === 'canyon'
              ? 'rgba(250, 204, 21, 0.32)'
              : 'rgba(52, 211, 153, 0.42)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(kx, WORLD_H + 4);
        ctx.quadraticCurveTo(kx + sway, WORLD_H - kh * 0.5, kx - sway * 0.4, WORLD_H - kh);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Underwater moving caustic streaks
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 24; i++) {
      const cx = ((i * 68 + this.elapsed * 26) % (WORLD_W + 60)) - 30;
      const cy = wl + 16 + (i % 3) * 14;
      ctx.fillStyle = 'rgba(165, 243, 252, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 18 + Math.sin(this.elapsed * 4 + i) * 6, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Safe Zone Markers & 3D Flashing Buoys
    for (const z of this.level.safeZones) {
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(z.x, wl + 2);
      ctx.lineTo(z.x + z.width, wl + 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(240, 253, 250, 0.96)';
      ctx.font = '800 13px "Bricolage Grotesque", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SAFE ZONE', z.x + z.width / 2, wl + 33);

      for (const bx of [z.x, z.x + z.width]) {
        const bob = Math.sin(this.elapsed * 3.6 + bx) * 3.5;
        ctx.save();
        ctx.translate(bx, wl + bob);
        // Flashing beacon glow
        const blink = (Math.sin(this.elapsed * 6 + bx) + 1) * 0.5;
        const lg = ctx.createRadialGradient(0, -23, 1, 0, -23, 16);
        lg.addColorStop(0, `rgba(254, 240, 138, ${0.55 + blink * 0.45})`);
        lg.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, -23, 16, 0, Math.PI * 2);
        ctx.fill();

        const bGrad = ctx.createLinearGradient(-11, -18, 11, 6);
        bGrad.addColorStop(0, '#f87171');
        bGrad.addColorStop(0.5, '#ef4444');
        bGrad.addColorStop(1, '#991b1b');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.moveTo(-11, 6);
        ctx.lineTo(-5, -20);
        ctx.lineTo(5, -20);
        ctx.lineTo(11, 6);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-7.5, -10, 15, 6);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(0, -23, 3.8, 0, Math.PI * 2);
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
        const bg = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14);
        bg.addColorStop(0, '#64748b');
        bg.addColorStop(0.5, '#1e293b');
        bg.addColorStop(1, '#020617');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(6, -13, 5.5 + Math.random() * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(6, -13, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'harpoon') {
        // PG Bubble Dart: glowing cyan bubble wand tip!
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(16, 0, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(14, -2.5, 2.5, 0, Math.PI * 2);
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
        ctx.lineWidth = 5 * alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.28 - alpha * 0.65), 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'text' && p.text) {
        ctx.font = '800 16px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(2, 16, 24, 0.8)';
        ctx.fillText(p.text, p.x + 1.5, p.y + 1.5);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
      } else if (p.kind === 'debris' || p.kind === 'ice') {
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 8);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size);
        ctx.restore();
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

    // Show crisp area-of-effect radius ring for blast/plant/freeze/vortex/sponge/lantern/prism tools
    const radiusMap: Partial<Record<ToolId, number>> = {
      bomb: 54,
      plant: 36,
      freeze: 60,
      vortex: 64,
      magnet: 90,
      prism: 135,
      sponge: 42,
      lantern: 120,
    };
    const aoe = radiusMap[this.selectedTool];
    if (aoe) {
      ctx.fillStyle = `${meta.accent}22`;
      ctx.strokeStyle = `${meta.accent}cc`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(this.aim.curX, this.aim.curY, aoe, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }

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
    ctx.arc(this.aim.startX, this.aim.startY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.aim.curX, this.aim.curY, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private buildHudSnapshot(): HudSnapshot {
    const aliveFish = this.fish.filter((f) => f.alive && !f.saved).length;
    let stars = 0;
    if (this.savedFish >= this.effectiveQuota) stars = 1;
    if (this.savedFish >= this.level.star2) stars = 2;
    if (this.savedFish >= this.level.star3) stars = 3;

    const toolCosts = {} as Record<ToolId, number>;
    for (const id of TOOL_ORDER) {
      toolCosts[id] = getEscalatingToolCost(TOOL_META[id].coinCost, this.toolBuyCounts[id] ?? 0);
    }

    return {
      levelId: this.level.id,
      levelName: this.level.name,
      biome: this.level.biome,
      mode: this.mode,
      difficulty: this.difficulty,
      totalFish: this.level.totalFish,
      spawnedFish: this.spawnedFish,
      aliveFish,
      savedFish: this.savedFish,
      lostFish: this.lostFish,
      quota: this.effectiveQuota,
      coinsEarned: this.coinsEarned,
      totalCoins: this.totalCoinsBank + this.coinsEarned,
      score: this.score,
      combo: this.combo,
      elapsed: this.elapsed,
      speed: this.speed,
      tools: { ...this.tools },
      toolBuyCounts: { ...this.toolBuyCounts },
      toolCosts,
      visibleTools: [...this.visibleTools],
      selectedTool: this.selectedTool,
      outcome: this.outcome,
      stars,
      hint: this.level.hint,
      showHint: this.showHint && this.elapsed < 6,
      previewRemaining: this.previewRemaining,
      rushStarted: this.rushStarted,
      survivalWave: this.survivalWave,
      waterCount: this.drops.length,
    };
  }

  private emitHud() {
    if (!this.level) return;
    this.onHudUpdate(this.buildHudSnapshot());
  }
}
