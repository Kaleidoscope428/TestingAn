export type SymbolDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface Point2D {
  x: number;
  y: number;
}

export interface SymbolDefinition {
  symbolId: string;
  codeName: string;
  displayName: string;
  meaning: string;
  color: string;
  difficulty: SymbolDifficulty;
  strokeCount: number;
  minStrokes: number;
  maxStrokes: number;
  gestureTemplates: Point2D[][][];
  recognitionThreshold: number;
  directionSensitive: boolean;
  strokeOrderSensitive: boolean;
  spawnWeight: number;
  unlockLevel: number;
  inDemo: boolean;
  svgPaths: string[];
  guideHint: string;
}

export type EnemyBehaviorType =
  | 'BASIC'
  | 'FAST'
  | 'MULTI_SYMBOL'
  | 'SYMBOL_SWAP'
  | 'SUMMONER'
  | 'FRENZY_LAST'
  | 'MINION';

export interface EnemyDefinition {
  enemyId: string;
  displayName: string;
  title: string;
  symbolCountMin: number;
  symbolCountMax: number;
  allowDuplicateSymbols: boolean;
  speedMultiplier: number;
  spiritDamage: number;
  scoreReward: number;
  coinReward: number;
  spawnDuration: number;
  deathDuration: number;
  contactDuration: number;
  despawnOnContact: boolean;
  isBoss: boolean;
  behaviorType: EnemyBehaviorType;
  description: string;
}

export type ItemType = 'COMBAT_SUPPORT' | 'REVIVAL' | 'COSMETIC';
export type ItemEffectType = 'DAMAGE_IMMUNITY' | 'GLOBAL_SLOW' | 'INSTANT_CLEAR' | 'REVIVE';

export interface ItemDefinition {
  itemId: string;
  displayName: string;
  categoryLabel: string;
  description: string;
  itemType: ItemType;
  effectType: ItemEffectType;
  purchasePrice: number;
  feverCost: number;
  cooldown: number;
  duration: number;
  feverLockDuration: number;
  maxUsesPerLevel: number;
  speedMultiplier?: number;
  reviveSpiritRatio?: number;
  reviveProtectionDuration?: number;
  scoreMultiplierOnClear?: number;
  allowedInBoss: boolean;
  isConsumable: boolean;
  inDemo: boolean;
}

export interface SpawnEvent {
  time: number;
  enemyId: string;
  lane: 1 | 2 | 3;
  symbols: string[];
  phase: string;
}

export interface BossPhaseConfig {
  phaseNumber: number;
  sequence: string[];
  openingSummons: SpawnEvent[];
  attackDamage: number;
  attackInterval: number;
  waitDuration: number;
  telegraphDuration: number;
  recoveryDuration: number;
  summonInterval: number;
  periodicSummonComposition: string[];
  maxActiveEnemies: number;
  interruptRequiredCount: number;
}

export interface BossConfig {
  bossId: string;
  displayName: string;
  subtitle: string;
  description: string;
  phaseCount: number;
  phaseTransitionDuration: number;
  baseMaxSpirit: number;
  allowRevive: boolean;
  firstClearCoinReward: number;
  phases: BossPhaseConfig[];
}

export interface LevelDefinition {
  levelId: string;
  displayName: string;
  regionName: string;
  levelType: 'NORMAL' | 'BOSS';
  maxSpirit: number;
  initialFever: number;
  speedMultiplier: number;
  maxActiveEnemies: number;
  allowedSymbols: string[];
  victoryCoinReward: number;
  star2SpiritRatio: number;
  star2CoinReward: number;
  star3MultiKillTarget: number;
  star3MinKillsPerMulti: number;
  star3CoinReward: number;
  allowRevive: boolean;
  restorationPuzzleId?: string;
  defaultSupportItem?: string;
  expectedDurationLabel: string;
  spawnEvents?: SpawnEvent[];
  bossConfig?: BossConfig;
}

export type TileType = 'TILE_01' | 'TILE_02' | 'TILE_03' | 'TILE_04' | 'TILE_05' | 'TILE_06';

