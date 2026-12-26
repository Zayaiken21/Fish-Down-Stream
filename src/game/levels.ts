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

  // ==========================================================
  // CHAMPIONSHIP EXPANSION — 12 HARDER MAPS ACROSS 3 NEW BIOMES
  // ==========================================================

  // 11. EMBER SPILL — Magma Caldera
  {
    id: 11,
    name: 'Ember Spill',
    biome: 'volcano',
    subtitle: 'Magma Caldera',
    hint: 'Freeze the glowing lava pool into a safe bridge before blasting the basalt dam!',
    totalFish: 65,
    quota: 44,
    star2: 53,
    star3: 60,
    timeBonusSec: 65,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 240, y: 58, fishCount: 65, waterRate: 36, fishRate: 4.8, spreadX: 40, initialBurst: true },
    ],
    safeZones: [{ x: 650, width: 255 }],
    terrain: [
      { kind: 'poly', points: [[0, 120], [140, 155], [220, 225], [0, 260]], mat: MAT_ROCK },
      { kind: 'capsule', x1: 120, y1: 220, x2: 390, y2: 268, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 356, y: 188, w: 46, h: 90, mat: MAT_DIRT, rounded: true },
      // Lava basin carved into middle obsidian deck
      { kind: 'capsule', x1: 370, y1: 365, x2: 720, y2: 385, r: 20, mat: MAT_ROCK },
      { kind: 'rect', x: 700, y: 315, w: 38, h: 82, mat: MAT_DIRT, rounded: true },
      { kind: 'poly', points: [[920, 160], [1000, 140], [1000, 560], [925, 560]], mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h11-s1', type: 'shark', x: 180, y: 582, minX: 40, maxX: 590, speed: 125 },
      { id: 'h11-p1', type: 'piranha', x: 540, y: 300, minX: 410, maxX: 690, speed: 95, dormant: true },
      { id: 'h11-g1', type: 'seagull', x: 620, y: 155, minX: 280, maxX: 900, speed: 155 },
    ],
    boulders: [],
    clouds: [{ id: 'cl11-1', x: 560, y: 195, radius: 40, stormy: true }],
    geysers: [{ x: 460, y: 500, width: 58, height: 150, strength: 520, cyclePeriod: 4 }],
    switches: [],
    lavaPools: [{ id: 'lava11-1', x: 420, y: 332, w: 235, h: 24 }],
    currents: [{ id: 'cur11-1', x: 740, y: 360, w: 150, h: 46, vx: 340, vy: 80 }],
    coins: coinArc('c11a', 550, 260, 130, 35, 6, Math.PI, 0),
    tools: { bomb: 5, plant: 4, freeze: 4, harpoon: 5, net: 3, fan: 2 },
  },

  // 12. OBSIDIAN GAUNTLET — Magma Caldera
  {
    id: 12,
    name: 'Obsidian Gauntlet',
    biome: 'volcano',
    subtitle: 'Magma Caldera',
    hint: 'Trip the water wheel to open the magma gate while riding the speed current!',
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

  // 13. CALDERA CROSSFIRE — Magma Caldera
  {
    id: 13,
    name: 'Caldera Crossfire',
    biome: 'volcano',
    subtitle: 'Magma Caldera',
    hint: 'Aim the Vortex through the portal ring to leap clean over the lava canyon!',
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
      { id: 'h13-g1', type: 'seagull', x: 320, y: 155, minX: 100, maxX: 440, speed: 155 },
      { id: 'h13-g2', type: 'seagull', x: 760, y: 165, minX: 575, maxX: 910, speed: 165 },
      { id: 'h13-b1', type: 'bug', x: 710, y: 270, minX: 605, maxX: 880, speed: 135 },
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

  // 14. MAGMA THRONE — Magma Caldera Boss
  {
    id: 14,
    name: 'Magma Throne',
    biome: 'volcano',
    subtitle: 'Magma Caldera',
    hint: 'Freeze the lava throne, blast both plugs, and defend the center with Harpoons!',
    totalFish: 85,
    quota: 58,
    star2: 70,
    star3: 79,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 160, y: 56, fishCount: 43, waterRate: 30, fishRate: 4.5, spreadX: 36, initialBurst: true },
      { x: 840, y: 56, fishCount: 42, waterRate: 30, fishRate: 4.5, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 390, width: 220 }],
    terrain: [
      { kind: 'capsule', x1: 20, y1: 185, x2: 375, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 980, y1: 185, x2: 625, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 348, y: 205, w: 46, h: 74, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 606, y: 205, w: 46, h: 74, mat: MAT_DIRT, rounded: true },
      // Lava-ringed central crown bowl
      { kind: 'poly', points: [[340, 355], [470, 395], [470, 425], [320, 385]], mat: MAT_DIRT },
      { kind: 'poly', points: [[660, 355], [530, 395], [530, 425], [680, 385]], mat: MAT_DIRT },
      { kind: 'rect', x: 0, y: 250, w: 72, h: 310, mat: MAT_ROCK },
      { kind: 'rect', x: 928, y: 250, w: 72, h: 310, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h14-s1', type: 'shark', x: 200, y: 582, minX: 84, maxX: 375, speed: 145 },
      { id: 'h14-s2', type: 'shark', x: 800, y: 582, minX: 625, maxX: 916, speed: 145 },
      { id: 'h14-p1', type: 'piranha', x: 290, y: 315, minX: 165, maxX: 385, speed: 105, dormant: true },
      { id: 'h14-p2', type: 'piranha', x: 710, y: 315, minX: 615, maxX: 835, speed: 105, dormant: true },
      { id: 'h14-g1', type: 'seagull', x: 500, y: 155, minX: 120, maxX: 880, speed: 170 },
    ],
    boulders: [
      { id: 'b14-1', x: 250, y: 170, radius: 22 },
      { id: 'b14-2', x: 750, y: 170, radius: 22 },
    ],
    clouds: [
      { id: 'cl14-1', x: 500, y: 210, radius: 44, stormy: true },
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
      { id: 'lava14-1', x: 120, y: 420, w: 155, h: 24 },
      { id: 'lava14-2', x: 725, y: 420, w: 155, h: 24 },
    ],
    currents: [
      { id: 'cur14-1', x: 180, y: 292, w: 145, h: 40, vx: 320, vy: 55 },
      { id: 'cur14-2', x: 675, y: 292, w: 145, h: 40, vx: -320, vy: 55 },
    ],
    coins: coinArc('c14a', 500, 320, 155, 42, 7, Math.PI, 0),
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
      { id: 'h15-p1', type: 'piranha', x: 195, y: 315, minX: 110, maxX: 290, speed: 95, dormant: true },
      { id: 'h15-p2', type: 'piranha', x: 805, y: 315, minX: 710, maxX: 890, speed: 95, dormant: true },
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
      { id: 'h16-b1', type: 'bug', x: 400, y: 175, minX: 160, maxX: 700, speed: 150 },
      { id: 'h16-b2', type: 'bug', x: 620, y: 295, minX: 350, maxX: 890, speed: 160 },
      { id: 'h16-p1', type: 'piranha', x: 480, y: 425, minX: 250, maxX: 620, speed: 110, dormant: true },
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

  // 17. SPORE AMBUSH — Biolume Jungle
  {
    id: 17,
    name: 'Spore Ambush',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Clear the storm clouds with Fans & Harpoon the swarm before releasing the school!',
    totalFish: 82,
    quota: 58,
    star2: 69,
    star3: 77,
    timeBonusSec: 75,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 500, y: 56, fishCount: 82, waterRate: 40, fishRate: 5.2, spreadX: 48, initialBurst: true },
    ],
    safeZones: [{ x: 380, width: 240 }],
    terrain: [
      { kind: 'capsule', x1: 180, y1: 195, x2: 430, y2: 245, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 820, y1: 195, x2: 570, y2: 245, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 425, y: 220, w: 150, h: 36, mat: MAT_DIRT, rounded: true },
      // Twin temple arches
      { kind: 'circle', cx: 340, cy: 365, r: 34, mat: MAT_ROCK },
      { kind: 'circle', cx: 660, cy: 365, r: 34, mat: MAT_ROCK },
      { kind: 'capsule', x1: 80, y1: 350, x2: 330, y2: 465, r: 18, mat: MAT_DIRT },
      { kind: 'capsule', x1: 920, y1: 350, x2: 670, y2: 465, r: 18, mat: MAT_DIRT },
      { kind: 'rect', x: 0, y: 120, w: 72, h: 440, mat: MAT_ROCK },
      { kind: 'rect', x: 928, y: 120, w: 72, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h17-b1', type: 'bug', x: 250, y: 295, minX: 110, maxX: 450, speed: 165 },
      { id: 'h17-b2', type: 'bug', x: 750, y: 295, minX: 550, maxX: 890, speed: 165 },
      { id: 'h17-g1', type: 'seagull', x: 500, y: 155, minX: 120, maxX: 880, speed: 165 },
      { id: 'h17-s1', type: 'shark', x: 200, y: 582, minX: 84, maxX: 355, speed: 145 },
      { id: 'h17-s2', type: 'shark', x: 800, y: 582, minX: 645, maxX: 916, speed: 145 },
    ],
    boulders: [],
    clouds: [
      { id: 'cl17-1', x: 350, y: 290, radius: 42, stormy: true },
      { id: 'cl17-2', x: 500, y: 330, radius: 44, stormy: true },
      { id: 'cl17-3', x: 650, y: 290, radius: 42, stormy: true },
    ],
    geysers: [
      { x: 500, y: 495, width: 64, height: 150, strength: 520, cyclePeriod: 3.6 },
    ],
    switches: [],
    coins: coinArc('c17a', 500, 290, 160, 40, 7, Math.PI, 0),
    tools: { bomb: 5, plant: 5, harpoon: 9, fan: 5, freeze: 3, vortex: 2, net: 3 },
  },

  // 18. JADE CROWN — Biolume Jungle Boss
  {
    id: 18,
    name: 'Jade Crown',
    biome: 'jungle',
    subtitle: 'Biolume Jungle',
    hint: 'Coordinate both boulder drops and the portal whirlpools to crown the school!',
    totalFish: 90,
    quota: 64,
    star2: 76,
    star3: 84,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 180, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
      { x: 500, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
      { x: 820, y: 54, fishCount: 30, waterRate: 26, fishRate: 4.0, spreadX: 30, initialBurst: true },
    ],
    safeZones: [{ x: 375, width: 250 }],
    terrain: [
      { kind: 'capsule', x1: 60, y1: 190, x2: 330, y2: 245, r: 16, mat: MAT_DIRT },
      { kind: 'capsule', x1: 940, y1: 190, x2: 670, y2: 245, r: 16, mat: MAT_DIRT },
      { kind: 'rect', x: 430, y: 205, w: 140, h: 28, mat: MAT_DIRT, rounded: true },
      // Carved lower jade funnel
      { kind: 'poly', points: [[150, 385], [355, 455], [355, 488], [130, 420]], mat: MAT_ROCK },
      { kind: 'poly', points: [[850, 385], [645, 455], [645, 488], [870, 420]], mat: MAT_ROCK },
      { kind: 'rect', x: 0, y: 240, w: 68, h: 320, mat: MAT_ROCK },
      { kind: 'rect', x: 932, y: 240, w: 68, h: 320, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h18-s1', type: 'shark', x: 185, y: 582, minX: 80, maxX: 350, speed: 150 },
      { id: 'h18-s2', type: 'shark', x: 815, y: 582, minX: 650, maxX: 920, speed: 150 },
      { id: 'h18-p1', type: 'piranha', x: 265, y: 390, minX: 160, maxX: 345, speed: 110, dormant: true },
      { id: 'h18-p2', type: 'piranha', x: 735, y: 390, minX: 655, maxX: 840, speed: 110, dormant: true },
      { id: 'h18-b1', type: 'bug', x: 500, y: 150, minX: 150, maxX: 850, speed: 170 },
    ],
    boulders: [
      { id: 'b18-1', x: 350, y: 222, radius: 22 },
      { id: 'b18-2', x: 650, y: 222, radius: 22 },
    ],
    clouds: [
      { id: 'cl18-1', x: 350, y: 315, radius: 40, stormy: true },
      { id: 'cl18-2', x: 650, y: 315, radius: 40, stormy: true },
    ],
    geysers: [],
    switches: [
      {
        id: 'sw18-1',
        type: 'water',
        x: 500,
        y: 300,
        gateRect: { x: 465, y: 380, w: 70, h: 36 },
        threshold: 8,
      },
    ],
    teleporters: [
      { id: 'tp18-1', inX: 120, inY: 320, outX: 480, outY: 295, radius: 32, color: '#2dd4bf' },
      { id: 'tp18-2', inX: 880, inY: 320, outX: 520, outY: 295, radius: 32, color: '#34d399' },
    ],
    coins: coinArc('c18a', 500, 310, 180, 48, 8, Math.PI, 0),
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
      { x: 165, y: 56, fishCount: 85, waterRate: 42, fishRate: 5.4, spreadX: 36, initialBurst: true },
    ],
    safeZones: [{ x: 700, width: 215 }],
    terrain: [
      { kind: 'poly', points: [[0, 110], [110, 165], [240, 260], [0, 285]], mat: MAT_ROCK },
      { kind: 'rect', x: 222, y: 210, w: 38, h: 68, mat: MAT_DIRT, rounded: true },
      // Deep sculpted coral reef arches
      { kind: 'circle', cx: 390, cy: 360, r: 46, mat: MAT_ROCK },
      { kind: 'circle', cx: 565, cy: 245, r: 44, mat: MAT_ROCK },
      { kind: 'capsule', x1: 315, y1: 420, x2: 740, y2: 465, r: 16, mat: MAT_DIRT },
      { kind: 'rect', x: 925, y: 120, w: 75, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h19-s1', type: 'shark', x: 350, y: 582, minX: 40, maxX: 675, speed: 150 },
      { id: 'h19-p1', type: 'piranha', x: 475, y: 395, minX: 345, maxX: 660, speed: 115, dormant: true },
      { id: 'h19-g1', type: 'seagull', x: 520, y: 135, minX: 200, maxX: 880, speed: 175 },
    ],
    boulders: [],
    clouds: [{ id: 'cl19-1', x: 480, y: 175, radius: 42, stormy: true }],
    geysers: [
      { x: 315, y: 500, width: 58, height: 155, strength: 580, cyclePeriod: 3.2 },
      { x: 645, y: 500, width: 58, height: 155, strength: 580, cyclePeriod: 3.2, phaseOffset: 1.6 },
    ],
    switches: [],
    currents: [
      { id: 'cur19-1', x: 250, y: 265, w: 225, h: 44, vx: 360, vy: 20 },
      { id: 'cur19-2', x: 520, y: 345, w: 225, h: 44, vx: 380, vy: 20 },
    ],
    teleporters: [
      { id: 'tp19-1', inX: 655, inY: 425, outX: 795, outY: 225, radius: 34, color: '#e879f9' },
    ],
    coins: coinArc('c19a', 520, 320, 170, 50, 7, Math.PI, 0),
    tools: { bomb: 6, plant: 5, freeze: 5, harpoon: 7, fan: 4, vortex: 3, net: 4 },
  },

  // 20. REEF CITADEL — Abyssal Coral Kingdom
  {
    id: 20,
    name: 'Reef Citadel',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'Activate BOTH switches (water + wind) to drop the dual citadel gates!',
    totalFish: 90,
    quota: 66,
    star2: 78,
    star3: 85,
    timeBonusSec: 80,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 240, y: 54, fishCount: 45, waterRate: 30, fishRate: 4.5, spreadX: 38, initialBurst: true },
      { x: 760, y: 54, fishCount: 45, waterRate: 30, fishRate: 4.5, spreadX: 38, initialBurst: true },
    ],
    safeZones: [{ x: 390, width: 220 }],
    terrain: [
      { kind: 'capsule', x1: 20, y1: 185, x2: 395, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'capsule', x1: 980, y1: 185, x2: 605, y2: 265, r: 18, mat: MAT_ROCK },
      { kind: 'rect', x: 365, y: 215, w: 42, h: 72, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 593, y: 215, w: 42, h: 72, mat: MAT_DIRT, rounded: true },
      // Citadel vault walls
      { kind: 'rect', x: 340, y: 315, w: 34, h: 120, mat: MAT_ROCK },
      { kind: 'rect', x: 626, y: 315, w: 34, h: 120, mat: MAT_ROCK },
      { kind: 'rect', x: 340, y: 425, w: 320, h: 24, mat: MAT_ROCK },
      { kind: 'rect', x: 0, y: 240, w: 66, h: 320, mat: MAT_ROCK },
      { kind: 'rect', x: 934, y: 240, w: 66, h: 320, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h20-s1', type: 'shark', x: 200, y: 582, minX: 80, maxX: 370, speed: 155 },
      { id: 'h20-s2', type: 'shark', x: 800, y: 582, minX: 630, maxX: 920, speed: 155 },
      { id: 'h20-p1', type: 'piranha', x: 500, y: 380, minX: 385, maxX: 615, speed: 115, dormant: true },
      { id: 'h20-b1', type: 'bug', x: 250, y: 170, minX: 110, maxX: 430, speed: 155 },
      { id: 'h20-b2', type: 'bug', x: 750, y: 170, minX: 570, maxX: 890, speed: 155 },
    ],
    boulders: [],
    clouds: [{ id: 'cl20-1', x: 500, y: 205, radius: 42, stormy: true }],
    geysers: [],
    switches: [
      {
        id: 'sw20-1',
        type: 'water',
        x: 410,
        y: 350,
        gateRect: { x: 468, y: 420, w: 32, h: 34 },
        threshold: 7,
      },
      {
        id: 'sw20-2',
        type: 'wind',
        x: 590,
        y: 350,
        gateRect: { x: 500, y: 420, w: 32, h: 34 },
        threshold: 6,
      },
    ],
    currents: [
      { id: 'cur20-1', x: 180, y: 288, w: 150, h: 42, vx: 340, vy: 50 },
      { id: 'cur20-2', x: 670, y: 288, w: 150, h: 42, vx: -340, vy: 50 },
    ],
    coins: coinArc('c20a', 500, 310, 120, 42, 7, Math.PI, 0),
    tools: { bomb: 6, plant: 5, harpoon: 8, fan: 5, freeze: 4, vortex: 3, net: 3 },
  },

  // 21. TRENCH TEMPEST — Abyssal Coral Kingdom
  {
    id: 21,
    name: 'Trench Tempest',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'Four storm clouds block the reef—blow them clear and bounce fish across!',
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
      { x: 110, width: 165 },
      { x: 725, width: 165 },
    ],
    terrain: [
      { kind: 'poly', points: [[340, 195], [500, 250], [660, 195], [660, 226], [500, 282], [340, 226]], mat: MAT_DIRT },
      { kind: 'circle', cx: 500, cy: 405, r: 42, mat: MAT_ROCK },
      { kind: 'capsule', x1: 120, y1: 350, x2: 335, y2: 430, r: 16, mat: MAT_DIRT },
      { kind: 'capsule', x1: 880, y1: 350, x2: 665, y2: 430, r: 16, mat: MAT_DIRT },
      { kind: 'rect', x: 0, y: 120, w: 66, h: 440, mat: MAT_ROCK },
      { kind: 'rect', x: 934, y: 120, w: 66, h: 440, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h21-s1', type: 'shark', x: 500, y: 582, minX: 295, maxX: 705, speed: 165 },
      { id: 'h21-g1', type: 'seagull', x: 260, y: 155, minX: 90, maxX: 520, speed: 175 },
      { id: 'h21-g2', type: 'seagull', x: 740, y: 155, minX: 480, maxX: 910, speed: 175 },
      { id: 'h21-b1', type: 'bug', x: 350, y: 315, minX: 120, maxX: 470, speed: 165 },
      { id: 'h21-b2', type: 'bug', x: 650, y: 315, minX: 530, maxX: 880, speed: 165 },
    ],
    boulders: [{ id: 'b21-1', x: 500, y: 185, radius: 24 }],
    clouds: [
      { id: 'cl21-1', x: 235, y: 240, radius: 42, stormy: true },
      { id: 'cl21-2', x: 385, y: 300, radius: 40, stormy: true },
      { id: 'cl21-3', x: 615, y: 300, radius: 40, stormy: true },
      { id: 'cl21-4', x: 765, y: 240, radius: 42, stormy: true },
    ],
    geysers: [
      { x: 365, y: 500, width: 62, height: 155, strength: 580, cyclePeriod: 3.1 },
      { x: 635, y: 500, width: 62, height: 155, strength: 580, cyclePeriod: 3.1, phaseOffset: 1.55 },
    ],
    switches: [],
    teleporters: [
      { id: 'tp21-1', inX: 500, inY: 325, outX: 195, outY: 205, radius: 34, color: '#f472b6' },
    ],
    lavaPools: [],
    currents: [
      { id: 'cur21-1', x: 180, y: 290, w: 155, h: 42, vx: -360, vy: 50 },
      { id: 'cur21-2', x: 665, y: 290, w: 155, h: 42, vx: 360, vy: 50 },
    ],
    coins: coinArc('c21a', 500, 325, 195, 50, 8, Math.PI, 0),
    tools: { bomb: 7, plant: 6, harpoon: 9, fan: 6, freeze: 4, vortex: 4, net: 4 },
  },

  // 22. SOVEREIGN ABYSS — 100-FISH GRAND FINALE!
  {
    id: 22,
    name: 'Sovereign Abyss',
    biome: 'coral',
    subtitle: 'Coral Kingdom',
    hint: 'THE 100-FISH FINALE! Freeze lava, ride portals, trip the gate & defend every inch!',
    totalFish: 100,
    quota: 75,
    star2: 88,
    star3: 95,
    timeBonusSec: 90,
    waterLineY: WATER_LINE_Y,
    spawners: [
      { x: 165, y: 52, fishCount: 34, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
      { x: 500, y: 52, fishCount: 32, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
      { x: 835, y: 52, fishCount: 34, waterRate: 28, fishRate: 4.4, spreadX: 34, initialBurst: true },
    ],
    safeZones: [{ x: 370, width: 260 }],
    terrain: [
      { kind: 'capsule', x1: 20, y1: 185, x2: 335, y2: 245, r: 16, mat: MAT_ROCK },
      { kind: 'capsule', x1: 980, y1: 185, x2: 665, y2: 245, r: 16, mat: MAT_ROCK },
      { kind: 'rect', x: 300, y: 205, w: 42, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 658, y: 205, w: 42, h: 68, mat: MAT_DIRT, rounded: true },
      { kind: 'rect', x: 432, y: 215, w: 136, h: 28, mat: MAT_DIRT, rounded: true },
      // Grand funnel walls
      { kind: 'poly', points: [[120, 380], [360, 458], [360, 488], [100, 415]], mat: MAT_ROCK },
      { kind: 'poly', points: [[880, 380], [640, 458], [640, 488], [900, 415]], mat: MAT_ROCK },
      { kind: 'rect', x: 0, y: 240, w: 62, h: 320, mat: MAT_ROCK },
      { kind: 'rect', x: 938, y: 240, w: 62, h: 320, mat: MAT_ROCK },
    ],
    hazards: [
      { id: 'h22-s1', type: 'shark', x: 180, y: 582, minX: 74, maxX: 350, speed: 170 },
      { id: 'h22-s2', type: 'shark', x: 820, y: 582, minX: 650, maxX: 926, speed: 170 },
      { id: 'h22-p1', type: 'piranha', x: 245, y: 375, minX: 140, maxX: 345, speed: 120, dormant: true },
      { id: 'h22-p2', type: 'piranha', x: 755, y: 375, minX: 655, maxX: 860, speed: 120, dormant: true },
      { id: 'h22-g1', type: 'seagull', x: 500, y: 140, minX: 100, maxX: 900, speed: 185 },
      { id: 'h22-b1', type: 'bug', x: 310, y: 280, minX: 120, maxX: 460, speed: 170 },
      { id: 'h22-b2', type: 'bug', x: 690, y: 280, minX: 540, maxX: 880, speed: 170 },
    ],
    boulders: [
      { id: 'b22-1', x: 235, y: 165, radius: 22 },
      { id: 'b22-2', x: 500, y: 180, radius: 24 },
      { id: 'b22-3', x: 765, y: 165, radius: 22 },
    ],
    clouds: [
      { id: 'cl22-1', x: 295, y: 315, radius: 42, stormy: true },
      { id: 'cl22-2', x: 500, y: 300, radius: 42, stormy: true },
      { id: 'cl22-3', x: 705, y: 315, radius: 42, stormy: true },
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
        y: 350,
        gateRect: { x: 470, y: 382, w: 60, h: 36 },
        threshold: 8,
      },
    ],
    lavaPools: [
      { id: 'lava22-1', x: 130, y: 425, w: 115, h: 20 },
      { id: 'lava22-2', x: 755, y: 425, w: 115, h: 20 },
    ],
    teleporters: [
      { id: 'tp22-1', inX: 110, inY: 325, outX: 465, outY: 290, radius: 32, color: '#38bdf8' },
      { id: 'tp22-2', inX: 890, inY: 325, outX: 535, outY: 290, radius: 32, color: '#e879f9' },
    ],
    currents: [
      { id: 'cur22-1', x: 170, y: 270, w: 145, h: 38, vx: 360, vy: 50 },
      { id: 'cur22-2', x: 685, y: 270, w: 145, h: 38, vx: -360, vy: 50 },
    ],
    coins: coinArc('c22a', 500, 315, 200, 52, 9, Math.PI, 0),
    tools: { bomb: 8, plant: 7, harpoon: 10, fan: 6, freeze: 6, vortex: 5, net: 5 },
  },
];

export function getLevelById(id: number): LevelDef {
  return LEVELS.find((lvl) => lvl.id === id) ?? LEVELS[0];
}

export function createSurvivalLevel(wave: number): LevelDef {
  const biomes: Array<'tropical' | 'canyon' | 'arctic' | 'volcano' | 'jungle' | 'coral'> = [
    'tropical',
    'canyon',
    'arctic',
    'volcano',
    'jungle',
    'coral',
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
