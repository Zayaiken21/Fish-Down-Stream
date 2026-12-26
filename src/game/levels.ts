import {
  MAT_DIRT,
  MAT_EMPTY,
  MAT_ICE,
  MAT_ROCK,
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

  // 03. GULL ALLEY — Tropical Lagoon
  {
    id: 3,
    name: 'Gull Alley',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Use the Harpoon to fend off swooping gulls and waking piranhas.',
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
      // Upper twin shelves with dirt plug
      { kind: 'capsule', x1: 20, y1: 180, x2: 410, y2: 240, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 980, y1: 180, x2: 590, y2: 240, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 410, y: 222, w: 180, h: 36, mat: MAT_DIRT, rounded: true },
      // Mid island splitting the flow slightly
      { kind: 'circle', cx: 500, cy: 365, r: 34, mat: MAT_DIRT },
      // Catching side bowls
      { kind: 'poly', points: [[150, 345], [350, 445], [350, 476], [130, 385]], mat: MAT_ROCK },
      { kind: 'poly', points: [[850, 345], [650, 445], [650, 476], [870, 385]], mat: MAT_ROCK },
      // Outer frames
      { kind: 'rect', x: 0, y: 240, w: 90, h: 320, mat: MAT_ROCK },
      { kind: 'rect', x: 910, y: 240, w: 90, h: 320, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h3-g1', type: 'seagull', x: 260, y: 155, minX: 120, maxX: 880, speed: 125 },
      { id: 'h3-g2', type: 'seagull', x: 740, y: 295, minX: 130, maxX: 870, speed: 140 },
      { id: 'h3-p1', type: 'piranha', x: 315, y: 405, minX: 220, maxX: 390, speed: 75, dormant: true },
      { id: 'h3-p2', type: 'piranha', x: 685, y: 405, minX: 610, maxX: 780, speed: 75, dormant: true },
      { id: 'h3-s1', type: 'shark', x: 210, y: 582, minX: 98, maxX: 325, speed: 75 },
      { id: 'h3-s2', type: 'shark', x: 790, y: 582, minX: 675, maxX: 902, speed: 75 },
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

  // 04. CATCH & BOUNCE — Tropical Lagoon
  {
    id: 4,
    name: 'Catch & Bounce',
    biome: 'tropical',
    subtitle: 'Tropical Lagoon',
    hint: 'Drag to stretch a Safety Net that bounces falling fish across the cliff gap.',
    totalFish: 60,
    quota: 38,
    star2: 47,
    star3: 54,
    timeBonusSec: 60,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 195,
        y: 58,
        fishCount: 60,
        waterRate: 34,
        fishRate: 4.5,
        spreadX: 38,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 655, width: 255 }],
    terrain: [
      // Launch cliff on left
      { kind: 'poly', points: [[0, 120], [120, 150], [295, 235], [270, 275], [0, 275]], mat: MAT_ROCK },
      // Destructible crest at edge of launch cliff
      { kind: 'rect', x: 262, y: 195, w: 36, h: 48, mat: MAT_DIRT, rounded: true },
      // Mid flat platform that catches bounced fish and slides them right
      { kind: 'capsule', x1: 470, y1: 315, x2: 745, y2: 390, r: 18, mat: MAT_ROCK },
      // Right dirt wall blocking end of slide
      { kind: 'rect', x: 705, y: 315, w: 46, h: 85, mat: MAT_DIRT, rounded: true },
      // Right boundary cliff
      { kind: 'poly', points: [[920, 190], [1000, 160], [1000, 560], [925, 560]], mat: MAT_ROCK },
      // Underwater rock separator so left water stays a shark zone
      { kind: 'rect', x: 0, y: 470, w: 120, h: 90, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h4-s1', type: 'shark', x: 240, y: 582, minX: 130, maxX: 620, speed: 105 },
      { id: 'h4-g1', type: 'seagull', x: 560, y: 180, minX: 330, maxX: 860, speed: 135 },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c4a', 410, 240, 85, 55, 5, Math.PI * 0.9, Math.PI * 0.1),
    ],
    tools: { net: 4, bomb: 4, plant: 3, harpoon: 4 },
  },

  // 05. TRADEWIND PASS — Geyser Canyon
  {
    id: 5,
    name: 'Tradewind Pass',
    biome: 'canyon',
    subtitle: 'Geyser Canyon',
    hint: 'Aim a Fan right to disperse the storm cloud and spin the wind switch open!',
    totalFish: 65,
    quota: 42,
    star2: 52,
    star3: 59,
    timeBonusSec: 65,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 195,
        y: 62,
        fishCount: 65,
        waterRate: 35,
        fishRate: 4.5,
        spreadX: 40,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 655, width: 255 }],
    terrain: [
      // Left bowl holding water while player sets fan
      { kind: 'poly', points: [[0, 120], [110, 160], [110, 315], [0, 315]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 95, y1: 295, x2: 390, y2: 330, r: 18, mat: MAT_ROCK },
      // Sandstone bridge after the gap leading to safe zone
      { kind: 'capsule', x1: 490, y1: 325, x2: 750, y2: 405, r: 18, mat: MAT_ROCK },
      // Destructible shelf lip
      { kind: 'rect', x: 355, y: 268, w: 38, h: 68, mat: MAT_DIRT, rounded: true },
      // Right canyon wall
      { kind: 'poly', points: [[920, 140], [1000, 120], [1000, 560], [925, 560]], mat: MAT_ROCK },
      // Lower sandstone deflector
      { kind: 'capsule', x1: 470, y1: 420, x2: 645, y2: 475, r: 16, mat: MAT_DIRT },
    ],
    hazards: [
      { id: 'h5-s1', type: 'shark', x: 320, y: 582, minX: 40, maxX: 620, speed: 105 },
      { id: 'h5-b1', type: 'bug', x: 600, y: 170, minX: 440, maxX: 840, speed: 110 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl5-1', x: 435, y: 235, radius: 44, stormy: true },
    ],
    geysers: [],
    switches: [
      {
        id: 'sw5-1',
        type: 'wind',
        x: 590,
        y: 265,
        gateRect: { x: 685, y: 290, w: 26, h: 98 },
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
      { id: 'h6-p1', type: 'piranha', x: 455, y: 345, minX: 385, maxX: 525, speed: 78, dormant: true },
      { id: 'h6-b1', type: 'bug', x: 470, y: 180, minX: 250, maxX: 690, speed: 120 },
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

  // 07. BOULDER CASCADE — Geyser Canyon
  {
    id: 7,
    name: 'Boulder Cascade',
    biome: 'canyon',
    subtitle: 'Geyser Canyon',
    hint: 'Choose left, right, or split the school into BOTH safe buoy zones!',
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
      { x: 85, width: 215 },
      { x: 700, width: 215 },
    ],
    terrain: [
      // Central splitter pyramid
      { kind: 'poly', points: [[445, 235], [500, 175], [555, 235], [555, 290], [445, 290]], mat: MAT_ROCK },
      // Two destructible boulder shelves
      { kind: 'rect', x: 280, y: 245, w: 145, h: 24, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 575, y: 245, w: 145, h: 24, mat: MAT_DIRT, rounded: true },
      // Sweeping ramps outward toward both safe zones
      { kind: 'capsule', x1: 445, y1: 310, x2: 195, y2: 415, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 555, y1: 310, x2: 805, y2: 415, r: 18, mat: MAT_ROCK },
      // Outer cliff walls framing the safe zones
      { kind: 'rect', x: 0, y: 120, w: 72, h: 440, mat: MAT_ROCK },
      { kind: 'rect', x: 928, y: 120, w: 72, h: 440, mat: MAT_ROCK },
      // Destructible seals near lower exits
      { kind: 'rect', x: 180, y: 350, w: 32, h: 65, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 788, y: 350, w: 32, h: 65, mat: MAT_DIRT, rounded: true },
    ],
    hazards: [
      { id: 'h7-s1', type: 'shark', x: 500, y: 582, minX: 330, maxX: 670, speed: 120 },
      { id: 'h7-g1', type: 'seagull', x: 220, y: 140, minX: 90, maxX: 460, speed: 125 },
      { id: 'h7-b1', type: 'bug', x: 760, y: 140, minX: 540, maxX: 900, speed: 125 },
      { id: 'h7-p1', type: 'piranha', x: 280, y: 365, minX: 215, maxX: 390, speed: 75, dormant: true },
    ],
    boulders: [
      { id: 'b7-1', x: 355, y: 215, radius: 26 },
      { id: 'b7-2', x: 645, y: 215, radius: 26 },
    ],
    clouds: [
      { id: 'cl7-1', x: 690, y: 320, radius: 38, stormy: true },
    ],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c7a', 200, 315, 45, 20, 3, Math.PI, 0),
      ...coinArc('c7b', 800, 315, 45, 20, 3, Math.PI, 0),
    ],
    tools: { bomb: 5, plant: 4, harpoon: 5, fan: 3, net: 2 },
  },

  // 08. FROSTBITE CROSSING — Aurora Glacier
  {
    id: 8,
    name: 'Frostbite Crossing',
    biome: 'arctic',
    subtitle: 'Aurora Glacier',
    hint: 'Use Freeze on pooled water to forge solid ice bridges across the glacier gap!',
    totalFish: 80,
    quota: 52,
    star2: 64,
    star3: 73,
    timeBonusSec: 70,
    waterLineY: WATER_LINE_Y,
    spawners: [
      {
        x: 185,
        y: 62,
        fishCount: 80,
        waterRate: 38,
        fishRate: 4.8,
        spreadX: 42,
        initialBurst: true,
      },
    ],
    safeZones: [{ x: 635, width: 270 }],
    terrain: [
      // Left glacier chute
      { kind: 'poly', points: [[0, 120], [100, 150], [100, 290], [0, 290]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 85, y1: 270, x2: 335, y2: 315, r: 18, mat: MAT_ICE },
      // Gap between x=335 and x=475 (player can freeze water, grow plant, or stretch net!)
      { kind: 'capsule', x1: 475, y1: 318, x2: 745, y2: 390, r: 18, mat: MAT_ICE },
      // Destructible snowpack cork near top right
      { kind: 'rect', x: 705, y: 312, w: 46, h: 86, mat: MAT_DIRT, rounded: true },
      // Lower catch shelf if water leaks into the gap
      { kind: 'capsule', x1: 295, y1: 405, x2: 505, y2: 405, r: 16, mat: MAT_ROCK },
      // Right boundary cliff
      { kind: 'rect', x: 920, y: 120, w: 80, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h8-s1', type: 'shark', x: 240, y: 582, minX: 40, maxX: 600, speed: 122 },
      { id: 'h8-g1', type: 'seagull', x: 580, y: 165, minX: 250, maxX: 880, speed: 140 },
      { id: 'h8-p1', type: 'piranha', x: 410, y: 375, minX: 330, maxX: 485, speed: 80, dormant: true },
    ],
    boulders: [],
    clouds: [],
    geysers: [],
    switches: [],
    coins: [
      ...coinArc('c8a', 415, 255, 70, 26, 5, Math.PI, 0),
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
      // Deep glacier vault on left-center
      { kind: 'poly', points: [[0, 120], [160, 150], [160, 465], [0, 465]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 155, y1: 455, x2: 505, y2: 455, r: 22, mat: MAT_ROCK },
      { kind: 'capsule', x1: 505, y1: 455, x2: 535, y2: 275, r: 20, mat: MAT_ROCK },
      // Elevated ice slide into the safe zone
      { kind: 'capsule', x1: 545, y1: 275, x2: 795, y2: 365, r: 18, mat: MAT_ICE },
      // Destructible ice icicle wall on the slide
      { kind: 'rect', x: 660, y: 245, w: 38, h: 85, mat: MAT_ICE, rounded: true },
      // Right boundary cliff
      { kind: 'rect', x: 938, y: 120, w: 62, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h9-s1', type: 'shark', x: 350, y: 582, minX: 40, maxX: 655, speed: 125 },
      { id: 'h9-g1', type: 'seagull', x: 640, y: 145, minX: 280, maxX: 880, speed: 148 },
      { id: 'h9-p1', type: 'piranha', x: 295, y: 400, minX: 200, maxX: 465, speed: 85, dormant: true },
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
];

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function createSurvivalLevel(wave: number): LevelDef {
  const biomes: Array<'tropical' | 'canyon' | 'arctic'> = ['tropical', 'canyon', 'arctic'];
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
      { kind: 'capsule', x1: 60, y1: 230, x2: 330, y2: 300, r: 18, mat: biome === 'arctic' ? MAT_ICE : MAT_ROCK },
      { kind: 'capsule', x1: 940, y1: 230, x2: 670, y2: 300, r: 18, mat: biome === 'arctic' ? MAT_ICE : MAT_ROCK },
      { kind: 'rect', x: 325, y: 245, w: 36, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 640, y: 245, w: 36, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'circle', cx: 500 - shift * 0.4, cy: 365, r: 30, mat: MAT_DIRT },
    ],
    hazards: [
      { id: `sv-s1-${wave}`, type: 'shark', x: 160, y: 582, minX: 35, maxX: Math.max(120, 320 + shift), speed: 95 + wave * 12 },
      { id: `sv-s2-${wave}`, type: 'shark', x: 840, y: 582, minX: Math.min(880, 640 + shift), maxX: 965, speed: 95 + wave * 12 },
      { id: `sv-g1-${wave}`, type: 'seagull', x: 300, y: 150, minX: 90, maxX: 910, speed: 120 + wave * 10 },
      { id: `sv-p1-${wave}`, type: 'piranha', x: 500, y: 315, minX: 320, maxX: 680, speed: 75 + wave * 8, dormant: true },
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
    },
  };
}
