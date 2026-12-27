import { DEFAULT_UNLOCKED_TOOLS, MAX_TOOL_SLOTS, type SaveData } from './types';

const STORAGE_KEY = 'fish_down_stream_save_v1';

export function createDefaultSave(): SaveData {
  return {
    coins: 120,
    rounds: {
      1: { bestSaved: 0, stars: 0, bestScore: 0, unlocked: true },
    },
    survivalBestSaved: 0,
    survivalBestWave: 1,
    muted: false,
    freePlayUnlocked: true,
    survivalUnlocked: true,
    difficulty: 'normal',
    maxSlots: 3,
    unlockedTools: [...DEFAULT_UNLOCKED_TOOLS],
    equippedTools: [],
    reserveTools: {},
    autoBiomeLoadout: true,
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    const unlockedSet = new Set([
      ...DEFAULT_UNLOCKED_TOOLS,
      ...(Array.isArray(parsed.unlockedTools) ? parsed.unlockedTools : []),
    ]);
    return {
      ...defaults,
      ...parsed,
      difficulty:
        parsed.difficulty === 'hard' || parsed.difficulty === 'extreme'
          ? parsed.difficulty
          : 'normal',
      maxSlots: Math.max(3, Math.min(MAX_TOOL_SLOTS, Number(parsed.maxSlots) || 3)),
      unlockedTools: Array.from(unlockedSet),
      equippedTools: Array.isArray(parsed.equippedTools) ? parsed.equippedTools : [],
      reserveTools: parsed.reserveTools && typeof parsed.reserveTools === 'object' ? parsed.reserveTools : {},
      autoBiomeLoadout: parsed.autoBiomeLoadout !== false,
      rounds: {
        ...defaults.rounds,
        ...(parsed.rounds || {}),
        1: {
          bestSaved: 0,
          stars: 0,
          bestScore: 0,
          ...(parsed.rounds?.[1] || {}),
          unlocked: true,
        },
      },
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors in restricted contexts
  }
}

export function getTotalStars(save: SaveData): number {
  return Object.values(save.rounds).reduce((sum, r) => sum + (r.stars || 0), 0);
}
