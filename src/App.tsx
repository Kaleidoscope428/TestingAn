import { useEffect, useState } from 'react';
import { Coins, Star } from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { DuoIcon, HomeIcon, PLAYER_AVATARS } from './components/GameIcon';
import { preloadBossAssets } from './services/bossAnimator';
import { preloadEnemySheets } from './services/enemyAnimator';
import { preloadLamSheets } from './services/lamAnimator';
import { preloadRuneEffectKit } from './services/runeEffectKit';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PuzzleScreen } from './components/PuzzleScreen';
import { ShopScreen } from './components/ShopScreen';
import { SymbolGlyph } from './components/SymbolGlyph';
import { TutorialCodexModal } from './components/TutorialCodexModal';
import { TutorialOverlay } from './components/TutorialOverlay';
import { VictoryModal } from './components/VictoryModal';
import { TUTORIAL_MAP } from './data/tutorials';
import {
  getEffectiveDemoSymbols,
  getEffectiveSymbol,
  initAssetStore,
  resolveImageSrc,
  subscribeAssets,
  type ImageSlotKey,
} from './services/assetStore';
import {
  CONSTANTS,
  ITEM_MAP,
  LEVELS,
  LEVEL_MAP,
  PUZZLE_MAP,
} from './services/dataRegistry';
import { recognizeGesture } from './services/gestureRecognizer';
import {
  loadSaveState,
  persistSaveState,
  resetSaveState,
} from './services/saveManager';
import type {
  Point2D,
  SaveState,
  ScreenId,
  TutorialId,
  VictorySummary,
} from './types/game';

const HOME_BG_VIDEO = '/assets/final/home-bg.mp4';
const LOGO_IMG = '/assets/final/logo.png';
const MENU_BACKDROP_IMG = '/src/assets/images/homach_menu_backdrop_1797347708111.jpg';
const WORLD_MAP_IMG = '/assets/final/map-bg.png';
const BOSS_SPLASH_IMG = '/src/assets/images/homach_boss_card_1797347710881.jpg';
const BATTLE_BANNER_IMG = '/assets/final/combat-bg.png';

