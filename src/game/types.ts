export type BiomeId = 'tropical' | 'canyon' | 'arctic' | 'volcano' | 'jungle' | 'coral';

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
  | 'net';

export const TOOL_META: Record<
  ToolId,
  {
    name: string;
    shortDesc: string;
    coinCost: number;
    hotkey: string;
    accent: string;
    radius: number;
    draggable: boolean;
  }
> = {
  bomb: {
    name: 'Bomb',
    shortDesc: 'Blast rock, plants, ice & ledges',
    coinCost: 20,
    hotkey: '1',
    accent: '#f97316',
    radius: 52,
    draggable: false,
  },
  plant: {
    name: 'Plant',
    shortDesc: 'Draw a living dam or ramp',
    coinCost: 15,
    hotkey: '2',
    accent: '#10b981',
    radius: 16,
    draggable: true,
  },
  harpoon: {
    name: 'Harpoon',
    shortDesc: 'Neutralize sharks, piranhas & gulls',
    coinCost: 18,
    hotkey: '3',
    accent: '#ef4444',
    radius: 38,
    draggable: false,
  },
  fan: {
    name: 'Fan',
    shortDesc: 'Blow fish, water, clouds & switches',
    coinCost: 25,
    hotkey: '4',
    accent: '#38bdf8',
    radius: 120,
    draggable: true,
  },
  freeze: {
    name: 'Freeze',
    shortDesc: 'Freeze water into solid ice bridges',
    coinCost: 22,
    hotkey: '5',
    accent: '#67e8f9',
    radius: 46,
    draggable: false,
  },
  vortex: {
    name: 'Vortex',
    shortDesc: 'Swirl & launch fish upward',
    coinCost: 30,
    hotkey: '6',
    accent: '#a78bfa',
    radius: 95,
    draggable: true,
  },
  net: {
    name: 'Net',
    shortDesc: 'Stretch a bouncy rescue hammock',
    coinCost: 20,
    hotkey: '7',
    accent: '#fbbf24',
    radius: 14,
    draggable: true,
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
];

// Terrain grid cell material IDs
export const MAT_EMPTY = 0;
export const MAT_ROCK = 1; // Indestructible bedrock
export const MAT_DIRT = 2; // Destructible earth / sandstone / snowpack
export const MAT_PLANT = 3; // Player-sprouted living barrier (destructible)
export const MAT_ICE = 4; // Frozen water / ice block (destructible)
export const MAT_GATE = 5; // Switch-controlled solid barrier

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
  type: 'shark' | 'piranha' | 'seagull' | 'bug';
  x: number;
  y: number;
  minX: number;
  maxX: number;
  speed: number;
  dormant?: boolean; // piranhas wake when water touches them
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
      mat: typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE;
      rounded?: boolean;
    }
  | {
      kind: 'poly';
      points: Array<[number, number]>;
      mat: typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE;
    }
  | {
      kind: 'circle';
      cx: number;
      cy: number;
      r: number;
      mat: typeof MAT_EMPTY | typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE;
    }
  | {
      kind: 'capsule';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      r: number;
      mat: typeof MAT_EMPTY | typeof MAT_ROCK | typeof MAT_DIRT | typeof MAT_ICE;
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
  tools: Partial<Record<ToolId, number>>;
}

export interface HudSnapshot {
  levelId: number;
  levelName: string;
  biome: BiomeId;
  mode: GameMode;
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
  selectedTool: ToolId;
  outcome: 'playing' | 'won' | 'lost';
  stars: number;
  hint: string;
  showHint: boolean;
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
}

