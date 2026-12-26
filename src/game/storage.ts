import type { SaveData } from './types';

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
    freePlayUnlocked: true, // Available immediately so players can experiment anytime
    survivalUnlocked: true, // Available immediately for replay fun
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    return {
      ...defaults,
      ...parsed,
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
