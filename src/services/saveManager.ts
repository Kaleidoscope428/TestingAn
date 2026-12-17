import type { SaveState } from '../types/game';

const STORAGE_KEY = 'homach_demo_save_v1';

export const DEFAULT_SAVE: SaveState = {
  playerId: 'PLAYER_001',
  avatarGender: 'male',
  coins: 0,
  ownedItems: ['IT01'],
  consumableInventory: { IT04: 0 },
  equippedSupportItem: 'IT01',
  unlockedLevels: ['DS_01', 'BOSS_01'],
  completedLevels: [],
  restoredLocations: [],
  levelStars: {},
  highScores: {},
  currentCheckpoint: null,
  completedTutorials: [],
};

export function loadSaveState(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      avatarGender: parsed.avatarGender === 'female' ? 'female' : 'male',
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : ['IT01'],
      consumableInventory: {
        IT04: parsed.consumableInventory?.IT04 ?? 0,
      },
      unlockedLevels: Array.isArray(parsed.unlockedLevels)
        ? Array.from(new Set([...parsed.unlockedLevels, 'DS_01', 'BOSS_01']))
        : ['DS_01', 'BOSS_01'],
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      restoredLocations: Array.isArray(parsed.restoredLocations) ? parsed.restoredLocations : [],
      levelStars: parsed.levelStars ?? {},
      highScores: parsed.highScores ?? {},
      completedTutorials: Array.isArray(parsed.completedTutorials)
        ? parsed.completedTutorials
        : [],
    };
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

export function persistSaveState(state: SaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota failures
  }
}

export function resetSaveState(): SaveState {
  const fresh = structuredClone(DEFAULT_SAVE);
  persistSaveState(fresh);
  return fresh;
}
