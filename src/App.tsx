import { useEffect, useRef, useState } from 'react';
import { Coins, Plus, Star } from 'lucide-react';
import battleBannerFallbackImg from './assets/images/homach_battle_bg_1797347710567.jpg';
import bossSplashImg from './assets/images/homach_boss_card_1797347710881.jpg';
import menuBackdropImg from './assets/images/homach_menu_backdrop_1797347708111.jpg';
import worldMapFallbackImg from './assets/images/homach_world_map_1797347709912.jpg';
import { BattleArena } from './components/BattleArena';
import { DemoEndScreen } from './components/DemoEndScreen';
import { EquipmentScreen } from './components/EquipmentScreen';
import { DuoIcon, HomeIcon, PLAYER_AVATARS } from './components/GameIcon';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { PuzzleScreen } from './components/PuzzleScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { ShopScreen } from './components/ShopScreen';
import { TutorialCodexModal } from './components/TutorialCodexModal';
import { TutorialOverlay } from './components/TutorialOverlay';
import { VictoryModal } from './components/VictoryModal';
import { TUTORIAL_MAP } from './data/tutorials';
import {
  initAssetStore,
  resolveImageSrc,
  resolvePublicUrl,
  subscribeAssets,
  type ImageSlotKey,
} from './services/assetStore';
import { audioManager } from './services/audioManager';
import { preloadBossAssets } from './services/bossAnimator';
import {
  CONSTANTS,
  ITEM_MAP,
  LEVELS,
  LEVEL_MAP,
  PUZZLE_MAP,
} from './services/dataRegistry';
import { preloadEnemySheets } from './services/enemyAnimator';
import { preloadLamSheets } from './services/lamAnimator';
import { preloadRuneEffectKit } from './services/runeEffectKit';
import {
  loadSaveState,
  persistSaveState,
  resetSaveState,
} from './services/saveManager';
import type {
  SaveState,
  ScreenId,
  TutorialId,
  VictorySummary,
} from './types/game';

const HOME_BG_VIDEO = resolvePublicUrl('/assets/final/home-bg.mp4');
const LOGO_IMG = resolvePublicUrl('/assets/final/logo.png');
const WORLD_MAP_IMG = resolvePublicUrl('/assets/final/map-bg.png');
const BATTLE_BANNER_IMG = resolvePublicUrl('/assets/final/combat-bg.png');

