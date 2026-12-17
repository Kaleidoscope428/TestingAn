import { useEffect, useState } from 'react';
import { ArrowLeft, Coins, Plus, ShoppingBag, X } from 'lucide-react';
import { TUTORIAL_MAP } from '../data/tutorials';
import { resolveImageSrc, type ImageSlotKey } from '../services/assetStore';
import { audioManager } from '../services/audioManager';
import { ITEMS } from '../services/dataRegistry';
import type { ItemDefinition, SaveState } from '../types/game';
import { DuoIcon, PLAYER_AVATARS } from './GameIcon';
import { TutorialQuickToast } from './TutorialOverlay';

interface ShopScreenProps {
  saveState: SaveState;
  showFirstVisitTutorial?: boolean;
  onDismissTutorial?: () => void;
  onBuyItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  onOpenSettings?: () => void;
  onBack: () => void;
}

type ShopTab = 'ITEMS' | 'COSTUMES';

interface DemoCostume {
  id: string;
  label: string;
  avatar: string;
  price: number;
  filterClass: string;
}

const DEMO_COSTUMES: DemoCostume[] = [
  {
    id: 'cos_default_f',
    label: 'Lam Cổ Trận (Nữ)',
    avatar: PLAYER_AVATARS.female,
    price: 0,
    filterClass: '',
  },
  {
    id: 'cos_default_m',
    label: 'Lam Cổ Trận (Nam)',
    avatar: PLAYER_AVATARS.male,
    price: 1000,
    filterClass: '',
  },
  {
    id: 'cos_gold_f',
    label: 'Lam Kim Sắc (Nữ)',
    avatar: PLAYER_AVATARS.female,
    price: 1000,
    filterClass: 'hue-rotate-[175deg] saturate-125 brightness-105',
  },
  {
    id: 'cos_jade_m',
    label: 'Lam Huyền Vũ (Nam)',
    avatar: PLAYER_AVATARS.male,
    price: 1500,
    filterClass: 'hue-rotate-[240deg] saturate-115 contrast-105',
  },
];

const SHORT_CARD_DESC: Record<string, { line1: string; line2?: string }> = {
  IT01: {
    line1: 'MIỄN THIỆT HẠI 5 GIÂY',
    line2: '3 LẦN/MÀN',
  },
  IT02: {
    line1: 'GIẢM TỐC QUÁI 50%',
    line2: 'TRONG 5 GIÂY',
  },
  IT03: {
    line1: 'TIÊU DIỆT QUÁI THƯỜNG TRÊN SÀN',
    line2: '(KHÔNG TÁC ĐỘNG BOSS)',
  },
  IT04: {
    line1: 'HỒI SINH KHI BỊ ĐÁNH BẠI',
    line2: '(BỊ CẤM CHẾ Ở MÀN BOSS)',
  },
};

const POPUP_NOTE_TEXT: Record<string, string> = {
  IT01: 'HIỆU LỰC VỚI CẢ QUÁI THƯỜNG VÀ ĐÒN BOSS.',
  IT02: 'KHÔNG LÀM CHẬM BOSS.',
  IT03: 'KHÔNG GÂY SÁT THƯƠNG LÊN BOSS.',
  IT04: 'KHÔNG SỬ DỤNG ĐƯỢC Ở MÀN BOSS.',
};

function DefaultItemEmblem({ itemId }: { itemId: string }) {
  switch (itemId) {
    case 'IT01':
      return <DuoIcon name="ho-menh-phu" className="h-14 w-14" />;
    case 'IT02':
      return <DuoIcon name="am-thanh" className="h-14 w-14" />;
    case 'IT03':
      return <DuoIcon name="vat-pham" className="h-14 w-14" />;
    case 'IT04':
      return <DuoIcon name="hoi-sinh" className="h-14 w-14" />;
    default:
      return <DuoIcon name="vat-pham" className="h-14 w-14" />;
  }
}

