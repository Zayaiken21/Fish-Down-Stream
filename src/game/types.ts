export type BiomeId =
  | 'tropical'
  | 'canyon'
  | 'arctic'
  | 'volcano'
  | 'jungle'
  | 'coral'
  | 'sakura'
  | 'aurora'
  | 'meadow'
  | 'pearl'
  | 'cenote'
  | 'abyssal_canyon'
  | 'amber_grotto'
  | 'opal_trench';

export type DifficultyMode = 'normal' | 'hard' | 'extreme';

export const DIFFICULTY_META: Record<
  DifficultyMode,
  {
    label: string;
    shortDesc: string;
    enemySpeedMult: number;
    drySpeedMult: number;
    quotaAddRatio: number;
    coinMult: number;
    accent: string;
  }
> = {
  normal: {
    label: 'Normal',
    shortDesc: 'Balanced stream flow',
    enemySpeedMult: 1.0,
    drySpeedMult: 1.0,
    quotaAddRatio: 0,
    coinMult: 1.0,
    accent: '#22d3ee',
  },
  hard: {
    label: 'Hard',
    shortDesc: 'Faster critters & tighter quota (+50% coins)',
    enemySpeedMult: 1.32,
    drySpeedMult: 1.28,
    quotaAddRatio: 0.14,
    coinMult: 1.5,
    accent: '#fb923c',
  },
  extreme: {
    label: 'Extreme',
    shortDesc: 'Pro rapids, fierce pace (2× coins)',
    enemySpeedMult: 1.62,
    drySpeedMult: 1.5,
    quotaAddRatio: 0.24,
    coinMult: 2.0,
    accent: '#f472b6',
  },
};

export type GameMode = 'adventure' | 'freeplay' | 'survival';

export type GameScreen =
  | 'TITLE_MENU'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'ROUND_SUMMARY'
  | 'MULTIPLAYER';

export type ToolId =
  | 'bomb'
  | 'plant'
  | 'harpoon'
  | 'fan'
  | 'freeze'
  | 'vortex'
  | 'net'
  | 'bubble'
  | 'magnet'
  | 'geyser'
  | 'prism'
  | 'sponge'
  | 'lantern'
  | 'bridge';

export const TOOL_META: Record<
  ToolId,
  {
    name: string;
    shortDesc: string;
    coinCost: number;
    unlockCost: number;
    packQty: number;
    packCost: number;
    hotkey: string;
    accent: string;
    radius: number;
    draggable: boolean;
    biomeHint: string;
  }