export default function App() {
  const [saveState, setSaveState] = useState<SaveState>(() => loadSaveState());
  const [screen, setScreen] = useState<ScreenId>('UI01_SPLASH');
  const [selectedLevelId, setSelectedLevelId] = useState<string>('DS_01');
  const [mapFocusId, setMapFocusId] = useState<'DS_01' | 'BOSS_01'>('DS_01');
  const [shopReturnScreen, setShopReturnScreen] =
    useState<ScreenId>('UI02_MAIN_MENU');
  const [battleKey, setBattleKey] = useState(1);
  const [victorySummary, setVictorySummary] = useState<VictorySummary | null>(
    null
  );
  const [showTutorialCodex, setShowTutorialCodex] = useState(false);
  const [, setAssetTick] = useState(0);

  // Initialize asset store & preload combat spritesheets at startup
  useEffect(() => {
    void initAssetStore();
    preloadLamSheets();
    preloadEnemySheets();
    preloadRuneEffectKit();
    void preloadBossAssets();
    return subscribeAssets(() => setAssetTick((t) => t + 1));
  }, []);

  // Persist save changes to localStorage
  useEffect(() => {
    persistSaveState(saveState);
  }, [saveState]);

  const effectiveDemoSymbols = getEffectiveDemoSymbols();
  const selectedLevel = LEVEL_MAP.get(selectedLevelId) ?? LEVELS[0];
  const equippedItem =
    ITEM_MAP.get(saveState.equippedSupportItem) ?? ITEM_MAP.get('IT01')!;
  const isDs01Restored = saveState.restoredLocations.includes('DS_01');
  const avatarGender = saveState.avatarGender === 'female' ? 'female' : 'male';
  const linhDongIconSrc = resolveImageSrc('item_linhDong');
  const reviveIconSrc = resolveImageSrc('item_IT04');
  const equippedIconSrc = resolveImageSrc(`item_${equippedItem.itemId}` as ImageSlotKey);

  const handleToggleAvatarGender = () => {
    setSaveState((prev) => ({
      ...prev,
      avatarGender: prev.avatarGender === 'female' ? 'male' : 'female',
    }));
  };

  const handleBuyItem = (itemId: string) => {
    const item = ITEM_MAP.get(itemId);
    if (!item) return;
    setSaveState((prev) => {
      if (prev.coins < item.purchasePrice) return prev;
      if (item.isConsumable) {
        return {
          ...prev,
          coins: prev.coins - item.purchasePrice,
          consumableInventory: {
            ...prev.consumableInventory,
            [itemId]: (prev.consumableInventory[itemId] ?? 0) + 1,
          },
        };
      }
      if (prev.ownedItems.includes(itemId)) return prev;
      return {
        ...prev,
        coins: prev.coins - item.purchasePrice,
        ownedItems: [...prev.ownedItems, itemId],
        equippedSupportItem: itemId,
      };
    });
  };

  const handleEquipItem = (itemId: string) => {
    setSaveState((prev) => {
      if (!prev.ownedItems.includes(itemId)) return prev;
      return { ...prev, equippedSupportItem: itemId };
    });
  };

  const handleConsumeReviveItem = () => {
    setSaveState((prev) => ({
      ...prev,
      consumableInventory: {
        ...prev.consumableInventory,
        IT04: Math.max(0, (prev.consumableInventory.IT04 ?? 0) - 1),
      },
    }));
  };

  const handleBattleVictory = (summary: VictorySummary) => {
    setSaveState((prev) => {
      const completed = prev.completedLevels.includes(summary.levelId)
        ? prev.completedLevels
        : [...prev.completedLevels, summary.levelId];
      const prevStars = prev.levelStars[summary.levelId] ?? 0;
      const prevBestScore = prev.highScores[summary.levelId] ?? 0;

      const restored =
        summary.isBoss && !prev.restoredLocations.includes('DS_01')
          ? [...prev.restoredLocations, 'DS_01']
          : prev.restoredLocations;

      return {
        ...prev,
        coins: prev.coins + summary.totalCoinsEarned,
        completedLevels: completed,
        restoredLocations: restored,
        levelStars: {
          ...prev.levelStars,
          [summary.levelId]: Math.max(prevStars, summary.starsEarned),
        },
        highScores: {
          ...prev.highScores,
          [summary.levelId]: Math.max(prevBestScore, summary.score),
        },
      };
    });
    setVictorySummary(summary);
  };

  const handlePuzzleComplete = (firstTimeReward: number) => {
    setSaveState((prev) => {
      const restored = prev.restoredLocations.includes('DS_01')
        ? prev.restoredLocations
        : [...prev.restoredLocations, 'DS_01'];
      return {
        ...prev,
        coins: prev.coins + firstTimeReward,
        restoredLocations: restored,
        currentCheckpoint: 'DS_01',
      };
    });
    setScreen('UI04_LEVEL_SELECT');
  };

  const startLevelFlow = (levelId: string) => {
    setSelectedLevelId(levelId);
    setVictorySummary(null);
    if (levelId === 'BOSS_01') {
      setScreen('UI14_BOSS_INTRO');
    } else {
      setScreen('UI05_EQUIPMENT');
    }
  };

  const launchBattle = () => {
    setVictorySummary(null);
    if (selectedLevel.levelType === 'BOSS') {
      handleCompleteTutorial('TUT13');
    }
    setBattleKey((k) => k + 1);
    setScreen('UI06_GAMEPLAY');
  };

  const handleResetSave = () => {
    const fresh = resetSaveState();
    setSaveState(fresh);
    setVictorySummary(null);
    setScreen('UI02_MAIN_MENU');
  };

  const handleCompleteTutorial = (tutorialId: TutorialId) => {
    setSaveState((prev) => {
      if (prev.completedTutorials.includes(tutorialId)) return prev;
      return {
        ...prev,
        completedTutorials: [...prev.completedTutorials, tutorialId],
      };
    });
  };

  const handleResetTutorials = () => {
    setSaveState((prev) => ({
      ...prev,
      completedTutorials: [],
    }));
  };

  const mapFocusedLevel = LEVEL_MAP.get(mapFocusId) ?? LEVELS[0];
  const mapFocusedStars = saveState.levelStars[mapFocusedLevel.levelId] ?? 0;
  const mapFocusedCompleted = saveState.completedLevels.includes(mapFocusedLevel.levelId);

  return (
    <div className="min-h-screen w-full bg-[#0b0907] text-[#f4ede2] flex items-center justify-center p-0 sm:p-4 lg:p-6">
      <div className="w-full max-w-[1380px] flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8">
        {/* Left Desktop Guide: Symbol Drawing Reference & Live Practice Pad */}
        <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-5 rounded-2xl game-panel p-5">
          <div>
            <p className="text-xs font-medium text-[#d4a24c]">Cẩm Nang Ấn Chú</p>
            <h2 className="mt-0.5 font-display text-2xl font-bold text-[#f4ede2]">
              Bộ 12 Ấn Chú
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#cbbda6]">
              Vẽ trực tiếp 1 nét lên màn hình chiến đấu để phá ấn trên mọi quái cùng ký tự.
            </p>
          </div>

          <div className="max-h-[310px] space-y-2 overflow-y-auto no-scrollbar pr-0.5">
            {effectiveDemoSymbols.map((sym) => (
              <div
                key={sym.symbolId}
                className="flex items-center gap-2.5 rounded-xl border border-[#3a2f22] bg-[#16120e] p-2"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d4a24c]/30 bg-[#100d0a]">
                  <SymbolGlyph symbolId={sym.symbolId} size={24} strokeWidth={9} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-semibold text-[#f4ede2]">
                      {sym.displayName}
                    </span>
                    <span className="text-[#9c8e7a]">· {sym.codeName}</span>
                    <span className="text-[#9c8e7a]">· {sym.strokeCount} nét</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#cbbda6] leading-snug">
                    {sym.guideHint}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <SymbolPracticePad />
        </aside>

        {/* Center 9:16 Portrait Mobile Game Stage (1080x1920 reference) */}
        <main className="safe-area-shell relative h-[100dvh] w-full sm:h-[min(92vh,880px)] sm:w-auto sm:aspect-[9/16] overflow-hidden sm:rounded-[26px] border-0 sm:border-2 sm:border-[#d4a24c]/45 bg-[#120e0b] shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
          {/* UI01 SPLASH */}
          {screen === 'UI01_SPLASH' && (
            <div className="relative flex h-full flex-col items-center justify-between overflow-hidden bg-[#120e0b] p-6 text-center">
              <video
                src={HOME_BG_VIDEO}
                poster={MENU_BACKDROP_IMG}
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0a08]/70 via-[#0d0a08]/18 to-[#0c0907]/90" />

              <div className="relative z-10 mt-3">
                <p className="text-xs font-semibold tracking-wider text-[#f3d18a] drop-shadow">
                  Truyền Thuyết Hùng Vương · Làng Đông Sơn
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center">
                <h1 className="sr-only">Hộ Mạch</h1>
                <img
                  src={LOGO_IMG}
                  alt="Logo Hộ Mạch"
                  className="w-64 sm:w-72 max-w-[84%] object-contain drop-shadow-[0_12px_32px_rgba(0,0,0,0.88)] animate-float-gentle"
                />
                <p className="mt-1 max-w-[26ch] text-sm font-medium leading-relaxed text-[#ece0cc] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                  Vẽ ấn chú cổ bảo vệ Trống Đồng và nối lại Long Mạch đất Việt.
                </p>
              </div>

              <div className="relative z-10 w-full space-y-2.5 mb-2">
                <button
                  type="button"
                  onClick={() => setScreen('UI02_MAIN_MENU')}
                  className="game-btn-gold w-full min-h-[54px] rounded-2xl px-6 py-3.5 text-base font-extrabold tracking-wide cursor-pointer"
                >
                  Chạm Để Vào Game
                </button>
                <div className="flex justify-center">
                  <PWAInstallButton />
                </div>
                <p className="text-[11px] font-medium text-[#cbbda6]/90 drop-shadow">
                  Phiên bản Demo Màn Dọc 9:16
                </p>
              </div>
            </div>
          )}

          {/* UI02 MAIN MENU (Mobile Game Lobby) */}
          {screen === 'UI02_MAIN_MENU' && (
            <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#120e0b] p-5">
              <video
                src={HOME_BG_VIDEO}
                poster={MENU_BACKDROP_IMG}
                autoPlay
                loop
                muted
                playsInline
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0a08]/78 via-[#0d0a08]/14 to-[#0d0a08]/92" />

              {/* Top Game Status Strip */}
              <header className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleToggleAvatarGender}
                    title="Đổi chân dung Lam (Nam / Nữ)"
                    className="group relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border-2 border-[#e2b25c]/80 bg-[#1e1710]/90 shadow-md cursor-pointer"
                  >
                    <img
                      src={PLAYER_AVATARS[avatarGender]}
                      alt="Chân dung Lam"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-0.5 bottom-0.5 flex h-4 w-4 items-center justify-center rounded-md bg-[#0f0c09]/85 border border-[#e2b25c]/50">
                      <DuoIcon name={avatarGender === 'female' ? 'nu' : 'nam'} className="h-3 w-3" />
                    </span>
                  </button>
                  <div>
                    <p className="text-sm font-bold text-[#faf0dc] leading-tight">
                      Lam · Hộ Mạch Sư
                    </p>
                    <p className="text-[11px] text-[#cbbda6] tabular-nums">
                      {saveState.completedLevels.length}/2 ải · {saveState.restoredLocations.length}/1 Long Mạch
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShopReturnScreen('UI02_MAIN_MENU');
                    setScreen('UI13_SHOP');
                  }}
                  className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-bold text-[#f3cf7a] tabular-nums cursor-pointer"
                  aria-label="Mở cửa hàng Linh Đồng"
                >
                  {linhDongIconSrc ? (
                    <img
                      src={linhDongIconSrc}
                      alt="Linh Đồng"
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                  ) : (
                    <Coins className="h-4 w-4 text-[#f5b942]" />
                  )}
                  <span>{saveState.coins.toLocaleString('vi-VN')}</span>
                </button>
              </header>

              {/* Center Living Logo */}
              <div className="relative z-10 flex flex-col items-center text-center pointer-events-none -mt-2">
                <h1 className="sr-only">Hộ Mạch</h1>
                <img
                  src={LOGO_IMG}
                  alt="Logo Hộ Mạch"
                  className="w-56 sm:w-64 max-w-[78%] object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.88)]"
                />
                <p className="-mt-1 text-xs font-semibold text-[#38d9c0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                  Đông Sơn Cổ Trận · {isDs01Restored ? 'Long Mạch Đã Thông' : 'Chờ Khôi Phục Long Mạch'}
                </p>
              </div>

              {/* Bottom Thumb-Zone Game Command Deck */}
              <div className="relative z-10 mt-auto space-y-3">
                {/* Active Equipped Relic Micro Strip */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#dfd2bc] px-1">
                  <span className="flex items-center gap-1.5 truncate">
                    {equippedIconSrc && (
                      <img
                        src={equippedIconSrc}
                        alt={equippedItem.displayName}
                        referrerPolicy="no-referrer"
                        className="h-5 w-5 shrink-0 object-contain"
                      />
                    )}
                    <span className="truncate">
                      Pháp khí: <strong className="text-[#f3cf7a]">{equippedItem.displayName}</strong>
                    </span>
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[#38d9c0] tabular-nums shrink-0">
                    {reviveIconSrc && (
                      <img
                        src={reviveIconSrc}
                        alt="Hồi Mạch Ngọc"
                        referrerPolicy="no-referrer"
                        className="h-4 w-4 shrink-0 object-contain"
                      />
                    )}
                    Ngọc hồi sinh: {saveState.consumableInventory.IT04 ?? 0}
                  </span>
                </div>

                {/* Primary Hero Play CTA */}
                <button
                  type="button"
                  onClick={() => setScreen('UI03_WORLD_MAP')}
                  className="game-btn-gold w-full min-h-[56px] flex items-center justify-between rounded-2xl px-5 py-3 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#191106]/25">
                      <DuoIcon name="chien-dau" className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="block text-base font-extrabold leading-tight">
                        Chiến Đấu Ngay
                      </span>
                      <span className="block text-xs font-semibold text-[#3f2908]">
                        Bản đồ Đông Sơn · Ải DS_01 & Boss
                      </span>
                    </div>
                  </div>
                  <HomeIcon name="hanh-trinh" className="h-7 w-7" />
                </button>

                {/* 2-Column Arcade Game Dock */}
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShopReturnScreen('UI02_MAIN_MENU');
                      setScreen('UI13_SHOP');
                    }}
                    className="game-btn-wood flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl p-2 text-center cursor-pointer"
                  >
                    <HomeIcon name="cua-hang" className="h-6 w-6" />
                    <span className="text-xs font-bold text-[#f4ede2]">Cửa Hàng</span>
                    <span className="text-[10px] text-[#cbbda6] truncate max-w-full">
                      Pháp khí
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startLevelFlow('BOSS_01')}
                    className="game-btn-wood flex min-h-[68px] flex-col items-center justify-center gap-1 rounded-xl p-2 text-center cursor-pointer"
                  >
                    <DuoIcon name="boss" className="h-6 w-6" />
                    <span className="text-xs font-bold text-[#f4ede2]">Đấu Boss</span>
                    <span className="text-[10px] text-[#cbbda6] truncate max-w-full">
                      Xương Cuồng
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <PWAInstallButton />
                  <button
                    type="button"
                    onClick={() => setShowTutorialCodex(true)}
                    className="flex min-h-[44px] items-center gap-1.5 px-2.5 text-xs font-semibold text-[#38d9c0] hover:text-[#8cf5e3] transition-colors cursor-pointer"
                  >
                    <DuoIcon name="huong-dan" className="h-4 w-4" />
                    Hướng dẫn
                  </button>
                  <button
                    type="button"
                    onClick={handleResetSave}
                    className="flex min-h-[44px] items-center gap-1 px-2 text-xs text-[#cbbda6] hover:text-[#f87171] transition-colors cursor-pointer"
                  >
                    <DuoIcon name="dat-lai" className="h-4 w-4" />
                    Đặt lại
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* UI03 WORLD MAP (Interactive Map Nodes over Illustrated Dong Son Map) */}
          {screen === 'UI03_WORLD_MAP' && (
            <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#120e0b] p-4">
              <img
                src={WORLD_MAP_IMG}
                alt="Bản đồ vùng đất tổ Đông Sơn"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0a08]/85 via-transparent to-[#0d0a08]/95" />

              {/* Top Map HUD */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setScreen('UI02_MAIN_MENU')}
                  className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
                >
                  <DuoIcon name="quay-lai" className="h-4 w-4" />
                  Sảnh chính
                </button>
                <div className="game-panel flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1 font-mono text-xs font-bold text-[#f3cf7a] tabular-nums">
                  {linhDongIconSrc ? (
                    <img
                      src={linhDongIconSrc}
                      alt="Linh Đồng"
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                  ) : (
                    <Coins className="h-3.5 w-3.5 text-[#f5b942]" />
                  )}
                  {saveState.coins.toLocaleString('vi-VN')}
                </div>
              </div>

              {/* Interactive Map Nodes Area */}
              <div className="relative z-10 flex-1">
                {/* Node 2: BOSS_01 Upper Haunted Banyan Forest */}
                <button
                  type="button"
                  onClick={() => setMapFocusId('BOSS_01')}
                  className="group absolute top-[18%] left-[74%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 shadow-[0_0_24px_rgba(239,68,68,0.6)] transition-transform ${
                      mapFocusId === 'BOSS_01'
                        ? 'scale-110 border-[#fca5a5] bg-[#8f1d18]'
                        : 'border-[#ef4444]/80 bg-[#3a1210]/95 group-hover:scale-105'
                    }`}
                  >
                    <DuoIcon name="boss" className="h-7 w-7" />
                  </div>
                  <div className="mt-1.5 rounded-lg bg-[#120d0a]/90 border border-[#ef4444]/50 px-2.5 py-1 text-center shadow-lg">
                    <span className="block text-[11px] font-bold text-[#fca5a5] whitespace-nowrap">
                      Cổ Thụ Xương Cuồng
                    </span>
                    <div className="mt-0.5 flex items-center justify-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= (saveState.levelStars['BOSS_01'] ?? 0)
                              ? 'fill-[#fbbf24] text-[#fbbf24]'
                              : 'text-[#5b483d]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>

                {/* Node 1: DS_01 Lower Village */}
                <button
                  type="button"
                  onClick={() => setMapFocusId('DS_01')}
                  className="group absolute bottom-[10%] left-[50%] -translate-x-1/2 flex flex-col items-center cursor-pointer"
                >
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 transition-transform ${
                      isDs01Restored
                        ? 'border-[#38d9c0] bg-[#0f4c43] shadow-[0_0_26px_rgba(56,217,192,0.65)]'
                        : 'border-[#f0c975] bg-[#4a3210] shadow-[0_0_24px_rgba(240,201,117,0.55)]'
                    } ${mapFocusId === 'DS_01' ? 'scale-110 ring-2 ring-[#faf0dc]/70' : 'group-hover:scale-105'}`}
                  >
                    <HomeIcon name="hanh-trinh" className="h-7 w-7" />
                  </div>
                  <div className="mt-1.5 rounded-lg bg-[#120d0a]/90 border border-[#d4a24c]/50 px-2.5 py-1 text-center shadow-lg">
                    <span className="block text-[11px] font-bold text-[#faf0dc] whitespace-nowrap">
                      Làng Đông Sơn
                    </span>
                    <div className="mt-0.5 flex items-center justify-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`h-3 w-3 ${
                            s <= (saveState.levelStars['DS_01'] ?? 0)
                              ? 'fill-[#fbbf24] text-[#fbbf24]'
                              : 'text-[#5b483d]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </button>
              </div>

              {/* Bottom Mission Preview Sheet */}
              <div className="relative z-10 game-panel rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#d4a24c]">
                      {mapFocusedLevel.levelType === 'BOSS' ? 'Màn Boss Thử Nghiệm' : 'Chương 1 · Ải Thường'} · {mapFocusedLevel.expectedDurationLabel}
                    </p>
                    <h2 className="font-display text-2xl font-bold text-[#faf0dc] leading-tight">
                      {mapFocusedLevel.displayName}
                    </h2>
                  </div>
                  <div className="flex items-center gap-0.5 pt-1">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s <= mapFocusedStars
                            ? 'fill-[#fbbf24] text-[#fbbf24]'
                            : 'text-[#4a3e30]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#cbbda6]">
                  {mapFocusedLevel.levelId === 'DS_01'
                    ? isDs01Restored
                      ? 'Long Mạch đã thông suốt: giảm 10% tốc độ quái do Boss triệu hồi.'
                      : 'Đánh bại 42 đợt tà linh để mở nghi thức Nối Mạch khôi phục Đông Sơn.'
                    : isDs01Restored
                    ? 'Đang hưởng lợi thế Long Mạch Đông Sơn (-10% tốc độ quái triệu hồi).'
                    : 'Mẹo: Khôi phục Long Mạch Làng Đông Sơn trước để làm suy yếu quái Boss triệu hồi.'}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startLevelFlow(mapFocusedLevel.levelId)}
                    className={`flex-1 min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-extrabold cursor-pointer ${
                      mapFocusedLevel.levelType === 'BOSS'
                        ? 'game-btn-crimson'
                        : 'game-btn-gold'
                    }`}
                  >
                    {mapFocusedLevel.levelType === 'BOSS' ? 'Khiêu Chiến Boss' : 'Vào Trận Ngay'}
                  </button>

                  {mapFocusedLevel.levelId === 'DS_01' && mapFocusedCompleted && (
                    <button
                      type="button"
                      onClick={() => setScreen('UI12_PUZZLE')}
                      className="game-btn-jade min-h-[46px] rounded-xl px-3.5 py-2.5 text-xs font-extrabold cursor-pointer"
                    >
                      {isDs01Restored ? 'Xem Mạch' : 'Nối Mạch'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setScreen('UI04_LEVEL_SELECT')}
                    className="game-btn-wood flex min-h-[46px] min-w-[46px] items-center justify-center rounded-xl px-3 py-2.5 cursor-pointer"
                    aria-label="Danh sách các ải"
                    title="Danh sách các ải"
                  >
                    <DuoIcon name="dia-diem" className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* UI04 LEVEL SELECTION */}
          {screen === 'UI04_LEVEL_SELECT' && (
            <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#1a140f] to-[#110d0a] p-5">
              <div className="flex items-center justify-between border-b border-[#d4a24c]/25 pb-3">
                <button
                  type="button"
                  onClick={() => setScreen('UI03_WORLD_MAP')}
                  className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
                >
                  <DuoIcon name="quay-lai" className="h-4 w-4" />
                  Bản đồ
                </button>
                <div className="flex items-center gap-1.5 font-mono text-sm font-bold text-[#f3cf7a] tabular-nums">
                  {linhDongIconSrc ? (
                    <img
                      src={linhDongIconSrc}
                      alt="Linh Đồng"
                      referrerPolicy="no-referrer"
                      className="h-5 w-5 shrink-0 object-contain"
                    />
                  ) : (
                    <Coins className="h-4 w-4 text-[#f5b942]" />
                  )}
                  {saveState.coins.toLocaleString('vi-VN')}
                </div>
              </div>

              <div className="no-scrollbar mt-4 flex-1 space-y-3.5 overflow-y-auto">
                <div>
                  <p className="text-xs font-medium text-[#d4a24c]">Chiến Dịch Đông Sơn</p>
                  <h2 className="font-display text-3xl font-bold text-[#faf0dc]">
                    Chọn Ải Chiến Đấu
                  </h2>
                </div>

                {LEVELS.map((lvl) => {
                  const stars = saveState.levelStars[lvl.levelId] ?? 0;
                  const bestScore = saveState.highScores[lvl.levelId] ?? 0;
                  const completed = saveState.completedLevels.includes(lvl.levelId);
                  const isBoss = lvl.levelType === 'BOSS';

                  return (
                    <div
                      key={lvl.levelId}
                      className="game-panel overflow-hidden rounded-2xl"
                    >
                      {/* Illustrated Header Strip */}
                      <div className="relative h-28 w-full overflow-hidden bg-[#1a130e]">
                        <img
                          src={isBoss ? BOSS_SPLASH_IMG : BATTLE_BANNER_IMG}
                          alt={lvl.displayName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#16110d] via-[#16110d]/35 to-transparent" />
                        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1 text-[11px] font-semibold text-[#f3cf7a]">
                              <DuoIcon name={isBoss ? 'boss' : 'dia-diem'} className="h-3.5 w-3.5" />
                              <span>
                                {isBoss ? 'Boss Thử Nghiệm' : 'Màn Thường'} · {lvl.expectedDurationLabel}
                              </span>
                            </div>
                            <h3 className="font-display text-2xl font-bold text-[#faf0dc] leading-tight">
                              {lvl.displayName}
                            </h3>
                          </div>
                          <div className="flex items-center gap-0.5 rounded-lg bg-[#0d0a08]/75 px-2 py-1">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-4 w-4 ${
                                  s <= stars
                                    ? 'fill-[#fbbf24] text-[#fbbf24]'
                                    : 'text-[#554737]'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 space-y-3">
                        <div className="flex items-center justify-between text-xs text-[#cbbda6] tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            {linhDongIconSrc && (
                              <img
                                src={linhDongIconSrc}
                                alt="Linh Đồng"
                                referrerPolicy="no-referrer"
                                className="h-4 w-4 shrink-0 object-contain"
                              />
                            )}
                            Thưởng lần đầu: +{lvl.victoryCoinReward} Linh Đồng
                          </span>
                          <span>
                            {completed
                              ? `Kỷ lục: ${bestScore.toLocaleString('vi-VN')} đ`
                              : 'Chưa hoàn thành'}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {lvl.restorationPuzzleId && completed && (
                            <button
                              type="button"
                              onClick={() => setScreen('UI12_PUZZLE')}
                              className="game-btn-jade min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer"
                            >
                              {isDs01Restored ? 'Xem Nối Mạch' : 'Khôi phục'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => startLevelFlow(lvl.levelId)}
                            className={`flex-1 min-h-[44px] rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer ${
                              isBoss ? 'game-btn-crimson' : 'game-btn-gold'
                            }`}
                          >
                            {isBoss ? 'Khiêu Chiến Boss' : 'Vào Trận'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* UI14 BOSS INTRODUCTION */}
          {screen === 'UI14_BOSS_INTRO' && selectedLevel.bossConfig && (
            <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#140d0c]">
              <div className="relative h-[46%] w-full overflow-hidden bg-[#1f100e]">
                <img
                  src={BOSS_SPLASH_IMG}
                  alt={selectedLevel.bossConfig.displayName}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0d0807]/75 via-transparent to-[#140d0c]" />

                <button
                  type="button"
                  onClick={() => setScreen('UI04_LEVEL_SELECT')}
                  className="game-btn-wood absolute top-4 left-4 flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
                >
                  <DuoIcon name="quay-lai" className="h-4 w-4" />
                  Quay lại
                </button>

                <div className="absolute inset-x-5 bottom-3">
                  <p className="text-xs font-bold tracking-wider text-[#f87171]">
                    Thủ Lĩnh Rừng Thẳm · 2 Giai Đoạn
                  </p>
                  <h2 className="font-display text-4xl font-bold text-[#faf0dc] drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)]">
                    {selectedLevel.bossConfig.displayName}
                  </h2>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-5 pt-2">
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#d9cbb8]">
                    {selectedLevel.bossConfig.description}
                  </p>

                  <div className="game-panel rounded-xl p-3.5 space-y-2 text-xs text-[#cbbda6]">
                    <div className="flex justify-between">
                      <span>Chuỗi ấn Giai đoạn 1 / 2</span>
                      <span className="font-mono font-bold text-[#f4ede2]">6 / 8 ký tự</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Ngắt đòn khi Cảnh báo</span>
                      <span className="font-mono font-bold text-[#f4ede2]">2 ký tự liên tiếp</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Hồi sinh (Hồi Mạch Ngọc)</span>
                      <span className="font-bold text-[#f87171]">Không khả dụng</span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#ef4444]/55 bg-[#2a0f0e]/85 p-3 text-xs leading-relaxed text-[#fecaca]">
                    <div className="flex items-center gap-1.5 font-extrabold text-[#fca5a5] mb-1">
                      <DuoIcon name="thong-tin" className="h-4 w-4" />
                      <span>Lưu ý trước khi chiến đấu</span>
                    </div>
                    <p>
                      Hồi Mạch Ngọc không có hiệu lực khi đối đầu với Đại yêu. Nếu Linh Lực cạn kiệt, trận chiến sẽ kết thúc. Hãy khôi phục các điểm Long Mạch để nhận thêm lợi thế trước trận chiến.
                    </p>
                  </div>

                  <div
                    className={`rounded-xl border p-3 text-xs ${
                      isDs01Restored
                        ? 'border-[#38d9c0]/45 bg-[#102622] text-[#d6f5ef]'
                        : 'border-[#4a3e30] bg-[#1a1411] text-[#a79782]'
                    }`}
                  >
                    {isDs01Restored
                      ? `Lợi thế Long Mạch Đông Sơn đang kích hoạt: ${CONSTANTS.restorationBossBuffs.DS_01.label}.`
                      : 'Chưa khôi phục Long Mạch Làng Đông Sơn (chưa có lợi thế giảm tốc độ quái triệu hồi).'}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setScreen('UI05_EQUIPMENT')}
                  className="game-btn-crimson w-full min-h-[52px] rounded-2xl px-5 py-3 text-base font-extrabold cursor-pointer"
                >
                  Chuẩn Bị Pháp Khí
                </button>
              </div>
            </div>
          )}

          {/* UI05 EQUIPMENT SETUP */}
          {screen === 'UI05_EQUIPMENT' && (
            <div className="flex h-full flex-col justify-between bg-gradient-to-b from-[#1a140f] to-[#110d0a] p-5">
              <div className="flex items-center justify-between border-b border-[#d4a24c]/25 pb-3">
                <button
                  type="button"
                  onClick={() => setScreen('UI04_LEVEL_SELECT')}
                  className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
                >
                  <DuoIcon name="quay-lai" className="h-4 w-4" />
                  Đổi ải
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShopReturnScreen('UI05_EQUIPMENT');
                    setScreen('UI13_SHOP');
                  }}
                  className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f3cf7a] cursor-pointer"
                >
                  <DuoIcon name="cua-hang" className="h-4 w-4" />
                  Cửa hàng ({saveState.coins.toLocaleString('vi-VN')})
                </button>
              </div>

              <div className="no-scrollbar my-3 flex-1 space-y-3.5 overflow-y-auto">
                <div>
                  <p className="text-xs font-semibold text-[#d4a24c]">
                    Chuẩn Bị Ra Trận · {selectedLevel.displayName}
                  </p>
                  <h2 className="mt-0.5 font-display text-3xl font-bold text-[#faf0dc]">
                    Trang Bị Pháp Khí
                  </h2>
                </div>

                <div className="space-y-2.5">
                  {Array.from(ITEM_MAP.values())
                    .filter((it) => it.itemType === 'COMBAT_SUPPORT')
                    .map((item) => {
                      const owned = saveState.ownedItems.includes(item.itemId);
                      const equipped = saveState.equippedSupportItem === item.itemId;
                      const customThumb = resolveImageSrc(`item_${item.itemId}` as ImageSlotKey);
                      return (
                        <button
                          key={item.itemId}
                          type="button"
                          disabled={!owned}
                          onClick={() => handleEquipItem(item.itemId)}
                          className={`w-full rounded-2xl border p-3.5 text-left transition-all ${
                            equipped
                              ? 'border-[#f0c975] bg-gradient-to-r from-[#2c2111] to-[#1e170e] shadow-[0_0_20px_rgba(240,201,117,0.18)]'
                              : owned
                              ? 'border-[#3d3124] bg-[#1a1511] hover:border-[#d4a24c]/60 cursor-pointer'
                              : 'border-[#2c251d] bg-[#15120f] opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${
                                  equipped
                                    ? 'border-[#f0c975] bg-[#161008]'
                                    : 'border-[#3e3326] bg-[#120f0c]'
                                }`}
                              >
                                {customThumb ? (
                                  <img
                                    src={customThumb}
                                    alt={item.displayName}
                                    referrerPolicy="no-referrer"
                                    className="h-10 w-10 rounded-lg object-contain"
                                  />
                                ) : (
                                  <DuoIcon name="vat-pham" className="h-6 w-6" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <span className="block text-sm font-bold text-[#faf0dc] truncate">
                                  {item.displayName}
                                </span>
                                <span className="block text-[11px] text-[#d4a24c]">
                                  {item.categoryLabel} · Hồi {item.cooldown}s
                                </span>
                              </div>
                            </div>
                            <span
                              className={`text-xs font-bold shrink-0 ${
                                equipped ? 'text-[#38d9c0]' : 'text-[#f3cf7a]'
                              }`}
                            >
                              {equipped
                                ? 'Đang chọn'
                                : owned
                                ? 'Trang bị'
                                : `${item.purchasePrice.toLocaleString('vi-VN')} đ`}
                            </span>
                          </div>
                          <p className="mt-2 text-xs text-[#cbbda6] leading-relaxed">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                </div>

                {/* Revival Item Slot / TUT13 Boss No-Revive Notice */}
                {selectedLevel.allowRevive ? (
                  <div className="flex items-start gap-3 rounded-2xl border border-[#38d9c0]/35 bg-[#10211e] p-3.5">
                    {reviveIconSrc && (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#38d9c0]/35 bg-[#0b1715]">
                        <img
                          src={reviveIconSrc}
                          alt="Hồi Mạch Ngọc"
                          referrerPolicy="no-referrer"
                          className="h-9 w-9 object-contain"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#38d9c0]">
                          Ô Hồi Sinh: Hồi Mạch Ngọc
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#faf0dc]">
                          Đang có {saveState.consumableInventory.IT04 ?? 0}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#b5d6d0]">
                        Tự động gợi ý hồi 40% Linh Lực khi Trống Đồng chạm mức 0 ở màn thường.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#ef4444]/55 bg-[#2a0f0e]/85 p-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-extrabold text-[#fca5a5]">
                        <DuoIcon name="thong-tin" className="h-4 w-4" />
                        Cảnh báo màn Boss
                      </span>
                      <span className="font-mono font-bold text-[#f87171]">
                        Không thể hồi sinh
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#fecaca]">
                      Hồi Mạch Ngọc không có hiệu lực khi đối đầu với Đại yêu. Nếu Linh Lực cạn kiệt, trận chiến sẽ kết thúc.
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={launchBattle}
                className={`w-full min-h-[54px] flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-base font-extrabold cursor-pointer ${
                  selectedLevel.levelType === 'BOSS'
                    ? 'game-btn-crimson'
                    : 'game-btn-gold'
                }`}
              >
                <DuoIcon name="chien-dau" className="h-5 w-5" />
                Xuất Kích Chiến Đấu
              </button>
            </div>
          )}

          {/* UI06 GAMEPLAY (+ UI09 VICTORY OVERLAY) */}
          {screen === 'UI06_GAMEPLAY' &&
            (victorySummary ? (
              <VictoryModal
                summary={victorySummary}
                onContinueToRestoration={() =>
                  setScreen('UI11_RESTORATION_CHOICE')
                }
                onReplay={launchBattle}
                onBackToMap={() => setScreen('UI04_LEVEL_SELECT')}
              />
            ) : (
              <BattleArena
                key={`${selectedLevel.levelId}-${battleKey}`}
                level={selectedLevel}
                saveState={saveState}
                onConsumeReviveItem={handleConsumeReviveItem}
                onCompleteTutorial={handleCompleteTutorial}
                onResetTutorials={handleResetTutorials}
                onVictory={handleBattleVictory}
                onExitToMenu={() => setScreen('UI04_LEVEL_SELECT')}
                onOpenShop={() => {
                  setShopReturnScreen('UI04_LEVEL_SELECT');
                  setScreen('UI13_SHOP');
                }}
                onRestartLevel={launchBattle}
              />
            ))}

          {/* UI11 RESTORATION SELECTION */}
          {screen === 'UI11_RESTORATION_CHOICE' && (
            <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0e201d] via-[#121614] to-[#0f0c0a] p-6 text-center">
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#38d9c0]">
                  Sau Chiến Thắng · Làng Đông Sơn
                </p>
                <h2 className="mt-1 font-display text-4xl font-bold text-[#faf0dc]">
                  Khôi Phục Long Mạch?
                </h2>
              </div>

              <div className="game-panel my-auto rounded-2xl p-6 space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#38d9c0]/45 bg-[#102925] shadow-[0_0_28px_rgba(56,217,192,0.28)]">
                  <DuoIcon name="long-mach" className="h-9 w-9" />
                </div>
                <p className="text-sm leading-relaxed text-[#d6f5ef]">
                  Hoàn thành nghi thức Nối Mạch 3×3 để phục hồi dòng linh khí Đông Sơn, nhận thêm 30 Linh Đồng (lần đầu), lưu Checkpoint và giảm 10% tốc độ quái do Boss Xương Cuồng triệu hồi.
                </p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setScreen('UI12_PUZZLE')}
                  className="game-btn-jade w-full min-h-[52px] rounded-2xl px-5 py-3 text-base font-extrabold cursor-pointer"
                >
                  Chơi Nối Mạch Ngay
                </button>
                <button
                  type="button"
                  onClick={() => setScreen('UI04_LEVEL_SELECT')}
                  className="game-btn-wood w-full min-h-[46px] rounded-xl px-5 py-2.5 text-sm font-semibold text-[#cbbda6] cursor-pointer"
                >
                  Bỏ qua, về chọn ải
                </button>
              </div>

              {!saveState.completedTutorials.includes('TUT10') && TUTORIAL_MAP.get('TUT10') && (
                <TutorialOverlay
                  tutorial={TUTORIAL_MAP.get('TUT10')!}
                  onConfirm={() => handleCompleteTutorial('TUT10')}
                />
              )}
            </div>
          )}

          {/* UI12 NỐI MẠCH PUZZLE */}
          {screen === 'UI12_PUZZLE' && (
            <div className="relative h-full w-full">
              <PuzzleScreen
                puzzle={PUZZLE_MAP.get('PUZ_DS_01')!}
                alreadyRestored={isDs01Restored}
                onComplete={handlePuzzleComplete}
                onSkip={() => setScreen('UI04_LEVEL_SELECT')}
              />
              {!saveState.completedTutorials.includes('TUT10') && TUTORIAL_MAP.get('TUT10') && (
                <TutorialOverlay
                  tutorial={TUTORIAL_MAP.get('TUT10')!}
                  onConfirm={() => handleCompleteTutorial('TUT10')}
                />
              )}
            </div>
          )}

          {/* UI13 SHOP */}
          {screen === 'UI13_SHOP' && (
            <ShopScreen
              saveState={saveState}
              showFirstVisitTutorial={!saveState.completedTutorials.includes('TUT11')}
              onDismissTutorial={() => handleCompleteTutorial('TUT11')}
              onBuyItem={handleBuyItem}
              onEquipItem={handleEquipItem}
              onBack={() => setScreen(shopReturnScreen)}
            />
          )}

          {/* Global Tutorial Codex Modal */}
          {showTutorialCodex && (
            <TutorialCodexModal
              completedTutorials={saveState.completedTutorials}
              onClose={() => setShowTutorialCodex(false)}
              onResetTutorials={handleResetTutorials}
            />
          )}
        </main>

        {/* Right Desktop Panel: Player Progress & Rules */}
        <aside className="hidden lg:flex w-80 shrink-0 flex-col gap-5 rounded-2xl game-panel p-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <img
                  src={PLAYER_AVATARS[avatarGender]}
                  alt="Chân dung Lam"
                  draggable={false}
                  className="h-11 w-11 shrink-0 rounded-xl border border-[#e2b25c]/65 object-cover"
                />
                <div>
                  <p className="text-xs font-medium text-[#d4a24c] flex items-center gap-1">
                    <HomeIcon name="nhan-vat" className="h-3.5 w-3.5" />
                    Hồ Sơ Hộ Mạch
                  </p>
                  <p className="text-sm font-bold text-[#faf0dc]">Lam</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleAvatarGender}
                className="game-btn-wood flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold text-[#f3cf7a] cursor-pointer"
              >
                <DuoIcon name={avatarGender === 'female' ? 'nu' : 'nam'} className="h-3.5 w-3.5" />
                {avatarGender === 'female' ? 'Nữ' : 'Nam'}
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm text-[#cbbda6]">Ngân khố</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xl font-bold text-[#e2b25c] tabular-nums">
                {linhDongIconSrc && (
                  <img
                    src={linhDongIconSrc}
                    alt="Linh Đồng"
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 shrink-0 object-contain"
                  />
                )}
                {saveState.coins.toLocaleString('vi-VN')} Linh Đồng
              </span>
            </div>
          </div>

          <div className="border-t border-[#32291f] pt-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#cbbda6]">Pháp khí trang bị</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#f4ede2]">
                {equippedIconSrc && (
                  <img
                    src={equippedIconSrc}
                    alt={equippedItem.displayName}
                    referrerPolicy="no-referrer"
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                )}
                {equippedItem.displayName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#cbbda6]">Hồi Mạch Ngọc</span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[#38d9c0] tabular-nums">
                {reviveIconSrc && (
                  <img
                    src={reviveIconSrc}
                    alt="Hồi Mạch Ngọc"
                    referrerPolicy="no-referrer"
                    className="h-4 w-4 shrink-0 object-contain"
                  />
                )}
                {saveState.consumableInventory.IT04 ?? 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#cbbda6]">Long Mạch Đông Sơn</span>
              <span
                className={
                  isDs01Restored ? 'text-[#38d9c0] font-semibold' : 'text-[#9c8e7a]'
                }
              >
                {isDs01Restored ? 'Đã khôi phục' : 'Chưa khôi phục'}
              </span>
            </div>
          </div>

          <div className="border-t border-[#32291f] pt-4 space-y-2">
            <h3 className="text-xs font-semibold text-[#d4a24c] flex items-center gap-1.5">
              <DuoIcon name="huong-dan" className="h-4 w-4" />
              Quy Tắc Chiến Đấu Cốt Lõi
            </h3>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#cbbda6]">
              <li>· Quái không có thanh máu; vẽ đúng để xóa ký tự trên mọi quái đang mang nó.</li>
              <li>· Tiêu diệt 2–5+ quái trong một nét vẽ để nhận Multi Kill và thưởng Linh Đồng.</li>
              <li>· Mỗi lần vẽ trúng tích +10 Tụ Khí (hồi 0.8s). Đủ 100 Tụ Khí nhấn kích hoạt Pháp Khí.</li>
              <li>· Boss Xương Cuồng giải theo đúng thứ tự chuỗi; giải 2 ký tự khi Boss cảnh báo để ngắt đòn.</li>
            </ul>
          </div>
        </aside>
      </div>
      <OfflineIndicator />
    </div>
  );
}

// Interactive practice pad on desktop sidebar so players can test drawing SYM_01..SYM_12
function SymbolPracticePad() {
  const [strokes, setStrokes] = useState<Point2D[][]>([]);
  const [current, setCurrent] = useState<Point2D[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<string>('Thử vẽ một ấn chú vào ô dưới');

  const getPt = (e: React.PointerEvent<SVGSVGElement>): Point2D => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 220,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 160,
    };
  };

  const evaluate = (allStrokes: Point2D[][]) => {
    const scaled = allStrokes.map((s) => s.map((p) => ({ x: p.x * 4, y: p.y * 4 })));
    const res = recognizeGesture(scaled);
    if (res.isValid && res.symbolId) {
      const sym = getEffectiveSymbol(res.symbolId);
      setFeedback(
        `Nhận diện: ${sym?.displayName} (${Math.round(res.score * 100)}%)`
      );
    } else {
      setFeedback('Chưa khớp ấn chú nào — thử nét dứt khoát hơn');
    }
  };

  return (
    <div className="border-t border-[#32291f] pt-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-[#e2b25c]">
          Bảng Luyện Nét Vẽ
        </span>
        <button
          type="button"
          onClick={() => {
            setStrokes([]);
            setCurrent([]);
            setFeedback('Đã xóa nét vẽ');
          }}
          className="text-[11px] text-[#9c8e7a] hover:text-[#f4ede2] cursor-pointer"
        >
          Xóa
        </button>
      </div>
      <svg
        viewBox="0 0 220 160"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrawing(true);
          const pt = getPt(e);
          setCurrent([pt]);
        }}
        onPointerMove={(e) => {
          if (!drawing) return;
          setCurrent((prev) => [...prev, getPt(e)]);
        }}
        onPointerUp={(e) => {
          if (!drawing) return;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
          setDrawing(false);
          const nextStrokes = current.length >= 2 ? [...strokes, current] : strokes;
          setCurrent([]);
          if (nextStrokes.length >= 2) {
            evaluate(nextStrokes);
            setStrokes([]);
          } else if (nextStrokes.length === 1) {
            const scaled = nextStrokes.map((s) => s.map((p) => ({ x: p.x * 4, y: p.y * 4 })));
            const quick = recognizeGesture(scaled);
            if (quick.isValid) {
              evaluate(nextStrokes);
              setStrokes([]);
            } else {
              setStrokes(nextStrokes);
              setFeedback('Chờ nét thứ 2...');
              setTimeout(() => {
                setStrokes((cur) => {
                  if (cur.length === 1) {
                    evaluate(cur);
                    return [];
                  }
                  return cur;
                });
              }, 350);
            }
          }
        }}
        className="w-full h-36 rounded-xl border border-[#3a3024] bg-[#120f0c] touch-none cursor-crosshair"
      >
        {[...strokes, current].map((stroke, idx) => {
          if (stroke.length < 2) return null;
          const d = stroke
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
            .join(' ');
          return (
            <path
              key={idx}
              d={d}
              fill="none"
              stroke="#e2b25c"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
      <p className="mt-1.5 text-[11px] text-[#cbbda6]">{feedback}</p>
    </div>
  );
}
