import constantsData from '../data/constants.json';
import enemiesData from '../data/enemies.json';
import itemsData from '../data/items.json';
import levelsData from '../data/levels.json';
import puzzlesData from '../data/puzzles.json';
import symbolsData from '../data/symbols.json';
import type {
  EnemyDefinition,
  ItemDefinition,
  LevelDefinition,
  PuzzleDefinition,
  SymbolDefinition,
} from '../types/game';

export const CONSTANTS = constantsData;
export const SYMBOLS = symbolsData as SymbolDefinition[];
export const ENEMIES = enemiesData as EnemyDefinition[];
export const ITEMS = itemsData as ItemDefinition[];
export const LEVELS = levelsData as LevelDefinition[];
export const PUZZLES = puzzlesData as PuzzleDefinition[];

export const SYMBOL_MAP = new Map<string, SymbolDefinition>(
  SYMBOLS.map((s) => [s.symbolId, s])
);

export const ENEMY_MAP = new Map<string, EnemyDefinition>(
  ENEMIES.map((e) => [e.enemyId, e])
);

export const ITEM_MAP = new Map<string, ItemDefinition>(
  ITEMS.map((i) => [i.itemId, i])
);

export const LEVEL_MAP = new Map<string, LevelDefinition>(
  LEVELS.map((l) => [l.levelId, l])
);

export const PUZZLE_MAP = new Map<string, PuzzleDefinition>(
  PUZZLES.map((p) => [p.puzzleId, p])
);

export function getMultiKillTier(kills: number) {
  for (const tier of CONSTANTS.multiKill) {
    if (kills >= tier.minKills && kills <= tier.maxKills) {
      return tier;
    }
  }
  return CONSTANTS.multiKill[CONSTANTS.multiKill.length - 1];
}