export function ShopScreen({
  saveState,
  showFirstVisitTutorial = false,
  onDismissTutorial,
  onBuyItem,
  onEquipItem,
  onOpenSettings,
  onBack,
}: ShopScreenProps) {
  const [activeTab, setActiveTab] = useState<ShopTab>('ITEMS');
  const [selectedItem, setSelectedItem] = useState<ItemDefinition | null>(null);
  const [showMocLanGuide, setShowMocLanGuide] = useState(showFirstVisitTutorial);
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  // Purely interactive demo states for Trang Phục tab
  const [demoOwnedCostumes, setDemoOwnedCostumes] = useState<string[]>([
    'cos_default_f',
  ]);
  const [demoEquippedCostume, setDemoEquippedCostume] =
    useState<string>('cos_default_f');

  useEffect(() => {
    if (!showFirstVisitTutorial) return;
    audioManager.playTutorialCue();
    onDismissTutorial?.();
    const timer = setTimeout(() => {
      setShowMocLanGuide(false);
    }, 6500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tut11Text =
    TUTORIAL_MAP.get('TUT11')?.lines[0]?.text ??
    'Hãy sử dụng Linh Đồng thu thập được trong hành trình để sở hữu những pháp khí mới.';
  const linhDongIcon = resolveImageSrc('item_linhDong');
  const reviveIcon = resolveImageSrc('item_IT04');
  const demoItems = ITEMS.filter((it) => it.inDemo);
  const reviveItem = demoItems.find((it) => it.itemId === 'IT04') ?? null;

  const handleCostumeAction = (cos: DemoCostume) => {
    if (demoOwnedCostumes.includes(cos.id)) {
      audioManager.playUiEquip();
      setDemoEquippedCostume(cos.id);
      return;
    }
    audioManager.playUiPurchase();
    setDemoOwnedCostumes((prev) => [...prev, cos.id]);
    setDemoEquippedCostume(cos.id);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#2c1d12] text-[#f4e6c8]">
      {showMocLanGuide && (
        <TutorialQuickToast
          speaker="Mộc Lan"
          text={tut11Text}
          onDismiss={() => setShowMocLanGuide(false)}
        />
      )}

      {/* Top Header & Currencies */}
      <header className="relative z-10 shrink-0 border-b border-[#8b6333]/70 bg-[#271a10] px-3 pt-2.5 pb-2.5 space-y-2 shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
        <div className="relative flex items-center justify-center">
          <button
            type="button"
            onClick={onBack}
            aria-label="Quay lại"
            className="absolute left-0 flex h-9 w-11 items-center justify-center border border-[#c6954e] bg-gradient-to-b from-[#49301b] to-[#2e1e11] text-[#f3d48c] shadow transition-transform active:scale-95 cursor-pointer"
            style={{
              clipPath:
                'polygon(20% 0, 80% 0, 100% 50%, 80% 100%, 20% 100%, 0 50%)',
            }}
          >
            <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
          </button>

          <h1 className="font-display text-2xl font-bold tracking-wider text-[#f4e6c8] uppercase">
            CỬA HÀNG
          </h1>
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          {onOpenSettings ? (
            <button
              type="button"
              onClick={() => {
                audioManager.playPanelOpen();
                onOpenSettings();
              }}
              aria-label="Cài đặt"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#b78846] bg-gradient-to-b from-[#49301c] to-[#2e1e11] text-[#f3cf7a] shadow transition-transform active:scale-95 cursor-pointer"
            >
              <DuoIcon name="cai-dat" className="h-5 w-5" />
            </button>
          ) : (
            <span className="w-9 shrink-0" />
          )}

          <div className="flex items-center gap-2">
            {/* Hồi Mạch Ngọc counter */}
            <button
              type="button"
              onClick={() => {
                if (reviveItem) {
                  audioManager.playUiClick();
                  setActiveTab('ITEMS');
                  setSelectedItem(reviveItem);
                }
              }}
              aria-label="Chi tiết Hồi Mạch Ngọc"
              className="flex min-h-[36px] min-w-[104px] items-center justify-between gap-2 border border-[#a87c41] bg-[#1e140c] px-2.5 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner cursor-pointer"
              style={{
                clipPath:
                  'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
              }}
            >
              <span className="flex items-center gap-1.5 font-mono tabular-nums">
                {reviveIcon && !failedIcons['IT04_hdr'] && (
                  <img
                    src={reviveIcon}
                    alt="Hồi Mạch Ngọc"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedIcons((prev) => ({ ...prev, IT04_hdr: true }))
                    }
                    className="h-5 w-5 shrink-0 object-contain"
                  />
                )}
                <span>{saveState.consumableInventory.IT04 ?? 0}</span>
              </span>
              <span className="flex h-4 w-4 items-center justify-center rotate-45 border border-[#c6954f] bg-[#362313]">
                <Plus className="h-2.5 w-2.5 -rotate-45 text-[#f3cf7a]" />
              </span>
            </button>

            {/* Linh Đồng counter */}
            <div
              className="flex min-h-[36px] min-w-[96px] items-center gap-2 border border-[#a87c41] bg-[#1e140c] px-3 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner"
              style={{
                clipPath:
                  'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
              }}
            >
              {linhDongIcon && !failedIcons['linhDong'] ? (
                <img
                  src={linhDongIcon}
                  alt="Linh Đồng"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIcons((prev) => ({ ...prev, linhDong: true }))
                  }
                  className="h-5 w-5 shrink-0 object-contain"
                />
              ) : (
                <Coins className="h-4 w-4 text-[#f5b942]" />
              )}
              <span className="font-mono tabular-nums">
                {saveState.coins.toLocaleString('vi-VN')}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Segmented Tabs: VẬT PHẨM / TRANG PHỤC */}
      <div className="relative z-10 flex shrink-0 justify-center px-4 pt-3.5 pb-2">
        <div
          className="grid w-full max-w-[300px] grid-cols-2 border border-[#7c5830] bg-[#24170f] p-0.5 shadow-inner"
          style={{
            clipPath:
              'polygon(12px 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 12px 100%, 0 50%)',
          }}
        >
          {(
            [
              { id: 'ITEMS', label: 'VẬT PHẨM' },
              { id: 'COSTUMES', label: 'TRANG PHỤC' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setActiveTab(tab.id);
                }}
                style={{
                  clipPath:
                    'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                }}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#f7e9c7] to-[#e0c17f] text-[#26170c] shadow'
                    : 'text-[#d2bfa0]/80 hover:text-[#f5e7ca]'
                }`}
              >
                <ShoppingBag
                  className={`h-4 w-4 ${
                    active ? 'text-[#3e2614]' : 'text-[#8e714c]'
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-3.5 pt-2 pb-5">
        {activeTab === 'ITEMS' ? (
          <div className="grid grid-cols-2 gap-3">
            {demoItems.map((item) => {
              const isOwned = saveState.ownedItems.includes(item.itemId);
              const isEquipped = saveState.equippedSupportItem === item.itemId;
              const canAfford = saveState.coins >= item.purchasePrice;
              const customIcon = resolveImageSrc(
                `item_${item.itemId}` as ImageSlotKey
              );
              const shortCopy = SHORT_CARD_DESC[item.itemId];

              return (
                <div
                  key={item.itemId}
                  onClick={() => {
                    audioManager.playPanelOpen();
                    setSelectedItem(item);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      audioManager.playPanelOpen();
                      setSelectedItem(item);
                    }
                  }}
                  className={`relative flex flex-col items-center justify-between overflow-hidden rounded-xl border-2 bg-[#f3e5c6] px-2.5 pt-3 pb-3 text-center text-[#362213] shadow-[0_10px_24px_rgba(0,0,0,0.48)] transition-transform active:scale-[0.98] cursor-pointer ${
                    isEquipped
                      ? 'border-[#e6ba5d] ring-1 ring-[#fff0c4]/50'
                      : 'border-[#c8a567]'
                  }`}
                >
                  {/* Decorative Inner Frame & Corner Accents */}
                  <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#d6ba84]/80" />
                  <span className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute bottom-2 right-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />

                  {/* Faint Cloud Motif Behind Icon */}
                  <div className="pointer-events-none absolute top-11 inset-x-2 h-14 rounded-full bg-[#cbb88b]/25 blur-[2px]" />

                  {/* Item Art */}
                  <div className="relative z-10 flex h-24 w-full items-center justify-center">
                    {customIcon && !failedIcons[item.itemId] ? (
                      <img
                        src={customIcon}
                        alt={item.displayName}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedIcons((prev) => ({
                            ...prev,
                            [item.itemId]: true,
                          }))
                        }
                        className="h-22 w-22 object-contain drop-shadow-[0_6px_12px_rgba(45,28,12,0.28)]"
                      />
                    ) : (
                      <DefaultItemEmblem itemId={item.itemId} />
                    )}
                  </div>

                  {/* Dark Olive Nameplate */}
                  <div
                    className="relative z-10 mt-1 flex w-full items-center justify-center border border-[#cbb06a] bg-[#3f4b2c] px-2 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#f7eed3] shadow"
                    style={{
                      clipPath:
                        'polygon(8px 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0 50%)',
                    }}
                  >
                    <span className="truncate">{item.displayName}</span>
                  </div>

                  {/* Short 2-line Summary */}
                  <div className="relative z-10 my-2 flex min-h-[30px] flex-col items-center justify-center text-[9.5px] font-extrabold uppercase leading-tight text-[#593c23]">
                    <span>{shortCopy?.line1 ?? item.categoryLabel}</span>
                    {shortCopy?.line2 && (
                      <span className="mt-0.5 text-[8.5px] font-bold text-[#755436]">
                        {shortCopy.line2}
                      </span>
                    )}
                  </div>

                  {/* Bottom Action Button */}
                  <div
                    className="relative z-10 w-full"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {item.isConsumable ? (
                      <button
                        type="button"
                        aria-disabled={!canAfford}
                        onClick={() => onBuyItem(item.itemId)}
                        style={{
                          clipPath:
                            'polygon(9px 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0 50%)',
                        }}
                        className={`flex min-h-[36px] w-full items-center justify-center gap-1.5 px-3 py-1 font-mono text-xs font-extrabold text-[#fff6df] shadow transition-opacity ${
                          canAfford
                            ? 'bg-gradient-to-b from-[#ad7a3a] to-[#7a4f1f] hover:brightness-110 cursor-pointer'
                            : 'bg-[#7a644b] opacity-75 cursor-not-allowed'
                        }`}
                      >
                        {linhDongIcon && !failedIcons['linhDong'] ? (
                          <img
                            src={linhDongIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        ) : (
                          <Coins className="h-3.5 w-3.5 text-[#f6dc9c]" />
                        )}
                        <span>{item.purchasePrice}</span>
                      </button>
                    ) : isOwned ? (
                      <button
                        type="button"
                        onClick={() => onEquipItem(item.itemId)}
                        disabled={isEquipped}
                        style={{
                          clipPath:
                            'polygon(9px 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0 50%)',
                        }}
                        className={`flex min-h-[36px] w-full items-center justify-center px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow ${
                          isEquipped
                            ? 'bg-[#6f8252] text-[#f8f3e3] cursor-default'
                            : 'bg-[#4f6438] text-[#fff6df] hover:brightness-110 cursor-pointer'
                        }`}
                      >
                        {isEquipped ? 'ĐANG TRANG BỊ' : 'TRANG BỊ'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-disabled={!canAfford}
                        onClick={() => onBuyItem(item.itemId)}
                        style={{
                          clipPath:
                            'polygon(9px 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0 50%)',
                        }}
                        className={`flex min-h-[36px] w-full items-center justify-center gap-1.5 px-3 py-1 font-mono text-xs font-extrabold text-[#fff6df] shadow transition-opacity ${
                          canAfford
                            ? 'bg-gradient-to-b from-[#ad7a3a] to-[#7a4f1f] hover:brightness-110 cursor-pointer'
                            : 'bg-[#7a644b] opacity-75 cursor-not-allowed'
                        }`}
                      >
                        {linhDongIcon && !failedIcons['linhDong'] ? (
                          <img
                            src={linhDongIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        ) : (
                          <Coins className="h-3.5 w-3.5 text-[#f6dc9c]" />
                        )}
                        <span>{item.purchasePrice}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* TRANG PHỤC (Interactive Demo Placeholder Tab) */
          <div className="grid grid-cols-2 gap-3">
            {DEMO_COSTUMES.map((cos) => {
              const owned = demoOwnedCostumes.includes(cos.id);
              const equipped = demoEquippedCostume === cos.id;

              return (
                <div
                  key={cos.id}
                  onClick={() => handleCostumeAction(cos)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleCostumeAction(cos);
                    }
                  }}
                  className={`relative flex flex-col items-center justify-between overflow-hidden rounded-xl border-2 bg-[#f3e5c6] px-2.5 pt-2.5 pb-3 text-center shadow-[0_10px_24px_rgba(0,0,0,0.48)] transition-transform active:scale-[0.98] cursor-pointer ${
                    equipped
                      ? 'border-[#e6ba5d] ring-1 ring-[#fff0c4]/50'
                      : 'border-[#c8a567]'
                  }`}
                >
                  <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#d6ba84]/80" />
                  <span className="pointer-events-none absolute top-2 left-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute top-2 right-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute bottom-2 left-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />
                  <span className="pointer-events-none absolute bottom-2 right-2 h-1.5 w-1.5 rotate-45 bg-[#caa463]" />

                  {/* Faint halo behind character placeholder */}
                  <div className="pointer-events-none absolute top-5 h-32 w-32 rounded-full border border-[#cbb07a]/45 bg-[#e6d1a4]/45" />

                  {/* Placeholder Portrait from Game's Male/Female Avatars */}
                  <div className="relative z-10 flex h-44 w-full items-end justify-center overflow-hidden">
                    <img
                      src={cos.avatar}
                      alt={cos.label}
                      draggable={false}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-contain object-bottom drop-shadow-[0_6px_12px_rgba(45,28,12,0.22)] select-none ${cos.filterClass}`}
                    />
                  </div>

                  {/* Interactive Demo Pill */}
                  <div
                    style={{
                      clipPath:
                        'polygon(9px 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0 50%)',
                    }}
                    className={`relative z-10 mt-1.5 flex min-h-[36px] w-full items-center justify-center gap-1.5 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow ${
                      equipped
                        ? 'bg-[#6f8252] text-[#f8f3e3]'
                        : owned
                        ? 'bg-[#4f6438] text-[#fff6df]'
                        : 'bg-gradient-to-b from-[#ad7a3a] to-[#7a4f1f] text-[#fff6df]'
                    }`}
                  >
                    {owned ? (
                      <span>{equipped ? 'ĐANG MẶC' : 'ĐÃ SỞ HỮU'}</span>
                    ) : (
                      <>
                        {linhDongIcon && !failedIcons['linhDong'] ? (
                          <img
                            src={linhDongIcon}
                            alt=""
                            aria-hidden="true"
                            className="h-4 w-4 shrink-0 object-contain"
                          />
                        ) : (
                          <Coins className="h-3.5 w-3.5 text-[#f6dc9c]" />
                        )}
                        <span className="font-mono text-xs">{cos.price}</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item Detail Pop-up (Matches popup_chi_ti_t_DYA mockup) */}
      {selectedItem && (
        <div
          onClick={() => {
            audioManager.playPanelClose();
            setSelectedItem(null);
          }}
          className="absolute inset-0 z-50 flex items-center justify-center bg-[#0a0806]/75 p-5 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[330px] rounded-xl border-2 border-[#d4a54e] bg-[#f4e7c8] px-5 pt-5 pb-5 text-center text-[#362213] shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
          >
            {/* Inner Double Frame & Corner Diamonds */}
            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#cfa968]/80" />
            <span className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 rotate-45 bg-[#caa463]" />
            <span className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 rotate-45 bg-[#caa463]" />
            <span className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 rotate-45 bg-[#caa463]" />

            {/* Top-Right Close X Button */}
            <button
              type="button"
              onClick={() => {
                audioManager.playPanelClose();
                setSelectedItem(null);
              }}
              aria-label="Đóng chi tiết"
              className="absolute top-2 right-2 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-[#c6954d] bg-[#3b2615] text-[#f7ebd0] shadow transition-transform active:scale-95 cursor-pointer"
            >
              <X className="h-4 w-4 stroke-[2.5]" />
            </button>

            {/* Category Header with Flanking Rules */}
            <div className="relative z-10 flex items-center justify-center gap-3 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#7a542d]">
              <span className="h-[1px] w-8 bg-[#b89256]" />
              <span>{selectedItem.categoryLabel}</span>
              <span className="h-[1px] w-8 bg-[#b89256]" />
            </div>

            {/* Large Item Artwork */}
            <div className="relative z-10 my-3 flex h-28 items-center justify-center">
              {resolveImageSrc(`item_${selectedItem.itemId}` as ImageSlotKey) &&
              !failedIcons[selectedItem.itemId] ? (
                <img
                  src={
                    resolveImageSrc(
                      `item_${selectedItem.itemId}` as ImageSlotKey
                    )!
                  }
                  alt={selectedItem.displayName}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-26 w-26 object-contain drop-shadow-[0_8px_16px_rgba(45,28,12,0.28)]"
                />
              ) : (
                <DefaultItemEmblem itemId={selectedItem.itemId} />
              )}
            </div>

            {/* Dark Olive Nameplate */}
            <div
              className="relative z-10 mx-auto flex w-full max-w-[235px] items-center justify-center gap-2 border border-[#cbb06a] bg-[#3f4b2c] px-4 py-1.5 text-base font-extrabold uppercase tracking-wider text-[#f7eed3] shadow"
              style={{
                clipPath:
                  'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
              }}
            >
              <span className="h-1.5 w-1.5 rotate-45 bg-[#e6c473]" />
              <span>{selectedItem.displayName}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#e6c473]" />
            </div>

            {/* Description */}
            <p className="relative z-10 mt-3 px-1 text-[11px] font-bold uppercase leading-relaxed text-[#3d2817]">
              {selectedItem.description}
            </p>

            {/* 2-Column Stats Box */}
            <div className="relative z-10 mt-3.5 grid grid-cols-2 divide-x divide-[#c8aa70] rounded-lg border border-[#d6ba84] bg-[#ebd8ad]/75 py-2.5">
              <div className="px-2">
                <span className="block text-[10px] font-extrabold uppercase tracking-wide text-[#7c562f]">
                  {selectedItem.isConsumable ? 'ĐANG SỞ HỮU' : 'HỒI CHIÊU'}
                </span>
                <span className="mt-0.5 block font-display text-lg font-extrabold text-[#2f4021] tabular-nums">
                  {selectedItem.isConsumable
                    ? `${saveState.consumableInventory[selectedItem.itemId] ?? 0} VIÊN`
                    : `${selectedItem.cooldown} GIÂY`}
                </span>
              </div>
              <div className="px-2">
                <span className="block text-[10px] font-extrabold uppercase tracking-wide text-[#7c562f]">
                  SỐ LẦN / MÀN
                </span>
                <span className="mt-0.5 block font-display text-lg font-extrabold text-[#2f4021] tabular-nums">
                  {selectedItem.maxUsesPerLevel} LẦN
                </span>
              </div>
            </div>

            {/* Boss/Scope Note */}
            {POPUP_NOTE_TEXT[selectedItem.itemId] && (
              <p className="relative z-10 mt-3 text-[10.5px] font-extrabold uppercase tracking-wide text-[#78522d]">
                {POPUP_NOTE_TEXT[selectedItem.itemId]}
              </p>
            )}

            {/* ĐÓNG CTA */}
            <div className="relative z-10 mt-3.5 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  audioManager.playPanelClose();
                  setSelectedItem(null);
                }}
                style={{
                  clipPath:
                    'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                }}
                className="flex min-h-[38px] min-w-[144px] items-center justify-center gap-2 border border-[#cbb06a] bg-[#3f4b2c] px-5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#f7eed3] shadow transition-transform active:scale-95 cursor-pointer"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-[#e6c473]" />
                <span>ĐÓNG</span>
                <span className="h-1.5 w-1.5 rotate-45 bg-[#e6c473]" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
