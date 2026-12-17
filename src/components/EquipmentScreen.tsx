import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Hourglass,
  Lock,
  Play,
  Plus,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import battleBannerFallbackImg from '../assets/images/homach_battle_bg_1797347710567.jpg';
import bossSplashImg from '../assets/images/homach_boss_card_1797347710881.jpg';
import {
  resolveImageSrc,
  resolvePublicUrl,
  type ImageSlotKey,
} from '../services/assetStore';
import { audioManager } from '../services/audioManager';
import { ITEM_MAP } from '../services/dataRegistry';
import type { LevelDefinition, SaveState } from '../types/game';
import { DuoIcon } from './GameIcon';

const BATTLE_BANNER_IMG = resolvePublicUrl('/assets/final/combat-bg.png');

const SHORT_EQUIP_EFFECT: Record<string, string> = {
  IT01: 'MIỄN THIỆT HẠI TRONG 5 GIÂY',
  IT02: 'GIẢM TỐC QUÁI 50% TRONG 5 GIÂY',
  IT03: 'TIÊU DIỆT QUÁI THƯỜNG TRÊN SÀN',
};

interface EquipmentScreenProps {
  level: LevelDefinition;
  saveState: SaveState;
  backLabel: string;
  onBack: () => void;
  onOpenShop: () => void;
  onEquipItem: (itemId: string) => void;
  onLaunchBattle: () => void;
}