> = {
  bomb: {
    name: 'Bomb',
    shortDesc: 'Blast dirt, plants, ice & ledges',
    coinCost: 20,
    unlockCost: 0,
    packQty: 3,
    packCost: 45,
    hotkey: '1',
    accent: '#f97316',
    radius: 52,
    draggable: false,
    biomeHint: 'All Biomes',
  },
  plant: {
    name: 'Plant',
    shortDesc: 'Draw a living dam or ramp',
    coinCost: 15,
    unlockCost: 0,
    packQty: 3,
    packCost: 35,
    hotkey: '2',
    accent: '#10b981',
    radius: 16,
    draggable: true,
    biomeHint: 'Lagoon & Meadow',
  },
  harpoon: {
    name: 'Bubble Dart',
    shortDesc: 'Float hazards safely away in bubbles',
    coinCost: 18,
    unlockCost: 0,
    packQty: 3,
    packCost: 40,
    hotkey: '3',
    accent: '#38bdf8',
    radius: 38,
    draggable: false,
    biomeHint: 'All Biomes',
  },
  fan: {
    name: 'Fan',
    shortDesc: 'Blow fish, water, clouds & switches',
    coinCost: 25,
    unlockCost: 0,
    packQty: 2,
    packCost: 45,
    hotkey: '4',
    accent: '#7dd3fc',
    radius: 120,
    draggable: true,
    biomeHint: 'Canyon & Sky',
  },
  freeze: {
    name: 'Freeze',
    shortDesc: 'Freeze water & warm pools into bridges',
    coinCost: 22,
    unlockCost: 0,
    packQty: 2,
    packCost: 40,
    hotkey: '5',
    accent: '#67e8f9',
    radius: 46,
    draggable: false,
    biomeHint: 'Glacier & Springs',
  },
  vortex: {
    name: 'Vortex',
    shortDesc: 'Swirl & launch fish upward',
    coinCost: 30,
    unlockCost: 0,
    packQty: 2,
    packCost: 52,
    hotkey: '6',
    accent: '#a78bfa',
    radius: 95,
    draggable: true,
    biomeHint: 'Fjord & Reef',
  },
  net: {
    name: 'Net',
    shortDesc: 'Stretch a bouncy rescue hammock',
    coinCost: 20,
    unlockCost: 0,
    packQty: 2,
    packCost: 38,
    hotkey: '7',
    accent: '#fbbf24',
    radius: 14,
    draggable: true,
    biomeHint: 'Lagoon & Sakura',
  },
  bubble: {
    name: 'Pearl Shield',
    shortDesc: 'Wrap nearby fish in bouncy safe bubbles',
    coinCost: 24,
    unlockCost: 60,
    packQty: 2,
    packCost: 46,
    hotkey: '8',
    accent: '#f9a8d4',
    radius: 82,
    draggable: false,
    biomeHint: 'Sakura & Pearl',
  },
  magnet: {
    name: 'Coral Magnet',
    shortDesc: 'Pull stray fish & coins into one stream',
    coinCost: 26,
    unlockCost: 85,
    packQty: 2,
    packCost: 50,
    hotkey: '9',
    accent: '#34d399',
    radius: 145,
    draggable: false,
    biomeHint: 'Pearl & Jungle',
  },
  geyser: {
    name: 'Bubble Jet',
    shortDesc: 'Place a rising bubble column lift',
    coinCost: 28,
    unlockCost: 110,
    packQty: 2,
    packCost: 54,
    hotkey: '0',
    accent: '#22d3ee',
    radius: 68,
    draggable: false,
    biomeHint: 'Sky & Springs',
  },
  prism: {
    name: 'Sun Prism',
    shortDesc: 'Rainbow wave calms clouds, pools & critters',
    coinCost: 30,
    unlockCost: 140,
    packQty: 1,
    packCost: 55,
    hotkey: '-',
    accent: '#fde047',
    radius: 135,
    draggable: false,
    biomeHint: 'Aurora & Sakura',
  },
  sponge: {
    name: 'Reef Sponge',
    shortDesc: 'Bouncy golden pad launches fish over caves',
    coinCost: 22,
    unlockCost: 75,
    packQty: 2,
    packCost: 42,
    hotkey: '=',
    accent: '#fbbf24',
    radius: 42,
    draggable: false,
    biomeHint: 'Cenote & Canyon',
  },
  lantern: {
    name: 'Sea Lantern',
    shortDesc: 'Warm glow calms cave critters & boosts speed',
    coinCost: 25,
    unlockCost: 95,
    packQty: 2,
    packCost: 48,
    hotkey: '[',
    accent: '#fde68a',
    radius: 120,
    draggable: false,
    biomeHint: 'Grotto & Opal',
  },
  bridge: {
    name: 'Crystal Slide',
    shortDesc: 'Draw a slick prism chute across canyon gaps',
    coinCost: 26,
    unlockCost: 120,
    packQty: 2,
    packCost: 50,
    hotkey: ']',
    accent: '#67e8f9',
    radius: 18,
    draggable: true,
    biomeHint: 'Cobalt & Opal',
  },
};

export const TOOL_ORDER: ToolId[] = [
  'bomb',
  'plant',
  'harpoon',
  'fan',
  'freeze',
  'vortex',
  'net',
  'bubble',
  'magnet',
  'geyser',
  'prism',
  'sponge',
  'lantern',
  'bridge',
];

export const DEFAULT_UNLOCKED_TOOLS: ToolId[] = [
  'bomb',
  'plant',
  'harpoon',
  'fan',
  'freeze',
  'vortex',
  'net',
];

