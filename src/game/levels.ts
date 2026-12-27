import {
  MAT_CRYSTAL,
  MAT_DIRT,
  MAT_EMPTY,
  MAT_ICE,
  MAT_ROCK,
  type BiomeId,
  type LevelDef,
} from './types';

export const WORLD_W = 1000;
export const WORLD_H = 620;
export const WATER_LINE_Y = 562;

function coinArc(
  prefix: string,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
  startAngle = Math.PI,
  endAngle = 0
) {
  const coins = [];
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const a = startAngle + (endAngle - startAngle) * t;
    coins.push({
      id: `${prefix}-${i}`,
      x: Math.round(cx + Math.cos(a) * rx),
      y: Math.round(cy + Math.sin(a) * ry),
    });
  }
  return coins;
}

export const LEVELS: LevelDef[] = [
  // 01. FIRST SPLASH — Tropical Lagoon
  {
    id: 1,
    name: 'First Splash',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Tap the dirt dam with a Bomb to guide the school into the glowing buoys.',
    totalFish: 40,
    quota: 25,
    star2: 32,
    star3: 37,
    timeBonusSec: 45,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 500,
        y: 62,
        fishCount: 40,
        waterRate: 30,
        fishRate: 4.4,
        spreadX: 48,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 350, width: 300 }],
    terrain: [
      // Left & right framing cliffs
      { kind: 'poly', points: [[0, 120], [180, 175], [270, 290], [0, 310]], mat: MAT_ROCK },
      { kind: 'poly', points: [[1000, 120], [820, 175], [730, 290], [1000, 310]], mat: MAT_ROCK },
      // Central holding basin sides (indestructible)
      { kind: 'poly', points: [[255, 250], [438, 286], [438, 326], [255, 298]], mat: MAT_ROCK },
      { kind: 'poly', points: [[745, 250], [562, 286], [562, 326], [745, 298]], mat: MAT_ROCK },
      // Central destructible dirt dam plug
      { kind: 'rect', x: 432, y: 274, w: 136, h: 42, mat: MAT_DIRT, rounded: true },
      // Lower funnel ramps right into safe zone
      { kind: 'poly', points: [[170, 385], [370, 445], [370, 476], [140, 415]], mat: MAT_DIRT },
      { kind: 'poly', points: [[830, 385], [630, 445], [630, 476], [860, 415]], mat: MAT_DIRT },
      // Outer corner catchers
      { kind: 'capsule', x1: 0, y1: 420, x2: 180, y2: 470, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 1000, y1: 420, x2: 820, y2: 470, r: 16, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h1-s1', type: 'shark', x: 160, y: 582, minX: 40, maxX: 315, speed: 68 },
      { id: 'h1-s2', type: 'shark', x: 840, y: 582, minX: 685, maxX: 960, speed: 72 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c1a', 500, 360, 95, 25, 5, Math.PI, 0),
    ],
    tools: { bomb: 5, plant: 3 },
  },

  // 02. DAM BREAK — Tropical Lagoon
  {
    id: 2,
    name: 'Dam Break',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Draw a Plant wall to steer water right, or drop the boulder to plug the shark gap.',
    totalFish: 50,
    quota: 32,
    star2: 40,
    star3: 46,
    timeBonusSec: 55,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 235,
        y: 62,
        fishCount: 50,
        waterRate: 32,
        fishRate: 4.5,
        spreadX: 42,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 560, width: 280 }],
    terrain: [
      // Left upper chute
      { kind: 'poly', points: [[0, 120], [160, 165], [160, 290], [0, 290]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 120, y1: 235, x2: 405, y2: 300, r: 18, mat: MAT_ROCK },
      // Destructible earthen dam blocking the right ramp
      { kind: 'rect', x: 375, y: 205, w: 46, h: 105, mat: MAT_DIRT, rounded: true },
      // Boulder shelf above left shark chasm
      { kind: 'rect', x: 430, y: 222, w: 120, h: 20, mat: MAT_DIRT, rounded: true },
      // Long angled canyon floor pushing water to the right safe zone
      { kind: 'capsule', x1: 350, y1: 325, x2: 650, y2: 425, r: 18, mat: MAT_ROCK },
      // Right backstop wall guiding straight down into buoys
      { kind: 'capsule', x1: 880, y1: 240, x2: 830, y2: 430, r: 20, mat: MAT_ROCK },
      // Left blocker lip (destructible)
      { kind: 'rect', x: 255, y: 380, w: 135, h: 28, mat: MAT_DIRT, rounded: true },
      // Bottom guiding ridge
      { kind: 'poly', points: [[860, 420], [1000, 390], [1000, 560], [875, 560]], mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h2-s1', type: 'shark', x: 180, y: 582, minX: 40, maxX: 520, speed: 95 },
    ],
    boulders: [{ id: 'b2-1', x: 492, y: 194, radius: 24 }],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c2a', 540, 295, 110, 30, 5, Math.PI, 0),
    ],
    tools: { bomb: 5, plant: 5, harpoon: 2 },
  },

  // 03. GULL ALLEY — Tropical Lagoon (Staggered Floating Boomerang Wings)
  {
    id: 3,
    name: 'Gull Alley',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Use the Bubble Dart to safely float swooping gulls and coral nippers away!',
    totalFish: 55,
    quota: 35,
    star2: 44,
    star3: 50,
    timeBonusSec: 60,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 500,
        y: 58,
        fishCount: 55,
        waterRate: 34,
        fishRate: 4.5,
        spreadX: 55,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 360, width: 280 }],
    terrain: [
      // Asymmetric floating boomerang wings — open sky edges!
      { kind: 'capsule', x1: 115, y1: 215, x2: 430, y2: 265, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 885, y1: 255, x2: 575, y2: 300, r: 16, mat: MAT_ROCK },
      // Breakable mid-air sandbar plug bridging wings
      { kind: 'rect', x: 435, y: 260, w: 120, h: 30, mat: MAT_DIRT, rounded: true },
      // Twin floating pebble islets shaping lower wind chute
      { kind: 'circle', cx: 295, cy: 405, r: 28, mat: MAT_DIRT },
      { kind: 'circle', cx: 705, cy: 405, r: 28, mat: MAT_DIRT },
      // Sleek curved bottom scoop redirecting stray drops inward
      { kind: 'capsule', x1: 160, y1: 455, x2: 335, y2: 495, r: 14, mat: MAT_ROCK },
      { kind: 'capsule', x1: 840, y1: 455, x2: 665, y2: 495, r: 14, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h3-g1', type: 'seagull', x: 260, y: 155, minX: 120, maxX: 880, speed: 125 },
      { id: 'h3-g2', type: 'seagull', x: 740, y: 345, minX: 160, maxX: 840, speed: 140 },
      { id: 'h3-p1', type: 'piranha', x: 320, y: 325, minX: 170, maxX: 430, speed: 75, dormant: true },
      { id: 'h3-p2', type: 'piranha', x: 680, y: 215, minX: 540, maxX: 850, speed: 75, dormant: true },
      { id: 'h3-s1', type: 'shark', x: 185, y: 582, minX: 45, maxX: 330, speed: 75 },
      { id: 'h3-s2', type: 'shark', x: 815, y: 582, minX: 670, maxX: 955, speed: 75 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c3a', 320, 320, 45, 20, 3, Math.PI, 0),
      ...coinArc('c3b', 680, 320, 45, 20, 3, Math.PI, 0),
    ],
    tools: { bomb: 4, plant: 3, harpoon: 6 },
  },

  // 04. CATCH & BOUNCE — Tropical Lagoon (Right-to-Left Island Stepping Pads)
  {
    id: 4,
    name: 'Catch & Bounce',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Drag to stretch a Safety Net that bounces falling fish right-to-left across the island gap!',
    totalFish: 60,
    quota: 38,
    star2: 47,
    star3: 54,
    timeBonusSec: 60,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 805,
        y: 58,
        fishCount: 60,
        waterRate: 34,
        fishRate: 4.5,
        spreadX: 38,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 75, width: 265 }],
    terrain: [
      // Right-side launch pad with curved lip
      { kind: 'capsule', x1: 910, y1: 185, x2: 715, y2: 235, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 695, y: 180, w: 36, h: 48, mat: MAT_DIRT, rounded: true },
      // Mid-air angled bounce drum island
      { kind: 'capsule', x1: 560, y1: 285, x2: 410, y2: 335, r: 17, mat: MAT_ROCK },
      // Lower left landing pad guiding straight into buoys
      { kind: 'capsule', x1: 375, y1: 395, x2: 215, y2: 438, r: 17, mat: MAT_ROCK },
      { kind: 'rect', x: 255, y: 350, w: 38, h: 66, mat: MAT_DIRT, rounded: true },
      // Small reef kicker under right gap
      { kind: 'circle', cx: 655, cy: 415, r: 28, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h4-s1', type: 'shark', x: 690, y: 582, minX: 380, maxX: 950, speed: 105 },
      { id: 'h4-g1', type: 'seagull', x: 470, y: 170, minX: 180, maxX: 675, speed: 135 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c4a', 560, 210, 95, 50, 5, Math.PI * 0.9, Math.PI * 0.1),
    ],
    tools: { net: 4, bomb: 4, plant: 3, harpoon: 4 },
  },

  // 05. TRADEWIND PASS — Geyser Canyon (Center-Drop Switchback Chimney)
  {
    id: 5,
    name: 'Tradewind Pass',
    biome: 'canyon',
    subtitle: 'Geyser Canyon',
    hint: 'Aim a Fan left to clear the storm cloud and spin the canyon wind switch open!',
    totalFish: 65,
    quota: 42,
    star2: 52,
    star3: 59,
    timeBonusSec: 65,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 735,
        y: 62,
        fishCount: 65,
        waterRate: 35,
        fishRate: 4.5,
        spreadX: 40,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 115, width: 280 }],
    terrain: [
      // Central sandstone hanging chimney pillar
      { kind: 'rect', x: 485, y: 165, w: 38, h: 165, mat: MAT_ROCK, rounded: true },
      // Upper-right catchment cup feeding left across chimney gap
      { kind: 'capsule', x1: 865, y1: 235, x2: 615, y2: 295, r: 17, mat: MAT_ROCK },
      { kind: 'rect', x: 605, y: 242, w: 34, h: 52, mat: MAT_DIRT, rounded: true },
      // Mid-left sandstone switchback shelf
      { kind: 'capsule', x1: 425, y1: 355, x2: 235, y2: 410, r: 18, mat: MAT_ROCK },
      // Floating dirt arch on upper left
      { kind: 'rect', x: 120, y: 215, w: 155, h: 26, mat: MAT_DIRT, rounded: true },
      // Low canyon baffle under center
      { kind: 'capsule', x1: 465, y1: 435, x2: 660, y2: 475, r: 16, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h5-s1', type: 'shark', x: 675, y: 582, minX: 430, maxX: 950, speed: 105 },
      { id: 'h5-b1', type: 'bug', x: 350, y: 170, minX: 110, maxX: 445, speed: 110 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl5-1', x: 560, y: 225, radius: 42, stormy: true },
    ],
    geysers: [],
    switches: [
      {
        id: 'sw5-1',
        type: 'wind',
        x: 385,
        y: 265,
        gateRect: { x: 260, y: 310, w: 26, h: 98 },
        threshold: 2.2,
      },
    ],
    coins: [
      ...coinArc('c5a', 490, 220, 75, 25, 4, Math.PI, 0),
    ],
    tools: { fan: 4, bomb: 4, plant: 3, harpoon: 3, net: 2 },
  },

  // 06. TWIN GEYSERS — Geyser Canyon
  {
    id: 6,
    name: 'Twin Geysers',
    biome: 'canyon',
    subtitle: 'Geyser Canyon',
    hint: 'Geysers blast fish skyward! Blast the canyon seals and guide them across the ridges.',
    totalFish: 70,
    quota: 45,
    star2: 56,
    star3: 64,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 165,
        y: 60,
        fishCount: 70,
        waterRate: 36,
        fishRate: 4.5,
        spreadX: 38,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 705, width: 235 }],
    terrain: [
      // Left bowl above geyser 1
      { kind: 'poly', points: [[0, 120], [85, 160], [85, 440], [0, 440]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 65, y1: 425, x2: 335, y2: 430, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 335, y1: 430, x2: 350, y2: 290, r: 16, mat: MAT_DIRT },
      // Center sandstone terrace feeding geyser 2
      { kind: 'capsule', x1: 375, y1: 315, x2: 545, y2: 420, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 525, y1: 420, x2: 635, y2: 420, r: 18, mat: MAT_ROCK },
      // Upper guide lip directing geyser 2 fish right into the buoys
      { kind: 'capsule', x1: 650, y1: 190, x2: 865, y2: 270, r: 18, mat: MAT_ROCK },
      // Far right wall
      { kind: 'rect', x: 945, y: 120, w: 55, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h6-p1', type: 'piranha', x: 455, y: 290, minX: 385, maxX: 525, speed: 78, dormant: true },
      { id: 'h6-b1', type: 'bug', x: 470, y: 160, minX: 250, maxX: 690, speed: 120 },
      { id: 'h6-s1', type: 'shark', x: 350, y: 582, minX: 40, maxX: 675, speed: 112 },
    ],
    boulders: [],
    clouds: [],
    geysers: [
      { x: 255, y: 412, width: 68, height: 225, strength: 680, cyclePeriod: 0 },
      { x: 580, y: 408, width: 68, height: 235, strength: 700, cyclePeriod: 0 },
    ],
    switches: [],
    coins: [
      ...coinArc('c6a', 260, 200, 35, 30, 3, Math.PI, 0),
      ...coinArc('c6b', 625, 215, 55, 25, 3, Math.PI, 0),
    ],
    tools: { bomb: 4, plant: 4, fan: 3, harpoon: 5, net: 2 },
  },

  // 07. BOULDER CASCADE — Geyser Canyon (Giant Inverted Pyramid Splitter)
  {
    id: 7,
    name: 'Boulder Cascade',
    biome: 'canyon',
    subtitle: 'Geyser Canyon',
    hint: 'Choose left, right, or split the school off the sandstone peak into BOTH safe zones!',
    totalFish: 75,
    quota: 48,
    star2: 60,
    star3: 69,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 500,
        y: 58,
        fishCount: 75,
        waterRate: 38,
        fishRate: 4.8,
        spreadX: 60,
        initialBurst: true,
      },
    ],
    safeZones: [
      { x: 75, width: 220 },
      { x: 705, width: 220 },
    ],
    terrain: [
      // Dramatic central steep sandstone triangle splitter
      { kind: 'poly', points: [[500, 175], [645, 365], [355, 365]], mat: MAT_ROCK },
      // Two floating dirt perches holding boulders cleanly
      { kind: 'rect', x: 185, y: 285, w: 130, h: 22, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 685, y: 285, w: 130, h: 22, mat: MAT_DIRT, rounded: true },
      // Lower inward rim lip preventing water overshoot
      { kind: 'capsule', x1: 60, y1: 350, x2: 145, y2: 455, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 940, y1: 350, x2: 855, y2: 455, r: 16, mat: MAT_ROCK },
      // Small lower diamond deflector above shark alley
      { kind: 'poly', points: [[500, 415], [565, 455], [500, 495], [435, 455]], mat: MAT_DIRT },
    ],
    hazards: [
      { id: 'h7-s1', type: 'shark', x: 500, y: 582, minX: 330, maxX: 670, speed: 120 },
      { id: 'h7-g1', type: 'seagull', x: 220, y: 140, minX: 90, maxX: 460, speed: 125 },
      { id: 'h7-b1', type: 'bug', x: 760, y: 140, minX: 540, maxX: 900, speed: 125 },
      { id: 'h7-p1', type: 'piranha', x: 245, y: 420, minX: 165, maxX: 380, speed: 75, dormant: true },
    ],
    boulders: [
      { id: 'b7-1', x: 250, y: 256, radius: 24 },
      { id: 'b7-2', x: 750, y: 256, radius: 24 },
    ],
    clouds: [
      { id: 'cl7-1', x: 690, y: 390, radius: 36, stormy: true },
    ],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c7a', 200, 355, 45, 20, 3, Math.PI, 0),
      ...coinArc('c7b', 800, 355, 45, 20, 3, Math.PI, 0),
    ],
    tools: { bomb: 5, plant: 4, harpoon: 5, fan: 3, net: 2 },
  },

  // 08. FROSTBITE CROSSING — Aurora Glacier (High Horizontal Frozen Aqueduct)
  {
    id: 8,
    name: 'Frostbite Crossing',
    biome: 'arctic',
    subtitle: 'Aurora Glacier',
    hint: 'Freeze the rush across the glacial aqueduct gap and blast the ice cork over the bay!',
    totalFish: 80,
    quota: 52,
    star2: 64,
    star3: 73,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 155,
        y: 62,
        fishCount: 80,
        waterRate: 38,
        fishRate: 4.8,
        spreadX: 40,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 465, width: 255 }],
    terrain: [
      // Sleek high horizontal glacial bridge with mid-air gap
      { kind: 'rect', x: 95, y: 215, w: 300, h: 28, mat: MAT_ICE, rounded: true },
      { kind: 'rect', x: 520, y: 215, w: 315, h: 28, mat: MAT_ICE, rounded: true },
      // Breakable snow cork at right aqueduct tip
      { kind: 'rect', x: 805, y: 170, w: 38, h: 68, mat: MAT_DIRT, rounded: true },
      // Twin slanted icicle sails deflecting dropped fish toward center buoys
      { kind: 'poly', points: [[225, 365], [375, 415], [355, 445], [205, 395]], mat: MAT_ICE },
      { kind: 'poly', points: [[885, 325], [715, 425], [695, 395], [865, 295]], mat: MAT_ICE },
      // Small floating frost gem
      { kind: 'circle', cx: 455, cy: 335, r: 22, mat: MAT_CRYSTAL },
    ],
    hazards: [
      { id: 'h8-s1', type: 'shark', x: 225, y: 582, minX: 45, maxX: 425, speed: 122 },
      { id: 'h8-g1', type: 'seagull', x: 580, y: 135, minX: 250, maxX: 880, speed: 140 },
      { id: 'h8-p1', type: 'piranha', x: 580, y: 315, minX: 495, maxX: 745, speed: 80, dormant: true },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c8a', 455, 175, 70, 26, 5, Math.PI, 0),
    ],
    tools: { freeze: 5, bomb: 4, plant: 3, net: 3, harpoon: 4 },
  },

  // 09. WHIRLPOOL VAULT — Aurora Glacier
  {
    id: 9,
    name: 'Whirlpool Vault',
    biome: 'arctic',
    subtitle: 'Aurora Glacier',
    hint: 'Drag a Vortex inside the icy vault to sling water and fish up over the ledge!',
    totalFish: 85,
    quota: 55,
    star2: 68,
    star3: 77,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 340,
        y: 58,
        fishCount: 85,
        waterRate: 40,
        fishRate: 5.0,
        spreadX: 48,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 690, width: 235 }],
    terrain: [
      // Suspended spiral glacier bowl curving around the icy vortex (no bulky side walls)
      { kind: 'capsule', x1: 185, y1: 175, x2: 205, y2: 395, r: 16, mat: MAT_ICE },
      { kind: 'capsule', x1: 205, y1: 395, x2: 470, y2: 445, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 470, y1: 445, x2: 530, y2: 295, r: 17, mat: MAT_ROCK },
      { kind: 'capsule', x1: 540, y1: 295, x2: 815, y2: 355, r: 16, mat: MAT_ICE },
      { kind: 'rect', x: 655, y: 245, w: 36, h: 72, mat: MAT_ICE, rounded: true },
    ],
    hazards: [
      { id: 'h9-s1', type: 'shark', x: 350, y: 582, minX: 40, maxX: 655, speed: 125 },
      { id: 'h9-g1', type: 'seagull', x: 640, y: 145, minX: 280, maxX: 880, speed: 148 },
      { id: 'h9-p1', type: 'piranha', x: 345, y: 360, minX: 240, maxX: 475, speed: 85, dormant: true },
    ],
    boulders: [],
    clouds: [
      { id: 'cl9-1', x: 750, y: 220, radius: 40, stormy: true },
    ],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c9a', 525, 200, 65, 32, 5, Math.PI, 0),
    ],
    tools: { vortex: 4, bomb: 4, plant: 3, fan: 3, freeze: 2, harpoon: 5, net: 2 },
  },

  // 10. CYCLONE FINALE — Aurora Glacier (Full 100 Fish!)
  {
    id: 10,
    name: 'Cyclone Finale',
    biome: 'arctic',
    subtitle: 'Aurora Glacier',
    hint: 'Dual sky bubbles pour all 100 fish! Combine every tool to save the entire school.',
    totalFish: 100,
    quota: 65,
    star2: 80,
    star3: 92,
    timeBonusSec: 90,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 215,
        y: 58,
        fishCount: 50,
        waterRate: 24,
        fishRate: 3.1,
        spreadX: 40,
        initialBurst: true,
      },
      {
        x: 785,
        y: 58,
        fishCount: 50,
        waterRate: 24,
        fishRate: 3.1,
        spreadX: 40,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 360, width: 280 }],
    terrain: [
      // Left upper ice funnel
      { kind: 'poly', points: [[0, 120], [95, 160], [95, 290], [0, 290]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 80, y1: 270, x2: 345, y2: 340, r: 18, mat: MAT_ICE },
      // Right upper ice funnel
      { kind: 'poly', points: [[1000, 120], [905, 160], [905, 290], [1000, 290]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 920, y1: 270, x2: 655, y2: 340, r: 18, mat: MAT_ICE },
      // Central destructible dams guarding the final plunge
      { kind: 'rect', x: 325, y: 265, w: 38, h: 86, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 637, y: 265, w: 38, h: 86, mat: MAT_DIRT, rounded: true },
      // Lower rock catch ramps feeding straight into safe buoys
      { kind: 'capsule', x1: 165, y1: 425, x2: 365, y2: 465, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 835, y1: 425, x2: 635, y2: 465, r: 16, mat: MAT_ROCK },
      // Mid boulder bridge above center chute
      { kind: 'rect', x: 430, y: 235, w: 140, h: 20, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h10-s1', type: 'shark', x: 155, y: 582, minX: 35, maxX: 325, speed: 125 },
      { id: 'h10-s2', type: 'shark', x: 845, y: 582, minX: 675, maxX: 965, speed: 128 },
      { id: 'h10-g1', type: 'seagull', x: 320, y: 140, minX: 100, maxX: 900, speed: 150 },
      { id: 'h10-b1', type: 'bug', x: 680, y: 200, minX: 140, maxX: 860, speed: 138 },
      { id: 'h10-p1', type: 'piranha', x: 250, y: 380, minX: 165, maxX: 345, speed: 88, dormant: true },
      { id: 'h10-p2', type: 'piranha', x: 750, y: 380, minX: 655, maxX: 835, speed: 88, dormant: true },
    ],
    boulders: [
      { id: 'b10-1', x: 500, y: 205, radius: 24 },
    ],
    clouds: [
      { id: 'cl10-1', x: 270, y: 195, radius: 36, stormy: true },
      { id: 'cl10-2', x: 730, y: 195, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 500, y: 455, width: 62, height: 150, strength: 460, cyclePeriod: 4.5 },
    ],
    switches: [
      {
        id: 'sw10-1',
        type: 'water',
        x: 410,
        y: 350,
        gateRect: { x: 486, y: 300, w: 28, h: 90 },
        threshold: 6,
      },
    ],
    coins: [
      ...coinArc('c10a', 500, 310, 120, 45, 7, Math.PI, 0),
    ],
    tools: {
      bomb: 6,
      plant: 5,
      harpoon: 7,
      fan: 4,
      freeze: 4,
      vortex: 3,
      net: 3,
    },
  },

  // ==========================================================
  // CHAMPIONSHIP EXPANSION — 12 HARDER MAPS ACROSS 3 NEW BIOMES
  // ==========================================================

  // 11. GOLDEN SPILL — Amber Springs (Right-to-Left S-Curve Terrace Basin)
  {
    id: 11,
    name: 'Golden Spill',
    biome: 'volcano',
    subtitle: 'Amber Springs',
    hint: 'Cool the warm amber spring on the right terrace and ride the current left into the cove!',
    totalFish: 65,
    quota: 44,
    star2: 53,
    star3: 60,
    timeBonusSec: 65,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 765, y: 58, fishCount: 65, waterRate: 36, fishRate: 4.8, spreadX: 40, initialBurst: true },
    ],
    safeZones: [{ x: 95, width: 255 }],
    terrain: [
      // S-curve descending bowl on upper right
      { kind: 'capsule', x1: 885, y1: 185, x2: 615, y2: 245, r: 17, mat: MAT_ROCK },
      { kind: 'rect', x: 590, y: 195, w: 38, h: 58, mat: MAT_DIRT, rounded: true },
      // Mid flat obsidian shelf holding warm spring
      { kind: 'rect', x: 315, y: 335, w: 330, h: 28, mat: MAT_ROCK, rounded: true },
      // Left chute guiding straight into cove
      { kind: 'capsule', x1: 315, y1: 350, x2: 180, y2: 435, r: 16, mat: MAT_DIRT },
      // Floating amber stone lip above right cove
      { kind: 'circle', cx: 815, cy: 365, r: 30, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h11-s1', type: 'shark', x: 675, y: 582, minX: 405, maxX: 955, speed: 125 },
      { id: 'h11-p1', type: 'piranha', x: 470, y: 270, minX: 355, maxX: 575, speed: 95, dormant: true },
      { id: 'h11-g1', type: 'seagull', x: 380, y: 145, minX: 110, maxX: 660, speed: 155 },
    ],
    boulders: [],
    clouds: [{ id: 'cl11-1', x: 465, y: 190, radius: 40, stormy: true }],
    geysers: [{ x: 540, y: 500, width: 58, height: 150, strength: 520, cyclePeriod: 4 }],
    switches: [],
    lavaPools: [{ id: 'lava11-1', x: 365, y: 312, w: 230, h: 22 }],
    currents: [{ id: 'cur11-1', x: 115, y: 345, w: 155, h: 46, vx: -340, vy: 80 }],
    coins: coinArc('c11a', 475, 255, 130, 35, 6, Math.PI, 0),
    tools: { bomb: 5, plant: 4, freeze: 4, harpoon: 5, net: 3, fan: 2 },
  },

  // 12. TERRACE GAUNTLET — Amber Springs
  {
    id: 12,
    name: 'Terrace Gauntlet',
    biome: 'volcano',
    subtitle: 'Amber Springs',
    hint: 'Trip the water wheel to open the amber gate while riding the sunlit current!',
    totalFish: 70,
    quota: 48,
    star2: 58,
    star3: 65,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 185, y: 58, fishCount: 35, waterRate: 30, fishRate: 4.2, spreadX: 34, initialBurst: true },
      { x: 815, y: 58, fishCount: 35, waterRate: 30, fishRate: 4.2, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      { kind: 'capsule', x1: 20, y1: 180, x2: 340, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 980, y1: 180, x2: 660, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 320, y: 215, w: 42, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 638, y: 215, w: 42, h: 68, mat: MAT_DIRT, rounded: true },
      // Central boulder drop shelf
      { kind: 'rect', x: 445, y: 182, w: 110, h: 20, mat: MAT_DIRT, rounded: true },
      // Gate chamber floor
      { kind: 'capsule', x1: 200, y1: 380, x2: 475, y2: 412, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 800, y1: 380, x2: 525, y2: 412, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 42, y: 315, w: 56, h: 245, mat: MAT_ROCK },
      { kind: 'rect', x: 902, y: 315, w: 56, h: 245, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h12-s1', type: 'shark', x: 200, y: 582, minX: 108, maxX: 365, speed: 120 },
      { id: 'h12-s2', type: 'shark', x: 800, y: 582, minX: 635, maxX: 892, speed: 120 },
      { id: 'h12-p1', type: 'piranha', x: 320, y: 345, minX: 210, maxX: 430, speed: 95, dormant: true },
      { id: 'h12-p2', type: 'piranha', x: 680, y: 345, minX: 570, maxX: 790, speed: 95, dormant: true },
    ],
    boulders: [{ id: 'b12-1', x: 500, y: 152, radius: 24 }],
    clouds: [],
    geysers: [],
    switches: [
      {
        id: 'sw12-1',
        type: 'water',
        x: 360,
        y: 350,
        gateRect: { x: 486, y: 300, w: 28, h: 112 },
        threshold: 7,
      },
    ],
    currents: [
      { id: 'cur12-1', x: 220, y: 295, w: 165, h: 42, vx: 320, vy: 50 },
      { id: 'cur12-2', x: 615, y: 295, w: 165, h: 42, vx: -320, vy: 50 },
    ],
    lavaPools: [{ id: 'lava12-1', x: 110, y: 465, w: 130, h: 22 }],
    coins: coinArc('c12a', 500, 290, 140, 35, 6, Math.PI, 0),
    tools: { bomb: 6, plant: 4, harpoon: 5, freeze: 3, fan: 3, net: 2 },
  },

  // 13. SPRING CROSSFIRE — Amber Springs
  {
    id: 13,
    name: 'Spring Crossfire',
    biome: 'volcano',
    subtitle: 'Amber Springs',
    hint: 'Aim the Vortex through the sun portal to leap clean over the warm canyon!',
    totalFish: 72,
    quota: 50,
    star2: 60,
    star3: 68,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 145, y: 58, fishCount: 72, waterRate: 38, fishRate: 5.0, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 700, width: 220 }],
    terrain: [
      { kind: 'poly', points: [[0, 110], [110, 140], [260, 260], [0, 285]], mat: MAT_ROCK },
      { kind: 'rect', x: 220, y: 205, w: 42, h: 66, mat: MAT_DIRT, rounded: true },
      // Solid dividing volcanic spire
      { kind: 'poly', points: [[465, 110], [535, 110], [555, 560], [445, 560]], mat: MAT_ROCK },
      // Right landing shelf
      { kind: 'capsule', x1: 600, y1: 310, x2: 885, y2: 365, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 745, y: 270, w: 44, h: 86, mat: MAT_DIRT, rounded: true },
      { kind: 'poly', points: [[930, 145], [1000, 120], [1000, 560], [935, 560]], mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h13-s1', type: 'shark', x: 240, y: 582, minX: 40, maxX: 425, speed: 135 },
      { id: 'h13-g1', type: 'seagull', x: 320, y: 120, minX: 100, maxX: 440, speed: 155 },
      { id: 'h13-g2', type: 'seagull', x: 760, y: 165, minX: 575, maxX: 910, speed: 165 },
      { id: 'h13-b1', type: 'bug', x: 710, y: 250, minX: 605, maxX: 880, speed: 135 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl13-1', x: 320, y: 255, radius: 42, stormy: true },
      { id: 'cl13-2', x: 720, y: 225, radius: 40, stormy: true },
    ],
    geysers: [
      { x: 330, y: 500, width: 64, height: 165, strength: 560, cyclePeriod: 3.4 },
    ],
    switches: [],
    lavaPools: [
      { id: 'lava13-1', x: 160, y: 460, w: 230, h: 24 },
      { id: 'lava13-2', x: 605, y: 455, w: 95, h: 22 },
    ],
    teleporters: [
      { id: 'tp13-1', inX: 365, inY: 345, outX: 645, outY: 205, radius: 34, color: '#fb923c' },
    ],
    coins: coinArc('c13a', 710, 260, 120, 35, 6, Math.PI, 0),
    tools: { bomb: 5, fan: 4, vortex: 4, harpoon: 6, freeze: 4, plant: 4, net: 3 },
  },

  // 14. AMBER CROWN — Amber Springs Finale (Stepped Flat-Topped Ziggurat Mesa)
  {
    id: 14,
    name: 'Amber Crown',
    biome: 'volcano',
    subtitle: 'Amber Springs',
    hint: 'Freeze the mesa springs, drop both boulders, and spin open the ziggurat gate!',
    totalFish: 85,
    quota: 58,
    star2: 70,
    star3: 79,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 155, y: 56, fishCount: 43, waterRate: 30, fishRate: 4.5, spreadX: 36, initialBurst: true },
      { x: 845, y: 56, fishCount: 42, waterRate: 30, fishRate: 4.5, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      // Wide central stepped volcanic ziggurat mesa (no outer side walls!)
      { kind: 'rect', x: 340, y: 205, w: 320, h: 36, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 265, y: 295, w: 175, h: 30, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 560, y: 295, w: 175, h: 30, mat: MAT_DIRT, rounded: true },
      // Lower flanking volcanic terraces holding warm springs
      { kind: 'rect', x: 105, y: 410, w: 205, h: 28, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 690, y: 410, w: 205, h: 28, mat: MAT_ROCK, rounded: true },
      // Twin diagonal deflectors guiding cleanly under the mesa
      { kind: 'capsule', x1: 310, y1: 420, x2: 395, y2: 470, r: 14, mat: MAT_ROCK },
      { kind: 'capsule', x1: 690, y1: 420, x2: 605, y2: 470, r: 14, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h14-s1', type: 'shark', x: 185, y: 582, minX: 40, maxX: 350, speed: 145 },
      { id: 'h14-s2', type: 'shark', x: 815, y: 582, minX: 650, maxX: 960, speed: 145 },
      { id: 'h14-p1', type: 'piranha', x: 245, y: 365, minX: 115, maxX: 385, speed: 105, dormant: true },
      { id: 'h14-p2', type: 'piranha', x: 755, y: 365, minX: 615, maxX: 885, speed: 105, dormant: true },
      { id: 'h14-g1', type: 'seagull', x: 500, y: 135, minX: 180, maxX: 820, speed: 170 },
    ],
    boulders: [
      { id: 'b14-1', x: 355, y: 270, radius: 22 },
      { id: 'b14-2', x: 645, y: 270, radius: 22 },
    ],
    clouds: [
      { id: 'cl14-1', x: 500, y: 155, radius: 40, stormy: true },
    ],
    geysers: [
      { x: 185, y: 500, width: 58, height: 150, strength: 540, cyclePeriod: 3.5 },
      { x: 815, y: 500, width: 58, height: 150, strength: 540, cyclePeriod: 3.5, phaseOffset: 1.75 },
    ],
    switches: [
      {
        id: 'sw14-1',
        type: 'wind',
        x: 500,
        y: 280,
        gateRect: { x: 472, y: 372, w: 56, h: 42 },
        threshold: 6,
      },
    ],
    lavaPools: [
      { id: 'lava14-1', x: 125, y: 390, w: 155, h: 22 },
      { id: 'lava14-2', x: 720, y: 390, w: 155, h: 22 },
    ],
    currents: [
      { id: 'cur14-1', x: 165, y: 245, w: 145, h: 40, vx: 320, vy: 55 },
      { id: 'cur14-2', x: 690, y: 245, w: 145, h: 40, vx: -320, vy: 55 },
    ],
    coins: coinArc('c14a', 500, 345, 155, 38, 7, Math.PI, 0),
    tools: { bomb: 6, plant: 5, harpoon: 7, fan: 4, freeze: 5, vortex: 3, net: 3 },
  },

  // 15. TEMPLE CISTERN — Biolume Jungle
  {
    id: 15,
    name: 'Temple Cistern',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Ride the glowing emerald currents through the twin temple portals!',
    totalFish: 75,
    quota: 52,
    star2: 63,
    star3: 70,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 56, fishCount: 75, waterRate: 38, fishRate: 5.0, spreadX: 52, initialBurst: true },
    ],
    safeZones: [
      { x: 120, width: 170 },
      { x: 710, width: 170 },
    ],
    terrain: [
      { kind: 'poly', points: [[340, 200], [500, 255], [660, 200], [660, 232], [500, 286], [340, 232]], mat: MAT_DIRT },
      // Ancient vertical temple pillars
      { kind: 'rect', x: 315, y: 280, w: 40, h: 280, mat: MAT_ROCK },
      { kind: 'rect', x: 645, y: 280, w: 40, h: 280, mat: MAT_ROCK },
      // Side vine shelves
      { kind: 'capsule', x1: 60, y1: 310, x2: 295, y2: 365, r: 16, mat: MAT_DIRT },
      { kind: 'capsule', x1: 940, y1: 310, x2: 705, y2: 365, r: 16, mat: MAT_DIRT },
      { kind: 'rect', x: 40, y: 40, w: 50, h: 520, mat: MAT_ROCK },
      { kind: 'rect', x: 910, y: 40, w: 50, h: 520, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h15-s1', type: 'shark', x: 500, y: 582, minX: 365, maxX: 635, speed: 135 },
      { id: 'h15-p1', type: 'piranha', x: 195, y: 290, minX: 110, maxX: 290, speed: 95, dormant: true },
      { id: 'h15-p2', type: 'piranha', x: 805, y: 290, minX: 710, maxX: 890, speed: 95, dormant: true },
      { id: 'h15-b1', type: 'bug', x: 500, y: 175, minX: 220, maxX: 780, speed: 145 },
    ],
    boulders: [],
    clouds: [{ id: 'cl15-1', x: 500, y: 355, radius: 42, stormy: true }],
    geysers: [],
    switches: [],
    teleporters: [
      { id: 'tp15-1', inX: 415, inY: 425, outX: 185, outY: 205, radius: 34, color: '#2dd4bf' },
      { id: 'tp15-2', inX: 585, inY: 425, outX: 815, outY: 205, radius: 34, color: '#34d399' },
    ],
    currents: [
      { id: 'cur15-1', x: 365, y: 295, w: 120, h: 48, vx: -120, vy: 280 },
      { id: 'cur15-2', x: 515, y: 295, w: 120, h: 48, vx: 120, vy: 280 },
    ],
    coins: coinArc('c15a', 500, 325, 100, 28, 6, Math.PI, 0),
    tools: { bomb: 5, plant: 5, harpoon: 6, fan: 3, freeze: 3, vortex: 3, net: 4 },
  },

  // 16. CANOPY LABYRINTH — Biolume Jungle
  {
    id: 16,
    name: 'Canopy Labyrinth',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Carve the mossy zigzag ruins and watch out for waking piranhas!',
    totalFish: 80,
    quota: 56,
    star2: 67,
    star3: 75,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 160, y: 56, fishCount: 80, waterRate: 40, fishRate: 5.2, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 710, width: 220 }],
    terrain: [
      // Triple zigzag ancient ruins
      { kind: 'capsule', x1: 0, y1: 180, x2: 590, y2: 230, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 550, y: 175, w: 46, h: 66, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 990, y1: 290, x2: 330, y2: 345, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 320, y: 285, w: 46, h: 72, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 0, y1: 420, x2: 660, y2: 470, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 635, y: 405, w: 46, h: 72, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 940, y: 100, w: 60, h: 460, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h16-b1', type: 'bug', x: 400, y: 160, minX: 160, maxX: 700, speed: 150 },
      { id: 'h16-b2', type: 'bug', x: 620, y: 270, minX: 350, maxX: 890, speed: 160 },
      { id: 'h16-p1', type: 'piranha', x: 480, y: 410, minX: 250, maxX: 620, speed: 110, dormant: true },
      { id: 'h16-s1', type: 'shark', x: 350, y: 582, minX: 40, maxX: 685, speed: 140 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    currents: [
      { id: 'cur16-1', x: 240, y: 148, w: 280, h: 36, vx: 380, vy: 20 },
      { id: 'cur16-2', x: 430, y: 266, w: 280, h: 36, vx: -380, vy: 20 },
      { id: 'cur16-3', x: 260, y: 388, w: 320, h: 36, vx: 380, vy: 20 },
    ],
    coins: coinArc('c16a', 520, 290, 180, 50, 7, Math.PI, 0),
    tools: { bomb: 7, plant: 5, harpoon: 8, fan: 3, freeze: 3, vortex: 2, net: 3 },
  },

  // 17. SPORE AMBUSH — Biolume Jungle (Overhead Mushroom Canopy Dome)
  {
    id: 17,
    name: 'Spore Ambush',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Clear the spore clouds under the jungle canopy dome and guide fish down the root slides!',
    totalFish: 82,
    quota: 58,
    star2: 69,
    star3: 77,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 56, fishCount: 82, waterRate: 40, fishRate: 5.2, spreadX: 48, initialBurst: true },
    ],
    safeZones: [{ x: 355, width: 290 }],
    terrain: [
      // Broad arched floating mushroom cap dome centered above the spore clouds
      { kind: 'poly', points: [[285, 225], [375, 165], [625, 165], [715, 225], [655, 250], [345, 250]], mat: MAT_ROCK },
      // Breakable spore stalk center
      { kind: 'rect', x: 470, y: 245, w: 60, h: 66, mat: MAT_DIRT, rounded: true },
      // Curved outer jungle root tendrils
      { kind: 'capsule', x1: 115, y1: 270, x2: 265, y2: 395, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 885, y1: 270, x2: 735, y2: 395, r: 16, mat: MAT_ROCK },
      // Low stepping root pads aiming fish into center buoys
      { kind: 'capsule', x1: 245, y1: 420, x2: 375, y2: 475, r: 15, mat: MAT_DIRT },
      { kind: 'capsule', x1: 755, y1: 420, x2: 625, y2: 475, r: 15, mat: MAT_DIRT },
    ],
    hazards: [
      { id: 'h17-b1', type: 'bug', x: 250, y: 315, minX: 160, maxX: 430, speed: 165 },
      { id: 'h17-b2', type: 'bug', x: 750, y: 315, minX: 570, maxX: 840, speed: 165 },
      { id: 'h17-g1', type: 'seagull', x: 500, y: 120, minX: 120, maxX: 880, speed: 165 },
      { id: 'h17-s1', type: 'shark', x: 180, y: 582, minX: 40, maxX: 330, speed: 145 },
      { id: 'h17-s2', type: 'shark', x: 820, y: 582, minX: 670, maxX: 960, speed: 145 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl17-1', x: 350, y: 335, radius: 40, stormy: true },
      { id: 'cl17-2', x: 500, y: 385, radius: 42, stormy: true },
      { id: 'cl17-3', x: 650, y: 335, radius: 40, stormy: true },
    ],
    geysers: [
      { x: 500, y: 495, width: 64, height: 150, strength: 520, cyclePeriod: 3.6 },
    ],
    switches: [],
    coins: coinArc('c17a', 500, 325, 160, 40, 7, Math.PI, 0),
    tools: { bomb: 5, plant: 5, harpoon: 9, fan: 5, freeze: 3, vortex: 2, net: 3 },
  },

  // 18. JADE CROWN — Biolume Jungle Boss (Floating Jade Diamond Lattice)
  {
    id: 18,
    name: 'Jade Crown',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Weave between the floating jade diamonds and drop both boulders through the portals!',
    totalFish: 90,
    quota: 64,
    star2: 76,
    star3: 84,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 175, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
      { x: 500, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
      { x: 825, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      // Three iconic floating jade diamond islands (zero outer walls!)
      { kind: 'poly', points: [[500, 145], [585, 215], [500, 285], [415, 215]], mat: MAT_ROCK },
      { kind: 'poly', points: [[240, 250], [320, 315], [240, 380], [160, 315]], mat: MAT_DIRT },
      { kind: 'poly', points: [[760, 250], [840, 315], [760, 380], [680, 315]], mat: MAT_DIRT },
      // Lower twin crystal diamond bumpers framing the center drop
      { kind: 'poly', points: [[350, 385], [410, 430], [350, 475], [290, 430]], mat: MAT_CRYSTAL },
      { kind: 'poly', points: [[650, 385], [710, 430], [650, 475], [590, 430]], mat: MAT_CRYSTAL },
    ],
    hazards: [
      { id: 'h18-s1', type: 'shark', x: 185, y: 582, minX: 45, maxX: 345, speed: 150 },
      { id: 'h18-s2', type: 'shark', x: 815, y: 582, minX: 655, maxX: 955, speed: 150 },
      { id: 'h18-p1', type: 'piranha', x: 115, y: 405, minX: 55, maxX: 255, speed: 110, dormant: true },
      { id: 'h18-p2', type: 'piranha', x: 885, y: 405, minX: 745, maxX: 945, speed: 110, dormant: true },
      { id: 'h18-b1', type: 'bug', x: 500, y: 120, minX: 160, maxX: 840, speed: 170 },
    ],
    boulders: [
      { id: 'b18-1', x: 240, y: 215, radius: 22 },
      { id: 'b18-2', x: 760, y: 215, radius: 22 },
    ],
    clouds: [
      { id: 'cl18-1', x: 370, y: 315, radius: 38, stormy: true },
      { id: 'cl18-2', x: 630, y: 315, radius: 38, stormy: true },
    ],
    geysers: [],
    switches: [
      {
        id: 'sw18-1',
        type: 'water',
        x: 500,
        y: 325,
        gateRect: { x: 465, y: 398, w: 70, h: 32 },
        threshold: 8,
      },
    ],
    teleporters: [
      { id: 'tp18-1', inX: 105, inY: 280, outX: 465, outY: 325, radius: 32, color: '#2dd4bf' },
      { id: 'tp18-2', inX: 895, inY: 280, outX: 535, outY: 325, radius: 32, color: '#34d399' },
    ],
    coins: coinArc('c18a', 500, 345, 165, 42, 8, Math.PI, 0),
    tools: { bomb: 6, plant: 6, harpoon: 8, fan: 5, freeze: 4, vortex: 3, net: 4 },
  },

  // 19. PEARL TRENCH — Abyssal Coral Kingdom
  {
    id: 19,
    name: 'Pearl Trench',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'Use speed currents and Freeze ice bridges to clear the double coral arches!',
    totalFish: 85,
    quota: 62,
    star2: 73,
    star3: 80,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 835, y: 56, fishCount: 85, waterRate: 42, fishRate: 5.4, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 85, width: 215 }],
    terrain: [
      // Flipped R→L sweeping pearl-chain arc of floating coral beads
      { kind: 'circle', cx: 835, cy: 205, r: 34, mat: MAT_ROCK },
      { kind: 'circle', cx: 695, cy: 265, r: 30, mat: MAT_DIRT },
      { kind: 'circle', cx: 540, cy: 205, r: 36, mat: MAT_ROCK },
      { kind: 'circle', cx: 380, cy: 275, r: 32, mat: MAT_ROCK },
      { kind: 'circle', cx: 235, cy: 365, r: 34, mat: MAT_DIRT },
      { kind: 'capsule', x1: 480, y1: 410, x2: 785, y2: 385, r: 15, mat: MAT_DIRT },
    ],
    hazards: [
      { id: 'h19-s1', type: 'shark', x: 640, y: 582, minX: 325, maxX: 955, speed: 150 },
      { id: 'h19-p1', type: 'piranha', x: 525, y: 315, minX: 445, maxX: 625, speed: 115, dormant: true },
      { id: 'h19-g1', type: 'seagull', x: 480, y: 125, minX: 120, maxX: 800, speed: 175 },
    ],
    boulders: [],
    clouds: [{ id: 'cl19-1', x: 480, y: 145, radius: 42, stormy: true }],
    geysers: [
      { x: 345, y: 500, width: 58, height: 155, strength: 580, cyclePeriod: 3.2 },
      { x: 675, y: 500, width: 58, height: 155, strength: 580, cyclePeriod: 3.2, phaseOffset: 1.6 },
    ],
    switches: [],
    currents: [
      { id: 'cur19-1', x: 530, y: 270, w: 225, h: 44, vx: -360, vy: 20 },
      { id: 'cur19-2', x: 265, y: 345, w: 225, h: 44, vx: -380, vy: 20 },
    ],
    teleporters: [
      { id: 'tp19-1', inX: 655, inY: 425, outX: 215, outY: 205, radius: 34, color: '#e879f9' },
    ],
    coins: coinArc('c19a', 520, 320, 170, 50, 7, Math.PI, 0),
    tools: { bomb: 6, plant: 5, freeze: 5, harpoon: 7, fan: 4, vortex: 3, net: 4 },
  },

  // 20. REEF CITADEL — Abyssal Coral Kingdom (Asymmetric Twin Coral Towers)
  {
    id: 20,
    name: 'Reef Citadel',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'Trip BOTH coral switches to unlock the twin reef towers and flood the offset harbor!',
    totalFish: 90,
    quota: 66,
    star2: 78,
    star3: 85,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 140, y: 54, fishCount: 45, waterRate: 30, fishRate: 4.5, spreadX: 38, initialBurst: true },
      { x: 860, y: 54, fishCount: 45, waterRate: 30, fishRate: 4.5, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 480, width: 255 }],
    terrain: [
      // Tall asymmetric vertical coral tower spires
      { kind: 'rect', x: 255, y: 165, w: 38, h: 255, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 745, y: 140, w: 38, h: 215, mat: MAT_ROCK, rounded: true },
      // Elevated drawbridge slabs connecting towers
      { kind: 'capsule', x1: 95, y1: 255, x2: 265, y2: 295, r: 15, mat: MAT_DIRT },
      { kind: 'capsule', x1: 775, y1: 265, x2: 915, y2: 315, r: 15, mat: MAT_DIRT },
      // Lower citadel floor slanted right into offset harbor
      { kind: 'rect', x: 305, y: 390, w: 185, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'capsule', x1: 590, y1: 350, x2: 730, y2: 415, r: 15, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h20-s1', type: 'shark', x: 220, y: 582, minX: 45, maxX: 445, speed: 155 },
      { id: 'h20-s2', type: 'shark', x: 850, y: 582, minX: 765, maxX: 955, speed: 155 },
      { id: 'h20-p1', type: 'piranha', x: 520, y: 245, minX: 325, maxX: 710, speed: 115, dormant: true },
      { id: 'h20-b1', type: 'bug', x: 165, y: 170, minX: 60, maxX: 225, speed: 155 },
      { id: 'h20-b2', type: 'bug', x: 865, y: 170, minX: 810, maxX: 950, speed: 155 },
    ],
    boulders: [],
    clouds: [{ id: 'cl20-1', x: 520, y: 175, radius: 40, stormy: true }],
    geysers: [],
    switches: [
      {
        id: 'sw20-1',
        type: 'water',
        x: 395,
        y: 345,
        gateRect: { x: 492, y: 365, w: 32, h: 52 },
        threshold: 7,
      },
      {
        id: 'sw20-2',
        type: 'wind',
        x: 645,
        y: 315,
        gateRect: { x: 530, y: 365, w: 32, h: 52 },
        threshold: 6,
      },
    ],
    currents: [
      { id: 'cur20-1', x: 315, y: 295, w: 145, h: 40, vx: 340, vy: 50 },
      { id: 'cur20-2', x: 595, y: 280, w: 140, h: 40, vx: -340, vy: 50 },
    ],
    coins: coinArc('c20a', 525, 295, 130, 38, 7, Math.PI, 0),
    tools: { bomb: 6, plant: 5, harpoon: 8, fan: 5, freeze: 4, vortex: 3, net: 3 },
  },

  // 21. TRENCH TEMPEST — Abyssal Coral Kingdom (Double Hourglass Funnel Waists)
  {
    id: 21,
    name: 'Trench Tempest',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'Four storm clouds guard the twin hourglass trenches—blow them clear!',
    totalFish: 95,
    quota: 70,
    star2: 82,
    star3: 90,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 52, fishCount: 95, waterRate: 44, fishRate: 5.8, spreadX: 54, initialBurst: true },
    ],
    safeZones: [
      { x: 95, width: 175 },
      { x: 730, width: 175 },
    ],
    terrain: [
      // Twin curved hourglass waists framing left & right trenches
      { kind: 'poly', points: [[195, 145], [275, 290], [185, 435], [140, 415], [215, 290], [150, 165]], mat: MAT_ROCK },
      { kind: 'poly', points: [[805, 145], [725, 290], [815, 435], [860, 415], [785, 290], [850, 165]], mat: MAT_ROCK },
      // Split V-deflector catching water right below spawner
      { kind: 'capsule', x1: 500, y1: 185, x2: 330, y2: 270, r: 15, mat: MAT_DIRT },
      { kind: 'capsule', x1: 500, y1: 185, x2: 670, y2: 270, r: 15, mat: MAT_DIRT },
      // Central coral pearl island
      { kind: 'circle', cx: 500, cy: 380, r: 34, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h21-s1', type: 'shark', x: 500, y: 582, minX: 295, maxX: 705, speed: 165 },
      { id: 'h21-g1', type: 'seagull', x: 350, y: 120, minX: 235, maxX: 560, speed: 175 },
      { id: 'h21-g2', type: 'seagull', x: 650, y: 120, minX: 440, maxX: 765, speed: 175 },
      { id: 'h21-b1', type: 'bug', x: 350, y: 340, minX: 285, maxX: 455, speed: 165 },
      { id: 'h21-b2', type: 'bug', x: 650, y: 340, minX: 545, maxX: 715, speed: 165 },
    ],
    boulders: [{ id: 'b21-1', x: 500, y: 145, radius: 22 }],
    clouds: [
      { id: 'cl21-1', x: 255, y: 205, radius: 38, stormy: true },
      { id: 'cl21-2', x: 385, y: 300, radius: 38, stormy: true },
      { id: 'cl21-3', x: 615, y: 300, radius: 38, stormy: true },
      { id: 'cl21-4', x: 745, y: 205, radius: 38, stormy: true },
    ],
    geysers: [
      { x: 365, y: 500, width: 62, height: 155, strength: 580, cyclePeriod: 3.1 },
      { x: 635, y: 500, width: 62, height: 155, strength: 580, cyclePeriod: 3.1, phaseOffset: 1.55 },
    ],
    switches: [],
    teleporters: [
      { id: 'tp21-1', inX: 500, inY: 315, outX: 185, outY: 205, radius: 32, color: '#f472b6' },
    ],
    lavaPools: [],
    currents: [
      { id: 'cur21-1', x: 265, y: 290, w: 145, h: 42, vx: -360, vy: 50 },
      { id: 'cur21-2', x: 590, y: 290, w: 145, h: 42, vx: 360, vy: 50 },
    ],
    coins: coinArc('c21a', 500, 325, 195, 50, 8, Math.PI, 0),
    tools: { bomb: 7, plant: 6, harpoon: 9, fan: 6, freeze: 4, vortex: 4, net: 4 },
  },

  // 22. SOVEREIGN ABYSS — 100-FISH GRAND FINALE! (Sweeping Nautilus Spiral)
  {
    id: 22,
    name: 'Sovereign Abyss',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'THE 100-FISH FINALE! Ride the giant nautilus spiral, freeze warm pools & save the school!',
    totalFish: 100,
    quota: 75,
    star2: 88,
    star3: 95,
    timeBonusSec: 90,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 145, y: 52, fishCount: 34, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
      { x: 500, y: 52, fishCount: 32, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
      { x: 855, y: 52, fishCount: 34, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 370, width: 260 }],
    terrain: [
      // Dramatic asymmetric sweeping nautilus spiral arms!
      { kind: 'capsule', x1: 75, y1: 215, x2: 295, y2: 335, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 295, y1: 335, x2: 535, y2: 375, r: 15, mat: MAT_DIRT },
      { kind: 'capsule', x1: 915, y1: 195, x2: 675, y2: 285, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 675, y1: 285, x2: 430, y2: 255, r: 14, mat: MAT_DIRT },
      // Lower sweeping spiral tail curling underneath
      { kind: 'capsule', x1: 865, y1: 390, x2: 615, y2: 465, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 165, y: 425, w: 145, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h22-s1', type: 'shark', x: 180, y: 582, minX: 45, maxX: 340, speed: 170 },
      { id: 'h22-s2', type: 'shark', x: 820, y: 582, minX: 660, maxX: 955, speed: 170 },
      { id: 'h22-p1', type: 'piranha', x: 185, y: 365, minX: 85, maxX: 285, speed: 120, dormant: true },
      { id: 'h22-p2', type: 'piranha', x: 785, y: 340, minX: 695, maxX: 895, speed: 120, dormant: true },
      { id: 'h22-g1', type: 'seagull', x: 500, y: 135, minX: 180, maxX: 820, speed: 185 },
      { id: 'h22-b1', type: 'bug', x: 310, y: 205, minX: 145, maxX: 445, speed: 170 },
      { id: 'h22-b2', type: 'bug', x: 690, y: 180, minX: 545, maxX: 845, speed: 170 },
    ],
    boulders: [
      { id: 'b22-1', x: 225, y: 255, radius: 20 },
      { id: 'b22-2', x: 500, y: 220, radius: 22 },
      { id: 'b22-3', x: 765, y: 220, radius: 20 },
    ],
    clouds: [
      { id: 'cl22-1', x: 295, y: 155, radius: 36, stormy: true },
      { id: 'cl22-2', x: 500, y: 315, radius: 38, stormy: true },
      { id: 'cl22-3', x: 705, y: 385, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 195, y: 500, width: 58, height: 150, strength: 580, cyclePeriod: 3.2 },
      { x: 805, y: 500, width: 58, height: 150, strength: 580, cyclePeriod: 3.2, phaseOffset: 1.6 },
    ],
    switches: [
      {
        id: 'sw22-1',
        type: 'water',
        x: 420,
        y: 315,
        gateRect: { x: 470, y: 382, w: 60, h: 36 },
        threshold: 8,
      },
    ],
    lavaPools: [
      { id: 'lava22-1', x: 175, y: 405, w: 120, h: 20 },
      { id: 'lava22-2', x: 725, y: 430, w: 105, h: 20 },
    ],
    teleporters: [
      { id: 'tp22-1', inX: 95, inY: 325, outX: 465, outY: 290, radius: 32, color: '#38bdf8' },
      { id: 'tp22-2', inX: 905, inY: 325, outX: 535, outY: 290, radius: 32, color: '#e879f9' },
    ],
    currents: [
      { id: 'cur22-1', x: 170, y: 270, w: 145, h: 38, vx: 360, vy: 50 },
      { id: 'cur22-2', x: 685, y: 240, w: 145, h: 38, vx: -360, vy: 50 },
    ],
    coins: coinArc('c22a', 500, 315, 200, 52, 9, Math.PI, 0),
    tools: { bomb: 8, plant: 7, harpoon: 10, fan: 6, freeze: 6, vortex: 5, net: 5, bubble: 3, magnet: 2 },
  },

  // ==========================================================
  // SKY & BLOOM EXPANSION — 12 BEAUTIFUL NEW MAPS (R23–R34)
  // ==========================================================

  // 23. PETAL CASCADE — Sakura Falls
  {
    id: 23,
    name: 'Petal Cascade',
    biome: 'sakura',
    subtitle: 'Sakura Falls',
    hint: 'Wrap drifting fish in Pearl Shields and bounce them past the scuttling sand crabs!',
    totalFish: 80,
    quota: 58,
    star2: 69,
    star3: 76,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 215, y: 56, fishCount: 40, waterRate: 30, fishRate: 4.4, spreadX: 36, initialBurst: true },
      { x: 785, y: 56, fishCount: 40, waterRate: 30, fishRate: 4.4, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      { kind: 'poly', points: [[0, 125], [140, 165], [310, 235], [0, 255]], mat: MAT_ROCK },
      { kind: 'poly', points: [[1000, 125], [860, 165], [690, 235], [1000, 255]], mat: MAT_ROCK },
      { kind: 'rect', x: 270, y: 210, w: 40, h: 60, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 690, y: 210, w: 40, h: 60, mat: MAT_DIRT, rounded: true },
      // Crab-patrolled stepping stone terraces
      { kind: 'capsule', x1: 145, y1: 360, x2: 395, y2: 395, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 855, y1: 360, x2: 605, y2: 395, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 425, y: 420, w: 150, h: 24, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 0, y: 280, w: 58, h: 280, mat: MAT_ROCK },
      { kind: 'rect', x: 942, y: 280, w: 58, h: 280, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h23-c1', type: 'crab', x: 260, y: 352, minX: 165, maxX: 375, speed: 72 },
      { id: 'h23-c2', type: 'crab', x: 740, y: 348, minX: 625, maxX: 835, speed: 72 },
      { id: 'h23-s1', type: 'shark', x: 205, y: 582, minX: 72, maxX: 360, speed: 140 },
      { id: 'h23-s2', type: 'shark', x: 795, y: 582, minX: 640, maxX: 928, speed: 140 },
      { id: 'h23-g1', type: 'seagull', x: 500, y: 145, minX: 130, maxX: 870, speed: 155 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    currents: [
      { id: 'cur23-1', x: 180, y: 295, w: 165, h: 42, vx: 300, vy: 65 },
      { id: 'cur23-2', x: 655, y: 295, w: 165, h: 42, vx: -300, vy: 65 },
    ],
    coins: coinArc('c23a', 500, 305, 165, 45, 7, Math.PI, 0),
    tools: { bubble: 4, net: 4, prism: 2, plant: 4, fan: 3, harpoon: 5 },
  },

  // 24. LANTERN ARCH — Sakura Falls (Right-to-Left Torii Floating Bridge)
  {
    id: 24,
    name: 'Lantern Arch',
    biome: 'sakura',
    subtitle: 'Sakura Falls',
    hint: 'Shine a Sun Prism under the torii lantern arch to guide fish right-to-left safely!',
    totalFish: 85,
    quota: 62,
    star2: 73,
    star3: 80,
    timeBonusSec: 78,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 840, y: 54, fishCount: 85, waterRate: 42, fishRate: 5.2, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 70, width: 235 }],
    terrain: [
      // Graceful Japanese torii gate upper crossbar floating right-of-center
      { kind: 'capsule', x1: 915, y1: 185, x2: 525, y2: 205, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 645, y: 205, w: 30, h: 120, mat: MAT_ROCK, rounded: true },
      // Breakable lantern paper gate screen on left end
      { kind: 'rect', x: 505, y: 155, w: 34, h: 66, mat: MAT_DIRT, rounded: true },
      // Sweeping lower sakura ribbon bridge guiding R→L into harbor
      { kind: 'capsule', x1: 585, y1: 350, x2: 255, y2: 430, r: 18, mat: MAT_ROCK },
      // Small arched lantern plinth holding crab
      { kind: 'rect', x: 140, y: 280, w: 180, h: 24, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h24-c1', type: 'crab', x: 405, y: 374, minX: 305, maxX: 525, speed: 78 },
      { id: 'h24-c2', type: 'crab', x: 225, y: 272, minX: 155, maxX: 305, speed: 66 },
      { id: 'h24-p1', type: 'piranha', x: 415, y: 280, minX: 295, maxX: 565, speed: 105, dormant: true },
      { id: 'h24-s1', type: 'shark', x: 645, y: 582, minX: 340, maxX: 955, speed: 148 },
      { id: 'h24-b1', type: 'bug', x: 355, y: 150, minX: 95, maxX: 465, speed: 155 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl24-1', x: 555, y: 255, radius: 40, stormy: true },
      { id: 'cl24-2', x: 305, y: 350, radius: 38, stormy: true },
    ],
    geysers: [
      { x: 755, y: 495, width: 62, height: 155, strength: 580, cyclePeriod: 3.5 },
    ],
    switches: [],
    teleporters: [
      { id: 'tp24-1', inX: 340, inY: 435, outX: 185, outY: 205, radius: 34, color: '#f9a8d4' },
    ],
    coins: coinArc('c24a', 475, 255, 145, 38, 7, Math.PI, 0),
    tools: { prism: 3, bubble: 4, net: 4, plant: 4, fan: 3, harpoon: 6 },
  },

  // 25. BLOSSOM SHRINE — Sakura Falls Finale (Three-Tier Pagoda Eaves)
  {
    id: 25,
    name: 'Blossom Shrine',
    biome: 'sakura',
    subtitle: 'Sakura Falls',
    hint: 'Open the shrine gate with wind & cascade past the three upturned pagoda roofs!',
    totalFish: 92,
    quota: 68,
    star2: 80,
    star3: 87,
    timeBonusSec: 82,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 52, fishCount: 92, waterRate: 44, fishRate: 5.5, spreadX: 52, initialBurst: true },
    ],
    safeZones: [
      { x: 90, width: 180 },
      { x: 730, width: 180 },
    ],
    terrain: [
      // Tier 1 narrow top pagoda roof
      { kind: 'poly', points: [[375, 175], [500, 140], [625, 175], [600, 198], [500, 168], [400, 198]], mat: MAT_DIRT },
      // Tier 2 wider middle pagoda eaves
      { kind: 'poly', points: [[210, 290], [340, 265], [340, 292], [190, 315]], mat: MAT_ROCK },
      { kind: 'poly', points: [[790, 290], [660, 265], [660, 292], [810, 315]], mat: MAT_ROCK },
      // Tier 3 lower temple foundation slabs with wide central atrium
      { kind: 'rect', x: 145, y: 425, w: 235, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 620, y: 425, w: 235, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h25-c1', type: 'crab', x: 255, y: 417, minX: 165, maxX: 355, speed: 84 },
      { id: 'h25-c2', type: 'crab', x: 745, y: 417, minX: 645, maxX: 835, speed: 84 },
      { id: 'h25-s1', type: 'shark', x: 500, y: 582, minX: 295, maxX: 705, speed: 155 },
      { id: 'h25-g1', type: 'seagull', x: 300, y: 120, minX: 90, maxX: 550, speed: 168 },
      { id: 'h25-g2', type: 'seagull', x: 700, y: 120, minX: 450, maxX: 910, speed: 168 },
    ],
    boulders: [
      { id: 'b25-1', x: 395, y: 135, radius: 22 },
      { id: 'b25-2', x: 605, y: 135, radius: 22 },
    ],
    clouds: [
      { id: 'cl25-1', x: 365, y: 210, radius: 36, stormy: true },
      { id: 'cl25-2', x: 635, y: 210, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 500, y: 495, width: 64, height: 180, strength: 600, cyclePeriod: 3.4 },
    ],
    switches: [
      {
        id: 'sw25-1',
        type: 'wind',
        x: 500,
        y: 265,
        gateRect: { x: 472, y: 350, w: 56, h: 42 },
        threshold: 5,
      },
    ],
    coins: coinArc('c25a', 500, 325, 195, 50, 8, Math.PI, 0),
    tools: { bubble: 4, prism: 3, net: 4, fan: 4, plant: 4, harpoon: 7 },
  },

  // 26. STARLIGHT RIFT — Crystal Fjord (Right-to-Left Floating Ice Staircase)
  {
    id: 26,
    name: 'Starlight Rift',
    biome: 'aurora',
    subtitle: 'Crystal Fjord',
    hint: 'Freeze & bounce fish down the sparkling right-to-left floating glacier steps!',
    totalFish: 82,
    quota: 60,
    star2: 71,
    star3: 78,
    timeBonusSec: 78,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 825, y: 54, fishCount: 82, waterRate: 40, fishRate: 5.2, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 75, width: 245 }],
    terrain: [
      // Four crisp floating ice stepping stones descending right-to-left!
      { kind: 'rect', x: 705, y: 185, w: 190, h: 24, mat: MAT_ICE, rounded: true },
      { kind: 'rect', x: 525, y: 265, w: 165, h: 24, mat: MAT_ICE, rounded: true },
      { kind: 'rect', x: 355, y: 345, w: 165, h: 24, mat: MAT_CRYSTAL, rounded: true },
      { kind: 'rect', x: 185, y: 425, w: 170, h: 24, mat: MAT_ICE, rounded: true },
    ],
    hazards: [
      { id: 'h26-c1', type: 'crab', x: 435, y: 337, minX: 375, maxX: 500, speed: 80 },
      { id: 'h26-p1', type: 'piranha', x: 605, y: 350, minX: 535, maxX: 780, speed: 108, dormant: true },
      { id: 'h26-s1', type: 'shark', x: 675, y: 582, minX: 355, maxX: 955, speed: 152 },
      { id: 'h26-g1', type: 'seagull', x: 380, y: 145, minX: 110, maxX: 660, speed: 168 },
    ],
    boulders: [],
    clouds: [{ id: 'cl26-1', x: 465, y: 195, radius: 40, stormy: true }],
    geysers: [{ x: 625, y: 495, width: 64, height: 190, strength: 620, cyclePeriod: 3.6 }],
    switches: [],
    currents: [{ id: 'cur26-1', x: 355, y: 295, w: 175, h: 42, vx: -380, vy: 20 }],
    coins: coinArc('c26a', 520, 225, 165, 42, 7, Math.PI, 0),
    tools: { prism: 3, freeze: 5, vortex: 4, bubble: 3, geyser: 3, harpoon: 6 },
  },

  // 27. MIRROR GLACIER — Crystal Fjord (Giant Floating Crystal X-Cross)
  {
    id: 27,
    name: 'Mirror Glacier',
    biome: 'aurora',
    subtitle: 'Crystal Fjord',
    hint: 'Use portals & Vortex lifts to skim cleanly past the giant floating crystal X-cross!',
    totalFish: 88,
    quota: 66,
    star2: 77,
    star3: 84,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 150, y: 54, fishCount: 44, waterRate: 30, fishRate: 4.5, spreadX: 34, initialBurst: true },
      { x: 850, y: 54, fishCount: 44, waterRate: 30, fishRate: 4.5, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      // Massive iconic floating diagonal ice X centered at (500, 300)
      { kind: 'capsule', x1: 275, y1: 185, x2: 725, y2: 415, r: 16, mat: MAT_ICE },
      { kind: 'capsule', x1: 725, y1: 185, x2: 275, y2: 415, r: 16, mat: MAT_ICE },
      // Breakable dirt core sealing center intersection
      { kind: 'circle', cx: 500, cy: 300, r: 34, mat: MAT_DIRT },
      // Twin outer flat crab ledges
      { kind: 'rect', x: 75, y: 365, w: 145, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 780, y: 365, w: 145, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h27-c1', type: 'crab', x: 145, y: 357, minX: 95, maxX: 200, speed: 74 },
      { id: 'h27-c2', type: 'crab', x: 855, y: 357, minX: 800, maxX: 905, speed: 74 },
      { id: 'h27-s1', type: 'shark', x: 180, y: 582, minX: 40, maxX: 345, speed: 155 },
      { id: 'h27-s2', type: 'shark', x: 820, y: 582, minX: 655, maxX: 960, speed: 155 },
      { id: 'h27-b1', type: 'bug', x: 500, y: 125, minX: 220, maxX: 780, speed: 162 },
    ],
    boulders: [],
    clouds: [{ id: 'cl27-1', x: 500, y: 165, radius: 40, stormy: true }],
    geysers: [],
    switches: [],
    teleporters: [
      { id: 'tp27-1', inX: 145, inY: 295, outX: 465, outY: 425, radius: 34, color: '#67e8f9' },
      { id: 'tp27-2', inX: 855, inY: 295, outX: 535, outY: 425, radius: 34, color: '#a78bfa' },
    ],
    coins: coinArc('c27a', 500, 395, 175, 46, 8, Math.PI, 0),
    tools: { prism: 3, freeze: 4, vortex: 4, bubble: 4, geyser: 3, harpoon: 6 },
  },

  // 28. AURORA CROWN — Crystal Fjord Finale (Crescent Half-Moon Cradle)
  {
    id: 28,
    name: 'Aurora Crown',
    biome: 'aurora',
    subtitle: 'Crystal Fjord',
    hint: 'Crack the crescent moon cradle & trigger the switch with the swirling aurora rain!',
    totalFish: 96,
    quota: 72,
    star2: 84,
    star3: 91,
    timeBonusSec: 85,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 150, y: 52, fishCount: 32, waterRate: 28, fishRate: 4.2, spreadX: 32, initialBurst: true },
      { x: 500, y: 52, fishCount: 32, waterRate: 28, fishRate: 4.2, spreadX: 32, initialBurst: true },
      { x: 850, y: 52, fishCount: 32, waterRate: 28, fishRate: 4.2, spreadX: 32, initialBurst: true },
    ],
    safeZones: [{ x: 365, width: 270 }],
    terrain: [
      // Sweeping floating crescent glacier half-moon bowl!
      { kind: 'capsule', x1: 185, y1: 275, x2: 330, y2: 395, r: 17, mat: MAT_ICE },
      { kind: 'capsule', x1: 330, y1: 395, x2: 465, y2: 425, r: 17, mat: MAT_ICE },
      { kind: 'capsule', x1: 815, y1: 275, x2: 670, y2: 395, r: 17, mat: MAT_ICE },
      { kind: 'capsule', x1: 670, y1: 395, x2: 535, y2: 425, r: 17, mat: MAT_ICE },
      // Small twin aurora orb perches floating high above crescent tips
      { kind: 'circle', cx: 315, cy: 195, r: 26, mat: MAT_CRYSTAL },
      { kind: 'circle', cx: 685, cy: 195, r: 26, mat: MAT_CRYSTAL },
    ],
    hazards: [
      { id: 'h28-c1', type: 'crab', x: 385, y: 392, minX: 335, maxX: 455, speed: 88 },
      { id: 'h28-c2', type: 'crab', x: 615, y: 392, minX: 545, maxX: 665, speed: 88 },
      { id: 'h28-s1', type: 'shark', x: 180, y: 582, minX: 45, maxX: 340, speed: 165 },
      { id: 'h28-s2', type: 'shark', x: 820, y: 582, minX: 660, maxX: 955, speed: 165 },
      { id: 'h28-g1', type: 'seagull', x: 500, y: 120, minX: 140, maxX: 860, speed: 178 },
      { id: 'h28-p1', type: 'piranha', x: 500, y: 270, minX: 375, maxX: 625, speed: 118, dormant: true },
    ],
    boulders: [{ id: 'b28-1', x: 315, y: 150, radius: 22 }],
    clouds: [
      { id: 'cl28-1', x: 265, y: 275, radius: 36, stormy: true },
      { id: 'cl28-2', x: 735, y: 275, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 135, y: 495, width: 58, height: 160, strength: 600, cyclePeriod: 3.1 },
      { x: 865, y: 495, width: 58, height: 160, strength: 600, cyclePeriod: 3.1, phaseOffset: 1.55 },
    ],
    switches: [
      {
        id: 'sw28-1',
        type: 'water',
        x: 500,
        y: 330,
        gateRect: { x: 468, y: 405, w: 64, h: 36 },
        threshold: 8,
      },
    ],
    coins: coinArc('c28a', 500, 315, 200, 52, 9, Math.PI, 0),
    tools: { prism: 4, freeze: 5, vortex: 4, bubble: 4, geyser: 3, harpoon: 8 },
  },

  // 29. CLOUDBURST MEADOW — Sky Terraces (Right-to-Left Puffy Cloud Steps)
  {
    id: 29,
    name: 'Cloudburst Meadow',
    biome: 'meadow',
    subtitle: 'Sky Terraces',
    hint: 'Drop a Bubble Jet + Coral Magnet to pull skyfish right-to-left across the meadow clouds!',
    totalFish: 86,
    quota: 64,
    star2: 75,
    star3: 82,
    timeBonusSec: 78,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 755, y: 54, fishCount: 86, waterRate: 42, fishRate: 5.2, spreadX: 44, initialBurst: true },
    ],
    safeZones: [{ x: 95, width: 255 }],
    terrain: [
      // Puffy rounded sky-island clouds cascading right-to-left
      { kind: 'circle', cx: 745, cy: 230, r: 44, mat: MAT_DIRT },
      { kind: 'circle', cx: 560, cy: 295, r: 48, mat: MAT_ROCK },
      { kind: 'capsule', x1: 425, y1: 350, x2: 245, y2: 405, r: 17, mat: MAT_ROCK },
      { kind: 'rect', x: 640, y: 405, w: 185, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h29-c1', type: 'crab', x: 335, y: 360, minX: 265, maxX: 405, speed: 78 },
      { id: 'h29-c2', type: 'crab', x: 735, y: 397, minX: 660, maxX: 805, speed: 84 },
      { id: 'h29-g1', type: 'seagull', x: 420, y: 120, minX: 120, maxX: 675, speed: 165 },
      { id: 'h29-s1', type: 'shark', x: 665, y: 582, minX: 385, maxX: 955, speed: 150 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl29-1', x: 625, y: 175, radius: 40, stormy: true },
      { id: 'cl29-2', x: 380, y: 205, radius: 38, stormy: true },
    ],
    geysers: [{ x: 440, y: 495, width: 64, height: 185, strength: 620, cyclePeriod: 3.4 }],
    switches: [],
    currents: [
      { id: 'cur29-1', x: 565, y: 165, w: 165, h: 40, vx: -340, vy: 20 },
      { id: 'cur29-2', x: 330, y: 265, w: 180, h: 40, vx: -360, vy: 20 },
    ],
    coins: coinArc('c29a', 490, 225, 165, 42, 7, Math.PI, 0),
    tools: { geyser: 4, fan: 4, net: 4, plant: 4, magnet: 3, bomb: 5 },
  },

  // 30. WINDMILL STEPS — Sky Terraces (Radiating 4-Blade Windmill Vanes)
  {
    id: 30,
    name: 'Windmill Steps',
    biome: 'meadow',
    subtitle: 'Sky Terraces',
    hint: 'Spin both wind switches as fish whirl between the four giant windmill blades!',
    totalFish: 90,
    quota: 68,
    star2: 79,
    star3: 86,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 52, fishCount: 90, waterRate: 44, fishRate: 5.4, spreadX: 54, initialBurst: true },
    ],
    safeZones: [
      { x: 85, width: 180 },
      { x: 735, width: 180 },
    ],
    terrain: [
      // Four distinct angled windmill vanes radiating around the central hub!
      { kind: 'capsule', x1: 500, y1: 295, x2: 335, y2: 180, r: 15, mat: MAT_ROCK },
      { kind: 'capsule', x1: 500, y1: 295, x2: 675, y2: 200, r: 15, mat: MAT_DIRT },
      { kind: 'capsule', x1: 500, y1: 295, x2: 660, y2: 430, r: 15, mat: MAT_ROCK },
      { kind: 'capsule', x1: 500, y1: 295, x2: 340, y2: 430, r: 15, mat: MAT_DIRT },
      // Outer flat crab perches
      { kind: 'rect', x: 105, y: 345, w: 155, h: 22, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 740, y: 345, w: 155, h: 22, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h30-c1', type: 'crab', x: 180, y: 337, minX: 120, maxX: 245, speed: 84 },
      { id: 'h30-b1', type: 'bug', x: 240, y: 125, minX: 90, maxX: 435, speed: 158 },
      { id: 'h30-b2', type: 'bug', x: 760, y: 125, minX: 565, maxX: 910, speed: 158 },
      { id: 'h30-s1', type: 'shark', x: 500, y: 582, minX: 290, maxX: 710, speed: 158 },
    ],
    boulders: [],
    clouds: [{ id: 'cl30-1', x: 500, y: 195, radius: 38, stormy: true }],
    geysers: [],
    switches: [
      {
        id: 'sw30-1',
        type: 'wind',
        x: 315,
        y: 295,
        gateRect: { x: 225, y: 375, w: 32, h: 70 },
        threshold: 4.5,
      },
      {
        id: 'sw30-2',
        type: 'wind',
        x: 685,
        y: 295,
        gateRect: { x: 743, y: 375, w: 32, h: 70 },
        threshold: 4.5,
      },
    ],
    coins: coinArc('c30a', 500, 395, 165, 42, 8, Math.PI, 0),
    tools: { fan: 5, geyser: 3, net: 4, plant: 4, magnet: 3, bomb: 5 },
  },

  // 31. SUNBEAM VALLEY — Sky Terraces Finale (Twin Flower-Bowl Chalices)
  {
    id: 31,
    name: 'Sunbeam Valley',
    biome: 'meadow',
    subtitle: 'Sky Terraces',
    hint: 'Blast both hanging flower bowls and magnetize the sunlit school into the center valley!',
    totalFish: 94,
    quota: 72,
    star2: 83,
    star3: 90,
    timeBonusSec: 84,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 255, y: 52, fishCount: 47, waterRate: 32, fishRate: 4.8, spreadX: 38, initialBurst: true },
      { x: 745, y: 52, fishCount: 47, waterRate: 32, fishRate: 4.8, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      // Left hanging flower-bowl chalice
      { kind: 'capsule', x1: 145, y1: 195, x2: 215, y2: 280, r: 15, mat: MAT_ROCK },
      { kind: 'rect', x: 215, y: 265, w: 95, h: 24, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 310, y1: 280, x2: 375, y2: 195, r: 15, mat: MAT_ROCK },
      // Right hanging flower-bowl chalice
      { kind: 'capsule', x1: 625, y1: 195, x2: 690, y2: 280, r: 15, mat: MAT_ROCK },
      { kind: 'rect', x: 690, y: 265, w: 95, h: 24, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 785, y1: 280, x2: 855, y2: 195, r: 15, mat: MAT_ROCK },
      // Broad flat meadow bridge underneath chalices
      { kind: 'rect', x: 265, y: 405, w: 145, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 590, y: 405, w: 145, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h31-c1', type: 'crab', x: 335, y: 397, minX: 280, maxX: 395, speed: 84 },
      { id: 'h31-c2', type: 'crab', x: 665, y: 397, minX: 605, maxX: 720, speed: 84 },
      { id: 'h31-s1', type: 'shark', x: 180, y: 582, minX: 40, maxX: 350, speed: 162 },
      { id: 'h31-s2', type: 'shark', x: 820, y: 582, minX: 650, maxX: 960, speed: 162 },
      { id: 'h31-g1', type: 'seagull', x: 500, y: 120, minX: 160, maxX: 840, speed: 175 },
      { id: 'h31-p1', type: 'piranha', x: 185, y: 345, minX: 85, maxX: 345, speed: 112, dormant: true },
      { id: 'h31-p2', type: 'piranha', x: 815, y: 345, minX: 655, maxX: 915, speed: 112, dormant: true },
    ],
    boulders: [
      { id: 'b31-1', x: 262, y: 235, radius: 22 },
      { id: 'b31-2', x: 738, y: 235, radius: 22 },
    ],
    clouds: [
      { id: 'cl31-1', x: 400, y: 335, radius: 36, stormy: true },
      { id: 'cl31-2', x: 600, y: 335, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 500, y: 495, width: 64, height: 175, strength: 600, cyclePeriod: 3.3 },
    ],
    switches: [],
    currents: [
      { id: 'cur31-1', x: 240, y: 335, w: 145, h: 40, vx: 360, vy: 50 },
      { id: 'cur31-2', x: 615, y: 335, w: 145, h: 40, vx: -360, vy: 50 },
    ],
    coins: coinArc('c31a', 500, 295, 200, 50, 9, Math.PI, 0),
    tools: { magnet: 4, geyser: 3, fan: 4, net: 4, plant: 4, bomb: 6 },
  },

  // 32. MARBLE LAGOON — Pearl Atoll (Five-Pillar Colonnade Hall)
  {
    id: 32,
    name: 'Marble Lagoon',
    biome: 'pearl',
    subtitle: 'Pearl Atoll',
    hint: 'Weave the school cleanly through the sunlit marble colonnade columns!',
    totalFish: 90,
    quota: 68,
    star2: 79,
    star3: 86,
    timeBonusSec: 82,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 130, y: 54, fishCount: 90, waterRate: 44, fishRate: 5.4, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 690, width: 225 }],
    terrain: [
      // Five iconic tall vertical marble colonnade pillars of staggered heights!
      { kind: 'rect', x: 195, y: 215, w: 30, h: 205, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 335, y: 155, w: 30, h: 175, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 475, y: 265, w: 30, h: 205, mat: MAT_CRYSTAL, rounded: true },
      { kind: 'rect', x: 615, y: 175, w: 30, h: 185, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 755, y: 245, w: 30, h: 155, mat: MAT_DIRT, rounded: true },
      // One slim horizontal pedestal beneath mid column for crab patrol
      { kind: 'rect', x: 245, y: 425, w: 205, h: 22, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h32-c1', type: 'crab', x: 345, y: 417, minX: 265, maxX: 430, speed: 88 },
      { id: 'h32-p1', type: 'piranha', x: 560, y: 390, minX: 525, maxX: 725, speed: 115, dormant: true },
      { id: 'h32-s1', type: 'shark', x: 320, y: 582, minX: 45, maxX: 655, speed: 160 },
      { id: 'h32-g1', type: 'seagull', x: 590, y: 115, minX: 210, maxX: 890, speed: 175 },
    ],
    boulders: [],
    clouds: [{ id: 'cl32-1', x: 415, y: 200, radius: 38, stormy: true }],
    geysers: [{ x: 115, y: 495, width: 64, height: 170, strength: 600, cyclePeriod: 3.4 }],
    switches: [],
    teleporters: [
      { id: 'tp32-1', inX: 555, inY: 425, outX: 825, outY: 225, radius: 34, color: '#2dd4bf' },
    ],
    currents: [
      { id: 'cur32-1', x: 235, y: 295, w: 175, h: 42, vx: 380, vy: 20 },
    ],
    coins: coinArc('c32a', 520, 145, 175, 38, 8, Math.PI, 0),
    tools: { magnet: 4, bubble: 4, vortex: 4, prism: 3, freeze: 3, net: 3 },
  },

  // 33. SUNKEN AQUEDUCT — Pearl Atoll (Three-Arch Horizontal Roman Viaduct)
  {
    id: 33,
    name: 'Sunken Aqueduct',
    biome: 'pearl',
    subtitle: 'Pearl Atoll',
    hint: 'Slide across the three-arch sunken aqueduct, unlock both gates, and shield the school!',
    totalFish: 96,
    quota: 74,
    star2: 85,
    star3: 92,
    timeBonusSec: 86,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 210, y: 52, fishCount: 48, waterRate: 32, fishRate: 4.8, spreadX: 36, initialBurst: true },
      { x: 790, y: 52, fishCount: 48, waterRate: 32, fishRate: 4.8, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      // Sleek full-span horizontal upper Roman aqueduct deck with vaulted arch gaps
      { kind: 'rect', x: 90, y: 210, w: 190, h: 28, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 360, y: 210, w: 280, h: 28, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 720, y: 210, w: 190, h: 28, mat: MAT_ROCK, rounded: true },
      // Vaulted piers supporting the aqueduct arches
      { kind: 'rect', x: 185, y: 238, w: 28, h: 155, mat: MAT_ROCK },
      { kind: 'rect', x: 787, y: 238, w: 28, h: 155, mat: MAT_ROCK },
      // Twin lower pool decks holding crabs
      { kind: 'rect', x: 270, y: 395, w: 175, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 555, y: 395, w: 175, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h33-c1', type: 'crab', x: 355, y: 387, minX: 290, maxX: 425, speed: 88 },
      { id: 'h33-c2', type: 'crab', x: 645, y: 387, minX: 575, maxX: 710, speed: 88 },
      { id: 'h33-s1', type: 'shark', x: 180, y: 582, minX: 45, maxX: 355, speed: 168 },
      { id: 'h33-s2', type: 'shark', x: 820, y: 582, minX: 645, maxX: 955, speed: 168 },
      { id: 'h33-b1', type: 'bug', x: 260, y: 150, minX: 110, maxX: 440, speed: 168 },
      { id: 'h33-b2', type: 'bug', x: 740, y: 150, minX: 560, maxX: 890, speed: 168 },
    ],
    boulders: [],
    clouds: [{ id: 'cl33-1', x: 500, y: 165, radius: 40, stormy: true }],
    geysers: [],
    switches: [
      {
        id: 'sw33-1',
        type: 'water',
        x: 330,
        y: 315,
        gateRect: { x: 465, y: 385, w: 34, h: 36 },
        threshold: 7,
      },
      {
        id: 'sw33-2',
        type: 'wind',
        x: 670,
        y: 315,
        gateRect: { x: 501, y: 385, w: 34, h: 36 },
        threshold: 5,
      },
    ],
    lavaPools: [
      { id: 'lava33-1', x: 110, y: 455, w: 120, h: 20 },
      { id: 'lava33-2', x: 770, y: 455, w: 120, h: 20 },
    ],
    coins: coinArc('c33a', 500, 315, 190, 48, 9, Math.PI, 0),
    tools: { magnet: 4, bubble: 4, freeze: 5, prism: 3, vortex: 4, net: 3 },
  },

  // 34. PEARL SANCTUARY — 100-FISH GRAND SANCTUARY FINALE! (Concentric Floating Pearl Halo)
  {
    id: 34,
    name: 'Pearl Sanctuary',
    biome: 'pearl',
    subtitle: 'Pearl Atoll',
    hint: 'THE GRAND SANCTUARY! Guide all 100 fish through the floating pearl halo ring to paradise!',
    totalFish: 100,
    quota: 80,
    star2: 91,
    star3: 97,
    timeBonusSec: 95,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 165, y: 50, fishCount: 34, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
      { x: 500, y: 50, fishCount: 32, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
      { x: 835, y: 50, fishCount: 34, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 370, width: 260 }],
    terrain: [
      // Iconic broken circular halo of coral-pearl orbs orbiting the sanctuary eye!
      { kind: 'circle', cx: 500, cy: 175, r: 30, mat: MAT_DIRT },
      { kind: 'circle', cx: 340, cy: 235, r: 30, mat: MAT_ROCK },
      { kind: 'circle', cx: 660, cy: 235, r: 30, mat: MAT_ROCK },
      { kind: 'circle', cx: 295, cy: 365, r: 32, mat: MAT_CRYSTAL },
      { kind: 'circle', cx: 705, cy: 365, r: 32, mat: MAT_CRYSTAL },
      // Flat twin outer pearl sanctuary trays
      { kind: 'rect', x: 75, y: 425, w: 175, h: 24, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 750, y: 425, w: 175, h: 24, mat: MAT_ROCK, rounded: true },
    ],
    hazards: [
      { id: 'h34-c1', type: 'crab', x: 165, y: 417, minX: 95, maxX: 230, speed: 94 },
      { id: 'h34-c2', type: 'crab', x: 835, y: 417, minX: 770, maxX: 905, speed: 94 },
      { id: 'h34-s1', type: 'shark', x: 180, y: 582, minX: 45, maxX: 345, speed: 175 },
      { id: 'h34-s2', type: 'shark', x: 820, y: 582, minX: 655, maxX: 955, speed: 175 },
      { id: 'h34-p1', type: 'piranha', x: 180, y: 315, minX: 90, maxX: 280, speed: 122, dormant: true },
      { id: 'h34-p2', type: 'piranha', x: 820, y: 315, minX: 720, maxX: 910, speed: 122, dormant: true },
      { id: 'h34-g1', type: 'seagull', x: 500, y: 110, minX: 140, maxX: 860, speed: 188 },
    ],
    boulders: [
      { id: 'b34-1', x: 340, y: 180, radius: 22 },
      { id: 'b34-2', x: 500, y: 120, radius: 22 },
      { id: 'b34-3', x: 660, y: 180, radius: 22 },
    ],
    clouds: [
      { id: 'cl34-1', x: 245, y: 270, radius: 36, stormy: true },
      { id: 'cl34-2', x: 500, y: 295, radius: 38, stormy: true },
      { id: 'cl34-3', x: 755, y: 270, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 195, y: 495, width: 58, height: 160, strength: 620, cyclePeriod: 3.0 },
      { x: 805, y: 495, width: 58, height: 160, strength: 620, cyclePeriod: 3.0, phaseOffset: 1.5 },
    ],
    switches: [
      {
        id: 'sw34-1',
        type: 'water',
        x: 420,
        y: 350,
        gateRect: { x: 470, y: 390, w: 60, h: 36 },
        threshold: 9,
      },
    ],
    lavaPools: [
      { id: 'lava34-1', x: 100, y: 405, w: 115, h: 20 },
      { id: 'lava34-2', x: 785, y: 405, w: 115, h: 20 },
    ],
    teleporters: [
      { id: 'tp34-1', inX: 115, inY: 325, outX: 465, outY: 290, radius: 32, color: '#2dd4bf' },
      { id: 'tp34-2', inX: 885, inY: 325, outX: 535, outY: 290, radius: 32, color: '#fde047' },
    ],
    currents: [
      { id: 'cur34-1', x: 170, y: 215, w: 135, h: 38, vx: 380, vy: 50 },
      { id: 'cur34-2', x: 695, y: 215, w: 135, h: 38, vx: -380, vy: 50 },
    ],
    coins: coinArc('c34a', 500, 315, 200, 52, 9, Math.PI, 0),
    tools: {
      magnet: 5,
      bubble: 5,
      vortex: 5,
      prism: 4,
      freeze: 5,
      net: 5,
      bomb: 7,
      plant: 6,
      harpoon: 8,
      fan: 5,
      geyser: 4,
    },
  },

  // 35. SINKHOLE OPENING — Crystal Cenote
  {
    id: 35,
    name: 'Sinkhole Opening',
    biome: 'cenote',
    subtitle: 'Crystal Cenote',
    hint: 'Drop a Reef Sponge below the crystal fin to bounce fish past the Star Urchin!',
    totalFish: 72,
    quota: 50,
    star2: 61,
    star3: 68,
    timeBonusSec: 72,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 54, fishCount: 72, waterRate: 38, fishRate: 5.0, spreadX: 44, initialBurst: true },
    ],
    safeZones: [{ x: 345, width: 310 }],
    terrain: [
      { kind: 'capsule', x1: 30, y1: 165, x2: 335, y2: 235, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 970, y1: 165, x2: 665, y2: 235, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 430, y: 175, w: 140, h: 28, mat: MAT_DIRT, rounded: true },
      { kind: 'poly', points: [[455, 290], [545, 290], [500, 355]], mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 140, y1: 390, x2: 375, y2: 435, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 860, y1: 390, x2: 625, y2: 435, r: 16, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h35-u1', type: 'urchin', x: 250, y: 385, minX: 165, maxX: 350, speed: 68 },
      { id: 'h35-j1', type: 'jelly', x: 700, y: 315, minX: 590, maxX: 830, speed: 64 },
      { id: 'h35-s1', type: 'shark', x: 160, y: 582, minX: 35, maxX: 325, speed: 120 },
    ],
    boulders: [],
    clouds: [{ id: 'cl35-1', x: 330, y: 270, radius: 36, stormy: false }],
    geysers: [],
    switches: [],
    bumpers: [
      { id: 'bm35-1', x: 500, y: 425, radius: 22, power: 320, color: '#2dd4bf' },
    ],
    coins: coinArc('c35a', 500, 265, 185, 42, 7, Math.PI, 0),
    tools: { sponge: 4, lantern: 3, bridge: 3, bomb: 5, bubble: 3, harpoon: 5 },
  },

  // 36. MOSSY SKYLIGHT — Crystal Cenote
  {
    id: 36,
    name: 'Mossy Skylight',
    biome: 'cenote',
    subtitle: 'Crystal Cenote',
    hint: 'Use a Crystal Slide to bridge the sinkhole gap while the Cave Eddy spins fish safely in!',
    totalFish: 78,
    quota: 54,
    star2: 66,
    star3: 74,
    timeBonusSec: 76,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 720, y: 52, fishCount: 78, waterRate: 40, fishRate: 5.2, spreadX: 40, initialBurst: true },
    ],
    safeZones: [{ x: 95, width: 255 }],
    terrain: [
      // Vaulted overhang ceiling cave with sunlit skylight shaft (flipped R→L)
      { kind: 'poly', points: [[460, 125], [610, 125], [625, 190], [420, 215], [385, 170]], mat: MAT_ROCK },
      { kind: 'poly', points: [[805, 125], [965, 125], [945, 275], [825, 225]], mat: MAT_ROCK },
      { kind: 'rect', x: 645, y: 195, w: 38, h: 66, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 520, y1: 350, x2: 785, y2: 390, r: 17, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 120, y1: 325, x2: 315, y2: 295, r: 15, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h36-e1', type: 'eel', x: 355, y: 425, minX: 145, maxX: 555, speed: 92 },
      { id: 'h36-u1', type: 'urchin', x: 645, y: 344, minX: 540, maxX: 760, speed: 74 },
      { id: 'h36-s1', type: 'shark', x: 690, y: 582, minX: 390, maxX: 940, speed: 128 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    eddies: [
      { id: 'ed36-1', x: 245, y: 215, radius: 92, strength: -155, ejectX: -65, ejectY: 110 },
    ],
    lavaPools: [{ id: 'lv36-1', x: 420, y: 465, w: 95, h: 18 }],
    coins: coinArc('c36a', 490, 265, 165, 38, 7, Math.PI, 0),
    tools: { sponge: 4, bridge: 4, lantern: 3, bomb: 5, freeze: 3, harpoon: 5 },
  },

  // 37. EMERALD WELL — Crystal Cenote
  {
    id: 37,
    name: 'Emerald Well',
    biome: 'cenote',
    subtitle: 'Crystal Cenote',
    hint: 'Calm the twin jellies with a Sea Lantern and ride the bumpers straight into the well!',
    totalFish: 84,
    quota: 60,
    star2: 72,
    star3: 80,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 185, y: 52, fishCount: 42, waterRate: 30, fishRate: 4.5, spreadX: 34, initialBurst: true },
      { x: 815, y: 52, fishCount: 42, waterRate: 30, fishRate: 4.5, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      // Narrow towering emerald limestone well walls with side cavern pockets
      { kind: 'rect', x: 304, y: 185, w: 32, h: 255, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 664, y: 185, w: 32, h: 255, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 245, y: 255, w: 62, h: 28, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 693, y: 255, w: 62, h: 28, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 95, y1: 375, x2: 265, y2: 435, r: 16, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 905, y1: 375, x2: 735, y2: 435, r: 16, mat: MAT_CRYSTAL },
    ],
    hazards: [
      { id: 'h37-j1', type: 'jelly', x: 185, y: 210, minX: 85, maxX: 265, speed: 70 },
      { id: 'h37-j2', type: 'jelly', x: 815, y: 210, minX: 735, maxX: 915, speed: 70 },
      { id: 'h37-u1', type: 'eel', x: 500, y: 310, minX: 370, maxX: 630, speed: 82 },
      { id: 'h37-u2', type: 'eel', x: 500, y: 455, minX: 370, maxX: 630, speed: 82 },
    ],
    boulders: [],
    clouds: [{ id: 'cl37-1', x: 500, y: 175, radius: 40, stormy: true }],
    geysers: [],
    switches: [],
    bumpers: [
      { id: 'bm37-1', x: 435, y: 245, radius: 22, power: 330, color: '#34d399' },
      { id: 'bm37-2', x: 565, y: 380, radius: 22, power: 330, color: '#2dd4bf' },
    ],
    coins: coinArc('c37a', 500, 325, 130, 44, 8, Math.PI, 0),
    tools: { sponge: 5, lantern: 4, bridge: 4, bomb: 6, bubble: 4, harpoon: 6 },
  },

  // 38. SAPPHIRE RIFT — Cobalt Canyon
  {
    id: 38,
    name: 'Sapphire Rift',
    biome: 'abyssal_canyon',
    subtitle: 'Cobalt Canyon',
    hint: 'Draw Crystal Slides across the canyon walls to zip past the patrolling Volt Eel!',
    totalFish: 82,
    quota: 58,
    star2: 70,
    star3: 78,
    timeBonusSec: 78,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 840, y: 54, fishCount: 82, waterRate: 42, fishRate: 5.2, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 80, width: 240 }],
    terrain: [
      // Steep diagonal canyon fault-line running top-right → bottom-left (flipped R→L)
      { kind: 'capsule', x1: 885, y1: 155, x2: 595, y2: 270, r: 19, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 475, y1: 315, x2: 185, y2: 430, r: 19, mat: MAT_ROCK },
      { kind: 'rect', x: 505, y: 235, w: 68, h: 28, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 685, y1: 420, x2: 915, y2: 375, r: 16, mat: MAT_CRYSTAL },
      { kind: 'rect', x: 115, y: 170, w: 30, h: 175, mat: MAT_CRYSTAL, rounded: true },
    ],
    hazards: [
      { id: 'h38-e1', type: 'eel', x: 405, y: 205, minX: 190, maxX: 595, speed: 105 },
      { id: 'h38-j1', type: 'jelly', x: 645, y: 345, minX: 515, maxX: 820, speed: 72 },
      { id: 'h38-s1', type: 'shark', x: 650, y: 582, minX: 360, maxX: 935, speed: 136 },
    ],
    boulders: [],
    clouds: [],
    geysers: [{ x: 625, y: 495, width: 62, height: 175, strength: 600, cyclePeriod: 3.6 }],
    switches: [],
    currents: [{ id: 'cur38-1', x: 615, y: 145, w: 190, h: 36, vx: -380, vy: 25 }],
    coins: coinArc('c38a', 495, 215, 175, 38, 8, Math.PI, 0),
    tools: { bridge: 5, geyser: 3, sponge: 4, harpoon: 6, vortex: 3, magnet: 3 },
  },

  // 39. TRENCH PINBALL — Cobalt Canyon
  {
    id: 39,
    name: 'Trench Pinball',
    biome: 'abyssal_canyon',
    subtitle: 'Cobalt Canyon',
    hint: 'Let the 4 Clam Bumpers bounce the school into the center eddy—use Vortex to aim!',
    totalFish: 88,
    quota: 62,
    star2: 75,
    star3: 84,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 50, fishCount: 88, waterRate: 44, fishRate: 5.5, spreadX: 42, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      // Open arcade pinball table: twin floating slingshot triangles + angled flipper paddles
      { kind: 'poly', points: [[195, 225], [275, 275], [225, 345]], mat: MAT_CRYSTAL },
      { kind: 'poly', points: [[805, 225], [725, 275], [775, 345]], mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 270, y1: 395, x2: 430, y2: 435, r: 14, mat: MAT_ROCK },
      { kind: 'capsule', x1: 730, y1: 395, x2: 570, y2: 435, r: 14, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h39-u1', type: 'urchin', x: 350, y: 385, minX: 290, maxX: 410, speed: 78 },
      { id: 'h39-u2', type: 'urchin', x: 650, y: 385, minX: 590, maxX: 710, speed: 78 },
      { id: 'h39-e1', type: 'eel', x: 500, y: 475, minX: 260, maxX: 740, speed: 108 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    bumpers: [
      { id: 'bm39-1', x: 345, y: 215, radius: 22, power: 340, color: '#38bdf8' },
      { id: 'bm39-2', x: 655, y: 215, radius: 22, power: 340, color: '#38bdf8' },
      { id: 'bm39-3', x: 255, y: 305, radius: 20, power: 320, color: '#a78bfa' },
      { id: 'bm39-4', x: 745, y: 305, radius: 20, power: 320, color: '#a78bfa' },
    ],
    eddies: [
      { id: 'ed39-1', x: 500, y: 295, radius: 88, strength: 165, ejectX: 0, ejectY: 130 },
    ],
    coins: coinArc('c39a', 500, 295, 165, 50, 8, Math.PI, 0),
    tools: { bridge: 4, sponge: 5, vortex: 4, geyser: 3, magnet: 3, harpoon: 6 },
  },

  // 40. DEEP SPIRE ARCH — Cobalt Canyon
  {
    id: 40,
    name: 'Deep Spire Arch',
    biome: 'abyssal_canyon',
    subtitle: 'Cobalt Canyon',
    hint: 'Trip the canyon gate with water, cool the vents, and slide past the twin Volt Eels!',
    totalFish: 94,
    quota: 68,
    star2: 81,
    star3: 90,
    timeBonusSec: 84,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 210, y: 52, fishCount: 47, waterRate: 32, fishRate: 4.8, spreadX: 34, initialBurst: true },
      { x: 790, y: 52, fishCount: 47, waterRate: 32, fishRate: 4.8, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 370, width: 260 }],
    terrain: [
      { kind: 'capsule', x1: 20, y1: 185, x2: 335, y2: 245, r: 17, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 980, y1: 185, x2: 665, y2: 245, r: 17, mat: MAT_CRYSTAL },
      { kind: 'rect', x: 300, y: 205, w: 38, h: 66, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 662, y: 205, w: 38, h: 66, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 260, y: 380, w: 480, h: 24, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h40-e1', type: 'eel', x: 220, y: 315, minX: 90, maxX: 430, speed: 108 },
      { id: 'h40-e2', type: 'eel', x: 780, y: 315, minX: 570, maxX: 910, speed: 108 },
      { id: 'h40-s1', type: 'shark', x: 150, y: 582, minX: 35, maxX: 345, speed: 145 },
      { id: 'h40-s2', type: 'shark', x: 850, y: 582, minX: 655, maxX: 965, speed: 145 },
    ],
    boulders: [],
    clouds: [{ id: 'cl40-1', x: 500, y: 205, radius: 42, stormy: true }],
    geysers: [{ x: 500, y: 495, width: 64, height: 150, strength: 580, cyclePeriod: 3.4 }],
    switches: [
      {
        id: 'sw40-1',
        type: 'water',
        x: 425,
        y: 335,
        gateRect: { x: 468, y: 380, w: 64, h: 30 },
        threshold: 7,
      },
    ],
    bumpers: [
      { id: 'bm40-1', x: 145, y: 395, radius: 22, power: 340, color: '#60a5fa' },
      { id: 'bm40-2', x: 855, y: 395, radius: 22, power: 340, color: '#60a5fa' },
    ],
    coins: coinArc('c40a', 500, 290, 195, 44, 9, Math.PI, 0),
    tools: { bridge: 5, sponge: 5, geyser: 4, harpoon: 7, vortex: 4, magnet: 4, bomb: 5 },
  },

  // 41. GOLDEN ALCOVE — Honeycomb Grotto
  {
    id: 41,
    name: 'Golden Alcove',
    biome: 'amber_grotto',
    subtitle: 'Honeycomb Grotto',
    hint: 'Freeze the warm honey springs or bounce right over them with a Reef Sponge!',
    totalFish: 82,
    quota: 58,
    star2: 70,
    star3: 78,
    timeBonusSec: 78,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 54, fishCount: 82, waterRate: 40, fishRate: 5.2, spreadX: 40, initialBurst: true },
    ],
    safeZones: [{ x: 655, width: 250 }],
    terrain: [
      // Honeycomb hex cluster: 6 scattered rounded amber cells suspended mid-screen
      { kind: 'circle', cx: 340, cy: 205, r: 34, mat: MAT_ROCK },
      { kind: 'circle', cx: 655, cy: 205, r: 34, mat: MAT_ROCK },
      { kind: 'circle', cx: 205, cy: 310, r: 32, mat: MAT_DIRT },
      { kind: 'circle', cx: 500, cy: 305, r: 38, mat: MAT_ROCK },
      { kind: 'circle', cx: 795, cy: 310, r: 32, mat: MAT_DIRT },
      { kind: 'circle', cx: 365, cy: 405, r: 34, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h41-u1', type: 'urchin', x: 500, y: 249, minX: 486, maxX: 514, speed: 50 },
      { id: 'h41-j1', type: 'jelly', x: 745, y: 405, minX: 600, maxX: 900, speed: 74 },
      { id: 'h41-s1', type: 'shark', x: 320, y: 582, minX: 45, maxX: 615, speed: 138 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    lavaPools: [{ id: 'lv41-1', x: 135, y: 445, w: 115, h: 20 }],
    bumpers: [{ id: 'bm41-1', x: 645, y: 395, radius: 22, power: 330, color: '#fbbf24' }],
    coins: coinArc('c41a', 500, 235, 175, 42, 8, Math.PI, 0),
    tools: { lantern: 4, sponge: 4, freeze: 4, prism: 3, bomb: 5, net: 3 },
  },

  // 42. SUNBEAM VAULT — Honeycomb Grotto
  {
    id: 42,
    name: 'Sunbeam Vault',
    biome: 'amber_grotto',
    subtitle: 'Honeycomb Grotto',
    hint: 'Shine a Sea Lantern in the vault to soothe critters while opening the golden gate!',
    totalFish: 88,
    quota: 64,
    star2: 76,
    star3: 84,
    timeBonusSec: 82,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 165, y: 52, fishCount: 44, waterRate: 30, fishRate: 4.6, spreadX: 36, initialBurst: true },
      { x: 835, y: 52, fishCount: 44, waterRate: 30, fishRate: 4.6, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      // Rounded overhead cave lobes framing twin curved golden side shafts
      { kind: 'circle', cx: 360, cy: 175, r: 58, mat: MAT_ROCK },
      { kind: 'circle', cx: 640, cy: 175, r: 58, mat: MAT_ROCK },
      { kind: 'capsule', x1: 95, y1: 305, x2: 265, y2: 405, r: 19, mat: MAT_ROCK },
      { kind: 'capsule', x1: 905, y1: 305, x2: 735, y2: 405, r: 19, mat: MAT_ROCK },
      { kind: 'rect', x: 425, y: 355, w: 150, h: 24, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h42-e1', type: 'eel', x: 500, y: 280, minX: 285, maxX: 715, speed: 110 },
      { id: 'h42-u1', type: 'urchin', x: 175, y: 334, minX: 115, maxX: 240, speed: 84 },
      { id: 'h42-u2', type: 'urchin', x: 825, y: 334, minX: 760, maxX: 885, speed: 84 },
      { id: 'h42-j1', type: 'jelly', x: 500, y: 435, minX: 300, maxX: 700, speed: 70 },
    ],
    boulders: [],
    clouds: [{ id: 'cl42-1', x: 500, y: 175, radius: 42, stormy: true }],
    geysers: [],
    switches: [
      {
        id: 'sw42-1',
        type: 'water',
        x: 410,
        y: 305,
        gateRect: { x: 468, y: 355, w: 64, h: 30 },
        threshold: 8,
      },
    ],
    eddies: [
      { id: 'ed42-1', x: 245, y: 285, radius: 78, strength: 145, ejectX: 110, ejectY: 45 },
      { id: 'ed42-2', x: 755, y: 285, radius: 78, strength: -145, ejectX: -110, ejectY: 45 },
    ],
    coins: coinArc('c42a', 500, 295, 190, 44, 8, Math.PI, 0),
    tools: { lantern: 5, sponge: 5, freeze: 4, prism: 3, bomb: 6, net: 4 },
  },

  // 43. NECTAR CASCADE — Honeycomb Grotto
  {
    id: 43,
    name: 'Nectar Cascade',
    biome: 'amber_grotto',
    subtitle: 'Honeycomb Grotto',
    hint: 'Use Sun Prism to cool both golden pools and warp the school straight home!',
    totalFish: 94,
    quota: 70,
    star2: 82,
    star3: 90,
    timeBonusSec: 86,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 835, y: 52, fishCount: 94, waterRate: 46, fishRate: 5.6, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 90, width: 245 }],
    terrain: [
      // Zig-zag ribbon falls: 3 long thin alternating shelves (R→L, L→R, R→L)
      { kind: 'capsule', x1: 930, y1: 185, x2: 395, y2: 225, r: 13, mat: MAT_ROCK },
      { kind: 'rect', x: 355, y: 205, w: 42, h: 34, mat: MAT_DIRT, rounded: true },
      { kind: 'capsule', x1: 75, y1: 305, x2: 615, y2: 340, r: 13, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 925, y1: 425, x2: 380, y2: 455, r: 13, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h43-j1', type: 'jelly', x: 215, y: 245, minX: 100, maxX: 330, speed: 78 },
      { id: 'h43-u1', type: 'urchin', x: 645, y: 420, minX: 410, maxX: 895, speed: 86 },
      { id: 'h43-e1', type: 'eel', x: 765, y: 315, minX: 655, maxX: 915, speed: 112 },
    ],
    boulders: [],
    clouds: [{ id: 'cl43-1', x: 520, y: 150, radius: 38, stormy: true }],
    geysers: [],
    switches: [],
    lavaPools: [
      { id: 'lv43-1', x: 145, y: 465, w: 120, h: 20 },
      { id: 'lv43-2', x: 685, y: 485, w: 120, h: 20 },
    ],
    teleporters: [
      { id: 'tp43-1', inX: 525, inY: 385, outX: 215, outY: 200, radius: 32, color: '#fbbf24' },
    ],
    bumpers: [
      { id: 'bm43-1', x: 745, y: 265, radius: 22, power: 330, color: '#fbbf24' },
      { id: 'bm43-2', x: 315, y: 390, radius: 22, power: 330, color: '#f59e0b' },
    ],
    coins: coinArc('c43a', 510, 275, 175, 38, 8, Math.PI, 0),
    tools: { lantern: 5, sponge: 5, freeze: 5, prism: 4, bomb: 6, net: 4 },
  },

  // 44. PRISM TUNNEL — Opal Sea Caves
  {
    id: 44,
    name: 'Prism Tunnel',
    biome: 'opal_trench',
    subtitle: 'Opal Sea Caves',
    hint: 'Bridge the crystal tunnel with a Crystal Slide and shield the school with Pearl Bubbles!',
    totalFish: 88,
    quota: 64,
    star2: 76,
    star3: 84,
    timeBonusSec: 82,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 165, y: 54, fishCount: 88, waterRate: 44, fishRate: 5.4, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 660, width: 255 }],
    terrain: [
      // Twin parallel diagonal crystal corridor beams cutting cleanly L→R
      { kind: 'capsule', x1: 80, y1: 165, x2: 575, y2: 320, r: 16, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 370, y1: 225, x2: 920, y2: 400, r: 16, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 125, y1: 345, x2: 485, y2: 455, r: 15, mat: MAT_ROCK },
      { kind: 'rect', x: 560, y: 410, w: 72, h: 24, mat: MAT_CRYSTAL, rounded: true },
    ],
    hazards: [
      { id: 'h44-j1', type: 'jelly', x: 750, y: 210, minX: 590, maxX: 900, speed: 80 },
      { id: 'h44-j2', type: 'jelly', x: 240, y: 295, minX: 110, maxX: 370, speed: 80 },
      { id: 'h44-e1', type: 'eel', x: 685, y: 472, minX: 525, maxX: 885, speed: 114 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    currents: [{ id: 'cur44-1', x: 265, y: 220, w: 195, h: 40, vx: 380, vy: 95 }],
    coins: coinArc('c44a', 525, 225, 190, 40, 8, Math.PI, 0),
    tools: { lantern: 4, bridge: 5, prism: 3, bubble: 4, magnet: 4, harpoon: 6 },
  },

  // 45. AURORA GEODE — Opal Sea Caves
  {
    id: 45,
    name: 'Aurora Geode',
    biome: 'opal_trench',
    subtitle: 'Opal Sea Caves',
    hint: 'Counter-spinning eddies feed the geode core—guide fish cleanly between the Clam Bumpers!',
    totalFish: 96,
    quota: 72,
    star2: 84,
    star3: 92,
    timeBonusSec: 86,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 205, y: 52, fishCount: 48, waterRate: 32, fishRate: 4.8, spreadX: 36, initialBurst: true },
      { x: 795, y: 52, fishCount: 48, waterRate: 32, fishRate: 4.8, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 370, width: 260 }],
    terrain: [
      // Split geode cavern jaws: scalloped crystal arc shells framing an open aurora chamber
      { kind: 'poly', points: [[155, 185], [315, 155], [440, 175], [420, 205], [295, 190], [185, 235]], mat: MAT_CRYSTAL },
      { kind: 'poly', points: [[845, 185], [685, 155], [560, 175], [580, 205], [705, 190], [815, 235]], mat: MAT_CRYSTAL },
      { kind: 'poly', points: [[140, 405], [295, 455], [370, 455], [355, 422], [285, 418], [170, 368]], mat: MAT_CRYSTAL },
      { kind: 'poly', points: [[860, 405], [705, 455], [630, 455], [645, 422], [715, 418], [830, 368]], mat: MAT_CRYSTAL },
      { kind: 'rect', x: 472, y: 170, w: 56, h: 30, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h45-u1', type: 'jelly', x: 245, y: 315, minX: 115, maxX: 360, speed: 78 },
      { id: 'h45-u2', type: 'jelly', x: 755, y: 315, minX: 640, maxX: 885, speed: 78 },
      { id: 'h45-e1', type: 'eel', x: 500, y: 270, minX: 280, maxX: 720, speed: 118 },
      { id: 'h45-s1', type: 'shark', x: 155, y: 582, minX: 35, maxX: 345, speed: 150 },
      { id: 'h45-s2', type: 'shark', x: 845, y: 582, minX: 655, maxX: 965, speed: 150 },
    ],
    boulders: [],
    clouds: [{ id: 'cl45-1', x: 500, y: 175, radius: 42, stormy: true }],
    geysers: [],
    switches: [],
    eddies: [
      { id: 'ed45-1', x: 355, y: 345, radius: 82, strength: 165, ejectX: 95, ejectY: 75 },
      { id: 'ed45-2', x: 645, y: 345, radius: 82, strength: -165, ejectX: -95, ejectY: 75 },
    ],
    bumpers: [
      { id: 'bm45-1', x: 430, y: 395, radius: 22, power: 335, color: '#e879f9' },
      { id: 'bm45-2', x: 570, y: 395, radius: 22, power: 335, color: '#a78bfa' },
      { id: 'bm45-3', x: 500, y: 325, radius: 20, power: 310, color: '#67e8f9' },
    ],
    teleporters: [
      { id: 'tp45-1', inX: 115, inY: 315, outX: 465, outY: 235, radius: 30, color: '#c084fc' },
      { id: 'tp45-2', inX: 885, inY: 315, outX: 535, outY: 235, radius: 30, color: '#67e8f9' },
    ],
    coins: coinArc('c45a', 500, 315, 200, 48, 9, Math.PI, 0),
    tools: { lantern: 5, bridge: 5, prism: 4, bubble: 5, magnet: 4, harpoon: 7 },
  },

  // 46. OPAL CATHEDRAL — 110-FISH GRAND CAVERN FINALE!
  {
    id: 46,
    name: 'Opal Cathedral',
    biome: 'opal_trench',
    subtitle: 'Opal Sea Caves',
    hint: 'THE CRYSTAL FINALE! Master slides, lanterns, sponges & prisms to save all 110 fish!',
    totalFish: 110,
    quota: 84,
    star2: 96,
    star3: 105,
    timeBonusSec: 98,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 160, y: 48, fishCount: 37, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
      { x: 500, y: 48, fishCount: 36, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
      { x: 840, y: 48, fishCount: 37, waterRate: 30, fishRate: 4.8, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 355, width: 290 }],
    terrain: [
      // Soaring Gothic flying-buttress spires curving outward from a tall central bell spire
      { kind: 'poly', points: [[462, 265], [500, 145], [538, 265]], mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 455, y1: 215, x2: 245, y2: 330, r: 14, mat: MAT_CRYSTAL },
      { kind: 'capsule', x1: 545, y1: 215, x2: 755, y2: 330, r: 14, mat: MAT_CRYSTAL },
      { kind: 'rect', x: 210, y: 295, w: 32, h: 155, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 758, y: 295, w: 32, h: 155, mat: MAT_ROCK, rounded: true },
      { kind: 'rect', x: 360, y: 315, w: 60, h: 24, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 580, y: 315, w: 60, h: 24, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h46-u1', type: 'urchin', x: 390, y: 299, minX: 374, maxX: 406, speed: 60 },
      { id: 'h46-u2', type: 'urchin', x: 610, y: 299, minX: 594, maxX: 626, speed: 60 },
      { id: 'h46-j1', type: 'jelly', x: 120, y: 270, minX: 55, maxX: 185, speed: 84 },
      { id: 'h46-j2', type: 'jelly', x: 880, y: 270, minX: 815, maxX: 945, speed: 84 },
      { id: 'h46-e1', type: 'eel', x: 500, y: 395, minX: 275, maxX: 725, speed: 122 },
      { id: 'h46-s1', type: 'shark', x: 170, y: 582, minX: 66, maxX: 335, speed: 162 },
      { id: 'h46-s2', type: 'shark', x: 830, y: 582, minX: 665, maxX: 934, speed: 162 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl46-1', x: 315, y: 185, radius: 36, stormy: true },
      { id: 'cl46-2', x: 685, y: 185, radius: 36, stormy: true },
    ],
    geysers: [
      { x: 145, y: 495, width: 58, height: 155, strength: 620, cyclePeriod: 3.1 },
      { x: 855, y: 495, width: 58, height: 155, strength: 620, cyclePeriod: 3.1, phaseOffset: 1.5 },
    ],
    switches: [
      {
        id: 'sw46-1',
        type: 'water',
        x: 455,
        y: 350,
        gateRect: { x: 468, y: 395, w: 64, h: 28 },
        threshold: 9,
      },
    ],
    lavaPools: [
      { id: 'lv46-1', x: 260, y: 460, w: 90, h: 18 },
      { id: 'lv46-2', x: 650, y: 460, w: 90, h: 18 },
    ],
    bumpers: [
      { id: 'bm46-1', x: 140, y: 370, radius: 22, power: 345, color: '#e879f9' },
      { id: 'bm46-2', x: 860, y: 370, radius: 22, power: 345, color: '#67e8f9' },
      { id: 'bm46-3', x: 310, y: 430, radius: 20, power: 325, color: '#fbbf24' },
      { id: 'bm46-4', x: 690, y: 430, radius: 20, power: 325, color: '#fbbf24' },
    ],
    eddies: [
      { id: 'ed46-1', x: 320, y: 240, radius: 72, strength: 165, ejectX: 110, ejectY: 45 },
      { id: 'ed46-2', x: 680, y: 240, radius: 72, strength: -165, ejectX: -110, ejectY: 45 },
    ],
    coins: coinArc('c46a', 500, 315, 210, 52, 9, Math.PI, 0),
    tools: {
      lantern: 5,
      bridge: 5,
      sponge: 5,
      prism: 4,
      bubble: 5,
      magnet: 5,
      freeze: 5,
      bomb: 7,
      harpoon: 8,
      net: 4,
      vortex: 4,
    },
  },
];

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function createSurvivalLevel(wave: number): LevelDef {
  const biomes: BiomeId[] = [
    'tropical',
    'canyon',
    'arctic',
    'volcano',
    'jungle',
    'coral',
    'sakura',
    'aurora',
    'meadow',
    'pearl',
    'cenote',
    'abyssal_canyon',
    'amber_grotto',
    'opal_trench',
  ];
  const biome = biomes[(wave - 1) % biomes.length];
  const fishCount = 60 + wave * 12;
  const shift = (wave % 2 === 0 ? -1 : 1) * 70;
  return {
    id: 100 + wave,
    name: `Survival Wave ${wave}`,
    biome,
    subtitle: 'Endless Cyclone',
    hint: 'Keep the flow alive as the storm grows fiercer!',
    totalFish: fishCount,
    quota: Math.round(fishCount * 0.55),
    star2: Math.round(fishCount * 0.72),
    star3: Math.round(fishCount * 0.88),
    timeBonusSec: 60,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 280 + shift * 0.5,
        y: 58,
        fishCount: Math.ceil(fishCount / 2),
        waterRate: 26,
        fishRate: 3.4 + wave * 0.2,
        spreadX: 46,
        initialBurst: true,
      },
      {
        x: 720 + shift * 0.5,
        y: 58,
        fishCount: Math.floor(fishCount / 2),
        waterRate: 26,
        fishRate: 3.4 + wave * 0.2,
        spreadX: 46,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 350 + shift, width: 260 }],
    terrain: [
      { kind: 'capsule', x1: 60, y1: 230, x2: 330, y2: 300, r: 18, mat: biome === 'arctic' ? MAT_ICE : biome === 'opal_trench' || biome === 'abyssal_canyon' ? MAT_CRYSTAL : MAT_ROCK },
      { kind: 'capsule', x1: 940, y1: 230, x2: 670, y2: 300, r: 18, mat: biome === 'arctic' ? MAT_ICE : biome === 'opal_trench' || biome === 'abyssal_canyon' ? MAT_CRYSTAL : MAT_ROCK },
      { kind: 'rect', x: 325, y: 245, w: 36, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 640, y: 245, w: 36, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'circle', cx: 500 - shift * 0.4, cy: 365, r: 30, mat: MAT_DIRT },
    ],
    hazards: [
      { id: `sv-s1-${wave}`, type: 'shark', x: 160, y: 582, minX: 35, maxX: Math.max(120, 320 + shift), speed: 95 + wave * 12 },
      { id: `sv-s2-${wave}`, type: 'shark', x: 840, y: 582, minX: Math.min(880, 640 + shift), maxX: 965, speed: 95 + wave * 12 },
      { id: `sv-g1-${wave}`, type: 'seagull', x: 300, y: 150, minX: 90, maxX: 910, speed: 120 + wave * 10 },
      { id: `sv-p1-${wave}`, type: wave % 3 === 0 ? 'jelly' : wave % 2 === 0 ? 'eel' : 'piranha', x: 500, y: 220, minX: 320, maxX: 680, speed: 75 + wave * 8, dormant: wave % 2 !== 0 },
    ],
    boulders: [],
    clouds: wave >= 2 ? [{ id: `sv-cl-${wave}`, x: 500 + shift, y: 220, radius: 40, stormy: true }] : [],
    geysers: wave >= 3 ? [{ x: 500, y: 495, width: 64, height: 185, strength: 520, cyclePeriod: 4 }] : [],
    switches: [],
    coins: coinArc(`sv-c-${wave}`, 500, 290, 140, 30, 5, Math.PI, 0),
    tools: {
      bomb: 5,
      plant: 4,
      harpoon: 6,
      fan: 3,
      freeze: 3,
      vortex: 2,
      net: 3,
      bubble: 2,
      magnet: 2,
      geyser: 2,
      prism: 2,
      sponge: 2,
      lantern: 2,
      bridge: 2,
    },
  };
}
