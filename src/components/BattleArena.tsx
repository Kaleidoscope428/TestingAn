import { useEffect, useRef, useState } from 'react';
import { LogOut, Pause, PlayCircle, RotateCcw } from 'lucide-react';
import { buildItemTutorialCopy, TUTORIAL_MAP } from '../data/tutorials';
import {
  CONSTANTS,
  ENEMY_MAP,
  ITEM_MAP,
  getMultiKillTier,
} from '../services/dataRegistry';
import {
  getEffectiveSymbol,
  getLoadedImage,
  preloadAllImageSlots,
  resolveImageSrc,
  resolvePublicUrl,
  waitForImageSlot,
  type ImageSlotKey,
} from '../services/assetStore';
import {
  canAcceptMoreStrokes,
  recognizeGesture,
} from '../services/gestureRecognizer';
import { audioManager } from '../services/audioManager';
import {
  advanceLamAnim,
  createInitialLamAnim,
  drawLamSprite,
  getLamTipWorldPos,
  preloadLamSheets,
  setLamClip,
  startLamEnter,
  triggerLamDefeat,
  waitForCoreLamSheets,
  type LamAnimState,
} from '../services/lamAnimator';
import {
  drawEnemySprite,
  getEnemySheetSpec,
  hasEnemySheet,
  preloadEnemySheets,
  waitForCoreEnemySheets,
} from '../services/enemyAnimator';
import {
  advanceBossAnim,
  createInitialBossAnim,
  drawBossLayers,
  finishBossSummon,
  interruptBossAttack,
  isBossSceneDrawingLam,
  playBossAction,
  preloadBossAssets,
  type BossAnimState,
  type BossRenderOptions,
} from '../services/bossAnimator';
import {
  createRuneLabel,
  preloadRuneEffectKit,
  waitForCoreRuneKit,
  type RuneLabelInstance,
} from '../services/runeEffectKit';
import type {
  GameplayState,
  LevelDefinition,
  Point2D,
  SaveState,
  TutorialId,
  TutorialSpeaker,
  VictorySummary,
} from '../types/game';
import { DuoIcon, PLAYER_AVATARS } from './GameIcon';
import { SettingsScreen } from './SettingsScreen';
import { SymbolGlyph } from './SymbolGlyph';
import { TutorialCodexModal } from './TutorialCodexModal';
import { TutorialOverlay, TutorialQuickToast } from './TutorialOverlay';

const DEFEAT_VIDEO_SRC = resolvePublicUrl('/assets/final/end-game/defeat.mp4');

function triggerHaptic(pattern: number | number[]) {
  if (audioManager.isMuted()) return;
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore if blocked by WebView permissions
    }
  }
}

interface ViewportMetrics {
  cssW: number;
  cssH: number;
  dpr: number;
  scale: number;
  offsetX: number;
  offsetY: number;
}

const LAM_ANCHOR_X = 540;
const LAM_ANCHOR_Y = 1455;
const LAM_DRAW_SIZE = 236;

interface BattleArenaProps {
  level: LevelDefinition;
  saveState: SaveState;
  onConsumeReviveItem: () => void;
  onCompleteTutorial: (tutorialId: TutorialId) => void;
  onResetTutorials?: () => void;
  onVictory: (summary: VictorySummary) => void;
  onExitToMenu: () => void;
  onOpenShop: () => void;
  onRestartLevel: () => void;
}

type EnemyRuntimeState = 'SPAWNING' | 'ACTIVE' | 'KILLED' | 'CONTACT';
type BossAttackPhase = 'WAIT' | 'TELEGRAPH' | 'RECOVERY';