// Curated biome-specific tool rotation so each world feels fresh & uncluttered
export const BIOME_LOADOUTS: Record<BiomeId, ToolId[]> = {
  tropical: ['bomb', 'plant', 'harpoon', 'net', 'bubble', 'geyser'],
  canyon: ['bomb', 'fan', 'plant', 'harpoon', 'geyser', 'net'],
  arctic: ['freeze', 'bomb', 'vortex', 'net', 'prism', 'bubble'],
  volcano: ['freeze', 'bomb', 'geyser', 'fan', 'prism', 'harpoon'],
  jungle: ['plant', 'harpoon', 'magnet', 'vortex', 'fan', 'bomb'],
  coral: ['vortex', 'bubble', 'magnet', 'freeze', 'harpoon', 'prism'],
  sakura: ['bubble', 'net', 'prism', 'plant', 'fan', 'harpoon'],
  aurora: ['prism', 'freeze', 'vortex', 'bubble', 'geyser', 'harpoon'],
  meadow: ['geyser', 'fan', 'net', 'plant', 'magnet', 'bomb'],
  pearl: ['magnet', 'bubble', 'vortex', 'prism', 'freeze', 'net'],
  cenote: ['sponge', 'lantern', 'bridge', 'bomb', 'bubble', 'harpoon'],
  abyssal_canyon: ['bridge', 'geyser', 'sponge', 'harpoon', 'vortex', 'magnet'],
  amber_grotto: ['lantern', 'sponge', 'freeze', 'prism', 'bomb', 'net'],
  opal_trench: ['lantern', 'bridge', 'prism', 'bubble', 'magnet', 'harpoon'],
};

export const SLOT_UNLOCK_COSTS: Record<number, number> = {
  4: 100,
  5: 220,
  6: 380,
};

export const MAX_TOOL_SLOTS = 6;

export function getEscalatingToolCost(baseCost: number, buysThisMap: number): number {
  return Math.round(baseCost * Math.pow(1.45, Math.max(0, buysThisMap)));
}

// Terrain grid cell material IDs
export const MAT_EMPTY = 0;
export const MAT_ROCK = 1; // Indestructible bedrock
export const MAT_DIRT = 2; // Destructible earth / sandstone / snowpack
export const MAT_PLANT = 3; // Player-sprouted living barrier (destructible)
export const MAT_ICE = 4; // Frozen water / ice block (destructible)
export const MAT_GATE = 5; // Switch-controlled solid barrier
export const MAT_CRYSTAL = 6; // Iridescent cave crystal wall (indestructible)

export interface WaterDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
}

export type FishSpecies = 'clown' | 'tang' | 'gold' | 'puffer';

export interface Fish {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  species: FishSpecies;
  golden: boolean;
  dryTime: number;
  maxDryTime: number;
  airTime: number;
  inWater: boolean;
  facing: number; // 1 right, -1 left
  wagPhase: number;
  alive: boolean;
  saved: boolean;
  size: number;
  shieldTimer?: number;
}

export interface SpawnerDef {
  x: number;
  y: number;
  fishCount: number;
  waterRate: number; // drops per second
  fishRate: number; // fish per second
  spreadX: number;
  initialBurst?: boolean;
}

export interface SafeZoneDef {
  x: number; // left
  width: number;
}

export interface HazardDef {
  id: string;
  type: 'shark' | 'piranha' | 'seagull' | 'bug' | 'crab' | 'urchin' | 'jelly' | 'eel';
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  dormant?: boolean; // coral nippers wake when water touches them
}

export interface ActiveHazard extends HazardDef {
  vx: number;
  vy: number;
  facing: number;
  phase: number;
  alive: boolean;
  stunTimer: number;
  awake: boolean;
  swoopTarget?: { x: number; y: number } | null;
  jawOpen: number;
  groundAngle?: number;
  bubbleFloatTimer?: number;
  baseY?: number;
}