export interface PuzzleTileDef {
  row: number;
  col: number;
  tileId: TileType;
  solvedRotation: 0 | 1 | 2 | 3;
  initialRotation: 0 | 1 | 2 | 3;
  fixed?: boolean;
}

export interface PuzzleDefinition {
  puzzleId: string;
  locationId: string;
  locationName: string;
  gridSize: number;
  rotationDuration: number;
  firstRewardCoins: number;
  bossBuffDescription: string;
  tiles: PuzzleTileDef[];
}

export type TutorialId =
  | 'TUT01'
  | 'TUT02'
  | 'TUT03'
  | 'TUT04'
  | 'TUT05'
  | 'TUT06'
  | 'TUT07'
  | 'TUT08'
  | 'TUT09'
  | 'TUT10'
  | 'TUT11'
  | 'TUT12'
  | 'TUT13'
  | 'TUT14'
  | 'TUT15'
  | 'TUT16'
  | 'TUT17'
  | 'TUT18';

export type TutorialSpeaker = 'Lạc Ông' | 'Lạc Vũ' | 'Mộc Lan';
export type TutorialCategory = 'BASIC' | 'MECHANICS' | 'BOSS' | 'OUT_OF_COMBAT';
export type TutorialTargetRegion =
  | 'none'
  | 'spirit-bar'
  | 'tukhi-bar'
  | 'item-btn'
  | 'boss-qte'
  | 'boss-top'
  | 'enemy-spot';

export interface TutorialDialogueLine {
  speaker: TutorialSpeaker;
  text: string;
}

export interface TutorialStepEntry {
  id: TutorialId;
  title: string;
  triggerCondition: string;
  category: TutorialCategory;
  pausesGame: boolean;
  isToast?: boolean;
  requiresPractice?: boolean;
  targetRegion: TutorialTargetRegion;
  confirmLabel: string;
  headline?: string;
  subheadline?: string;
  lines: TutorialDialogueLine[];
  bullets?: string[];
  badgeLabel?: string;
}

export interface SaveState {
  playerId: string;
  avatarGender?: 'male' | 'female';
  coins: number;
  ownedItems: string[];
  consumableInventory: Record<string, number>;
  equippedSupportItem: string;
  unlockedLevels: string[];
  completedLevels: string[];
  restoredLocations: string[];
  levelStars: Record<string, number>;
  highScores: Record<string, number>;
  currentCheckpoint: string | null;
  completedTutorials: string[];
}

export type ScreenId =
  | 'UI01_SPLASH'
  | 'UI02_MAIN_MENU'
  | 'UI03_WORLD_MAP'
  | 'UI04_LEVEL_SELECT'
  | 'UI05_EQUIPMENT'
  | 'UI06_GAMEPLAY'
  | 'UI11_RESTORATION_CHOICE'
  | 'UI12_PUZZLE'
  | 'UI13_SHOP'
  | 'UI14_BOSS_INTRO'
  | 'UI15_DEMO_END'
  | 'UI16_ASSET_STUDIO'
  | 'UI17_SETTINGS';

export type GameplayState =
  | 'LOADING'
  | 'PREPARATION'
  | 'TUTORIAL'
  | 'PLAYING'
  | 'PAUSED'
  | 'REVIVE_PROMPT'
  | 'PHASE_TRANSITION'
  | 'DEFEAT_ANIM'
  | 'VICTORY'
  | 'DEFEAT';

export interface VictorySummary {
  levelId: string;
  isBoss: boolean;
  isReplay: boolean;
  score: number;
  starsEarned: number;
  previousStars: number;
  spiritRemaining: number;
  maxSpirit: number;
  multiKill3PlusCount: number;
  enemiesKilled: number;
  enemyCoinsRaw: number;
  multiKillCoinsRaw: number;
  enemyCoinsFinal: number;
  multiKillCoinsFinal: number;
  victoryCoinsFinal: number;
  starCoinsFinal: number;
  totalCoinsEarned: number;
  newlyUnlockedBoss: boolean;
}