export default function App() {
  const [saveState, setSaveState] = useState<SaveState>(() => loadSaveState());
  const [screen, setScreen] = useState<ScreenId>('UI02_MAIN_MENU');
  const [selectedLevelId, setSelectedLevelId] = useState<string>('DS_01');
  const [mapFocusId, setMapFocusId] = useState<'DS_01' | 'BOSS_01'>('DS_01');
  const [shopReturnScreen, setShopReturnScreen] =
    useState<ScreenId>('UI02_MAIN_MENU');
  const [equipReturnScreen, setEquipReturnScreen] =
    useState<ScreenId>('UI04_LEVEL_SELECT');
  const [settingsReturnScreen, setSettingsReturnScreen] =
    useState<ScreenId>('UI02_MAIN_MENU');
  const [battleKey, setBattleKey] = useState(1);
  const [victorySummary, setVictorySummary] = useState<VictorySummary | null>(
    null
  );
  const [showTutorialCodex, setShowTutorialCodex] = useState(false);
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [demoEndFromBoss, setDemoEndFromBoss] = useState(false);
  const [, setAssetTick] = useState(0);
  const [worldMapFailed, setWorldMapFailed] = useState(false);
  const [battleBannerFailed, setBattleBannerFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);

  // Initialize asset store, preload core spritesheets & common SFX at startup
  useEffect(() => {
    void initAssetStore();
    preloadLamSheets();
    preloadEnemySheets();
    preloadRuneEffectKit();
    audioManager.preloadCommonSfx();
    return subscribeAssets(() => setAssetTick((t) => t + 1));
  }, []);

  // Sync background music across non-combat screens (BattleArena handles combat & victory stops BGM)
  useEffect(() => {
    if (
      screen === 'UI01_SPLASH' ||
      screen === 'UI02_MAIN_MENU' ||
      screen === 'UI15_DEMO_END' ||
      screen === 'UI17_SETTINGS'
    ) {
      audioManager.playBgm('main_theme');
    } else if (
      screen === 'UI03_WORLD_MAP' ||
      screen === 'UI04_LEVEL_SELECT' ||
      screen === 'UI05_EQUIPMENT' ||
      screen === 'UI13_SHOP' ||
      screen === 'UI14_BOSS_INTRO' ||
      screen === 'UI11_RESTORATION_CHOICE'
    ) {
      audioManager.playBgm('map_dong_son');
    } else if (screen === 'UI12_PUZZLE') {
      audioManager.playBgm('noi_mach');
    } else if (screen === 'UI06_GAMEPLAY' && victorySummary) {
      audioManager.stopBgm();
    }
  }, [screen, victorySummary]);

  // Ensure background menu video reliably plays on Android WebView / mobile Safari
  useEffect(() => {
    if (screen !== 'UI01_SPLASH' && screen !== 'UI02_MAIN_MENU') return;
    const vid = bgVideoRef.current;
    if (!vid) return;
    vid.muted = true;
    const tryPlay = () => {
      void vid.play().catch(() => {});
    };
    tryPlay();
    const onVisible = () => {
      if (document.visibilityState === 'visible') tryPlay();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [screen]);

  // Preload boss atlas pages once user focuses or enters Boss flow
  useEffect(() => {
    if (
      mapFocusId === 'BOSS_01' ||
      selectedLevelId === 'BOSS_01' ||
      screen === 'UI14_BOSS_INTRO'
    ) {
      void preloadBossAssets();
    }
  }, [mapFocusId, selectedLevelId, screen]);

  // Persist save changes to localStorage
  useEffect(() => {
    persistSaveState(saveState);
  }, [saveState]);

  const selectedLevel = LEVEL_MAP.get(selectedLevelId) ?? LEVELS[0];
  const equippedItem =
    ITEM_MAP.get(saveState.equippedSupportItem) ?? ITEM_MAP.get('IT01')!;
  const isDs01Restored = saveState.restoredLocations.includes('DS_01');
  const avatarGender = saveState.avatarGender === 'female' ? 'female' : 'male';
  const linhDongIconSrc = resolveImageSrc('item_linhDong');
  const reviveIconSrc = resolveImageSrc('item_IT04');
  const equippedIconSrc = resolveImageSrc(`item_${equippedItem.itemId}` as ImageSlotKey);

  const handleToggleAvatarGender = () => {
    audioManager.playUiClick();
    setSaveState((prev) => ({
      ...prev,
      avatarGender: prev.avatarGender === 'female' ? 'male' : 'female',
    }));
  };

  const handleBuyItem = (itemId: string) => {
    const item = ITEM_MAP.get(itemId);
    if (!item) return;
    if (saveState.coins < item.purchasePrice) {
      audioManager.playUiError();
      return;
    }
    if (!item.isConsumable && saveState.ownedItems.includes(itemId)) {
      audioManager.playUiError();
      return;
    }
    audioManager.playUiPurchase();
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
    if (!saveState.ownedItems.includes(itemId)) {
      audioManager.playUiError();
      return;
    }
    audioManager.playUiEquip();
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
    audioManager.playPanelOpen();
    setSelectedLevelId(levelId);
    setVictorySummary(null);
    setEquipReturnScreen('UI04_LEVEL_SELECT');
    if (levelId === 'BOSS_01') {
      setScreen('UI14_BOSS_INTRO');
    } else {
      setScreen('UI05_EQUIPMENT');
    }
  };

  const launchBattle = () => {
    audioManager.playUiClick();
    setVictorySummary(null);
    if (selectedLevel.levelType === 'BOSS') {
      handleCompleteTutorial('TUT13');
    }
    setBattleKey((k) => k + 1);
    setScreen('UI06_GAMEPLAY');
  };

  const handleResetSave = () => {
    audioManager.playUiClick();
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
    <div className="h-[100dvh] w-full overflow-hidden bg-[#090706] text-[#f4ede2] flex items-center justify-center p-0 sm:p-3">
      {/* Mobile-Only Portrait Game Stage */}
      <main className="safe-area-shell relative h-full w-full max-w-[480px] sm:h-[min(96dvh,920px)] sm:w-[min(92vw,430px,52dvh)] overflow-hidden sm:rounded-[28px] border-0 sm:border-2 sm:border-[#d4a24c]/45 bg-[#120e0b] shadow-[0_24px_70px_rgba(0,0,0,0.85)]">
          {/* UI01 / UI02 START SCREEN (Trang chủ theo bố cục Đông Sơn) */}
          {(screen === 'UI01_SPLASH' || screen === 'UI02_MAIN_MENU') && (
            <div className="relative flex h-full flex-col overflow-hidden bg-[#120e0b]">
              {/* Top Dark Bronze Header Bar */}
              <header className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#8b6333]/75 bg-[#2a1c12] px-3 py-2 shadow-[0_4px_14px_rgba(0,0,0,0.65)]">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playPanelOpen();
                    setSettingsReturnScreen('UI02_MAIN_MENU');
                    setScreen('UI17_SETTINGS');
                  }}
                  aria-label="Cài đặt"
                  title="Cài đặt"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#c6954d] bg-gradient-to-b from-[#49301c] to-[#2e1e11] text-[#f3cf7a] shadow-inner transition-transform active:scale-95 cursor-pointer"
                >
                  <DuoIcon name="cai-dat" className="h-5 w-5" />
                </button>

                <div className="flex items-center gap-2">
                  {/* Hồi Mạch Ngọc Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelOpen();
                      setShopReturnScreen('UI02_MAIN_MENU');
                      setScreen('UI13_SHOP');
                    }}
                    aria-label="Hồi Mạch Ngọc - Mở cửa hàng"
                    className="flex min-h-[38px] min-w-[108px] items-center justify-between gap-2 border border-[#a87c41] bg-[#1e140c] px-2.5 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner transition-colors hover:border-[#dcb064] cursor-pointer"
                    style={{
                      clipPath:
                        'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                    }}
                  >
                    <span className="flex items-center gap-1.5 font-mono tabular-nums">
                      {reviveIconSrc && (
                        <img
                          src={reviveIconSrc}
                          alt="Hồi Mạch Ngọc"
                          referrerPolicy="no-referrer"
                          className="h-5 w-5 shrink-0 object-contain"
                        />
                      )}
                      <span>{saveState.consumableInventory.IT04 ?? 0}</span>
                    </span>
                    <span className="flex h-4 w-4 items-center justify-center rotate-45 border border-[#c6954f] bg-[#362313]">
                      <Plus className="h-2.5 w-2.5 -rotate-45 text-[#f3cf7a]" />
                    </span>
                  </button>

                  {/* Linh Đồng Pill */}
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelOpen();
                      setShopReturnScreen('UI02_MAIN_MENU');
                      setScreen('UI13_SHOP');
                    }}
                    aria-label="Linh Đồng - Mở cửa hàng"
                    className="flex min-h-[38px] min-w-[100px] items-center gap-2 border border-[#a87c41] bg-[#1e140c] px-3 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner transition-colors hover:border-[#dcb064] cursor-pointer"
                    style={{
                      clipPath:
                        'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                    }}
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
                    <span className="font-mono tabular-nums">
                      {saveState.coins.toLocaleString('vi-VN')}
                    </span>
                  </button>
                </div>
              </header>

              {/* Main Living Artwork Stage */}
              <div className="relative flex flex-1 flex-col justify-between overflow-hidden">
                <video
                  ref={bgVideoRef}
                  src={HOME_BG_VIDEO}
                  poster={menuBackdropImg}
                  autoPlay
                  loop
                  muted
                  playsInline
                  preload="auto"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0a08]/45 via-transparent to-[#0b0806]/80" />

                {/* Upper-Center Game Logo */}
                <div className="relative z-10 flex flex-col items-center pt-4 sm:pt-6 text-center pointer-events-none">
                  {logoFailed ? (
                    <h1 className="font-display text-5xl font-bold text-[#f6dc9c] drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
                      HỘ MẠCH
                    </h1>
                  ) : (
                    <>
                      <h1 className="sr-only">Hộ Mạch</h1>
                      <img
                        src={LOGO_IMG}
                        alt="Logo Hộ Mạch"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setLogoFailed(true)}
                        className="w-60 sm:w-68 max-h-[27dvh] max-w-[80%] object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.9)]"
                      />
                    </>
                  )}
                </div>

                {/* Middle-Left Vertical Side Navigation Icons */}
                <nav
                  aria-label="Tính năng chính"
                  className="absolute left-2.5 top-[48%] -translate-y-1/2 z-20 flex flex-col gap-3"
                >
                  {[
                    {
                      id: 'nhan-vat',
                      icon: 'nhan-vat' as const,
                      label: 'NHÂN VẬT',
                      onClick: () => {
                        audioManager.playPanelOpen();
                        setShowCharacterModal(true);
                      },
                    },
                    {
                      id: 'cua-hang',
                      icon: 'cua-hang' as const,
                      label: 'CỬA HÀNG',
                      onClick: () => {
                        audioManager.playPanelOpen();
                        setShopReturnScreen('UI02_MAIN_MENU');
                        setScreen('UI13_SHOP');
                      },
                    },
                    {
                      id: 'kho-do',
                      icon: 'kho-do' as const,
                      label: 'KHO ĐỒ',
                      onClick: () => {
                        audioManager.playPanelOpen();
                        setEquipReturnScreen('UI02_MAIN_MENU');
                        setScreen('UI05_EQUIPMENT');
                      },
                    },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      className="group relative flex flex-col items-center cursor-pointer transition-transform active:scale-95"
                    >
                      <div className="flex h-13 w-13 items-center justify-center rounded-xl border-2 border-[#c89a4e] bg-gradient-to-b from-[#3d2918]/92 to-[#20140c]/95 shadow-[0_6px_16px_rgba(0,0,0,0.72)] group-hover:border-[#f0cb7a]">
                        <HomeIcon name={item.icon} className="h-7 w-7" />
                      </div>
                      <span className="-mt-2 rounded-full border border-[#b98b44] bg-[#2a1b10]/95 px-2 py-0.5 text-[9px] font-extrabold tracking-wide text-[#f6e4be] shadow">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </nav>

                {/* Bottom Centered Primary & Secondary Pill Buttons */}
                <div className="relative z-20 mt-auto flex flex-col items-center gap-2.5 px-6 pb-3.5 sm:pb-5">
                  <button
                    type="button"
                    onClick={() => {
                      const nextLevel =
                        saveState.completedLevels.includes('DS_01') &&
                        !saveState.completedLevels.includes('BOSS_01')
                          ? 'BOSS_01'
                          : 'DS_01';
                      startLevelFlow(nextLevel);
                    }}
                    className="relative flex w-full max-w-[270px] min-h-[54px] items-center justify-center gap-2.5 rounded-full border-2 border-[#f0ca75] bg-gradient-to-b from-[#2ba998] via-[#1b7e70] to-[#11544b] px-6 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.78),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span className="h-2.5 w-2.5 rotate-45 border border-[#f5d68a] bg-[#2ea897]" />
                    <DuoIcon name="bat-dau" className="h-5 w-5" />
                    <span className="font-display text-2xl font-bold tracking-wider text-[#fff8e8] drop-shadow-[0_2px_4px_rgba(0,0,0,0.65)]">
                      BẮT ĐẦU
                    </span>
                    <span className="h-2.5 w-2.5 rotate-45 border border-[#f5d68a] bg-[#2ea897]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      setScreen('UI03_WORLD_MAP');
                    }}
                    className="relative flex w-full max-w-[238px] min-h-[46px] items-center justify-center gap-2 rounded-full border-2 border-[#deb05a] bg-gradient-to-b from-[#b97e31] via-[#8c5a1e] to-[#653c0f] px-5 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.74),inset_0_1px_0_rgba(255,240,190,0.24)] transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <span className="h-2 w-2 rotate-45 border border-[#f2cf84] bg-[#a66f28]" />
                    <HomeIcon name="hanh-trinh" className="h-5 w-5" />
                    <span className="font-display text-lg font-bold tracking-wider text-[#fff4d8] drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]">
                      HÀNH TRÌNH
                    </span>
                    <span className="h-2 w-2 rotate-45 border border-[#f2cf84] bg-[#a66f28]" />
                  </button>

                  {/* Discrete Footer Links */}
                  <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-0.5 text-[11px] font-bold text-[#efe0c4]/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.95)]">
                    <PWAInstallButton />
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playPanelOpen();
                        setShowTutorialCodex(true);
                      }}
                      className="flex min-h-[32px] items-center gap-1 px-1.5 hover:text-[#38d9c0] transition-colors cursor-pointer"
                    >
                      <DuoIcon name="huong-dan" className="h-3.5 w-3.5" />
                      <span>Hướng dẫn</span>
                    </button>
                    <span className="text-[#c89a4e]/60">•</span>
                    <button
                      type="button"
                      onClick={() => {
                        audioManager.playPanelOpen();
                        setDemoEndFromBoss(false);
                        setScreen('UI15_DEMO_END');
                      }}
                      className="flex min-h-[32px] items-center gap-1 px-1.5 text-[#f3cf7a] hover:text-[#fde68a] transition-colors cursor-pointer"
                    >
                      <DuoIcon name="thanh-tich" className="h-3.5 w-3.5" />
                      <span>Hết Demo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* UI03 WORLD MAP (Interactive Map Nodes over Illustrated Dong Son Map) */}
          {screen === 'UI03_WORLD_MAP' && (
            <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#120e0b] p-3.5 sm:p-4">
              <img
                src={worldMapFailed ? worldMapFallbackImg : WORLD_MAP_IMG}
                alt="Bản đồ vùng đất tổ Đông Sơn"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => {
                  if (!worldMapFailed) setWorldMapFailed(true);
                }}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0d0a08]/85 via-transparent to-[#0d0a08]/95" />

              {/* Top Map HUD */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playPanelClose();
                    setScreen('UI02_MAIN_MENU');
                  }}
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
                  onClick={() => {
                    audioManager.playUiClick();
                    setMapFocusId('BOSS_01');
                  }}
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
                  onClick={() => {
                    audioManager.playUiClick();
                    setMapFocusId('DS_01');
                  }}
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
                      onClick={() => {
                        audioManager.playUiClick();
                        setScreen('UI12_PUZZLE');
                      }}
                      className="game-btn-jade min-h-[46px] rounded-xl px-3.5 py-2.5 text-xs font-extrabold cursor-pointer"
                    >
                      {isDs01Restored ? 'Xem Mạch' : 'Nối Mạch'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelOpen();
                      setScreen('UI04_LEVEL_SELECT');
                    }}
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
                  onClick={() => {
                    audioManager.playPanelClose();
                    setScreen('UI03_WORLD_MAP');
                  }}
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
                          src={
                            isBoss
                              ? bossSplashImg
                              : battleBannerFailed
                              ? battleBannerFallbackImg
                              : BATTLE_BANNER_IMG
                          }
                          alt={lvl.displayName}
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() => {
                            if (!isBoss && !battleBannerFailed) {
                              setBattleBannerFailed(true);
                            }
                          }}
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
                              onClick={() => {
                                audioManager.playUiClick();
                                setScreen('UI12_PUZZLE');
                              }}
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

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playPanelOpen();
                    setDemoEndFromBoss(false);
                    setScreen('UI15_DEMO_END');
                  }}
                  className="game-btn-wood w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[#f3cf7a] cursor-pointer"
                >
                  <DuoIcon name="thanh-tich" className="h-4 w-4" />
                  Xem Kết Thúc Bản Demo
                </button>
              </div>
            </div>
          )}

          {/* UI14 BOSS INTRODUCTION */}
          {screen === 'UI14_BOSS_INTRO' && selectedLevel.bossConfig && (
            <div className="relative flex h-full flex-col overflow-hidden bg-[#140d0c]">
              <div className="relative h-[30%] min-h-[155px] shrink-0 w-full overflow-hidden bg-[#1f100e]">
                <img
                  src={bossSplashImg}
                  alt={selectedLevel.bossConfig.displayName}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0d0807]/75 via-transparent to-[#140d0c]" />

                <button
                  type="button"
                  onClick={() => {
                    audioManager.playPanelClose();
                    setScreen('UI04_LEVEL_SELECT');
                  }}
                  className="game-btn-wood absolute top-3.5 left-3.5 flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
                >
                  <DuoIcon name="quay-lai" className="h-4 w-4" />
                  Quay lại
                </button>

                <div className="absolute inset-x-4 bottom-2.5">
                  <p className="text-xs font-bold tracking-wider text-[#f87171]">
                    Thủ Lĩnh Rừng Thẳm · 2 Giai Đoạn
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#faf0dc] drop-shadow-[0_3px_14px_rgba(0,0,0,0.9)] leading-tight">
                    {selectedLevel.bossConfig.displayName}
                  </h2>
                </div>
              </div>

              <div className="no-scrollbar flex-1 overflow-y-auto p-4 space-y-2.5">
                <p className="text-xs leading-relaxed text-[#d9cbb8]">
                  {selectedLevel.bossConfig.description}
                </p>

                <div className="game-panel rounded-xl p-3 space-y-1.5 text-xs text-[#cbbda6]">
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

              <div className="shrink-0 border-t border-[#3b221e]/50 bg-[#140d0c]/95 px-4 py-3">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    setScreen('UI05_EQUIPMENT');
                  }}
                  className="game-btn-crimson w-full min-h-[50px] rounded-2xl px-5 py-3 text-base font-extrabold cursor-pointer"
                >
                  Chuẩn Bị Pháp Khí
                </button>
              </div>
            </div>
          )}

          {/* UI05 EQUIPMENT SETUP */}
          {screen === 'UI05_EQUIPMENT' && (
            <EquipmentScreen
              level={selectedLevel}
              saveState={saveState}
              backLabel={
                equipReturnScreen === 'UI02_MAIN_MENU' ? 'Sảnh chính' : 'Đổi ải'
              }
              onBack={() => setScreen(equipReturnScreen)}
              onOpenShop={() => {
                setShopReturnScreen('UI05_EQUIPMENT');
                setScreen('UI13_SHOP');
              }}
              onEquipItem={handleEquipItem}
              onLaunchBattle={launchBattle}
            />
          )}

          {/* UI06 GAMEPLAY (+ UI09 VICTORY OVERLAY) */}
          {screen === 'UI06_GAMEPLAY' &&
            (victorySummary ? (
              <VictoryModal
                summary={victorySummary}
                onContinueToRestoration={() =>
                  setScreen('UI11_RESTORATION_CHOICE')
                }
                onContinueToDemoEnd={() => {
                  setDemoEndFromBoss(true);
                  setVictorySummary(null);
                  setScreen('UI15_DEMO_END');
                }}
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
            <div className="no-scrollbar relative flex h-full flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#0e201d] via-[#121614] to-[#0f0c0a] p-5 sm:p-6 text-center">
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
              onOpenSettings={() => {
                setSettingsReturnScreen('UI13_SHOP');
                setScreen('UI17_SETTINGS');
              }}
              onBack={() => {
                audioManager.playPanelClose();
                setScreen(shopReturnScreen);
              }}
            />
          )}

          {/* UI15 DEMO END */}
          {screen === 'UI15_DEMO_END' && (
            <DemoEndScreen
              saveState={saveState}
              fromBossVictory={demoEndFromBoss}
              onBackToMenu={() => {
                setDemoEndFromBoss(false);
                setScreen('UI02_MAIN_MENU');
              }}
              onBackToMap={() => {
                setDemoEndFromBoss(false);
                setScreen('UI03_WORLD_MAP');
              }}
              onChallengeBoss={() => {
                setDemoEndFromBoss(false);
                startLevelFlow('BOSS_01');
              }}
            />
          )}

          {/* UI17 SETTINGS */}
          {screen === 'UI17_SETTINGS' && (
            <SettingsScreen onBack={() => setScreen(settingsReturnScreen)} />
          )}

          {/* Character Profile Modal (Nhân vật) */}
          {showCharacterModal && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-[#0c0907]/82 backdrop-blur-xs p-5">
              <div className="game-panel w-full max-w-xs rounded-2xl p-5 text-[#f4ede2] space-y-4">
                <div className="flex items-center justify-between border-b border-[#d4a24c]/30 pb-2.5">
                  <div className="flex items-center gap-2">
                    <HomeIcon name="nhan-vat" className="h-6 w-6" />
                    <h2 className="font-display text-2xl font-bold text-[#faf0dc]">
                      Hộ Mạch Sư · Lam
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelClose();
                      setShowCharacterModal(false);
                    }}
                    aria-label="Đóng"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#4a3a27] bg-[#1a130d] text-[#cbbda6] hover:text-[#faf0dc] cursor-pointer"
                  >
                    <DuoIcon name="dong" className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center gap-3.5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-[#e2b25c] bg-[#1b140d] shadow-md">
                    <img
                      src={PLAYER_AVATARS[avatarGender]}
                      alt="Chân dung Lam"
                      draggable={false}
                      className={`h-full w-full object-cover object-top transition-transform duration-200 ${
                        avatarGender === 'female'
                          ? 'origin-[61%_33%] scale-[2.25]'
                          : 'origin-[45%_31%] scale-[2.3]'
                      }`}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs text-[#cbbda6]">
                      Tiến độ: <strong className="text-[#faf0dc]">{saveState.completedLevels.length}/2 ải</strong> ·{' '}
                      <strong className="text-[#38d9c0]">{saveState.restoredLocations.length}/1 Long Mạch</strong>
                    </p>
                    <p className="text-xs text-[#cbbda6] truncate">
                      Pháp khí: <strong className="text-[#f3cf7a]">{equippedItem.displayName}</strong>
                    </p>
                    <button
                      type="button"
                      onClick={handleToggleAvatarGender}
                      className="game-btn-wood inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-3 py-1 text-xs font-bold text-[#f3cf7a] cursor-pointer"
                    >
                      <DuoIcon name={avatarGender === 'female' ? 'nu' : 'nam'} className="h-3.5 w-3.5" />
                      Đổi sang Lam ({avatarGender === 'female' ? 'Nam' : 'Nữ'})
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      audioManager.playPanelOpen();
                      setShowCharacterModal(false);
                      setEquipReturnScreen('UI02_MAIN_MENU');
                      setScreen('UI05_EQUIPMENT');
                    }}
                    className="game-btn-jade min-h-[42px] rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer"
                  >
                    Đổi Pháp Khí
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCharacterModal(false);
                      handleResetSave();
                    }}
                    className="game-btn-wood min-h-[42px] rounded-xl px-3 py-2 text-xs font-semibold text-[#f87171] cursor-pointer"
                  >
                    Đặt Lại Tiến Độ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Global Tutorial Codex Modal */}
          {showTutorialCodex && (
            <TutorialCodexModal
              completedTutorials={saveState.completedTutorials}
              onClose={() => {
                audioManager.playPanelClose();
                setShowTutorialCodex(false);
              }}
              onResetTutorials={handleResetTutorials}
            />
          )}
      </main>
      <OfflineIndicator />
    </div>
  );
}