export interface BoulderDef {
  id: string;
  x: number;
  y: number;
  radius: number;
}

export interface ActiveBoulder extends BoulderDef {
  vx: number;
  vy: number;
  angle: number;
  resting: boolean;
}

export interface CloudDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  stormy: boolean; // lightning / blocks stream
}

export interface ActiveCloud extends CloudDef {
  hp: number;
  vx: number;
  phase: number;
  zapTimer: number;
}

export interface GeyserDef {
  x: number;
  y: number;
  width: number;
  height: number;
  strength: number;
  cyclePeriod: number; // seconds, 0 = always on
  phaseOffset?: number;
}

export interface SwitchDef {
  id: string;
  type: 'water' | 'wind';
  x: number;
  y: number;
  gateRect: { x: number; y: number; w: number; h: number };
  threshold: number;
}

export interface ActiveSwitch extends SwitchDef {
  progress: number;
  activated: boolean;
  angle: number;
}

export interface CoinDef {
  id: string;
  x: number;
  y: number;
}

export interface ActiveCoin extends CoinDef {
  collected: boolean;
  phase: number;
}

export interface PlacedFan {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  range: number;
  strength: number;
  phase: number;
  life: number;
}

export interface PlacedVortex {
  id: number;
  x: number;
  y: number;
  radius: number;
  launchX: number;
  launchY: number;
  phase: number;
  life: number;
}

export interface PlacedNet {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bouncePhase: number;
}

export interface PlacedMagnet {
  id: number;
  x: number;
  y: number;
  radius: number;
  phase: number;
  life: number;
}

export interface PlacedGeyser {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  strength: number;
  phase: number;
  life: number;
}

export interface PlacedSponge {
  id: number;
  x: number;
  y: number;
  radius: number;
  squish: number;
  life: number;
}

export interface PlacedLantern {
  id: number;
  x: number;
  y: number;
  radius: number;
  phase: number;
  life: number;
}

export interface PlacedBridge {
  id: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  shimmer: number;
}

export interface BumperDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  power?: number;
  color?: string;
}

export interface ActiveBumper extends BumperDef {
  pulse: number;
  openPhase: number;
}

export interface EddyDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  strength: number; // positive = clockwise swirl, negative = counter
  ejectX?: number;
  ejectY?: number;
}

export interface Projectile {
  id: number;
  type: 'bomb' | 'harpoon' | 'freeze';
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  life: number;
  angle: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'spark' | 'bubble' | 'debris' | 'ring' | 'splash' | 'leaf' | 'ice' | 'text';
  text?: string;
}

export type TerrainShape =
  | {
      kind: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      mat: typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE | typeof MAT_CRYSTAL;
      rounded?: boolean;
    }
  | {
      kind: 'poly';
      points: Array<[number, number]>;
      mat: typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE | typeof MAT_CRYSTAL;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      mat: typeof MAT_EMPTY | typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE | typeof MAT_CRYSTAL;
    }
  | {
      kind: 'capsule';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      r: number;
      mat: typeof MAT_EMPTY | typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE | typeof MAT_CRYSTAL;
    };

export interface CurrentDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
}

export interface TeleporterDef {
  id: string;
  inX: number;
  inY: number;
  outX: number;
  outY: number;
  radius: number;
  color: string;
}

export interface LavaPoolDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ActiveLavaPool extends LavaPoolDef {
  frozen: boolean;
  phase: number;
}

export interface LevelDef {
  id: number;
  name: string;
  biome: BiomeId;
  subtitle: string;
  hint: string;
  totalFish: number;
  quota: number;
  star2: number;
  star3: number;
  timeBonusSec: number;
  waterLineY: number;
  spawners: SpawnerDef[];
  safeZones: SafeZoneDef[];
  terrain: TerrainShape[];
  hazards: HazardDef[];
  boulders: BoulderDef[];
  clouds: CloudDef[];
  geysers: GeyserDef[];
  switches: SwitchDef[];
  coins: CoinDef[];
  currents?: CurrentDef[];
  teleporters?: TeleporterDef[];
  lavaPools?: LavaPoolDef[];
  bumpers?: BumperDef[];
  eddies?: EddyDef[];
  tools: Partial<Record<ToolId, number>>;
}