export function EquipmentScreen({
  level,
  saveState,
  backLabel,
  onBack,
  onOpenShop,
  onEquipItem,
  onLaunchBattle,
}: EquipmentScreenProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  const linhDongIcon = resolveImageSrc('item_linhDong');
  const reviveIcon = resolveImageSrc('item_IT04');
  const supportItems = Array.from(ITEM_MAP.values()).filter(
    (it) => it.itemType === 'COMBAT_SUPPORT'
  );
  const equippedItem =
    ITEM_MAP.get(saveState.equippedSupportItem) ??
    supportItems[0] ??
    ITEM_MAP.get('IT01')!;
  const equippedIcon = resolveImageSrc(
    `item_${equippedItem.itemId}` as ImageSlotKey
  );
  const isBoss = level.levelType === 'BOSS';

  return (
    <div className="relative flex h-full flex-col bg-[#2b1d12] text-[#f4e6c8]">
      {/* Top Dark Bronze Header Bar */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-b border-[#8b6333]/70 bg-[#25180f] px-3 py-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
        <button
          type="button"
          onClick={() => {
            audioManager.playPanelClose();
            onBack();
          }}
          aria-label={backLabel}
          title={backLabel}
          className="flex h-9 w-11 items-center justify-center border border-[#c6954e] bg-gradient-to-b from-[#49301b] to-[#2e1e11] text-[#f3d48c] shadow transition-transform active:scale-95 cursor-pointer"
          style={{
            clipPath:
              'polygon(20% 0, 80% 0, 100% 50%, 80% 100%, 20% 100%, 0 50%)',
          }}
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playPanelOpen();
              onOpenShop();
            }}
            aria-label="Mở cửa hàng mua Hồi Mạch Ngọc"
            className="flex min-h-[36px] min-w-[100px] items-center justify-between gap-2 border border-[#a87c41] bg-[#1e140c] px-2.5 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner cursor-pointer"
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

          <button
            type="button"
            onClick={() => {
              audioManager.playPanelOpen();
              onOpenShop();
            }}
            aria-label="Mở cửa hàng Linh Đồng"
            className="flex min-h-[36px] min-w-[92px] items-center gap-2 border border-[#a87c41] bg-[#1e140c] px-3 py-1 text-xs font-bold text-[#f7ebd0] shadow-inner cursor-pointer"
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
          </button>
        </div>
      </header>

      {/* Main Scrollable Content */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-4 pt-3 pb-2 space-y-3">
        {/* Title & Gold Rule */}
        <div className="text-center">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#d6be96]">
            CHUẨN BỊ CHIẾN ĐẤU
          </p>
          <h1 className="mt-0.5 font-display text-3xl font-bold uppercase tracking-wide text-[#f4dfac]">
            CHỌN TRANG BỊ
          </h1>
          <div className="mx-auto mt-1.5 flex w-48 items-center justify-center gap-1.5">
            <span className="h-[1px] flex-1 bg-[#9a723b]/70" />
            <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#f0cb7a]" />
            <span className="h-1 w-1 rotate-45 bg-[#d9ad5b]" />
            <span className="h-[1px] flex-1 bg-[#9a723b]/70" />
          </div>
        </div>

        {/* Stage Banner Card */}
        <div className="relative h-32 sm:h-36 w-full overflow-hidden rounded-xl border border-[#b58b49] bg-[#1a130c] shadow-[0_8px_22px_rgba(0,0,0,0.55)]">
          <img
            src={
              isBoss
                ? bossSplashImg
                : bannerFailed
                ? battleBannerFallbackImg
                : BATTLE_BANNER_IMG
            }
            alt={level.displayName}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => {
              if (!isBoss && !bannerFailed) setBannerFailed(true);
            }}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140e09]/92 via-[#140e09]/25 to-transparent" />
          <div className="pointer-events-none absolute inset-1.5 rounded-lg border border-[#e3ba68]/45" />

          <div className="absolute inset-x-3.5 bottom-2.5">
            <span
              className={`inline-block rounded-md border px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wider ${
                isBoss
                  ? 'border-[#ef4444]/65 bg-[#36110e]/90 text-[#fca5a5]'
                  : 'border-[#a77e41] bg-[#24180e]/90 text-[#f3d18a]'
              }`}
            >
              {isBoss ? 'CHƯƠNG 1 / ĐẠI YÊU BOSS' : 'CHƯƠNG 1 / MÀN 1-1'}
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-[#faf0dc] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-none">
              {level.displayName}
            </h2>
          </div>
        </div>

        {/* Support Items Header */}
        <div className="flex items-end justify-between gap-2 pt-0.5">
          <div>
            <h3 className="font-display text-lg font-bold uppercase tracking-wide text-[#f4e4bf] leading-none">
              VẬT PHẨM HỖ TRỢ
            </h3>
            <p className="mt-1 text-[10px] font-bold uppercase tracking-wide text-[#c8b38c]">
              CHỌN TỐI ĐA 1 VẬT PHẨM.
            </p>
          </div>
          <span className="rounded-md border border-[#3d7b69] bg-[#1c483d] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#cff4e8] shadow-inner">
            1 / 1 ĐÃ CHỌN
          </span>
        </div>

        {/* Support Items Chamfered List */}
        <div className="space-y-2">
          {supportItems.map((item) => {
            const owned = saveState.ownedItems.includes(item.itemId);
            const equipped = saveState.equippedSupportItem === item.itemId;
            const customThumb = resolveImageSrc(
              `item_${item.itemId}` as ImageSlotKey
            );
            const shortEffect =
              SHORT_EQUIP_EFFECT[item.itemId] ?? item.categoryLabel;

            return (
              <button
                key={item.itemId}
                type="button"
                onClick={() => onEquipItem(item.itemId)}
                style={{
                  clipPath:
                    'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                }}
                className={`flex w-full min-h-[58px] items-center justify-between gap-3 border px-3.5 py-2 text-left transition-colors ${
                  equipped
                    ? 'border-[#5aa081] bg-gradient-to-r from-[#2c4b3c] to-[#233d31] shadow-[0_4px_14px_rgba(32,120,90,0.3)] cursor-default'
                    : owned
                    ? 'border-[#9f773f] bg-gradient-to-r from-[#3e2b1b] to-[#302013] hover:brightness-110 cursor-pointer'
                    : 'border-[#8f9295] bg-[#6e7173]/90 opacity-90 cursor-pointer'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                      equipped
                        ? 'border-[#7ec4a2] bg-[#1a2f25]'
                        : owned
                        ? 'border-[#c6954d] bg-[#21150c]'
                        : 'border-[#969a9d] bg-[#55585a]'
                    }`}
                  >
                    {customThumb && !failedIcons[item.itemId] ? (
                      <img
                        src={customThumb}
                        alt={item.displayName}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedIcons((prev) => ({
                            ...prev,
                            [item.itemId]: true,
                          }))
                        }
                        className={`h-8 w-8 object-contain ${
                          !owned ? 'grayscale opacity-80' : ''
                        }`}
                      />
                    ) : (
                      <DuoIcon name="vat-pham" className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <span
                      className={`block truncate font-display text-sm font-bold uppercase tracking-wide ${
                        owned ? 'text-[#f8efd8]' : 'text-[#d8dadc]'
                      }`}
                    >
                      {item.displayName}
                    </span>
                    <span
                      className={`block truncate text-[10px] font-bold uppercase ${
                        equipped
                          ? 'text-[#b5dfd0]'
                          : owned
                          ? 'text-[#d4b889]'
                          : 'text-[#c3c7ca]'
                      }`}
                    >
                      {owned ? shortEffect : 'CHƯA SỞ HỮU'}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 pr-1">
                  {equipped ? (
                    <Check className="h-5 w-5 text-[#7fe3be] stroke-[2.6]" />
                  ) : owned ? (
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#f3cf7a]">
                      CHỌN
                    </span>
                  ) : (
                    <Lock className="h-4 w-4 text-[#d5d8da]" />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Selected Item Summary Frame */}
        <div
          className="relative rounded-xl border border-[#a97f42] bg-[#392516]/90 px-3.5 py-3 shadow-inner"
          style={{
            clipPath:
              'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)',
          }}
        >
          <div className="pointer-events-none absolute inset-[3px] rounded-lg border border-[#c69752]/35" />
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="flex h-15 w-15 shrink-0 items-center justify-center rounded-full border border-[#b68948] bg-[#2a1b10] shadow-inner">
              {equippedIcon && !failedIcons[`sel_${equippedItem.itemId}`] ? (
                <img
                  src={equippedIcon}
                  alt={equippedItem.displayName}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedIcons((prev) => ({
                      ...prev,
                      [`sel_${equippedItem.itemId}`]: true,
                    }))
                  }
                  className="h-12 w-12 object-contain"
                />
              ) : (
                <DuoIcon name="vat-pham" className="h-7 w-7" />
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#d4b072]">
                VẬT PHẨM ĐANG CHỌN
              </p>
              <p className="font-display text-lg font-bold uppercase tracking-wide text-[#f9edd0] leading-tight truncate">
                {equippedItem.displayName}
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#e6d5b4]">
                <Sparkles className="h-3 w-3 shrink-0 text-[#f3cf7a]" />
                <span className="truncate">
                  {SHORT_EQUIP_EFFECT[equippedItem.itemId] ??
                    equippedItem.categoryLabel}
                </span>
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#cbb894]">
                <Hourglass className="h-3 w-3 shrink-0 text-[#d4b072]" />
                <span>
                  {equippedItem.maxUsesPerLevel} LẦN MỖI MÀN · HỒI{' '}
                  {equippedItem.cooldown}S
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Compact Boss No-Revive Notice */}
        {isBoss && (
          <div className="flex items-center gap-2 rounded-xl border border-[#ef4444]/50 bg-[#2f1210]/85 px-3 py-2 text-[10.5px] font-semibold text-[#fecaca]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#f87171]" />
            <span>
              Màn Boss: Hồi Mạch Ngọc không có hiệu lực nếu Linh Lực về 0.
            </span>
          </div>
        )}
      </div>

      {/* Bottom Jade VÀO TRẬN CTA */}
      <div className="relative z-10 shrink-0 px-5 pt-2 pb-4">
        <button
          type="button"
          onClick={onLaunchBattle}
          className="relative flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-full border-2 border-[#f0ca75] bg-gradient-to-b from-[#21ab96] via-[#157e6f] to-[#0e564c] px-6 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform active:scale-[0.98] cursor-pointer"
        >
          <span className="h-2.5 w-2.5 rotate-45 border border-[#f5d68a] bg-[#21ab96]" />
          <Play className="h-4 w-4 fill-[#fff8e8] text-[#fff8e8]" />
          <span className="font-display text-xl font-bold uppercase tracking-wider text-[#fff8e8] drop-shadow">
            VÀO TRẬN
          </span>
          <span className="h-2.5 w-2.5 rotate-45 border border-[#f5d68a] bg-[#21ab96]" />
        </button>
      </div>
    </div>
  );
}