interface EnemyInstance {
  instanceId: number;
  enemyId: string;
  lane: 1 | 2 | 3;
  x: number;
  y: number;
  symbols: string[];
  runeLabel: RuneLabelInstance;
  state: EnemyRuntimeState;
  stateTimer: number;
  hasResolvedContact: boolean;
  isBossSummon: boolean;
  isPeriodicSummon: boolean;
  hitFlash: number;
  animTime: number;
  deathProgress: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingBanner {
  id: number;
  x: number;
  y: number;
  text: string;
  subtext?: string;
  color: string;
  life: number;
  maxLife: number;
}

interface CastBeam {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: string;
  life: number;
  maxLife: number;
}

interface RippleEffect {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  alpha: number;
  color: string;
}

interface DialogueLine {
  speaker: string;
  accent: 'gold' | 'jade' | 'crimson';
  text: string;
}

interface TutorialQueueItem {
  id: TutorialId;
  spotlightEnemyIds?: number[];
  practiceTargetId?: number;
  overrideText?: string;
}

interface QuickToastState {
  speaker?: TutorialSpeaker;
  text: string;
}

interface LastDrawnRuneFeedback {
  status: 'MATCHED' | 'NO_TARGET' | 'INVALID';
  symbolId: string | null;
  label: string;
  confidence: number;
  hitCount: number;
  seq: number;
}

interface HudSnapshot {
  gameState: GameplayState;
  spirit: number;
  maxSpirit: number;
  fever: number;
  score: number;
  pendingCoins: number;
  waveLabel: string;
  progressText: string;
  itemCooldownRemaining: number;
  itemUsesRemaining: number;
  immunityActive: boolean;
  slowActive: boolean;
  feverLocked: boolean;
  lastDrawnRune: LastDrawnRuneFeedback | null;
  multiKillBanner: { label: string; kills: number; bonus: number } | null;
  dialogue: DialogueLine | null;
  activeTutorial: TutorialQueueItem | null;
  practiceError: string | null;
  quickToast: QuickToastState | null;
  bossInfo: {
    phase: number;
    totalPhases: number;
    sequence: string[];
    sequenceIndex: number;
    sequenceUnlocked: boolean;
    attackPhase: BossAttackPhase;
    telegraphProgress: number;
    interruptProgress: number;
    interruptRequired: number;
    transitionRemaining: number;
  } | null;
}

const REF_W = CONSTANTS.arena.referenceWidth;
const REF_H = CONSTANTS.arena.referenceHeight;
const SPAWN_Y = CONSTANTS.arena.spawnY;
const DEFENSE_Y = CONSTANTS.arena.defenseLineY;
const BASE_SPEED = CONSTANTS.arena.baseSpeed;
const LANES = CONSTANTS.arena.lanes as Record<'1' | '2' | '3', number>;
const BOSS_RENDER_OPTS: BossRenderOptions = {
  x: REF_W / 2,
  y: 268,
  width: 610,
  line: DEFENSE_Y,
  lamX: LAM_ANCHOR_X,
  lamY: LAM_ANCHOR_Y,
  lamWidth: Math.round((LAM_DRAW_SIZE * 320) / 256),
  portalX: REF_W / 2,
  portalY: 416,
};

function getEnemyVisualCenterY(enemy: EnemyInstance): number {
  const spec = getEnemySheetSpec(enemy.enemyId);
  if (spec) return enemy.y + spec.bodyCenterOffsetY;
  return enemy.y;
}

function getEnemyRuneLabelTransform(enemy: EnemyInstance): {
  x: number;
  y: number;
  scale: number;
} {
  const spec = getEnemySheetSpec(enemy.enemyId);
  const animated = Boolean(spec && hasEnemySheet(enemy.enemyId));
  const sy = animated && spec ? spec.medallionOffsetY : -90;
  const maxHalfW = Math.min(enemy.x - 36, REF_W - 36 - enemy.x);
  const baseHalfW = Math.max(60, enemy.runeLabel.baseWidth / 2);
  const scale = Math.min(0.84, Math.max(0.56, maxHalfW / baseHalfW));
  return { x: enemy.x, y: enemy.y + sy, scale };
}

export function BattleArena({
  level,
  saveState,
  onConsumeReviveItem,
  onCompleteTutorial,
  onResetTutorials,
  onVictory,
  onExitToMenu,
  onOpenShop,
  onRestartLevel,
}: BattleArenaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const defeatVideoRef = useRef<HTMLVideoElement | null>(null);
  const viewportRef = useRef<ViewportMetrics>({
    cssW: 412,
    cssH: 892,
    dpr: 1,
    scale: 412 / REF_W,
    offsetX: 0,
    offsetY: (892 - REF_H * (412 / REF_W)) / 2,
  });
  const [bossQteTopPx, setBossQteTopPx] = useState<number>(() =>
    Math.max(76, Math.round(viewportRef.current.offsetY + 450 * viewportRef.current.scale))
  );
  const [bossTopPx, setBossTopPx] = useState<number>(() =>
    Math.max(42, Math.round(viewportRef.current.offsetY + 125 * viewportRef.current.scale))
  );
  const [assetsReady, setAssetsReady] = useState(false);
  const [muted, setMuted] = useState(audioManager.isMuted());
  const [showCodex, setShowCodex] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const saveStateRef = useRef(saveState);
  saveStateRef.current = saveState;
  const completedTutorialsRef = useRef<Set<string>>(new Set(saveState.completedTutorials));
  useEffect(() => {
    completedTutorialsRef.current = new Set(saveState.completedTutorials);
  }, [saveState.completedTutorials]);

  const onConsumeReviveItemRef = useRef(onConsumeReviveItem);
  onConsumeReviveItemRef.current = onConsumeReviveItem;
  const onCompleteTutorialRef = useRef(onCompleteTutorial);
  onCompleteTutorialRef.current = onCompleteTutorial;
  const onVictoryRef = useRef(onVictory);
  onVictoryRef.current = onVictory;

  const equippedItem = ITEM_MAP.get(saveState.equippedSupportItem) ?? ITEM_MAP.get('IT01')!;
  const isDs01Restored = saveState.restoredLocations.includes('DS_01');
  const isReplay = saveState.completedLevels.includes(level.levelId);

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    gameState: 'PLAYING',
    spirit: level.maxSpirit,
    maxSpirit: level.maxSpirit,
    fever: level.initialFever,
    score: 0,
    pendingCoins: 0,
    waveLabel: level.levelType === 'BOSS' ? 'Giai đoạn 1' : 'Khởi đầu',
    progressText: level.levelType === 'BOSS' ? 'Đợt mở đầu' : '0 / 42',
    itemCooldownRemaining: 0,
    itemUsesRemaining: equippedItem.maxUsesPerLevel,
    immunityActive: false,
    slowActive: false,
    feverLocked: false,
    lastDrawnRune: null,
    multiKillBanner: null,
    dialogue: null,
    activeTutorial: null,
    practiceError: null,
    quickToast: null,
    bossInfo: level.bossConfig
      ? {
          phase: 1,
          totalPhases: level.bossConfig.phaseCount,
          sequence: level.bossConfig.phases[0].sequence,
          sequenceIndex: 0,
          sequenceUnlocked: false,
          attackPhase: 'WAIT',
          telegraphProgress: 0,
          interruptProgress: 0,
          interruptRequired: level.bossConfig.phases[0].interruptRequiredCount,
          transitionRemaining: 0,
        }
      : null,
  }));

  // Mutable simulation state inside ref for deterministic 10-step frame loop
  const simRef = useRef({
    gameState: 'PLAYING' as GameplayState,
    gameplayTime: 0,
    spirit: level.maxSpirit,
    maxSpirit: level.maxSpirit,
    fever: level.initialFever,
    nextFeverGainTime: 0,
    feverLockedUntil: -1,
    score: 0,
    enemyCoinsRaw: 0,
    multiKillCoinsRaw: 0,
    enemiesKilled: 0,
    multiKill3PlusCount: 0,
    reviveCount: 0,

    // Support item runtime
    itemCooldownRemaining: 0,
    itemUsesRemaining: equippedItem.maxUsesPerLevel,
    pendingItemActivate: false,
    immunityUntil: -1,
    slowUntil: -1,
    reviveSpawnHoldUntil: -1,

    // Normal level spawn runtime
    spawnIndex: 0,
    spawnClock: 0,
    pendingSpawnQueue: [...(level.spawnEvents ?? [])].slice(0, 0),
    nextQueueSpawnTime: 0,
    totalSpawnedCount: 0,

    // Enemies & VFX
    nextEnemyId: 1,
    enemies: [] as EnemyInstance[],
    dyingRuneLabels: [] as { label: RuneLabelInstance; x: number; y: number; scale: number }[],
    particles: [] as Particle[],
    banners: [] as FloatingBanner[],
    beams: [] as CastBeam[],
    ripples: [] as RippleEffect[],
    ambientMotes: Array.from({ length: 16 }, (_, idx): AmbientMote => ({
      x: 110 + ((idx * 173) % (REF_W - 220)),
      y: 440 + ((idx * 241) % 1080),
      vy: -(18 + (idx % 4) * 7),
      vx: ((idx % 3) - 1) * 8,
      size: 1.8 + (idx % 3) * 0.7,
      alpha: 0.12 + (idx % 4) * 0.035,
      color: idx % 3 === 0 ? '#f3cf7a' : '#38d9c0',
    })),
    nextBannerId: 1,
    drumShakeTimer: 0,
    hitVignetteTimer: 0,
    lamCastTimer: 0,
    lamAnim: createInitialLamAnim(),
    defeatAnimTimer: 0,
    pendingLamEnterAfterTut: false,
    bossUnlockDialogueTimer: 0,
    multiKillBannerTimer: 0,
    multiKillBanner: null as { label: string; kills: number; bonus: number } | null,

    // Gesture input runtime
    activePointerId: null as number | null,
    currentStroke: [] as Point2D[],
    completedStrokes: [] as Point2D[][],
    strokeWaitTimer: 0,
    drawElapsed: 0,
    recognitionCooldown: 0,
    pendingCompletedGesture: null as Point2D[][] | null,
    lastDrawnRune: null as LastDrawnRuneFeedback | null,
    lastDrawnRuneSeq: 0,
    feedbackTrail: [] as { strokes: Point2D[][]; color: string; alpha: number }[],

    // Boss runtime
    bossPhaseIndex: 0,
    bossPhaseTime: 0,
    bossOpeningIndex: 0,
    bossSequenceUnlocked: false,
    bossSequenceIndex: 0,
    bossAttackPhase: 'WAIT' as BossAttackPhase,
    bossAttackTimer: 0,
    bossSummonTimer: 0,
    bossInterruptCount: 0,
    bossTransitionTimer: 0,
    bossHitFlash: 0,
    bossAnim: createInitialBossAnim(),
    bossSummonHoldTimer: 0,
    bossOpeningPortalOpen: false,
    bossCinematic: 'NONE' as 'NONE' | 'FINISHER' | 'VICTORY',

    // Tutorial queue & interactive practice runtime
    tutorialQueue: [] as TutorialQueueItem[],
    activeTutorial: null as TutorialQueueItem | null,
    tutorialSeenThisRun: new Set<string>(),
    practiceError: null as string | null,
    practiceErrorTimer: 0,
    tutorialAnimTime: 0,
    quickToast: null as (QuickToastState & { timer: number }) | null,
    pendingPhase2AfterTut18: false,

    // Guard to avoid double-triggering victory callback
    victoryDispatched: false,
  });

  const markTutorialCompleted = (id: TutorialId) => {
    completedTutorialsRef.current.add(id);
    simRef.current.tutorialSeenThisRun.add(id);
    onCompleteTutorialRef.current(id);
  };

  const hasSeenTutorial = (id: TutorialId): boolean => {
    return (
      completedTutorialsRef.current.has(id) ||
      simRef.current.tutorialSeenThisRun.has(id)
    );
  };

  const pumpTutorialQueue = () => {
    const sim = simRef.current;
    if (sim.activeTutorial || sim.tutorialQueue.length === 0) return;
    const next = sim.tutorialQueue.shift()!;
    sim.activeTutorial = next;
    sim.practiceError = null;
    sim.practiceErrorTimer = 0;
    sim.activePointerId = null;
    sim.currentStroke = [];
    sim.completedStrokes = [];
    sim.strokeWaitTimer = 0;
    sim.pendingCompletedGesture = null;
    sim.gameState = 'TUTORIAL';
    audioManager.playTutorialCue();
  };

  const enqueueTutorial = (item: TutorialQueueItem) => {
    const sim = simRef.current;
    if (hasSeenTutorial(item.id)) return;
    sim.tutorialSeenThisRun.add(item.id);
    sim.tutorialQueue.push(item);
    if (!sim.activeTutorial && sim.gameState === 'PLAYING') {
      pumpTutorialQueue();
    }
  };

  const handleConfirmTutorial = () => {
    const sim = simRef.current;
    const cur = sim.activeTutorial;
    if (!cur) return;
    markTutorialCompleted(cur.id);
    sim.activeTutorial = null;
    sim.practiceError = null;
    sim.practiceErrorTimer = 0;

    if (sim.tutorialQueue.length > 0) {
      pumpTutorialQueue();
      return;
    }

    if (cur.id === 'TUT18' && sim.pendingPhase2AfterTut18 && level.bossConfig) {
      sim.pendingPhase2AfterTut18 = false;
      sim.gameState = 'PHASE_TRANSITION';
      sim.bossTransitionTimer = level.bossConfig.phaseTransitionDuration;
      audioManager.playBossPhaseTransition();
      return;
    }

    sim.gameState = 'PLAYING';
    if (sim.pendingLamEnterAfterTut) {
      sim.pendingLamEnterAfterTut = false;
      startLamEnter(sim.lamAnim);
    }
  };

  // Helper to toggle audio mute
  const handleToggleMute = () => {
    const next = !muted;
    audioManager.setMuted(next);
    setMuted(next);
    if (!next) {
      audioManager.playUiClick();
    }
  };

  const handlePauseToggle = () => {
    const sim = simRef.current;
    if (sim.gameState === 'PLAYING') {
      sim.gameState = 'PAUSED';
      setShowExitConfirm(false);
      audioManager.playPanelOpen();
    } else if (sim.gameState === 'PAUSED') {
      setShowCodex(false);
      setShowSettings(false);
      setShowExitConfirm(false);
      sim.gameState = 'PLAYING';
      audioManager.playPanelClose();
    }
  };

  const handleActivateItem = () => {
    const sim = simRef.current;
    if (sim.gameState !== 'PLAYING') return;
    if (
      sim.fever < equippedItem.feverCost ||
      sim.itemCooldownRemaining > 0 ||
      sim.itemUsesRemaining <= 0 ||
      (level.levelType === 'BOSS' && !equippedItem.allowedInBoss)
    ) {
      audioManager.playUiError();
      return;
    }
    sim.pendingItemActivate = true;
  };

  const handleReviveDecision = (accept: boolean) => {
    const sim = simRef.current;
    if (sim.gameState !== 'REVIVE_PROMPT') return;
    if (!accept) {
      audioManager.playUiClick();
      triggerLamDefeat(sim.lamAnim);
      sim.defeatAnimTimer = 1.65;
      sim.gameState = 'DEFEAT_ANIM';
      return;
    }
    const revItem = ITEM_MAP.get('IT04')!;
    onConsumeReviveItemRef.current();
    sim.reviveCount += 1;
    sim.spirit = Math.round(sim.maxSpirit * (revItem.reviveSpiritRatio ?? 0.4));
    sim.fever = 0;
    sim.enemies = [];
    sim.pendingSpawnQueue = [];
    const protect = revItem.reviveProtectionDuration ?? 3.0;
    sim.immunityUntil = sim.gameplayTime + protect;
    sim.reviveSpawnHoldUntil = sim.gameplayTime + protect;
    sim.feverLockedUntil = sim.gameplayTime + revItem.feverLockDuration;
    sim.gameState = 'PLAYING';
    audioManager.playItemActivate('IT04');
    sim.banners.push({
      id: sim.nextBannerId++,
      x: REF_W / 2,
      y: DEFENSE_Y - 120,
      text: 'HỒI MẠCH NGỌC!',
      subtext: '+40% Linh Lực · 3s Bảo Hộ',
      color: '#38d9c0',
      life: 1.8,
      maxLife: 1.8,
    });
  };

  // Responsive DPR-aware Canvas sizing + aspect-preserving stage metrics
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateMetrics = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const scale = Math.min(cssW / REF_W, cssH / REF_H);
      const offsetX = (cssW - REF_W * scale) / 2;
      const offsetY = (cssH - REF_H * scale) / 2;

      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;

      viewportRef.current = { cssW, cssH, dpr, scale, offsetX, offsetY };
      setBossQteTopPx(Math.max(76, Math.round(offsetY + 450 * scale)));
      setBossTopPx(Math.max(42, Math.round(offsetY + 125 * scale)));
    };

    updateMetrics();
    const ro = new ResizeObserver(updateMetrics);
    ro.observe(container);
    window.addEventListener('orientationchange', updateMetrics);
    return () => {
      ro.disconnect();
      window.removeEventListener('orientationchange', updateMetrics);
    };
  }, []);

  // Auto-pause battle on Android backgrounding / screen lock / app switch
  useEffect(() => {
    const pauseIfPlaying = () => {
      const sim = simRef.current;
      if (sim.gameState === 'PLAYING') {
        sim.gameState = 'PAUSED';
        sim.activePointerId = null;
        sim.currentStroke = [];
        setHud((prev) => ({ ...prev, gameState: 'PAUSED' }));
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') pauseIfPlaying();
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', pauseIfPlaying);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', pauseIfPlaying);
    };
  }, []);

  // Ensure defeat video autoplays on Android WebView
  useEffect(() => {
    if (hud.gameState !== 'DEFEAT') return;
    const vid = defeatVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    void vid.play().catch(() => {});
  }, [hud.gameState]);

  // Sync battle BGM across normal level, Boss Phase 1, Boss Phase 2, and stop on end-game
  const bossPhaseNum = hud.bossInfo?.phase ?? 1;
  useEffect(() => {
    if (
      hud.gameState === 'DEFEAT_ANIM' ||
      hud.gameState === 'DEFEAT' ||
      hud.gameState === 'VICTORY'
    ) {
      audioManager.stopBgm();
      return;
    }
    if (level.levelType === 'NORMAL') {
      audioManager.playBgm('battle_dong_son');
    } else if (level.levelType === 'BOSS') {
      audioManager.playBgm(bossPhaseNum >= 2 ? 'boss_phase2' : 'boss_phase1');
    }
  }, [bossPhaseNum, hud.gameState, level.levelType]);

  // Main deterministic frame loop
  useEffect(() => {
    preloadAllImageSlots();
    preloadLamSheets();
    preloadEnemySheets();
    preloadRuneEffectKit();
    if (level.levelType === 'BOSS') {
      void preloadBossAssets();
    }

    let cancelled = false;
    let rafId = 0;
    let lastTs = performance.now();
    let lastHudSyncMs = 0;
    let lastHudSig = '';

    const coreReadyTasks: Promise<void>[] = [
      waitForImageSlot(level.levelType === 'BOSS' ? 'bgBoss' : 'bgNormal', 1500),
      waitForImageSlot('trongDong', 1500),
      waitForCoreLamSheets(1500),
      waitForCoreEnemySheets(1500),
      waitForCoreRuneKit(1500),
    ];
    if (level.levelType === 'BOSS') {
      coreReadyTasks.push(preloadBossAssets());
    }

    const startCombat = () => {
      if (cancelled) return;
      setAssetsReady(true);
      lastTs = performance.now();

      // Trigger opening level tutorials (TUT01 for DS_01, TUT14 for BOSS_01)
      if (level.levelId === 'DS_01' && !completedTutorialsRef.current.has('TUT01')) {
        simRef.current.pendingLamEnterAfterTut = true;
        enqueueTutorial({ id: 'TUT01' });
      } else if (level.levelType === 'BOSS' && !completedTutorialsRef.current.has('TUT14')) {
        simRef.current.pendingLamEnterAfterTut = true;
        enqueueTutorial({ id: 'TUT14' });
      } else {
        startLamEnter(simRef.current.lamAnim);
      }

      rafId = requestAnimationFrame(tick);
    };

    void Promise.race([
      Promise.all(coreReadyTasks),
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]).then(startCombat);

    const spawnParticles = (x: number, y: number, color: string, count: number) => {
      const sim = simRef.current;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
        const speed = 110 + Math.random() * 240;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          size: 5 + Math.random() * 6,
        });
      }
    };

    const spawnRipple = (
      x: number,
      y: number,
      color: string,
      maxRadius: number,
      life = 0.3,
      lineWidth = 3.5
    ) => {
      const sim = simRef.current;
      sim.ripples.push({
        x,
        y,
        radius: 12,
        maxRadius,
        color,
        lineWidth,
        life,
        maxLife: life,
      });
    };

    const pickRandomSymbols = (count: number): string[] => {
      const pool = [...level.allowedSymbols];
      const picked: string[] = [];
      while (picked.length < count && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        picked.push(pool.splice(idx, 1)[0]);
      }
      return picked;
    };

    const spawnEnemyInstance = (
      enemyId: string,
      lane: 1 | 2 | 3,
      symbols: string[],
      isBossSummon: boolean,
      isPeriodicSummon: boolean
    ) => {
      const sim = simRef.current;
      const def = ENEMY_MAP.get(enemyId);
      if (!def) return;
      sim.enemies.push({
        instanceId: sim.nextEnemyId++,
        enemyId,
        lane,
        x: LANES[String(lane) as '1' | '2' | '3'],
        y: SPAWN_Y,
        symbols: [...symbols],
        runeLabel: createRuneLabel(symbols),
        state: 'SPAWNING',
        stateTimer: def.spawnDuration,
        hasResolvedContact: false,
        isBossSummon,
        isPeriodicSummon,
        hitFlash: 0,
        animTime: Math.random() * 1.4,
        deathProgress: 0,
      });
      spawnParticles(LANES[String(lane) as '1' | '2' | '3'], SPAWN_Y - 50, '#94a3b8', 6);
    };

    const computeVictorySummary = (): VictorySummary => {
      const sim = simRef.current;
      const prevStars = saveStateRef.current.levelStars[level.levelId] ?? 0;
      let stars = 1;
      if (sim.spirit >= sim.maxSpirit * level.star2SpiritRatio) {
        stars = 2;
      }
      if (stars >= 2 && sim.multiKill3PlusCount >= level.star3MultiKillTarget) {
        stars = 3;
      }

      const enemyCoinsFinal = isReplay
        ? Math.floor(sim.enemyCoinsRaw * CONSTANTS.replayMultipliers.enemyKillCoins)
        : sim.enemyCoinsRaw;
      const multiKillCoinsFinal = isReplay
        ? Math.floor(sim.multiKillCoinsRaw * CONSTANTS.replayMultipliers.multiKillCoins)
        : sim.multiKillCoinsRaw;
      const victoryCoinsFinal = isReplay
        ? Math.floor(level.victoryCoinReward * CONSTANTS.replayMultipliers.victoryReward)
        : level.victoryCoinReward;

      let starCoinsFinal = 0;
      if (stars >= 2 && prevStars < 2) starCoinsFinal += level.star2CoinReward;
      if (stars >= 3 && prevStars < 3) starCoinsFinal += level.star3CoinReward;

      return {
        levelId: level.levelId,
        isBoss: level.levelType === 'BOSS',
        isReplay,
        score: sim.score,
        starsEarned: stars,
        previousStars: prevStars,
        spiritRemaining: sim.spirit,
        maxSpirit: sim.maxSpirit,
        multiKill3PlusCount: sim.multiKill3PlusCount,
        enemiesKilled: sim.enemiesKilled,
        enemyCoinsRaw: sim.enemyCoinsRaw,
        multiKillCoinsRaw: sim.multiKillCoinsRaw,
        enemyCoinsFinal,
        multiKillCoinsFinal,
        victoryCoinsFinal,
        starCoinsFinal,
        totalCoinsEarned:
          enemyCoinsFinal + multiKillCoinsFinal + victoryCoinsFinal + starCoinsFinal,
        newlyUnlockedBoss: false,
      };
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;
      const sim = simRef.current;

      // Tutorial timers, practice stroke handling & Lam animation while paused in TUTORIAL
      if (sim.quickToast) {
        sim.quickToast.timer -= dt;
        if (sim.quickToast.timer <= 0) {
          sim.quickToast = null;
        }
      }
      if (sim.practiceErrorTimer > 0) {
        sim.practiceErrorTimer = Math.max(0, sim.practiceErrorTimer - dt);
        if (sim.practiceErrorTimer <= 0) {
          sim.practiceError = null;
        }
      }

      if (sim.gameState === 'TUTORIAL') {
        sim.tutorialAnimTime += dt;
        advanceLamAnim(sim.lamAnim, dt);
        if (level.levelType === 'BOSS') {
          advanceBossAnim(sim.bossAnim, dt);
        }
        for (const e of sim.enemies) {
          if (e.state === 'ACTIVE' || e.state === 'SPAWNING') {
            e.animTime += dt * 0.7;
          }
          e.runeLabel.update(dt * 1000);
        }
        sim.dyingRuneLabels.forEach((d) => d.label.update(dt * 1000));
        sim.dyingRuneLabels = sim.dyingRuneLabels.filter((d) => !d.label.done);

        const activeTutEntry = sim.activeTutorial
          ? TUTORIAL_MAP.get(sim.activeTutorial.id)
          : undefined;
        if (activeTutEntry?.requiresPractice && sim.activeTutorial) {
          if (sim.recognitionCooldown > 0) {
            sim.recognitionCooldown = Math.max(0, sim.recognitionCooldown - dt);
          }
          if (sim.activePointerId !== null) {
            sim.drawElapsed += dt;
            if (sim.drawElapsed >= CONSTANTS.recognition.maxDrawTimeSeconds) {
              if (sim.currentStroke.length >= 2) {
                sim.completedStrokes.push(sim.currentStroke);
              }
              sim.currentStroke = [];
              sim.activePointerId = null;
              if (sim.completedStrokes.length > 0) {
                sim.pendingCompletedGesture = sim.completedStrokes;
                sim.completedStrokes = [];
                sim.strokeWaitTimer = 0;
              }
            }
          } else if (sim.completedStrokes.length > 0 && sim.strokeWaitTimer > 0) {
            sim.strokeWaitTimer -= dt;
            if (sim.strokeWaitTimer <= 0) {
              sim.pendingCompletedGesture = sim.completedStrokes;
              sim.completedStrokes = [];
            }
          }

          if (sim.pendingCompletedGesture && sim.recognitionCooldown <= 0) {
            const gesture = sim.pendingCompletedGesture;
            sim.pendingCompletedGesture = null;
            sim.recognitionCooldown = CONSTANTS.recognition.processCooldownSeconds;

            const targetEnemy = sim.enemies.find(
              (e) => e.instanceId === sim.activeTutorial?.practiceTargetId && e.state === 'ACTIVE'
            );
            const result = recognizeGesture(gesture, level.allowedSymbols);

            if (
              !result.isValid ||
              !result.symbolId ||
              !targetEnemy ||
              !targetEnemy.symbols.includes(result.symbolId)
            ) {
              if (result.isValid && result.symbolId) {
                const recognizedDef = getEffectiveSymbol(result.symbolId);
                sim.lastDrawnRune = {
                  status: 'NO_TARGET',
                  symbolId: result.symbolId,
                  label: recognizedDef?.displayName ?? result.symbolId,
                  confidence: Math.round(result.score * 100),
                  hitCount: 0,
                  seq: ++sim.lastDrawnRuneSeq,
                };
              } else {
                sim.lastDrawnRune = {
                  status: 'INVALID',
                  symbolId: null,
                  label: 'Chưa nhận diện',
                  confidence: Math.round((result.score ?? 0) * 100),
                  hitCount: 0,
                  seq: ++sim.lastDrawnRuneSeq,
                };
              }
              sim.feedbackTrail.push({ strokes: gesture, color: '#ef4444', alpha: 0.9 });
              if (sim.lamAnim.clip === 'raise' || sim.lamAnim.clip === 'charge') {
                setLamClip(sim.lamAnim, 'recover');
              }
              audioManager.playWrongGesture();
              sim.practiceError = 'Ký tự chưa chính xác. Hãy thử lại!';
              sim.practiceErrorTimer = 2.0;
            } else {
              const symId = result.symbolId;
              const symDef = getEffectiveSymbol(symId);
              sim.lastDrawnRune = {
                status: 'MATCHED',
                symbolId: symId,
                label: symDef?.displayName ?? symId,
                confidence: Math.round(result.score * 100),
                hitCount: 1,
                seq: ++sim.lastDrawnRuneSeq,
              };
              const symIdx = targetEnemy.symbols.indexOf(symId);
              targetEnemy.symbols.splice(symIdx, 1);
              targetEnemy.runeLabel.hit(symId);
              targetEnemy.hitFlash = 0.25;
              setLamClip(sim.lamAnim, 'cast');
              sim.lamCastTimer = 0.45;
              sim.practiceError = null;
              sim.practiceErrorTimer = 0;

              const castOrigin =
                getLamTipWorldPos(
                  { clip: 'cast', frame: 10, elapsedSec: 0 },
                  LAM_ANCHOR_X,
                  LAM_ANCHOR_Y,
                  LAM_DRAW_SIZE
                ) ?? { x: LAM_ANCHOR_X - 58, y: DEFENSE_Y - 10 };

              const targetCenterY = getEnemyVisualCenterY(targetEnemy);
              sim.feedbackTrail.push({
                strokes: gesture,
                color: symDef?.color ?? '#38d9c0',
                alpha: 1.0,
              });
              sim.beams.push({
                fromX: castOrigin.x,
                fromY: castOrigin.y,
                toX: targetEnemy.x,
                toY: targetCenterY,
                color: symDef?.color ?? '#e2b25c',
                life: 0.2,
                maxLife: 0.2,
              });
              spawnParticles(targetEnemy.x, targetCenterY, symDef?.color ?? '#e2b25c', 8);
              spawnRipple(targetEnemy.x, targetCenterY, symDef?.color ?? '#e2b25c', 84, 0.3, 3.2);

              if (
                sim.fever < CONSTANTS.fever.maxFever &&
                sim.gameplayTime >= sim.nextFeverGainTime &&
                sim.gameplayTime >= sim.feverLockedUntil
              ) {
                const prevFever = sim.fever;
                sim.fever = Math.min(
                  CONSTANTS.fever.maxFever,
                  sim.fever + CONSTANTS.fever.feverPerValidCast
                );
                sim.nextFeverGainTime =
                  sim.gameplayTime + CONSTANTS.fever.feverGainCooldown;
                if (prevFever < 100 && sim.fever >= 100) {
                  audioManager.playFeverReady();
                  if (!hasSeenTutorial('TUT06')) {
                    enqueueTutorial({
                      id: 'TUT06',
                      overrideText: buildItemTutorialCopy(equippedItem),
                    });
                  } else {
                    sim.quickToast = {
                      text: 'Tụ Khí đã đầy – Pháp khí sẵn sàng!',
                      timer: 2.6,
                    };
                  }
                }
              }

              if (targetEnemy.symbols.length === 0) {
                const edef = ENEMY_MAP.get(targetEnemy.enemyId);
                targetEnemy.state = 'KILLED';
                targetEnemy.stateTimer = edef?.deathDuration ?? 0.5;
                targetEnemy.deathProgress = 0;
                if (edef) {
                  sim.score += edef.scoreReward;
                  sim.enemyCoinsRaw += edef.coinReward;
                }
                sim.enemiesKilled += 1;
                audioManager.playCorrectCast(1);
                audioManager.playEnemyDeath();
                spawnRipple(targetEnemy.x, targetCenterY, symDef?.color ?? '#e2b25c', 110, 0.35, 3.6);

                const finishedId = sim.activeTutorial.id;
                markTutorialCompleted(finishedId);
                sim.activeTutorial = null;

                if (sim.enemiesKilled >= 1 && !hasSeenTutorial('TUT03')) {
                  enqueueTutorial({ id: 'TUT03' });
                }
                if (sim.fever > 0 && !hasSeenTutorial('TUT05')) {
                  enqueueTutorial({ id: 'TUT05' });
                }

                if (sim.tutorialQueue.length > 0) {
                  pumpTutorialQueue();
                } else {
                  sim.gameState = 'PLAYING';
                }
              } else {
                audioManager.playCorrectCast(1);
                audioManager.playRuneBurn();
              }
            }
          }
        }
      }

      // Handle Phase Transition clock separately while main combat pauses
      if (sim.gameState === 'PHASE_TRANSITION' && level.bossConfig) {
        advanceLamAnim(sim.lamAnim, dt);
        advanceBossAnim(sim.bossAnim, dt);
        sim.dyingRuneLabels.forEach((d) => d.label.update(dt * 1000));
        sim.dyingRuneLabels = sim.dyingRuneLabels.filter((d) => !d.label.done);
        sim.bossTransitionTimer -= dt;
        if (sim.bossTransitionTimer <= 0) {
          sim.bossPhaseIndex += 1;
          sim.bossPhaseTime = 0;
          sim.bossOpeningIndex = 0;
          sim.bossSequenceUnlocked = false;
          sim.bossSequenceIndex = 0;
          sim.bossAttackPhase = 'WAIT';
          sim.bossAttackTimer = 0;
          sim.bossSummonTimer = 0;
          sim.bossInterruptCount = 0;
          sim.bossOpeningPortalOpen = false;
          sim.bossSummonHoldTimer = 0;
          sim.bossCinematic = 'NONE';
          playBossAction(sim.bossAnim, 'idle');
          sim.gameState = 'PLAYING';
        }
      }

      if (sim.gameState === 'DEFEAT_ANIM') {
        const lamEvents = advanceLamAnim(sim.lamAnim, dt);
        sim.defeatAnimTimer -= dt;
        if (level.levelType === 'BOSS') {
          advanceBossAnim(sim.bossAnim, dt);
        }
        for (const e of sim.enemies) {
          e.runeLabel.update(dt * 1000);
        }
        sim.dyingRuneLabels.forEach((d) => d.label.update(dt * 1000));
        sim.dyingRuneLabels = sim.dyingRuneLabels.filter((d) => !d.label.done);
        if (lamEvents.includes('defeat_end') || sim.defeatAnimTimer <= 0) {
          sim.gameState = 'DEFEAT';
          audioManager.playDefeat();
        }
      }

      if (sim.gameState === 'PLAYING') {
        sim.gameplayTime += dt;
        if (sim.recognitionCooldown > 0) {
          sim.recognitionCooldown = Math.max(0, sim.recognitionCooldown - dt);
        }
        if (sim.itemCooldownRemaining > 0) {
          sim.itemCooldownRemaining = Math.max(0, sim.itemCooldownRemaining - dt);
        }
        if (sim.drumShakeTimer > 0) sim.drumShakeTimer = Math.max(0, sim.drumShakeTimer - dt);
        if (sim.hitVignetteTimer > 0) {
          sim.hitVignetteTimer = Math.max(0, sim.hitVignetteTimer - dt);
        }
        if (sim.lamCastTimer > 0) sim.lamCastTimer = Math.max(0, sim.lamCastTimer - dt);
        if (sim.bossUnlockDialogueTimer > 0) {
          sim.bossUnlockDialogueTimer = Math.max(0, sim.bossUnlockDialogueTimer - dt);
        }
        advanceLamAnim(sim.lamAnim, dt);
        if (sim.bossHitFlash > 0) sim.bossHitFlash = Math.max(0, sim.bossHitFlash - dt);
        if (sim.multiKillBannerTimer > 0) {
          sim.multiKillBannerTimer = Math.max(0, sim.multiKillBannerTimer - dt);
          if (sim.multiKillBannerTimer <= 0) sim.multiKillBanner = null;
        }

        if (level.levelType === 'BOSS') {
          if (sim.bossSummonHoldTimer > 0) {
            sim.bossSummonHoldTimer -= dt;
            if (sim.bossSummonHoldTimer <= 0) {
              finishBossSummon(sim.bossAnim);
            }
          }
          const bossEvents = advanceBossAnim(sim.bossAnim, dt);
          for (const ev of bossEvents) {
            if (ev === 'bird_hit') {
              audioManager.playBossLacVuBird();
              sim.bossHitFlash = 0.35;
              spawnParticles(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y, '#fde68a', 18);
              spawnRipple(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y, '#fbbf24', 240, 0.45, 5);
            } else if (ev === 'burn') {
              spawnParticles(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y, '#f97316', 24);
              spawnRipple(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y, '#ef4444', 280, 0.5, 5);
            } else if (
              ev === 'finisher_end' &&
              sim.bossCinematic === 'FINISHER' &&
              level.bossConfig
            ) {
              sim.bossCinematic = 'NONE';
              sim.banners.push({
                id: sim.nextBannerId++,
                x: REF_W / 2,
                y: 420,
                text: 'HOÀN THÀNH GIAI ĐOẠN 1!',
                subtext: 'Chuẩn bị giai đoạn 2...',
                color: '#e2b25c',
                life: 2.5,
                maxLife: 2.5,
              });
              if (!hasSeenTutorial('TUT18')) {
                sim.pendingPhase2AfterTut18 = true;
                enqueueTutorial({ id: 'TUT18' });
              } else {
                sim.gameState = 'PHASE_TRANSITION';
                sim.bossTransitionTimer = level.bossConfig.phaseTransitionDuration;
                audioManager.playBossPhaseTransition();
              }
            } else if (ev === 'victory_end' && sim.bossCinematic === 'VICTORY') {
              sim.bossCinematic = 'NONE';
              if (!sim.victoryDispatched) {
                sim.gameState = 'VICTORY';
                sim.victoryDispatched = true;
                audioManager.playVictory();
                const summary = computeVictorySummary();
                onVictoryRef.current(summary);
              }
            }
          }
        }

        if (sim.bossCinematic === 'NONE') {

        // Handle multi-stroke draw timeouts
        if (sim.activePointerId !== null) {
          sim.drawElapsed += dt;
          if (sim.drawElapsed >= CONSTANTS.recognition.maxDrawTimeSeconds) {
            if (sim.currentStroke.length >= 2) {
              sim.completedStrokes.push(sim.currentStroke);
            }
            sim.currentStroke = [];
            sim.activePointerId = null;
            if (sim.completedStrokes.length > 0) {
              sim.pendingCompletedGesture = sim.completedStrokes;
              sim.completedStrokes = [];
              sim.strokeWaitTimer = 0;
            }
          }
        } else if (sim.completedStrokes.length > 0 && sim.strokeWaitTimer > 0) {
          sim.strokeWaitTimer -= dt;
          if (sim.strokeWaitTimer <= 0) {
            sim.pendingCompletedGesture = sim.completedStrokes;
            sim.completedStrokes = [];
          }
        }

        // ============================================================
        // STEP 1: Spawn due enemies (with progressive match-time acceleration)
        // ============================================================
        if (sim.gameplayTime >= sim.reviveSpawnHoldUntil) {
          if (level.levelType === 'NORMAL' && level.spawnEvents) {
            // Keep first 15s calm for tutorials, then ramp spawn tempo 1.0x -> 2.35x over the match
            const spawnRamp =
              sim.gameplayTime < 15
                ? 1.0
                : 1.0 + Math.min(1.35, ((sim.gameplayTime - 15) / 70) * 1.35);
            sim.spawnClock += dt * spawnRamp;

            while (
              sim.spawnIndex < level.spawnEvents.length &&
              level.spawnEvents[sim.spawnIndex].time <= sim.spawnClock
            ) {
              sim.pendingSpawnQueue.push(level.spawnEvents[sim.spawnIndex]);
              sim.spawnIndex += 1;
            }

            const currentActiveOrSpawning = sim.enemies.filter(
              (e) => e.state === 'ACTIVE' || e.state === 'SPAWNING'
            ).length;

            if (
              sim.pendingSpawnQueue.length > 0 &&
              currentActiveOrSpawning < level.maxActiveEnemies &&
              sim.gameplayTime >= sim.nextQueueSpawnTime
            ) {
              const ev = sim.pendingSpawnQueue.shift()!;
              spawnEnemyInstance(ev.enemyId, ev.lane, ev.symbols, false, false);
              sim.totalSpawnedCount += 1;
              const queueGap =
                CONSTANTS.arena.queueSpawnMinInterval / Math.max(1, spawnRamp * 0.85);
              sim.nextQueueSpawnTime = sim.gameplayTime + queueGap;
            }
          } else if (level.levelType === 'BOSS' && level.bossConfig) {
            const phase = level.bossConfig.phases[sim.bossPhaseIndex];
            sim.bossPhaseTime += dt;

            if (!sim.bossSequenceUnlocked) {
              if (!sim.bossOpeningPortalOpen && sim.bossOpeningIndex < phase.openingSummons.length) {
                sim.bossOpeningPortalOpen = true;
                playBossAction(sim.bossAnim, 'summon');
                audioManager.playBossSummon();
              }

              while (
                sim.bossOpeningIndex < phase.openingSummons.length &&
                phase.openingSummons[sim.bossOpeningIndex].time <= sim.bossPhaseTime
              ) {
                const currentCount = sim.enemies.filter(
                  (e) => e.state === 'ACTIVE' || e.state === 'SPAWNING'
                ).length;
                if (currentCount < phase.maxActiveEnemies) {
                  const ev = phase.openingSummons[sim.bossOpeningIndex];
                  spawnEnemyInstance(ev.enemyId, ev.lane, ev.symbols, true, false);
                }
                sim.bossOpeningIndex += 1;
              }

              if (sim.bossOpeningPortalOpen && sim.bossOpeningIndex >= phase.openingSummons.length) {
                sim.bossOpeningPortalOpen = false;
                finishBossSummon(sim.bossAnim);
              }

              const aliveCount = sim.enemies.filter(
                (e) => e.state === 'ACTIVE' || e.state === 'SPAWNING'
              ).length;
              if (
                sim.bossOpeningIndex >= phase.openingSummons.length &&
                aliveCount === 0
              ) {
                sim.bossSequenceUnlocked = true;
                sim.bossAttackPhase = 'WAIT';
                sim.bossAttackTimer = 0;
                sim.bossSummonTimer = 0;
                sim.bossInterruptCount = 0;
                sim.bossUnlockDialogueTimer = 3.8;
                spawnRipple(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y + 40, '#e2b25c', 180, 0.42, 4);
                sim.banners.push({
                  id: sim.nextBannerId++,
                  x: REF_W / 2,
                  y: 480,
                  text: 'PHONG ẤN MỞ KHÓA!',
                  subtext: 'Giải nhanh từng ấn chú xuất hiện!',
                  color: '#e2b25c',
                  life: 1.6,
                  maxLife: 1.6,
                });
                if (!hasSeenTutorial('TUT16')) {
                  enqueueTutorial({ id: 'TUT16' });
                }
              }
            } else {
              // Periodic summon accelerates gradually as phase duration grows (1.0x -> 1.65x)
              const bossSpawnRamp = 1.0 + Math.min(0.65, sim.bossPhaseTime / 75);
              sim.bossSummonTimer += dt * bossSpawnRamp;
              if (sim.bossSummonTimer >= phase.summonInterval) {
                sim.bossSummonTimer -= phase.summonInterval;
                const lanesOrder: (1 | 2 | 3)[] = [1, 2, 3];
                let spawnedAny = false;
                for (let i = 0; i < phase.periodicSummonComposition.length; i++) {
                  const currentCount = sim.enemies.filter(
                    (e) => e.state === 'ACTIVE' || e.state === 'SPAWNING'
                  ).length;
                  if (currentCount >= phase.maxActiveEnemies) break;
                  const eid = phase.periodicSummonComposition[i];
                  const edef = ENEMY_MAP.get(eid);
                  if (!edef) continue;
                  const symCount = edef.symbolCountMin;
                  const lane = lanesOrder[i % lanesOrder.length];
                  spawnEnemyInstance(eid, lane, pickRandomSymbols(symCount), true, true);
                  spawnedAny = true;
                }
                if (spawnedAny) {
                  audioManager.playBossSummon();
                  if (sim.bossAttackPhase === 'WAIT') {
                    playBossAction(sim.bossAnim, 'summon');
                    sim.bossSummonHoldTimer = 0.65;
                  }
                }
              }
            }
          }
        }

        // ============================================================
        // STEP 2: Process activated support item
        // ============================================================
        if (sim.pendingItemActivate) {
          sim.pendingItemActivate = false;
          if (
            sim.fever >= equippedItem.feverCost &&
            sim.itemCooldownRemaining <= 0 &&
            sim.itemUsesRemaining > 0 &&
            (level.levelType !== 'BOSS' || equippedItem.allowedInBoss)
          ) {
            sim.fever -= equippedItem.feverCost;
            sim.itemUsesRemaining -= 1;
            sim.itemCooldownRemaining = equippedItem.cooldown;
            sim.feverLockedUntil = sim.gameplayTime + equippedItem.feverLockDuration;
            setLamClip(sim.lamAnim, 'cast');
            sim.lamCastTimer = 0.45;
            audioManager.playItemActivate(equippedItem.itemId);
            spawnRipple(REF_W / 2, DEFENSE_Y + 210, '#f3cf7a', 250, 0.44, 4.5);

            if (!hasSeenTutorial('TUT07')) {
              markTutorialCompleted('TUT07');
              sim.quickToast = {
                speaker: 'Lạc Ông',
                text: 'Pháp khí cần thời gian hồi phục trước khi có thể sử dụng lại. Hãy tiếp tục tích lũy Tụ Khí.',
                timer: 3.2,
              };
            }

            if (equippedItem.effectType === 'DAMAGE_IMMUNITY') {
              sim.immunityUntil = sim.gameplayTime + equippedItem.duration;
              spawnRipple(REF_W / 2, DEFENSE_Y + 210, '#38d9c0', 280, 0.46, 5);
              sim.banners.push({
                id: sim.nextBannerId++,
                x: REF_W / 2,
                y: DEFENSE_Y - 120,
                text: 'HỘ MỆNH PHÙ!',
                subtext: 'Miễn sát thương 5 giây',
                color: '#38d9c0',
                life: 1.5,
                maxLife: 1.5,
              });
            } else if (equippedItem.effectType === 'GLOBAL_SLOW') {
              sim.slowUntil = sim.gameplayTime + equippedItem.duration;
              spawnRipple(REF_W / 2, 820, '#60a5fa', 360, 0.48, 4);
              sim.banners.push({
                id: sim.nextBannerId++,
                x: REF_W / 2,
                y: 780,
                text: 'TRẤN YÊU LINH!',
                subtext: 'Làm chậm quái 50% trong 5 giây',
                color: '#60a5fa',
                life: 1.5,
                maxLife: 1.5,
              });
            } else if (equippedItem.effectType === 'INSTANT_CLEAR') {
              let clearScore = 0;
              for (const enemy of sim.enemies) {
                if (enemy.state === 'ACTIVE') {
                  const edef = ENEMY_MAP.get(enemy.enemyId);
                  if (edef) {
                    clearScore += Math.round(
                      edef.scoreReward * (equippedItem.scoreMultiplierOnClear ?? 0.5)
                    );
                  }
                  enemy.state = 'KILLED';
                  enemy.stateTimer = edef?.deathDuration ?? 0.5;
                  enemy.deathProgress = 0;
                  enemy.symbols = [];
                  enemy.runeLabel.hit();
                  const cy = getEnemyVisualCenterY(enemy);
                  spawnParticles(enemy.x, cy, '#fbbf24', 12);
                  spawnRipple(enemy.x, cy, '#fbbf24', 96, 0.34, 3.5);
                }
              }
              sim.score += clearScore;
              sim.banners.push({
                id: sim.nextBannerId++,
                x: REF_W / 2,
                y: 780,
                text: 'DIỆT YÊU ẤN!',
                subtext: `+${clearScore} điểm (không tính Tụ Khí / Linh Đồng)`,
                color: '#f59e0b',
                life: 1.6,
                maxLife: 1.6,
              });
            }
          }
        }

        // ============================================================
        // STEP 3 & 4: Process completed player gesture + Boss sequence/interrupt
        // ============================================================
        if (sim.pendingCompletedGesture && sim.recognitionCooldown <= 0) {
          const gesture = sim.pendingCompletedGesture;
          sim.pendingCompletedGesture = null;
          sim.recognitionCooldown = CONSTANTS.recognition.processCooldownSeconds;

          const result = recognizeGesture(gesture, level.allowedSymbols);
          if (!result.isValid || !result.symbolId) {
            sim.lastDrawnRune = {
              status: 'INVALID',
              symbolId: null,
              label: 'Chưa nhận diện',
              confidence: Math.round((result.score ?? 0) * 100),
              hitCount: 0,
              seq: ++sim.lastDrawnRuneSeq,
            };
            sim.feedbackTrail.push({ strokes: gesture, color: '#ef4444', alpha: 0.9 });
            if (sim.lamAnim.clip === 'raise' || sim.lamAnim.clip === 'charge') {
              setLamClip(sim.lamAnim, 'recover');
            }
            audioManager.playWrongGesture();
          } else {
            const symId = result.symbolId;
            const symDef = getEffectiveSymbol(symId);
            setLamClip(sim.lamAnim, 'cast');
            const castOrigin =
              getLamTipWorldPos(
                { clip: 'cast', frame: 10, elapsedSec: 0 },
                LAM_ANCHOR_X,
                LAM_ANCHOR_Y,
                LAM_DRAW_SIZE
              ) ?? { x: LAM_ANCHOR_X - 58, y: DEFENSE_Y - 10 };
            sim.feedbackTrail.push({
              strokes: gesture,
              color: symDef?.color ?? '#38d9c0',
              alpha: 1.0,
            });

            let affectedCount = 0;
            const killedList: EnemyInstance[] = [];

            for (const enemy of sim.enemies) {
              if (enemy.state !== 'ACTIVE') continue;
              const symIndex = enemy.symbols.indexOf(symId);
              if (symIndex !== -1) {
                enemy.symbols.splice(symIndex, 1);
                enemy.runeLabel.hit(symId);
                enemy.hitFlash = 0.2;
                affectedCount += 1;

                const enemyCenterY = getEnemyVisualCenterY(enemy);
                sim.beams.push({
                  fromX: castOrigin.x,
                  fromY: castOrigin.y,
                  toX: enemy.x,
                  toY: enemyCenterY,
                  color: symDef?.color ?? '#e2b25c',
                  life: 0.18,
                  maxLife: 0.18,
                });
                spawnParticles(enemy.x, enemyCenterY, symDef?.color ?? '#e2b25c', 6);
                spawnRipple(enemy.x, enemyCenterY, symDef?.color ?? '#e2b25c', 74, 0.28, 3);

                if (enemy.symbols.length === 0) {
                  const edef = ENEMY_MAP.get(enemy.enemyId);
                  enemy.state = 'KILLED';
                  enemy.stateTimer = edef?.deathDuration ?? 0.5;
                  enemy.deathProgress = 0;
                  killedList.push(enemy);
                  spawnRipple(enemy.x, enemyCenterY, symDef?.color ?? '#e2b25c', 102, 0.32, 3.5);
                }
              }
            }

            // Rewards for killed enemies
            if (killedList.length > 0) {
              const tier = getMultiKillTier(killedList.length);
              let baseScoreSum = 0;
              let rawEnemyCoins = 0;
              let nonPeriodicKills = 0;

              for (const k of killedList) {
                const edef = ENEMY_MAP.get(k.enemyId);
                if (!edef) continue;
                baseScoreSum += edef.scoreReward;
                if (!k.isPeriodicSummon) {
                  rawEnemyCoins += edef.coinReward;
                  nonPeriodicKills += 1;
                }
              }

              const gainedScore = Math.round(baseScoreSum * tier.scoreMultiplier);
              const gainedMultiCoins = nonPeriodicKills >= 2 ? tier.coinBonus : 0;

              sim.score += gainedScore;
              sim.enemyCoinsRaw += rawEnemyCoins;
              sim.multiKillCoinsRaw += gainedMultiCoins;
              sim.enemiesKilled += killedList.length;

              if (killedList.length >= level.star3MinKillsPerMulti) {
                sim.multiKill3PlusCount += 1;
              }

              if (killedList.length >= 2) {
                triggerHaptic([16, 28, 16]);
                spawnRipple(LAM_ANCHOR_X, LAM_ANCHOR_Y - 88, '#fbbf24', 180, 0.38, 4);
                sim.multiKillBanner = {
                  label: tier.label,
                  kills: killedList.length,
                  bonus: gainedMultiCoins,
                };
                sim.multiKillBannerTimer = 1.6;
              } else {
                triggerHaptic(12);
              }
            }

            // Boss Sequence & Interrupt check (Step 4)
            let bossProgressed = false;
            if (
              level.levelType === 'BOSS' &&
              level.bossConfig &&
              sim.bossSequenceUnlocked
            ) {
              const phase = level.bossConfig.phases[sim.bossPhaseIndex];
              const expectedSymbol = phase.sequence[sim.bossSequenceIndex];
              if (expectedSymbol === symId) {
                bossProgressed = true;
                triggerHaptic(14);
                sim.bossSequenceIndex += 1;
                sim.bossHitFlash = 0.28;
                audioManager.playBossSealUnlock();
                sim.beams.push({
                  fromX: castOrigin.x,
                  fromY: castOrigin.y,
                  toX: BOSS_RENDER_OPTS.x,
                  toY: BOSS_RENDER_OPTS.y + 20,
                  color: symDef?.color ?? '#e2b25c',
                  life: 0.22,
                  maxLife: 0.22,
                });
                spawnParticles(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y + 20, symDef?.color ?? '#e2b25c', 12);
                spawnRipple(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y + 20, symDef?.color ?? '#e2b25c', 145, 0.36, 4.5);
                spawnRipple(BOSS_RENDER_OPTS.x, BOSS_RENDER_OPTS.y + 110, '#fde68a', 110, 0.3, 3.5);

                let triggeredInterrupt = false;
                if (sim.bossAttackPhase === 'TELEGRAPH') {
                  sim.bossInterruptCount += 1;
                  if (sim.bossInterruptCount >= phase.interruptRequiredCount) {
                    sim.bossAttackPhase = 'RECOVERY';
                    sim.bossAttackTimer = 0;
                    sim.bossInterruptCount = 0;
                    triggeredInterrupt = true;
                    triggerHaptic([24, 30, 24]);
                    if (!interruptBossAttack(sim.bossAnim)) {
                      playBossAction(sim.bossAnim, 'interrupt');
                    }
                    audioManager.playInterruptSuccess();
                    audioManager.playBossHurt();
                    sim.banners.push({
                      id: sim.nextBannerId++,
                      x: REF_W / 2,
                      y: 420,
                      text: 'PHÁ ĐÒN THÀNH CÔNG!',
                      color: '#38d9c0',
                      life: 1.5,
                      maxLife: 1.5,
                    });
                  }
                }

                // Check phase completion
                if (sim.bossSequenceIndex >= phase.sequence.length) {
                  // Cancel active attack, clear enemies without reward
                  sim.enemies = [];
                  sim.bossAttackPhase = 'WAIT';
                  sim.bossAttackTimer = 0;
                  sim.bossSummonTimer = 0;
                  sim.bossInterruptCount = 0;
                  sim.bossSummonHoldTimer = 0;
                  sim.bossOpeningPortalOpen = false;
                  sim.activePointerId = null;
                  sim.currentStroke = [];
                  sim.completedStrokes = [];
                  sim.pendingCompletedGesture = null;

                  if (sim.bossPhaseIndex + 1 < level.bossConfig.phaseCount) {
                    sim.bossCinematic = 'FINISHER';
                    playBossAction(sim.bossAnim, 'finisher');
                  } else {
                    sim.bossCinematic = 'VICTORY';
                    playBossAction(sim.bossAnim, 'victory');
                    audioManager.playBossFinisher();
                  }
                } else if (!triggeredInterrupt && sim.bossAttackPhase !== 'TELEGRAPH') {
                  playBossAction(sim.bossAnim, 'hurt');
                  audioManager.playBossHurt();
                }
              }
            }

            const totalHits = affectedCount + (bossProgressed ? 1 : 0);
            sim.lastDrawnRune = {
              status: totalHits > 0 ? 'MATCHED' : 'NO_TARGET',
              symbolId: symId,
              label: symDef?.displayName ?? symId,
              confidence: Math.round(result.score * 100),
              hitCount: totalHits,
              seq: ++sim.lastDrawnRuneSeq,
            };

            if (affectedCount > 0 || bossProgressed) {
              sim.lamCastTimer = 0.45;
              // Fever gain rule (GDD §9)
              if (
                sim.fever < CONSTANTS.fever.maxFever &&
                sim.gameplayTime >= sim.nextFeverGainTime &&
                sim.gameplayTime >= sim.feverLockedUntil
              ) {
                const prevFever = sim.fever;
                sim.fever = Math.min(
                  CONSTANTS.fever.maxFever,
                  sim.fever + CONSTANTS.fever.feverPerValidCast
                );
                sim.nextFeverGainTime =
                  sim.gameplayTime + CONSTANTS.fever.feverGainCooldown;
                if (prevFever === 0 && sim.fever > 0 && !hasSeenTutorial('TUT05')) {
                  enqueueTutorial({ id: 'TUT05' });
                }
                if (prevFever < 100 && sim.fever >= 100) {
                  audioManager.playFeverReady();
                  if (!hasSeenTutorial('TUT06')) {
                    enqueueTutorial({
                      id: 'TUT06',
                      overrideText: buildItemTutorialCopy(equippedItem),
                    });
                  } else {
                    sim.quickToast = {
                      text: 'Tụ Khí đã đầy – Pháp khí sẵn sàng!',
                      timer: 2.6,
                    };
                  }
                }
              }
              if (sim.enemiesKilled >= 1 && !hasSeenTutorial('TUT03')) {
                enqueueTutorial({ id: 'TUT03' });
              }
              audioManager.playCorrectCast(killedList.length);
              if (affectedCount > killedList.length) {
                audioManager.playRuneBurn();
              }
              if (killedList.length > 0) {
                audioManager.playEnemyDeath();
              }
              if (killedList.length >= 2) {
                audioManager.playMultiKill();
              }
            } else {
              audioManager.playNoTargetCast();
            }
          }
        }

        // ============================================================
        // STEP 5: Update enemy movement & Boss attack timer
        // ============================================================
        const ms = sim.gameplayTime < sim.slowUntil ? 0.5 : 1.0;
        const bossSummonBuff = isDs01Restored
          ? CONSTANTS.restorationBossBuffs.DS_01.summonSpeedMultiplier
          : 1.0;

        for (const enemy of sim.enemies) {
          enemy.runeLabel.update(dt * 1000);
          if (enemy.hitFlash > 0) enemy.hitFlash = Math.max(0, enemy.hitFlash - dt);

          if (enemy.state === 'SPAWNING') {
            enemy.animTime += dt * 0.85;
            enemy.stateTimer -= dt;
            if (enemy.stateTimer <= 0) {
              enemy.state = 'ACTIVE';
            }
          } else if (enemy.state === 'ACTIVE') {
            const edef = ENEMY_MAP.get(enemy.enemyId);
            if (!edef) continue;
            const frenzy =
              edef.behaviorType === 'FRENZY_LAST' && enemy.symbols.length === 1
                ? 1.3
                : 1.0;
            const summonBuff = enemy.isBossSummon ? bossSummonBuff : 1.0;
            const v =
              BASE_SPEED *
              edef.speedMultiplier *
              level.speedMultiplier *
              ms *
              summonBuff *
              frenzy;
            enemy.y += v * dt;
            enemy.animTime += dt * Math.max(0.55, ms * frenzy);
          } else if (enemy.state === 'KILLED' || enemy.state === 'CONTACT') {
            const edef = ENEMY_MAP.get(enemy.enemyId);
            enemy.stateTimer -= dt;
            if (enemy.state === 'KILLED') {
              const dur = Math.max(0.01, edef?.deathDuration ?? 0.5);
              enemy.deathProgress = Math.min(1, Math.max(0, 1 - enemy.stateTimer / dur));
            }
          }
        }
        const remainingEnemies: EnemyInstance[] = [];
        for (const e of sim.enemies) {
          if ((e.state === 'KILLED' || e.state === 'CONTACT') && e.stateTimer <= 0) {
            if (!e.runeLabel.done && e.state === 'KILLED') {
              const pos = getEnemyRuneLabelTransform(e);
              sim.dyingRuneLabels.push({
                label: e.runeLabel,
                x: pos.x,
                y: pos.y,
                scale: pos.scale,
              });
            }
          } else {
            remainingEnemies.push(e);
          }
        }
        sim.enemies = remainingEnemies;
        sim.dyingRuneLabels.forEach((d) => d.label.update(dt * 1000));
        sim.dyingRuneLabels = sim.dyingRuneLabels.filter((d) => !d.label.done);

        // ============================================================
        // STEP 6 & 7: Check defense line contact & Boss attack hit
        // ============================================================
        let totalFrameDamage = 0;
        const isImmune = sim.gameplayTime < sim.immunityUntil;

        for (const enemy of sim.enemies) {
          if (enemy.state === 'ACTIVE' && enemy.y >= DEFENSE_Y) {
            if (!enemy.hasResolvedContact) {
              enemy.hasResolvedContact = true;
              const edef = ENEMY_MAP.get(enemy.enemyId);
              enemy.state = 'CONTACT';
              enemy.stateTimer = edef?.contactDuration ?? 0.4;
              if (!isImmune && edef) {
                totalFrameDamage += edef.spiritDamage;
              }
              spawnParticles(enemy.x, DEFENSE_Y, isImmune ? '#38d9c0' : '#ef4444', 10);
              spawnRipple(enemy.x, DEFENSE_Y, isImmune ? '#38d9c0' : '#ef4444', 105, 0.34, 4);
            }
          }
        }

        // Boss Attack State Machine (WAIT -> TELEGRAPH -> HIT -> RECOVERY)
        if (
          level.levelType === 'BOSS' &&
          level.bossConfig &&
          sim.bossSequenceUnlocked &&
          sim.gameState === 'PLAYING'
        ) {
          const phase = level.bossConfig.phases[sim.bossPhaseIndex];
          if (sim.bossSequenceIndex < phase.sequence.length) {
            sim.bossAttackTimer += dt;

            if (sim.bossAttackPhase === 'WAIT') {
              if (sim.bossAttackTimer >= phase.waitDuration) {
                sim.bossAttackPhase = 'TELEGRAPH';
                sim.bossAttackTimer = 0;
                sim.bossInterruptCount = 0;
                sim.bossSummonHoldTimer = 0;
                playBossAction(sim.bossAnim, 'attack', phase.telegraphDuration * 1000);
                audioManager.playBossTelegraph();
                if (!hasSeenTutorial('TUT17')) {
                  audioManager.playBossLacVuBird();
                  enqueueTutorial({ id: 'TUT17' });
                }
              }
            } else if (sim.bossAttackPhase === 'TELEGRAPH') {
              if (sim.bossAttackTimer >= phase.telegraphDuration) {
                // Telegraph finished without interrupt -> root impact hits drum!
                audioManager.playBossRootImpact();
                if (!isImmune) {
                  totalFrameDamage += phase.attackDamage;
                }
                sim.bossAttackPhase = 'RECOVERY';
                sim.bossAttackTimer = 0;
                sim.bossInterruptCount = 0;
                spawnRipple(
                  REF_W / 2,
                  DEFENSE_Y - 12,
                  isImmune ? '#38d9c0' : '#ef4444',
                  220,
                  0.4,
                  4.5
                );
                sim.banners.push({
                  id: sim.nextBannerId++,
                  x: REF_W / 2,
                  y: DEFENSE_Y - 60,
                  text: isImmune ? 'ĐỠ ĐÒN THÀNH CÔNG!' : `TÀ KHÍ ĐÁNH TRÚNG -${phase.attackDamage}`,
                  color: isImmune ? '#38d9c0' : '#ef4444',
                  life: 1.2,
                  maxLife: 1.2,
                });
              }
            } else if (sim.bossAttackPhase === 'RECOVERY') {
              if (sim.bossAttackTimer >= phase.recoveryDuration) {
                sim.bossAttackPhase = 'WAIT';
                sim.bossAttackTimer = 0;
              }
            }
          }
        }

        // Apply aggregated damage once
        if (totalFrameDamage > 0) {
          sim.spirit = Math.max(0, sim.spirit - totalFrameDamage);
          sim.drumShakeTimer = 0.35;
          sim.hitVignetteTimer = 0.34;
          triggerHaptic(38);
          audioManager.playDrumHit();
          sim.banners.push({
            id: sim.nextBannerId++,
            x: REF_W / 2,
            y: DEFENSE_Y + 40,
            text: `-${totalFrameDamage} Linh Lực`,
            color: '#f87171',
            life: 1.0,
            maxLife: 1.0,
          });
        }

        // ============================================================
        // STEP 8: Check Revive or Defeat
        // ============================================================
        if (sim.spirit <= 0) {
          if (
            level.allowRevive &&
            sim.reviveCount < 1 &&
            (saveStateRef.current.consumableInventory.IT04 ?? 0) > 0
          ) {
            sim.gameState = 'REVIVE_PROMPT';
            if (!hasSeenTutorial('TUT12')) {
              markTutorialCompleted('TUT12');
            }
          } else {
            triggerLamDefeat(sim.lamAnim);
            sim.defeatAnimTimer = 1.65;
            sim.activePointerId = null;
            sim.currentStroke = [];
            sim.completedStrokes = [];
            sim.pendingCompletedGesture = null;
            sim.gameState = 'DEFEAT_ANIM';
          }
        }

        // ============================================================
        // Contextual Enemy Appearance Tutorials (when newly active)
        // ============================================================
        if (sim.gameState === 'PLAYING' && sim.spirit > 0) {
          const activeEnemies = sim.enemies.filter((e) => e.state === 'ACTIVE');

          // TUT15: Boss Phase 1 opening minions
          if (
            level.levelType === 'BOSS' &&
            sim.bossPhaseIndex === 0 &&
            !sim.bossSequenceUnlocked &&
            activeEnemies.length > 0 &&
            !hasSeenTutorial('TUT15')
          ) {
            enqueueTutorial({
              id: 'TUT15',
              spotlightEnemyIds: activeEnemies.map((e) => e.instanceId),
            });
          }

          // TUT02: First Ma Da practice
          if (!hasSeenTutorial('TUT02')) {
            const firstMaDa = activeEnemies.find((e) => e.enemyId === 'EN01' && e.y >= SPAWN_Y + 26);
            if (firstMaDa) {
              enqueueTutorial({
                id: 'TUT02',
                spotlightEnemyIds: [firstMaDa.instanceId],
                practiceTargetId: firstMaDa.instanceId,
              });
            }
          }

          // TUT04: Two or more active enemies sharing the same symbol
          if (hasSeenTutorial('TUT02') && !hasSeenTutorial('TUT04')) {
            const bySym = new Map<string, number[]>();
            for (const e of activeEnemies) {
              for (const s of e.symbols) {
                const arr = bySym.get(s) ?? [];
                if (!arr.includes(e.instanceId)) arr.push(e.instanceId);
                bySym.set(s, arr);
              }
            }
            for (const [, ids] of bySym) {
              if (ids.length >= 2) {
                enqueueTutorial({
                  id: 'TUT04',
                  spotlightEnemyIds: ids,
                });
                break;
              }
            }
          }

          // TUT08: First Ma Trơi fast enemy
          if (!hasSeenTutorial('TUT08')) {
            const firstMaTroi = activeEnemies.find((e) => e.enemyId === 'EN02');
            if (firstMaTroi) {
              enqueueTutorial({
                id: 'TUT08',
                spotlightEnemyIds: [firstMaTroi.instanceId],
              });
            }
          }

          // TUT09: First Mộc Tinh multi-symbol practice
          if (!hasSeenTutorial('TUT09')) {
            const firstMocTinh = activeEnemies.find((e) => e.enemyId === 'EN03');
            if (firstMocTinh) {
              enqueueTutorial({
                id: 'TUT09',
                spotlightEnemyIds: [firstMocTinh.instanceId],
                practiceTargetId: firstMocTinh.instanceId,
              });
            }
          }
        }

        // ============================================================
        // STEP 9: Check Victory (Normal levels; Boss triggers via victory_end cinematic)
        // ============================================================
        if (sim.gameState === 'PLAYING' && sim.spirit > 0 && sim.bossCinematic === 'NONE') {
          let won = false;
          if (level.levelType === 'NORMAL' && level.spawnEvents) {
            const aliveCount = sim.enemies.filter(
              (e) => e.state === 'ACTIVE' || e.state === 'SPAWNING'
            ).length;
            if (
              sim.spawnIndex >= level.spawnEvents.length &&
              sim.pendingSpawnQueue.length === 0 &&
              aliveCount === 0
            ) {
              won = true;
            }
          }

          if (won && !sim.victoryDispatched) {
            sim.gameState = 'VICTORY';
            sim.victoryDispatched = true;
            audioManager.playVictory();
            const summary = computeVictorySummary();
            onVictoryRef.current(summary);
          }
        }
        }
      }

      // Visual particle/ripple/trail decay even in transition
      sim.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      });
      sim.particles = sim.particles.filter((p) => p.life > 0);

      sim.ripples.forEach((r) => {
        r.life -= dt;
        const progress = 1 - Math.max(0, r.life / Math.max(0.01, r.maxLife));
        r.radius = 12 + (r.maxRadius - 12) * (1 - Math.pow(1 - progress, 2));
      });
      sim.ripples = sim.ripples.filter((r) => r.life > 0);

      sim.ambientMotes.forEach((m) => {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 360) {
          m.y = DEFENSE_Y + 260;
        }
        if (m.x < 90) m.x = REF_W - 90;
        if (m.x > REF_W - 90) m.x = 90;
      });

      sim.banners.forEach((b) => {
        b.y -= 35 * dt;
        b.life -= dt;
      });
      sim.banners = sim.banners.filter((b) => b.life > 0);

      sim.beams.forEach((b) => {
        b.life -= dt;
      });
      sim.beams = sim.beams.filter((b) => b.life > 0);

      sim.feedbackTrail.forEach((t) => {
        t.alpha -= 2.4 * dt;
      });
      sim.feedbackTrail = sim.feedbackTrail.filter((t) => t.alpha > 0);

      // ============================================================
      // STEP 10: Render Canvas & Throttled HUD Sync (~15Hz or on state change)
      // ============================================================
      renderArena(canvasRef.current, sim, level, viewportRef.current);

      // Compute non-cluttering ambient dialogue during normal PLAYING
      let dialogue: DialogueLine | null = null;
      if (sim.gameState === 'PLAYING' && !sim.quickToast) {
        if (level.levelId === 'DS_01') {
          if (sim.gameplayTime >= 20 && sim.gameplayTime < 23.8) {
            dialogue = {
              speaker: 'Lam',
              accent: 'jade',
              text: 'Ta sẽ giữ vững nhịp trống, không để tà khí chạm vào linh mạch!',
            };
          }
        } else if (level.levelType === 'BOSS') {
          if (sim.bossAttackPhase === 'TELEGRAPH') {
            dialogue = {
              speaker: 'Lạc Vũ',
              accent: 'crimson',
              text: 'Đòn đánh đang tới! Giải nhanh ấn chú hoặc bật Hộ Mệnh Phù!',
            };
          } else if (sim.bossUnlockDialogueTimer > 0) {
            dialogue = {
              speaker: 'Lam',
              accent: 'jade',
              text: 'Phong ấn đã mở! Vẽ nhanh từng ấn chú vừa hiện lên!',
            };
          }
        }
      }

      const activePhase = level.bossConfig?.phases[sim.bossPhaseIndex];
      let waveLabel = 'Chuẩn bị';
      let progressText = '';
      if (level.levelType === 'NORMAL' && level.spawnEvents) {
        if (sim.spawnClock < 20) waveLabel = 'Khởi đầu';
        else if (sim.spawnClock < 50) waveLabel = 'Đợt 1 / 3';
        else if (sim.spawnClock < 85) waveLabel = 'Đợt 2 / 3';
        else waveLabel = 'Đợt 3 / 3';
        progressText = `${sim.totalSpawnedCount} / ${level.spawnEvents.length} quái`;
      } else if (level.bossConfig && activePhase) {
        waveLabel = `Giai đoạn ${sim.bossPhaseIndex + 1} / ${level.bossConfig.phaseCount}`;
        progressText = sim.bossSequenceUnlocked
          ? `Chuỗi ${sim.bossSequenceIndex}/${activePhase.sequence.length}`
          : 'Dọn đợt mở đầu';
      }

      const immunityActive = sim.gameplayTime < sim.immunityUntil;
      const slowActive = sim.gameplayTime < sim.slowUntil;
      const feverLocked = sim.gameplayTime < sim.feverLockedUntil;
      const hudSig = [
        sim.gameState,
        sim.spirit,
        sim.fever,
        sim.score,
        sim.enemyCoinsRaw + sim.multiKillCoinsRaw,
        waveLabel,
        progressText,
        sim.itemUsesRemaining,
        immunityActive,
        slowActive,
        feverLocked,
        sim.lastDrawnRune?.seq ?? 0,
        sim.multiKillBanner?.kills ?? 0,
        dialogue?.text ?? '',
        sim.activeTutorial?.id ?? '',
        sim.practiceError ?? '',
        sim.quickToast?.text ?? '',
        sim.bossPhaseIndex,
        sim.bossSequenceUnlocked,
        sim.bossSequenceIndex,
        sim.bossAttackPhase,
        sim.bossInterruptCount,
      ].join('|');

      if (hudSig !== lastHudSig || now - lastHudSyncMs >= 65) {
        lastHudSig = hudSig;
        lastHudSyncMs = now;
        setHud({
          gameState: sim.gameState,
          spirit: sim.spirit,
          maxSpirit: sim.maxSpirit,
          fever: sim.fever,
          score: sim.score,
          pendingCoins: sim.enemyCoinsRaw + sim.multiKillCoinsRaw,
          waveLabel,
          progressText,
          itemCooldownRemaining: sim.itemCooldownRemaining,
          itemUsesRemaining: sim.itemUsesRemaining,
          immunityActive,
          slowActive,
          feverLocked,
          lastDrawnRune: sim.lastDrawnRune,
          multiKillBanner: sim.multiKillBanner,
          dialogue,
          activeTutorial: sim.activeTutorial,
          practiceError: sim.practiceError,
          quickToast: sim.quickToast ? { speaker: sim.quickToast.speaker, text: sim.quickToast.text } : null,
          bossInfo:
            level.bossConfig && activePhase
              ? {
                  phase: sim.bossPhaseIndex + 1,
                  totalPhases: level.bossConfig.phaseCount,
                  sequence: activePhase.sequence,
                  sequenceIndex: sim.bossSequenceIndex,
                  sequenceUnlocked: sim.bossSequenceUnlocked,
                  attackPhase: sim.bossAttackPhase,
                  telegraphProgress:
                    sim.bossAttackPhase === 'TELEGRAPH'
                      ? Math.min(1, sim.bossAttackTimer / activePhase.telegraphDuration)
                      : 0,
                  interruptProgress: sim.bossInterruptCount,
                  interruptRequired: activePhase.interruptRequiredCount,
                  transitionRemaining: Math.max(0, sim.bossTransitionTimer),
                }
              : null,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [equippedItem, isDs01Restored, isReplay, level]);

  // Pointer drawing handlers mapped into 1080x1920 logical stage without stretching
  const toLogicalPoint = (clientX: number, clientY: number): Point2D => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const { scale, offsetX, offsetY } = viewportRef.current;
    const cssX = clientX - rect.left;
    const cssY = clientY - rect.top;
    return {
      x: (cssX - offsetX) / Math.max(0.01, scale),
      y: (cssY - offsetY) / Math.max(0.01, scale),
    };
  };

  const canDrawInCurrentState = (): boolean => {
    const sim = simRef.current;
    if (!assetsReady) return false;
    if (sim.bossCinematic !== 'NONE') return false;
    if (sim.gameState === 'PLAYING') return true;
    if (sim.gameState === 'TUTORIAL' && sim.activeTutorial) {
      return Boolean(TUTORIAL_MAP.get(sim.activeTutorial.id)?.requiresPractice);
    }
    return false;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!canDrawInCurrentState()) return;
    if (sim.activePointerId !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toLogicalPoint(e.clientX, e.clientY);
    sim.activePointerId = e.pointerId;
    sim.currentStroke = [pt];
    sim.drawElapsed = 0;
    sim.strokeWaitTimer = 0;
    if (
      sim.lamAnim.clip === 'idle' ||
      sim.lamAnim.clip === 'recover' ||
      sim.lamAnim.clip === 'enter'
    ) {
      setLamClip(sim.lamAnim, 'raise');
    }
    audioManager.playDrawStart();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (!canDrawInCurrentState()) return;
    if (sim.activePointerId !== e.pointerId) return;
    const coalesced = e.nativeEvent.getCoalescedEvents?.();
    const events = coalesced && coalesced.length > 0 ? coalesced : [e.nativeEvent];
    for (const ev of events) {
      const pt = toLogicalPoint(ev.clientX, ev.clientY);
      const last = sim.currentStroke[sim.currentStroke.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 6) {
        sim.currentStroke.push(pt);
      }
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const sim = simRef.current;
    if (sim.activePointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    sim.activePointerId = null;

    const endPt = toLogicalPoint(e.clientX, e.clientY);
    const lastPt = sim.currentStroke[sim.currentStroke.length - 1];
    if (lastPt && Math.hypot(endPt.x - lastPt.x, endPt.y - lastPt.y) >= 2) {
      sim.currentStroke.push(endPt);
    }

    if (sim.currentStroke.length >= 2) {
      sim.completedStrokes.push(sim.currentStroke);
    }
    sim.currentStroke = [];

    if (sim.completedStrokes.length === 0) {
      if (sim.lamAnim.clip === 'raise' || sim.lamAnim.clip === 'charge') {
        setLamClip(sim.lamAnim, 'recover');
      }
      return;
    }

    // Any validly recognized 1-stroke symbol (∧, ○, Z) fires immediately without waiting 0.3s
    // so rapid consecutive casts never merge with the next gesture.
    const quickOneStroke =
      sim.completedStrokes.length === 1
        ? recognizeGesture(sim.completedStrokes, level.allowedSymbols)
        : null;

    if (
      !canAcceptMoreStrokes(sim.completedStrokes.length, level.allowedSymbols) ||
      quickOneStroke?.isValid
    ) {
      sim.pendingCompletedGesture = sim.completedStrokes;
      sim.completedStrokes = [];
      sim.strokeWaitTimer = 0;
    } else {
      sim.strokeWaitTimer = CONSTANTS.recognition.nextStrokeWaitSeconds;
    }
  };

  const spiritPct = Math.max(0, Math.min(100, (hud.spirit / hud.maxSpirit) * 100));
  const feverPct = Math.max(0, Math.min(100, hud.fever));
  const itemBlockedByBoss = level.levelType === 'BOSS' && !equippedItem.allowedInBoss;
  const itemReady =
    hud.fever >= equippedItem.feverCost &&
    hud.itemCooldownRemaining <= 0 &&
    hud.itemUsesRemaining > 0 &&
    !itemBlockedByBoss &&
    hud.gameState === 'PLAYING';

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-[#12100e] select-none">
      {/* Main DPR-aware Full-Bleed Canvas */}
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className="h-full w-full touch-none cursor-crosshair block"
      />

      {!assetsReady && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#120e0b]/88 text-center p-6">
          <div className="game-panel rounded-2xl px-5 py-3.5 text-center">
            <p className="font-display text-xl font-bold text-[#f3cf7a]">
              Đang Chuẩn Bị Trận Đồ...
            </p>
            <p className="mt-1 text-xs text-[#cbbda6]">
              Đang tải hoạt ảnh & ấn chú cổ
            </p>
          </div>
        </div>
      )}

      {/* Top Gameplay HUD (Ultra-Compact & Translucent) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 p-2.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#0d0a08]/40 px-2.5 py-1.5 backdrop-blur-md">
            <div className="flex flex-col leading-tight">
              <span className="text-[10px] font-semibold text-[#f3cf7a]/95">
                {hud.waveLabel} · {hud.progressText}
              </span>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm font-extrabold text-[#faf0dc] tabular-nums">
                  {hud.score.toLocaleString('vi-VN')} đ
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#e2b25c] tabular-nums">
                  {resolveImageSrc('item_linhDong') && (
                    <img
                      src={resolveImageSrc('item_linhDong')}
                      alt="Linh Đồng"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-3.5 w-3.5 shrink-0 object-contain"
                    />
                  )}
                  +{hud.pendingCoins}
                </span>
              </div>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0d0a08]/40 text-[#f4ede2]/90 backdrop-blur-md hover:bg-[#1a140f]/65 transition-colors cursor-pointer"
            >
              <DuoIcon name={muted ? 'tat-tieng' : 'am-thanh'} className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handlePauseToggle}
              aria-label="Tạm dừng"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/12 bg-[#0d0a08]/40 text-[#f4ede2]/90 backdrop-blur-md hover:bg-[#1a140f]/65 transition-colors cursor-pointer"
            >
              <DuoIcon name="tam-dung" className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Active Item Buffs / Multi Kill Toast */}
        {(hud.slowActive || hud.multiKillBanner) && (
          <div className="flex items-center justify-between gap-2 px-1">
            {hud.slowActive ? (
              <span className="rounded-lg bg-[#0d1828]/45 px-2 py-0.5 text-[11px] font-semibold text-[#93c5fd] backdrop-blur-xs">
                Làm chậm 50%
              </span>
            ) : (
              <span />
            )}
            {hud.multiKillBanner && (
              <span className="rounded-lg bg-[#211708]/55 px-2 py-0.5 text-[11px] font-bold text-[#fbbf24] backdrop-blur-xs">
                {hud.multiKillBanner.label} ×{hud.multiKillBanner.kills}
                {hud.multiKillBanner.bonus > 0
                  ? ` (+${hud.multiKillBanner.bonus})`
                  : ''}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Boss Prominent One-by-One QTE Seal Prompt (Positioned cleanly below Xương Cuồng's face) */}
      {hud.bossInfo &&
        hud.bossInfo.sequenceUnlocked &&
        hud.bossInfo.sequenceIndex < hud.bossInfo.sequence.length && (
          <div
            style={{ top: `${bossQteTopPx}px` }}
            className="pointer-events-none absolute inset-x-0 flex flex-col items-center gap-2 bg-transparent"
          >
            <div
              key={`qte-${hud.bossInfo.phase}-${hud.bossInfo.sequenceIndex}`}
              className="animate-qte-pop relative flex flex-col items-center gap-1.5"
            >
              <span
                className={`px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] ${
                  hud.bossInfo.attackPhase === 'TELEGRAPH'
                    ? 'text-[#fecaca]'
                    : 'text-[#fef08a]'
                }`}
              >
                {hud.bossInfo.attackPhase === 'TELEGRAPH'
                  ? `NGẮT ĐÒN BOSS · ${hud.bossInfo.interruptProgress}/${hud.bossInfo.interruptRequired}`
                  : `PHÁ ẤN BOSS · ${hud.bossInfo.sequenceIndex + 1}/${hud.bossInfo.sequence.length}`}
              </span>

              <div className="relative flex items-center justify-center">
                {/* Expanding pulse ring */}
                <div
                  className={`animate-qte-ring absolute h-20 w-20 rounded-full border-2 ${
                    hud.bossInfo.attackPhase === 'TELEGRAPH'
                      ? 'border-[#ef4444]'
                      : 'border-[#fde047]'
                  }`}
                />
                {/* Slowly rotating dashed seal halo */}
                <div
                  className={`animate-spin-slow absolute h-[92px] w-[92px] rounded-full border-2 border-dashed ${
                    hud.bossInfo.attackPhase === 'TELEGRAPH'
                      ? 'border-[#f87171]/75'
                      : 'border-[#f5b942]/70'
                  }`}
                />
                {/* Main high-contrast QTE glyph core */}
                <div
                  className={`relative flex h-20 w-20 items-center justify-center rounded-full border-[3px] backdrop-blur-sm transition-colors ${
                    hud.bossInfo.attackPhase === 'TELEGRAPH'
                      ? 'border-[#fca5a5] bg-[#2a0707]/60 shadow-[0_0_32px_rgba(239,68,68,0.8)]'
                      : 'border-[#fde68a] bg-[#120d08]/55 shadow-[0_0_32px_rgba(250,204,21,0.65)]'
                  }`}
                >
                  <SymbolGlyph
                    symbolId={hud.bossInfo.sequence[hud.bossInfo.sequenceIndex]}
                    size={44}
                    strokeWidth={11}
                  />
                </div>
              </div>

              {/* Compact progress dots */}
              <div className="mt-1 flex items-center gap-1.5">
                {hud.bossInfo.sequence.map((_, idx) => {
                  const solved = idx < hud.bossInfo!.sequenceIndex;
                  const active = idx === hud.bossInfo!.sequenceIndex;
                  return (
                    <span
                      key={idx}
                      className={`rounded-full transition-all ${
                        solved
                          ? 'h-1.5 w-1.5 bg-[#38d9c0]'
                          : active
                          ? 'h-2 w-2 bg-[#fde047] shadow-[0_0_8px_rgba(253,224,71,0.9)]'
                          : 'h-1.5 w-1.5 bg-white/30'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {hud.bossInfo.attackPhase === 'TELEGRAPH' && (
              <div className="h-2 w-48 overflow-hidden rounded-full border border-[#fca5a5]/45 bg-[#2a0707]/80 shadow-[0_0_12px_rgba(239,68,68,0.45)]">
                <div
                  className="h-full bg-gradient-to-r from-[#ef4444] to-[#fde047] transition-none"
                  style={{ width: `${Math.round(hud.bossInfo.telegraphProgress * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

      {/* Left Vertical Spirit Gauge (Outside Lane 1) */}
      <div
        aria-label={`Linh lực ${hud.spirit}/${hud.maxSpirit}`}
        className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 rounded-2xl border border-[#38d9c0]/25 bg-[#0d0a08]/40 px-1.5 py-2 backdrop-blur-md"
      >
        <DuoIcon
          name="linh-luc"
          className={`h-4 w-4 ${hud.immunityActive ? 'animate-pulse' : ''}`}
        />
        <div className="relative h-28 sm:h-36 w-2.5 overflow-hidden rounded-full bg-black/55 border border-white/10">
          <div
            className={`absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-150 ${
              hud.immunityActive
                ? 'bg-gradient-to-t from-[#0d9488] via-[#38d9c0] to-[#ccfbf1]'
                : spiritPct > 40
                ? 'bg-gradient-to-t from-[#0f766e] via-[#2dd4bf] to-[#99f6e4]'
                : 'bg-gradient-to-t from-[#991b1b] via-[#ef4444] to-[#fca5a5]'
            }`}
            style={{ height: `${spiritPct}%` }}
          >
            {spiritPct > 4 && <div className="h-0.5 w-full bg-white/75" />}
          </div>
        </div>
        <span
          className={`font-mono text-[9px] font-extrabold tabular-nums leading-none ${
            spiritPct > 40 ? 'text-[#5eead4]' : 'text-[#fca5a5]'
          }`}
        >
          {hud.spirit}
        </span>
        <span className="text-[8px] font-semibold text-[#cbbda6]/85 leading-none">
          {hud.immunityActive ? 'Miễn' : 'Lực'}
        </span>
      </div>

      {/* Right Vertical Tụ Khí Gauge (Outside Lane 3) */}
      <div
        aria-label={`Tụ Khí ${hud.fever}/100`}
        className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 rounded-2xl border px-1.5 py-2 backdrop-blur-md transition-shadow ${
          hud.fever >= 100 && !hud.feverLocked
            ? 'tukhi-rainbow-flash bg-[#1a120a]/60'
            : 'border-[#d4a24c]/25 bg-[#0d0a08]/40'
        }`}
      >
        <DuoIcon
          name="combo"
          className={`h-4 w-4 ${
            hud.fever >= 100 && !hud.feverLocked ? 'animate-pulse' : ''
          }`}
        />
        <div className="relative h-28 sm:h-36 w-2.5 overflow-hidden rounded-full bg-black/55 border border-white/10">
          <div
            className={`absolute inset-x-0 bottom-0 rounded-full transition-[height] duration-150 ${
              hud.feverLocked
                ? 'bg-gradient-to-t from-[#475569] to-[#94a3b8]'
                : hud.fever >= 100
                ? 'tukhi-rainbow-fill'
                : 'bg-gradient-to-t from-[#92400e] via-[#d4a24c] to-[#f3cf7a]'
            }`}
            style={{ height: `${feverPct}%` }}
          >
            {feverPct > 4 && <div className="h-0.5 w-full bg-white/75" />}
          </div>
        </div>
        <span
          className={`font-mono text-[9px] font-extrabold tabular-nums leading-none ${
            hud.fever >= 100 && !hud.feverLocked ? 'text-[#fef08a]' : 'text-[#f3cf7a]'
          }`}
        >
          {hud.fever}%
        </span>
        <span className="text-[8px] font-semibold text-[#cbbda6]/85 leading-none">
          {hud.feverLocked ? 'Khóa' : 'Tụ Khí'}
        </span>
      </div>

      {/* Unobstructed Character Dialogue Strip (Below Trống Đồng, Above Recognition Bar) */}
      {hud.dialogue && hud.gameState === 'PLAYING' && (
        <div className="pointer-events-none absolute inset-x-3 bottom-[64px] flex justify-center">
          <div className="w-full max-w-[356px] rounded-xl border border-white/12 bg-[#0d0a08]/64 px-3 py-1.5 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.42)]">
            <div className="flex items-center gap-2.5">
              {hud.dialogue.speaker === 'Lam' && (
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#38d9c0]/55 bg-[#16120e]">
                  <img
                    src={PLAYER_AVATARS[saveState.avatarGender ?? 'male']}
                    alt="Lam"
                    draggable={false}
                    className={`h-full w-full object-cover object-top ${
                      saveState.avatarGender === 'female'
                        ? 'origin-[61%_33%] scale-[2.25]'
                        : 'origin-[45%_31%] scale-[2.3]'
                    }`}
                  />
                </div>
              )}
              <div className="min-w-0 flex-1 flex items-start gap-1.5">
                <span
                  className={`mt-0.5 shrink-0 text-[10px] font-extrabold uppercase tracking-wide ${
                    hud.dialogue.accent === 'jade'
                      ? 'text-[#38d9c0]'
                      : hud.dialogue.accent === 'crimson'
                      ? 'text-[#f87171]'
                      : 'text-[#f3cf7a]'
                  }`}
                >
                  {hud.dialogue.speaker}:
                </span>
                <p className="text-[11px] font-medium leading-snug text-[#f4ede2]">
                  {hud.dialogue.text}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Compact Drawn-Rune Recognition Frame & Support Skill Trigger */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-2 sm:p-2.5 flex items-end justify-between gap-2">
        <div
          aria-live="polite"
          className={`pointer-events-none flex min-h-[46px] min-w-0 flex-1 max-w-[calc(100%-156px)] sm:max-w-[232px] items-center gap-2 rounded-xl border px-2.5 py-1 backdrop-blur-md transition-colors ${
            !hud.lastDrawnRune
              ? 'border-white/12 bg-[#0d0a08]/50'
              : hud.lastDrawnRune.status === 'MATCHED'
              ? 'border-[#38d9c0]/55 bg-[#0a1d19]/75 shadow-[0_0_14px_rgba(56,217,192,0.22)]'
              : hud.lastDrawnRune.status === 'NO_TARGET'
              ? 'border-[#d4a24c]/45 bg-[#1b140b]/70'
              : 'border-[#ef4444]/55 bg-[#240c0c]/72'
          }`}
        >
          {!hud.lastDrawnRune ? (
            <>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#d4a24c]/40 bg-black/30">
                <DuoIcon name="luyen-ve" className="h-4 w-4 opacity-85" />
              </div>
              <div className="min-w-0 flex flex-col leading-tight">
                <span className="text-[9px] font-bold uppercase tracking-wider text-[#cbbda6]/80">
                  Nhận diện nét vẽ
                </span>
                <span className="text-[11px] font-semibold text-[#f4ede2]/85 truncate">
                  Vẽ ấn chú để ra đòn
                </span>
              </div>
            </>
          ) : (
            <div key={hud.lastDrawnRune.seq} className="flex min-w-0 flex-1 items-center gap-2">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  hud.lastDrawnRune.status === 'MATCHED'
                    ? 'border-[#38d9c0]/65 bg-[#0e2a25]'
                    : hud.lastDrawnRune.status === 'NO_TARGET'
                    ? 'border-[#d4a24c]/55 bg-[#281d0e]'
                    : 'border-[#ef4444]/65 bg-[#331010]'
                }`}
              >
                {hud.lastDrawnRune.symbolId ? (
                  <SymbolGlyph
                    symbolId={hud.lastDrawnRune.symbolId}
                    size={22}
                    strokeWidth={11}
                  />
                ) : (
                  <span className="font-mono text-sm font-black text-[#fca5a5]">✕</span>
                )}
              </div>
              <div className="min-w-0 flex-1 flex flex-col leading-tight">
                <span
                  className={`text-[9px] font-bold tracking-wide truncate ${
                    hud.lastDrawnRune.status === 'MATCHED'
                      ? 'text-[#5eead4]'
                      : hud.lastDrawnRune.status === 'NO_TARGET'
                      ? 'text-[#f3cf7a]'
                      : 'text-[#fca5a5]'
                  }`}
                >
                  {hud.lastDrawnRune.status === 'MATCHED'
                    ? `Vừa vẽ · Khớp ${hud.lastDrawnRune.confidence}%`
                    : hud.lastDrawnRune.status === 'NO_TARGET'
                    ? `Nhận diện ${hud.lastDrawnRune.confidence}%`
                    : 'Chưa nhận diện'}
                </span>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`text-[11px] font-extrabold truncate ${
                      hud.lastDrawnRune.status === 'INVALID'
                        ? 'text-[#fecaca]'
                        : 'text-[#faf0dc]'
                    }`}
                  >
                    {hud.lastDrawnRune.label}
                  </span>
                  {hud.lastDrawnRune.status === 'MATCHED' && hud.lastDrawnRune.hitCount > 0 && (
                    <span className="shrink-0 rounded bg-[#38d9c0]/20 px-1 py-0.2 font-mono text-[9px] font-extrabold text-[#5eead4] tabular-nums">
                      ×{hud.lastDrawnRune.hitCount}
                    </span>
                  )}
                  {hud.lastDrawnRune.status === 'NO_TARGET' && (
                    <span className="shrink-0 text-[9px] font-medium text-[#cbbda6]/85">
                      · Trượt
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {(() => {
          const itemIconSrc = resolveImageSrc(`item_${equippedItem.itemId}` as ImageSlotKey);
          return (
            <button
              type="button"
              onClick={handleActivateItem}
              aria-disabled={!itemReady}
              className={`pointer-events-auto flex min-h-[46px] shrink-0 items-center gap-2 rounded-xl px-3 py-1.5 text-left transition-all backdrop-blur-md ${
                itemReady
                  ? 'tukhi-rainbow-flash border bg-[#d49b38]/92 text-[#191106] cursor-pointer'
                  : 'border border-white/12 bg-[#0d0a08]/40 text-[#cbbda6]/85 cursor-not-allowed'
              }`}
            >
              {itemIconSrc ? (
                <img
                  src={itemIconSrc}
                  alt={equippedItem.displayName}
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 shrink-0 rounded object-contain"
                />
              ) : (
                <DuoIcon name="vat-pham" className="h-5 w-5" />
              )}
              <div className="flex flex-col leading-tight">
                <span className="text-[11px] font-extrabold whitespace-nowrap">
                  {equippedItem.displayName}
                </span>
                <span className="text-[10px] font-mono font-bold tabular-nums">
                  {hud.itemCooldownRemaining > 0
                    ? `Đang hồi · ${Math.ceil(hud.itemCooldownRemaining)}s`
                    : hud.itemUsesRemaining <= 0
                    ? 'Hết lượt'
                    : hud.fever < equippedItem.feverCost
                    ? `Chưa đủ Tụ Khí (${hud.fever}%)`
                    : `Sẵn sàng (${hud.itemUsesRemaining})`}
                </span>
              </div>
            </button>
          );
        })()}
      </div>

      {/* Non-blocking Quick Toast (TUT07 cooldown hint / Post-TUT06 ready notice) */}
      {hud.quickToast && hud.gameState === 'PLAYING' && (
        <TutorialQuickToast speaker={hud.quickToast.speaker} text={hud.quickToast.text} />
      )}

      {/* Interactive & Contextual Tutorial Overlay (TUT01-TUT09, TUT14-TUT18) */}
      {hud.gameState === 'TUTORIAL' &&
        hud.activeTutorial &&
        (() => {
          const entry = TUTORIAL_MAP.get(hud.activeTutorial.id);
          if (!entry) return null;
          return (
            <TutorialOverlay
              tutorial={entry}
              overrideText={hud.activeTutorial.overrideText}
              practiceError={hud.practiceError}
              bossQteTopPx={bossQteTopPx}
              bossTopPx={bossTopPx}
              onConfirm={handleConfirmTutorial}
            />
          );
        })()}

      {/* PHASE TRANSITION OVERLAY */}
      {hud.gameState === 'PHASE_TRANSITION' && hud.bossInfo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0c0807]/80 backdrop-blur-xs p-6 text-center">
          <p className="text-xs font-bold tracking-wider text-[#f87171]">Chuyển Giai Đoạn</p>
          <h2 className="mt-1 font-display text-4xl font-bold text-[#faf0dc]">
            Xương Cuồng Nổi Giận
          </h2>
          <p className="mt-2 text-sm text-[#cbbda6]">
            Giai đoạn 2 bắt đầu sau {Math.ceil(hud.bossInfo.transitionRemaining)} giây...
          </p>
        </div>
      )}

      {/* UI07 PAUSE & EXIT CONFIRMATION MODALS */}
      {hud.gameState === 'PAUSED' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-[#0c0a08]/80 backdrop-blur-xs p-6">
          <div
            className="relative w-full max-w-[304px] border-2 border-[#c69a52] bg-[#4a3222] px-5 pt-6 pb-6 text-center shadow-[0_22px_55px_rgba(0,0,0,0.85)]"
            style={{
              clipPath:
                'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
            }}
          >
            {/* Inner Double Bronze Outline */}
            <div
              className="pointer-events-none absolute inset-[5px] border border-[#b48947]/55"
              style={{
                clipPath:
                  'polygon(12px 0, calc(100% - 12px) 0, 100% 12px, 100% calc(100% - 12px), calc(100% - 12px) 100%, 12px 100%, 0 calc(100% - 12px), 0 12px)',
              }}
            />

            {/* Top Center Emblem */}
            <div className="relative z-10 mx-auto mb-3 flex h-10 w-10 items-center justify-center rotate-45 rounded-md border-2 border-[#dfB568] bg-[#2a1a10] shadow-md">
              <div className="-rotate-45 text-[#f3dfb0]">
                {showExitConfirm ? (
                  <LogOut className="h-5 w-5" />
                ) : (
                  <Pause className="h-5 w-5 fill-[#f3dfb0]" />
                )}
              </div>
            </div>

            {!showExitConfirm ? (
              <>
                <h2 className="relative z-10 font-display text-3xl font-bold uppercase tracking-wider text-[#f3dfb0]">
                  TẠM DỪNG
                </h2>
                <div className="relative z-10 mx-auto mt-2 mb-5 flex w-44 items-center justify-center gap-1.5">
                  <span className="h-[1px] flex-1 bg-[#a88046]/65" />
                  <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#f0cb7a]" />
                  <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
                  <span className="h-[1px] flex-1 bg-[#a88046]/65" />
                </div>

                <div className="relative z-10 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handlePauseToggle}
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#fff2cb] bg-gradient-to-b from-[#f6e6b7] to-[#e4ca82] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#2e1b0f] shadow transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <PlayCircle className="h-4 w-4 stroke-[2.2]" />
                    <span>TIẾP TỤC</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      onRestartLevel();
                    }}
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#b88c53] bg-gradient-to-b from-[#754f34] to-[#5e3e27] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#f3e4c3] shadow transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4 stroke-[2.2]" />
                    <span>CHƠI LẠI</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      setShowExitConfirm(true);
                    }}
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#6b4c32] bg-gradient-to-b from-[#382316] to-[#2c1a10] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#f3e4c3] shadow transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 stroke-[2.2]" />
                    <span>THOÁT MÀN</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="relative z-10 font-display text-3xl font-bold uppercase tracking-wider text-[#f3dfb0]">
                  THOÁT MÀN?
                </h2>
                <div className="relative z-10 mx-auto mt-2 mb-3.5 flex w-44 items-center justify-center gap-1.5">
                  <span className="h-[1px] flex-1 bg-[#a88046]/65" />
                  <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#f0cb7a]" />
                  <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
                  <span className="h-[1px] flex-1 bg-[#a88046]/65" />
                </div>

                <p className="relative z-10 mb-5 text-xs font-bold uppercase leading-relaxed text-[#ecdcc0]">
                  BẠN CÓ MUỐN RỜI MÀN CHƠI
                  <br />
                  VÀ QUAY VỀ HÀNH TRÌNH KHÔNG?
                </p>

                <div className="relative z-10 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelClose();
                      setShowExitConfirm(false);
                    }}
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center border border-[#fff2cb] bg-gradient-to-b from-[#f6e6b7] to-[#e4ca82] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#2e1b0f] shadow transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span>HỦY</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelClose();
                      onExitToMenu();
                    }}
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 border border-[#e06259] bg-gradient-to-b from-[#b6241f] to-[#8f1814] px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-[#faf0dc] shadow transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 stroke-[2.2]" />
                    <span>XÁC NHẬN THOÁT</span>
                  </button>
                </div>
              </>
            )}
          </div>

          {!showExitConfirm && (
            <div className="mt-3 flex items-center gap-4 text-xs font-bold text-[#e6d5b6]/90">
              <button
                type="button"
                onClick={() => {
                  audioManager.playPanelOpen();
                  setShowCodex(true);
                }}
                className="flex min-h-[36px] items-center gap-1.5 px-2 hover:text-[#38d9c0] transition-colors cursor-pointer"
              >
                <DuoIcon name="huong-dan" className="h-4 w-4" />
                <span>Hướng dẫn</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  audioManager.playPanelOpen();
                  setShowSettings(true);
                }}
                className="flex min-h-[36px] items-center gap-1.5 px-2 hover:text-[#f3cf7a] transition-colors cursor-pointer"
              >
                <DuoIcon name="cai-dat" className="h-4 w-4" />
                <span>Cài đặt</span>
              </button>
            </div>
          )}
        </div>
      )}

      {showCodex && (
        <TutorialCodexModal
          completedTutorials={saveState.completedTutorials}
          onClose={() => {
            audioManager.playPanelClose();
            setShowCodex(false);
          }}
          onResetTutorials={onResetTutorials}
        />
      )}

      {showSettings && (
        <div className="absolute inset-0 z-50">
          <SettingsScreen onBack={() => setShowSettings(false)} />
        </div>
      )}

      {/* UI08 REVIVAL POPUP (TUT12) */}
      {hud.gameState === 'REVIVE_PROMPT' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0c0a08]/88 backdrop-blur-xs p-6">
          <div className="game-panel w-full max-w-xs rounded-2xl border-[#38d9c0]/45 p-6 text-center">
            {resolveImageSrc('item_IT04') && (
              <img
                src={resolveImageSrc('item_IT04')}
                alt="Hồi Mạch Ngọc"
                referrerPolicy="no-referrer"
                className="mx-auto mb-2 h-16 w-16 object-contain drop-shadow-[0_0_18px_rgba(56,217,192,0.45)]"
              />
            )}
            <h2 className="font-display text-3xl font-bold text-[#faf0dc]">
              Hồi Mạch Ngọc
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#f4ede2]">
              Linh Lực đã cạn kiệt! Sử dụng Hồi Mạch Ngọc để khôi phục 40% Linh Lực và tiếp tục chiến đấu?
            </p>
            <p className="mt-1.5 text-xs text-[#38d9c0] font-semibold">
              Đang có {saveState.consumableInventory.IT04} ngọc · Mỗi màn thường tối đa 1 lần
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleReviveDecision(true)}
                className="game-btn-jade w-full min-h-[48px] rounded-xl px-4 py-2.5 text-sm font-extrabold cursor-pointer"
              >
                Sử Dụng Hồi Mạch Ngọc
              </button>
              <button
                type="button"
                onClick={() => handleReviveDecision(false)}
                className="game-btn-wood w-full min-h-[44px] rounded-xl px-4 py-2.5 text-sm font-medium text-[#cbbda6] cursor-pointer"
              >
                Từ chối
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UI10 DEFEAT MODAL */}
      {hud.gameState === 'DEFEAT' && (
        <div className="absolute inset-0 flex flex-col items-center justify-between overflow-y-auto bg-[#050403]/94 backdrop-blur-xs p-5 text-[#f4ede2]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_50%_24%,rgba(239,68,68,0.18),transparent_70%)]" />

          <div className="relative z-10 flex w-full flex-col items-center text-center">
            <div className="relative w-full max-w-[300px] max-h-[28dvh] aspect-[7/5] overflow-hidden rounded-2xl bg-black">
              <video
                ref={defeatVideoRef}
                src={DEFEAT_VIDEO_SRC}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Thất Bại"
                className="h-full w-full object-contain mix-blend-screen"
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_54%,#050403_98%)]" />
            </div>

            <h2 className="sr-only">Thất Bại</h2>
            <p className="-mt-1 text-xs font-bold tracking-wider text-[#f87171]">
              Linh Lực Đã Cạn
            </p>
            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[#cbbda6]">
              Điểm đạt được:{' '}
              <span className="font-mono font-bold text-[#faf0dc] tabular-nums">
                {hud.score.toLocaleString('vi-VN')}
              </span>
              . Linh Đồng trong trận chưa thắng sẽ không được cộng vào ví.
            </p>
            {level.levelType === 'BOSS' && saveState.currentCheckpoint && (
              <p className="mt-1.5 text-xs font-medium text-[#d4a24c]">
                Checkpoint Long Mạch vẫn được giữ nguyên.
              </p>
            )}
          </div>

          <div className="relative z-10 mt-3 flex w-full max-w-xs flex-col gap-2">
            <button
              type="button"
              onClick={onRestartLevel}
              className="game-btn-crimson w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <DuoIcon name="choi-lai" className="h-4 w-4" />
              Thử Lại Màn Này
            </button>
            <button
              type="button"
              onClick={onOpenShop}
              className="game-btn-gold w-full min-h-[44px] rounded-xl px-4 py-2 text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
            >
              <DuoIcon name="cua-hang" className="h-4 w-4" />
              Ghé Tiệm Mộc Lan
            </button>
            <button
              type="button"
              onClick={onExitToMenu}
              className="game-btn-wood w-full min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-[#cbbda6] flex items-center justify-center gap-2 cursor-pointer"
            >
              <DuoIcon name="quay-lai" className="h-4 w-4" />
              Quay Về Bản Đồ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// Canvas 2D Renderer (DPR-aware full-bleed backdrop + isotropic 1080x1920 stage)
// ============================================================
function renderArena(
  canvas: HTMLCanvasElement | null,
  sim: {
    gameState: GameplayState;
    gameplayTime: number;
    spirit: number;
    maxSpirit: number;
    immunityUntil: number;
    slowUntil: number;
    drumShakeTimer: number;
    hitVignetteTimer: number;
    lamCastTimer: number;
    lamAnim: LamAnimState;
    enemies: EnemyInstance[];
    dyingRuneLabels: { label: RuneLabelInstance; x: number; y: number; scale: number }[];
    particles: Particle[];
    banners: FloatingBanner[];
    beams: CastBeam[];
    ripples: RippleEffect[];
    ambientMotes: AmbientMote[];
    currentStroke: Point2D[];
    completedStrokes: Point2D[][];
    feedbackTrail: { strokes: Point2D[][]; color: string; alpha: number }[];
    bossPhaseIndex: number;
    bossSequenceUnlocked: boolean;
    bossAttackPhase: BossAttackPhase;
    bossHitFlash: number;
    bossAnim: BossAnimState;
    activeTutorial: TutorialQueueItem | null;
    tutorialAnimTime: number;
  },
  level: LevelDefinition,
  viewport: ViewportMetrics
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { cssW, cssH, dpr, scale, offsetX, offsetY } = viewport;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  const isImmune = sim.gameplayTime < sim.immunityUntil;
  const isSlowed = sim.gameplayTime < sim.slowUntil;
  const isTelegraph =
    level.levelType === 'BOSS' && sim.bossAttackPhase === 'TELEGRAPH';

  // Full-bleed edge-to-edge background (cover across any mobile aspect ratio)
  const customBg = getLoadedImage(level.levelType === 'BOSS' ? 'bgBoss' : 'bgNormal');
  if (customBg) {
    const imgRatio = customBg.width / Math.max(1, customBg.height);
    const screenRatio = cssW / Math.max(1, cssH);
    let drawW = cssW;
    let drawH = cssH;
    let drawX = 0;
    let drawY = 0;
    if (imgRatio > screenRatio) {
      drawH = cssH;
      drawW = cssH * imgRatio;
      drawX = (cssW - drawW) / 2;
    } else {
      drawW = cssW;
      drawH = cssW / Math.max(0.01, imgRatio);
      drawY = (cssH - drawH) / 2;
    }
    ctx.drawImage(customBg, drawX, drawY, drawW, drawH);
    const scrim = ctx.createLinearGradient(0, 0, 0, cssH);
    if (level.levelType === 'BOSS') {
      scrim.addColorStop(0, 'rgba(18, 8, 16, 0.28)');
      scrim.addColorStop(0.5, 'rgba(10, 8, 10, 0.14)');
      scrim.addColorStop(1, 'rgba(10, 8, 6, 0.24)');
    } else {
      scrim.addColorStop(0, 'rgba(10, 8, 6, 0.14)');
      scrim.addColorStop(0.5, 'rgba(10, 8, 6, 0.06)');
      scrim.addColorStop(1, 'rgba(10, 8, 6, 0.16)');
    }
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, cssW, cssH);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, cssH);
    bg.addColorStop(0, level.levelType === 'BOSS' ? '#161013' : '#111615');
    bg.addColorStop(0.65, '#171410');
    bg.addColorStop(1, '#100d0a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);
  }

  // Subtle slow frost tint across full screen
  if (isSlowed) {
    ctx.fillStyle = 'rgba(59, 130, 246, 0.05)';
    ctx.fillRect(0, 0, cssW, cssH);
  }

  // Uniformly scaled 1080x1920 logical stage (no vertical/horizontal warp)
  ctx.save();
  ctx.translate(offsetX, offsetY);
  ctx.scale(scale, scale);

  // Ambient drifting spirit motes (low opacity, unobtrusive atmosphere)
  for (const m of sim.ambientMotes) {
    ctx.save();
    ctx.globalAlpha = m.alpha;
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Three lane ley-lines (very subtle when custom illustration is present)
  ctx.save();
  ctx.strokeStyle = customBg ? 'rgba(212, 162, 76, 0.045)' : 'rgba(212, 162, 76, 0.1)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 22]);
  for (const lx of [LANES['1'], LANES['2'], LANES['3']]) {
    ctx.beginPath();
    ctx.moveTo(lx, SPAWN_Y - 40);
    ctx.lineTo(lx, DEFENSE_Y);
    ctx.stroke();
  }
  ctx.restore();

  // Boss canopy / Xương Cuồng animated atlas OR procedural fallback while loading
  if (level.levelType === 'BOSS') {
    ctx.save();
    if (!drawBossLayers(ctx, sim.bossAnim, BOSS_RENDER_OPTS, 'boss')) {
      const bossColor =
        sim.bossHitFlash > 0
          ? '#fde68a'
          : isTelegraph
          ? '#ef4444'
          : sim.bossSequenceUnlocked
          ? '#d4a24c'
          : '#6b4f35';

      ctx.strokeStyle = bossColor;
      ctx.lineWidth = 10;
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.moveTo(120, 240);
      ctx.quadraticCurveTo(320, 120, REF_W / 2, 210);
      ctx.quadraticCurveTo(760, 120, 960, 240);
      ctx.stroke();

      ctx.fillStyle = isTelegraph ? 'rgba(239,68,68,0.28)' : 'rgba(212,162,76,0.18)';
      ctx.beginPath();
      ctx.arc(REF_W / 2, 215, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = isTelegraph ? '#fca5a5' : '#e2b25c';
      ctx.beginPath();
      ctx.arc(REF_W / 2 - 24, 210, 8, 0, Math.PI * 2);
      ctx.arc(REF_W / 2 + 24, 210, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Defense Line (Vòng Linh Trận at y = 1310)
  ctx.save();
  const lineColor = isImmune
    ? '#38d9c0'
    : isTelegraph
    ? '#ef4444'
    : '#d4a24c';
  if (isImmune) {
    const shieldPulse = 0.22 + Math.sin(sim.gameplayTime * 6) * 0.08;
    ctx.strokeStyle = `rgba(56, 217, 192, ${shieldPulse})`;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(72, DEFENSE_Y);
    ctx.quadraticCurveTo(REF_W / 2, DEFENSE_Y - 34, REF_W - 72, DEFENSE_Y);
    ctx.stroke();
  }
  ctx.strokeStyle = lineColor;
  ctx.globalAlpha = isImmune || isTelegraph ? 0.92 : 0.72;
  ctx.lineWidth = isImmune || isTelegraph ? 6 : 4;
  ctx.shadowColor = lineColor;
  ctx.shadowBlur = isImmune || isTelegraph ? 16 : 8;
  ctx.beginPath();
  ctx.moveTo(72, DEFENSE_Y);
  ctx.quadraticCurveTo(REF_W / 2, DEFENSE_Y - 28, REF_W - 72, DEFENSE_Y);
  ctx.stroke();
  ctx.restore();

  // Trống Đồng & Lam at y = 1520
  const shakeX = sim.drumShakeTimer > 0 ? Math.sin(sim.drumShakeTimer * 80) * 12 : 0;
  const shakeY = sim.drumShakeTimer > 0 ? Math.cos(sim.drumShakeTimer * 60) * 7 : 0;
  const drumX = REF_W / 2 + shakeX;
  const drumY = DEFENSE_Y + 210 + shakeY;

  ctx.save();
  const customDrum = getLoadedImage('trongDong');
  const drumRadius = 132;
  if (customDrum) {
    if (isImmune) {
      ctx.shadowColor = '#38d9c0';
      ctx.shadowBlur = 16;
    }
    ctx.drawImage(
      customDrum,
      drumX - drumRadius,
      drumY - drumRadius,
      drumRadius * 2,
      drumRadius * 2
    );
  } else {
    ctx.fillStyle = 'rgba(38, 29, 18, 0.9)';
    ctx.strokeStyle = isImmune ? '#38d9c0' : '#d4a24c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(drumX, drumY, drumRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(212, 162, 76, 0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(drumX, drumY, drumRadius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isImmune ? '#38d9c0' : '#d4a24c';
    ctx.beginPath();
    const rays = 12;
    for (let i = 0; i < rays * 2; i++) {
      const r = i % 2 === 0 ? 54 : 22;
      const ang = (Math.PI * i) / rays + sim.gameplayTime * 0.15;
      const px = drumX + Math.cos(ang) * r;
      const py = drumY + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const bossHandlesLam =
    level.levelType === 'BOSS' && isBossSceneDrawingLam(sim.bossAnim);

  // Lam (Protagonist) casting aura (subtle)
  if (sim.lamCastTimer > 0 && !bossHandlesLam) {
    ctx.strokeStyle = '#38d9c0';
    ctx.lineWidth = 3.5;
    ctx.globalAlpha = (sim.lamCastTimer / 0.45) * 0.5;
    ctx.beginPath();
    ctx.arc(LAM_ANCHOR_X, LAM_ANCHOR_Y - 72, 48 + (0.45 - sim.lamCastTimer) * 70, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Lam custom single-image override OR 5-clip animated spritesheet (hidden during Boss finisher/victory because Lam V9 is inside those clips)
  if (bossHandlesLam) {
    drawBossLayers(ctx, sim.bossAnim, BOSS_RENDER_OPTS, 'overlay');
  } else {
    const customLam = getLoadedImage('heroLam');
    if (customLam) {
      ctx.drawImage(customLam, REF_W / 2 - 58, DEFENSE_Y + 26, 116, 116);
    } else {
      const drewSheet = drawLamSprite(
        ctx,
        sim.lamAnim,
        LAM_ANCHOR_X,
        LAM_ANCHOR_Y,
        LAM_DRAW_SIZE
      );
      if (!drewSheet) {
        ctx.fillStyle = '#38d9c0';
        ctx.beginPath();
        ctx.arc(REF_W / 2, DEFENSE_Y + 70, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.moveTo(REF_W / 2 - 30, DEFENSE_Y + 128);
        ctx.lineTo(REF_W / 2, DEFENSE_Y + 84);
        ctx.lineTo(REF_W / 2 + 30, DEFENSE_Y + 128);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Cast beams (crisp dual-layer spirit arcs + origin/impact spark)
  for (const beam of sim.beams) {
    const t = Math.max(0, beam.life / Math.max(0.01, beam.maxLife));
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = t * 0.76;
    ctx.strokeStyle = beam.color;
    ctx.lineWidth = 7 * t + 2;
    ctx.shadowColor = beam.color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(beam.fromX, beam.fromY);
    ctx.lineTo(beam.toX, beam.toY);
    ctx.stroke();

    ctx.globalAlpha = t * 0.92;
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 2.4 * t + 0.8;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(beam.fromX, beam.fromY);
    ctx.lineTo(beam.toX, beam.toY);
    ctx.stroke();

    ctx.fillStyle = '#fffbeb';
    ctx.beginPath();
    ctx.arc(beam.fromX, beam.fromY, 7 * t, 0, Math.PI * 2);
    ctx.arc(beam.toX, beam.toY, 9 * t, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Enemies
  for (const enemy of sim.enemies) {
    const edef = ENEMY_MAP.get(enemy.enemyId);
    if (!edef) continue;

    const sheetSpec = getEnemySheetSpec(enemy.enemyId);
    const isAnimatedSheet = Boolean(sheetSpec && hasEnemySheet(enemy.enemyId));
    const customSprite = !isAnimatedSheet
      ? getLoadedImage(`enemy_${enemy.enemyId}` as ImageSlotKey)
      : null;

    ctx.save();
    let scale = 1;
    let alpha = 1;
    if (enemy.state === 'SPAWNING') {
      const p = 1 - enemy.stateTimer / Math.max(0.01, edef.spawnDuration);
      scale = 0.45 + 0.55 * p;
      alpha = p;
    } else if (enemy.state === 'KILLED') {
      const p = enemy.stateTimer / Math.max(0.01, edef.deathDuration);
      if (isAnimatedSheet) {
        scale = 1;
        alpha = p < 0.12 ? Math.max(0, p / 0.12) : 1;
      } else {
        scale = 1 + (1 - p) * 0.45;
        alpha = Math.max(0, p);
      }
    } else if (enemy.state === 'CONTACT') {
      const p = enemy.stateTimer / Math.max(0.01, edef.contactDuration);
      scale = isAnimatedSheet ? 0.72 + 0.28 * p : 0.7 * p;
      alpha = Math.max(0, p);
    }

    ctx.translate(enemy.x, enemy.y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    let drewAnimated = false;
    if (isAnimatedSheet) {
      drewAnimated = drawEnemySprite(ctx, {
        enemyId: enemy.enemyId,
        clip: enemy.state === 'KILLED' ? 'death' : 'move',
        animTimeSec: enemy.animTime,
        deathProgress: enemy.deathProgress,
        hitFlashAlpha: enemy.hitFlash > 0 ? Math.min(1, enemy.hitFlash / 0.2) : 0,
      });
    } else if (customSprite) {
      const sprSize = enemy.enemyId === 'EN03' ? 124 : 104;
      ctx.drawImage(customSprite, -sprSize / 2, -sprSize / 2, sprSize, sprSize);
      if (enemy.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, sprSize * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (!customSprite && !drewAnimated) {
      const bodyColor =
        enemy.hitFlash > 0
          ? '#ffffff'
          : enemy.enemyId === 'EN02'
          ? '#f97316'
          : enemy.enemyId === 'EN03'
          ? '#84cc16'
          : '#38bdf8';

      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      if (enemy.enemyId === 'EN03') {
        ctx.roundRect(-44, -44, 88, 88, 18);
      } else if (enemy.enemyId === 'EN02') {
        ctx.moveTo(0, -48);
        ctx.lineTo(38, 18);
        ctx.lineTo(0, 44);
        ctx.lineTo(-38, 18);
        ctx.closePath();
      } else {
        ctx.arc(0, 0, 38, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = '#12100e';
      ctx.beginPath();
      ctx.arc(-12, -4, 6, 0, Math.PI * 2);
      ctx.arc(12, -4, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Khung lam ngọc V3 rune nameplates + golden burn & jade vanish FX above enemies
  for (const enemy of sim.enemies) {
    if (enemy.runeLabel.done) continue;
    const pos = getEnemyRuneLabelTransform(enemy);
    const edef = ENEMY_MAP.get(enemy.enemyId);
    let labelAlpha = 1;
    if (enemy.state === 'SPAWNING' && edef) {
      labelAlpha = Math.max(0.25, 1 - enemy.stateTimer / Math.max(0.01, edef.spawnDuration));
    } else if (enemy.state === 'CONTACT' && edef) {
      labelAlpha = Math.max(0, enemy.stateTimer / Math.max(0.01, edef.contactDuration));
    }
    ctx.save();
    ctx.globalAlpha = labelAlpha;
    enemy.runeLabel.draw(ctx, pos.x, pos.y, pos.scale);
    ctx.restore();
  }
  for (const dying of sim.dyingRuneLabels) {
    if (!dying.label.done) {
      dying.label.draw(ctx, dying.x, dying.y, dying.scale);
    }
  }

  // Expanding crisp ripple rings (impact / skill / defense shock)
  for (const r of sim.ripples) {
    const t = Math.max(0, r.life / Math.max(0.01, r.maxLife));
    ctx.save();
    ctx.globalAlpha = t * 0.65;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = Math.max(1, r.lineWidth * t);
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Particles (clean & crisp)
  for (const p of sim.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, (p.life / p.maxLife) * 0.78);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(2.5, p.size * 0.75), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const safeScale = Math.max(0.01, scale);
  const stageLeft = -offsetX / safeScale;
  const stageTop = -offsetY / safeScale;
  const stageW = cssW / safeScale;
  const stageH = cssH / safeScale;

  // Top & Bottom edge fog overlays (aspect-preserving cover so mist never stretches on wide/tall phones)
  const drawCoverFog = (
    img: HTMLImageElement,
    driftX: number,
    anchor: 'top' | 'bottom'
  ) => {
    const targetW = stageW + 48;
    const targetH = stageH;
    const imgRatio = img.width / Math.max(1, img.height);
    const boxRatio = targetW / Math.max(1, targetH);
    let drawW = targetW;
    let drawH = targetH;
    if (imgRatio > boxRatio) {
      drawH = targetH;
      drawW = targetH * imgRatio;
    } else {
      drawW = targetW;
      drawH = targetW / Math.max(0.01, imgRatio);
    }
    const drawX = stageLeft - 24 + (targetW - drawW) / 2 + driftX;
    const drawY = anchor === 'top' ? stageTop : stageTop + targetH - drawH;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  };

  const fogTopImg = getLoadedImage('fogTop');
  if (fogTopImg) {
    ctx.save();
    ctx.globalAlpha = 0.88 + Math.sin(sim.gameplayTime * 0.65) * 0.1;
    const driftX = Math.sin(sim.gameplayTime * 0.35) * 14;
    drawCoverFog(fogTopImg, driftX, 'top');
    ctx.restore();
  }

  const fogBottomImg = getLoadedImage('fogBottom');
  if (fogBottomImg) {
    const fogBottomSrc = resolveImageSrc('fogBottom');
    const isJpegFog =
      fogBottomSrc.toLowerCase().endsWith('.jpg') ||
      fogBottomSrc.toLowerCase().endsWith('.jpeg') ||
      fogBottomSrc.startsWith('data:image/jpeg');
    ctx.save();
    if (isJpegFog) {
      ctx.globalCompositeOperation = 'screen';
    }
    ctx.globalAlpha = 0.8 + Math.sin(sim.gameplayTime * 0.55 + 1.2) * 0.12;
    const driftX = Math.cos(sim.gameplayTime * 0.3) * 16;
    drawCoverFog(fogBottomImg, driftX, 'bottom');
    ctx.restore();
  }

  // Subtle screen-edge crimson flash on drum hit (keeps center unobstructed)
  if (sim.hitVignetteTimer > 0) {
    const vt = (sim.hitVignetteTimer / 0.34) * 0.42;
    const edgeGrad = ctx.createRadialGradient(
      REF_W / 2,
      REF_H / 2,
      REF_W * 0.38,
      REF_W / 2,
      REF_H / 2,
      Math.max(REF_H, stageH) * 0.65
    );
    edgeGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
    edgeGrad.addColorStop(1, `rgba(220, 38, 38, ${vt})`);
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(stageLeft, stageTop, stageW, stageH);
  }

  // Floating combat banners (clean typography)
  for (const b of sim.banners) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, b.life / (b.maxLife * 0.6)));
    ctx.fillStyle = b.color;
    ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 6;
    ctx.fillText(b.text, b.x, b.y);
    if (b.subtext) {
      ctx.fillStyle = '#f4ede2';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(b.subtext, b.x, b.y + 28);
    }
    ctx.restore();
  }

  // Spotlight dark scrim + animated ghost stroke trace for enemy-targeting tutorials
  if (
    sim.gameState === 'TUTORIAL' &&
    sim.activeTutorial &&
    sim.activeTutorial.spotlightEnemyIds &&
    sim.activeTutorial.spotlightEnemyIds.length > 0
  ) {
    const spotEnemies = sim.enemies.filter((e) =>
      sim.activeTutorial!.spotlightEnemyIds!.includes(e.instanceId)
    );
    if (spotEnemies.length > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(8, 6, 4, 0.66)';
      ctx.beginPath();
      ctx.rect(stageLeft, stageTop, stageW, stageH);
      for (const se of spotEnemies) {
        const spec = getEnemySheetSpec(se.enemyId);
        const spotY = spec ? se.y + spec.bodyCenterOffsetY - 32 : se.y - 42;
        const spotR = spec ? spec.spotlightRadius : se.enemyId === 'EN03' ? 148 : 122;
        ctx.moveTo(se.x + spotR, spotY);
        ctx.arc(se.x, spotY, spotR, 0, Math.PI * 2, true);
      }
      ctx.fill('evenodd');

      // Glowing spotlight rings around each highlighted enemy
      const pulse = 0.72 + Math.sin(sim.tutorialAnimTime * 5) * 0.25;
      for (const se of spotEnemies) {
        const spec = getEnemySheetSpec(se.enemyId);
        const spotY = spec ? se.y + spec.bodyCenterOffsetY - 32 : se.y - 42;
        const spotR = (spec ? spec.spotlightRadius : se.enemyId === 'EN03' ? 148 : 122) + 2;
        ctx.strokeStyle =
          sim.activeTutorial.id === 'TUT08'
            ? `rgba(249, 115, 22, ${pulse})`
            : `rgba(243, 207, 122, ${pulse})`;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(se.x, spotY, spotR, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Animated ghost stroke guide ("nét vẽ mẫu") for interactive practice steps (TUT02, TUT09)
      const activeEntry = TUTORIAL_MAP.get(sim.activeTutorial.id);
      if (activeEntry?.requiresPractice) {
        const practiceEnemy =
          spotEnemies.find((e) => e.instanceId === sim.activeTutorial?.practiceTargetId) ??
          spotEnemies[0];
        const nextSymId = practiceEnemy?.symbols[0];
        const symDef = nextSymId ? getEffectiveSymbol(nextSymId) : undefined;
        const tpl = symDef?.gestureTemplates[0];
        if (symDef && tpl && tpl.length > 0) {
          const guideCx = REF_W / 2;
          const guideCy = Math.max(760, Math.min(980, practiceEnemy.y + 230));
          const guideSize = 230;
          const ox = guideCx - guideSize / 2;
          const oy = guideCy - guideSize / 2;

          // Subtle translucent guide pad circle
          ctx.fillStyle = 'rgba(18, 14, 10, 0.56)';
          ctx.strokeStyle = 'rgba(212, 162, 76, 0.5)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(guideCx, guideCy, 152, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Faint dashed base template
          ctx.strokeStyle = 'rgba(243, 207, 122, 0.32)';
          ctx.lineWidth = 10;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.setLineDash([12, 12]);
          for (const st of tpl) {
            if (st.length < 2) continue;
            ctx.beginPath();
            ctx.moveTo(ox + st[0].x * guideSize, oy + st[0].y * guideSize);
            for (let i = 1; i < st.length; i++) {
              ctx.lineTo(ox + st[i].x * guideSize, oy + st[i].y * guideSize);
            }
            ctx.stroke();
          }
          ctx.setLineDash([]);

          // Progressive animated highlight stroke(s) + glowing hand tip
          const cycle = (sim.tutorialAnimTime % 2.0) / 1.6;
          const progress = Math.min(1, Math.max(0, cycle));
          const strokeCount = tpl.length;
          const strokeProgressTotal = progress * strokeCount;
          const activeStrokeIdx = Math.min(strokeCount - 1, Math.floor(strokeProgressTotal));
          const localProgress = strokeProgressTotal - activeStrokeIdx;

          // Draw already completed strokes in sequence
          ctx.strokeStyle = symDef.color;
          ctx.shadowColor = symDef.color;
          ctx.shadowBlur = 16;
          ctx.lineWidth = 12;
          for (let si = 0; si < activeStrokeIdx; si++) {
            const doneStroke = tpl[si];
            if (!doneStroke || doneStroke.length < 2) continue;
            ctx.beginPath();
            ctx.moveTo(ox + doneStroke[0].x * guideSize, oy + doneStroke[0].y * guideSize);
            for (let i = 1; i < doneStroke.length; i++) {
              ctx.lineTo(ox + doneStroke[i].x * guideSize, oy + doneStroke[i].y * guideSize);
            }
            ctx.stroke();
          }

          const stroke = tpl[activeStrokeIdx];
          if (stroke && stroke.length >= 2) {
            const totalSegs = stroke.length - 1;
            const exactPos = Math.min(1, Math.max(0, localProgress)) * totalSegs;
            const fullSegs = Math.floor(exactPos);
            const frac = exactPos - fullSegs;

            ctx.beginPath();
            ctx.moveTo(ox + stroke[0].x * guideSize, oy + stroke[0].y * guideSize);
            for (let i = 1; i <= fullSegs && i < stroke.length; i++) {
              ctx.lineTo(ox + stroke[i].x * guideSize, oy + stroke[i].y * guideSize);
            }
            let tipX = ox + stroke[Math.min(fullSegs, stroke.length - 1)].x * guideSize;
            let tipY = oy + stroke[Math.min(fullSegs, stroke.length - 1)].y * guideSize;
            if (fullSegs < totalSegs) {
              const p0 = stroke[fullSegs];
              const p1 = stroke[fullSegs + 1];
              tipX = ox + (p0.x + (p1.x - p0.x) * frac) * guideSize;
              tipY = oy + (p0.y + (p1.y - p0.y) * frac) * guideSize;
              ctx.lineTo(tipX, tipY);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Animated pointer dot
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(tipX, tipY, 16, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#191106';
            ctx.lineWidth = 3;
            ctx.stroke();
          }

          ctx.fillStyle = '#f3cf7a';
          ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Vẽ theo mẫu: ${symDef.displayName}`, guideCx, guideCy + 190);
        }
      }
      ctx.restore();
    }
  }

  // Fading feedback gesture trails
  for (const trail of sim.feedbackTrail) {
    drawStrokeSet(ctx, trail.strokes, trail.color, trail.alpha * 0.82);
  }
  // Active completed strokes waiting for 2nd stroke
  if (sim.completedStrokes.length > 0) {
    drawStrokeSet(ctx, sim.completedStrokes, '#e2b25c', 0.9);
  }
  // Live pointer stroke
  if (sim.currentStroke.length > 1) {
    drawStrokeSet(ctx, [sim.currentStroke], '#f5e1a4', 0.96);
  }

  // Exit isotropic 1080x1920 stage transform back to full-bleed CSS pixels
  ctx.restore();
}

function drawStrokeSet(
  ctx: CanvasRenderingContext2D,
  strokes: Point2D[][],
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const s of strokes) {
    if (s.length < 2) continue;

    ctx.globalAlpha = Math.max(0, alpha);
    ctx.strokeStyle = color;
    ctx.lineWidth = 11;
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(s[0].x, s[0].y);
    for (let i = 1; i < s.length; i++) {
      ctx.lineTo(s[i].x, s[i].y);
    }
    ctx.stroke();

    // Subtle luminous calligraphy core
    ctx.globalAlpha = Math.max(0, alpha * 0.72);
    ctx.strokeStyle = '#fffbeb';
    ctx.lineWidth = 3.2;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(s[0].x, s[0].y);
    for (let i = 1; i < s.length; i++) {
      ctx.lineTo(s[i].x, s[i].y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