export interface HudSnapshot {
  levelId: number;
  levelName: string;
  biome: BiomeId;
  mode: GameMode;
  difficulty: DifficultyMode;
  totalFish: number;
  spawnedFish: number;
  aliveFish: number;
  savedFish: number;
  lostFish: number;
  quota: number;
  coinsEarned: number;
  totalCoins: number;
  score: number;
  combo: number;
  elapsed: number;
  speed: 1 | 2;
  tools: Record<ToolId, number>;
  toolBuyCounts: Record<ToolId, number>;
  toolCosts: Record<ToolId, number>;
  visibleTools: ToolId[];
  selectedTool: ToolId;
  outcome: 'playing' | 'won' | 'lost';
  stars: number;
  hint: string;
  showHint: boolean;
  previewRemaining: number;
  rushStarted: boolean;
  survivalWave: number;
  waterCount: number;
}

export interface RoundProgress {
  bestSaved: number;
  stars: number;
  bestScore: number;
  unlocked: boolean;
}

export interface SaveData {
  coins: number;
  rounds: Record<number, RoundProgress>;
  survivalBestSaved: number;
  survivalBestWave: number;
  muted: boolean;
  freePlayUnlocked: boolean;
  survivalUnlocked: boolean;
  difficulty: DifficultyMode;
  maxSlots: number;
  unlockedTools: ToolId[];
  equippedTools: ToolId[];
  reserveTools: Partial<Record<ToolId, number>>;
  autoBiomeLoadout: boolean;
}

// Host-authoritative multiplayer blueprint for future online play
export interface PlayerCommand {
  id: string;
  playerId: string;
  tick: number;
  tool: ToolId;
  x1: number;
  y1: number;
  x2?: number;
  y2?: number;
  timestamp: number;
}

export interface HostPlayerSlot {
  id: string;
  name: string;
  role: 'host' | 'guest';
  color: string;
  ready: boolean;
}

export interface HostRoomConfig {
  roomCode: string;
  mode: GameMode;
  selectedRoundId: number;
  hostName: string;
  maxPlayers: number;
  players: HostPlayerSlot[];
}

export type MatchMode = 'team' | 'versus';

export type LobbyStatus = 'waiting' | 'playing' | 'finished';

export type PeerLinkState = 'connecting' | 'direct' | 'reconnecting' | 'lost';

export interface LobbyDoc {
  roomCode: string;
  name: string;
  hostId: string;
  hostName: string;
  matchMode: MatchMode;
  roundId: number;
  status: LobbyStatus;
  maxPlayers: number;
  playerCount: number;
  isPublic: boolean;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface LobbyPlayerDoc {
  uid: string;
  lobbyId: string;
  name: string;
  color: string;
  role: 'host' | 'guest';
  team: 'gold' | 'cyan';
  ready: boolean;
  savedFish: number;
  score: number;
  outcome: 'playing' | 'won' | 'lost';
}

export interface PeerLinkInfo {
  uid: string;
  state: PeerLinkState;
  pingMs: number | null;
}

export interface RemoteCursor {
  uid: string;
  name: string;
  color: string;
  x: number;
  y: number;
  tool: ToolId;
  active: boolean;
  updatedAt: number;
}

export interface VersusPlayerStat {
  uid: string;
  name: string;
  color: string;
  savedFish: number;
  quota: number;
  lostFish: number;
  score: number;
  stars: number;
  outcome: 'playing' | 'won' | 'lost';
  pingMs: number | null;
}

export interface TeamHostSyncState {
  savedFish: number;
  lostFish: number;
  aliveFish: number;
  spawnedFish: number;
  score: number;
  coinsEarned: number;
  tools: Record<ToolId, number>;
  outcome: 'playing' | 'won' | 'lost';
  stars: number;
  elapsed: number;
  rushStarted?: boolean;
}

