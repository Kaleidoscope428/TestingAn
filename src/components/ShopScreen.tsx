import { useEffect, useState } from 'react';
import { Coins } from 'lucide-react';
import shopBannerImg from '../assets/images/homach_shop_keeper_1797347710627.jpg';
import { TUTORIAL_MAP } from '../data/tutorials';
import { resolveImageSrc, type ImageSlotKey } from '../services/assetStore';
import { audioManager } from '../services/audioManager';
import { ITEMS } from '../services/dataRegistry';
import type { SaveState } from '../types/game';
import { DuoIcon } from './GameIcon';
import { TutorialQuickToast } from './TutorialOverlay';

interface ShopScreenProps {
  saveState: SaveState;
  showFirstVisitTutorial?: boolean;
  onDismissTutorial?: () => void;
  onBuyItem: (itemId: string) => void;
  onEquipItem: (itemId: string) => void;
  onBack: () => void;
}

function DefaultItemEmblem({ itemId }: { itemId: string }) {
  switch (itemId) {
    case 'IT01':
      return <DuoIcon name="ho-menh-phu" className="h-7 w-7" />;
    case 'IT02':
      return <DuoIcon name="am-thanh" className="h-7 w-7" />;
    case 'IT03':
      return <DuoIcon name="vat-pham" className="h-7 w-7" />;
    case 'IT04':
      return <DuoIcon name="hoi-sinh" className="h-7 w-7" />;
    default:
      return <DuoIcon name="vat-pham" className="h-7 w-7" />;
  }
}

export function ShopScreen({
  saveState,
  showFirstVisitTutorial = false,
  onDismissTutorial,
  onBuyItem,
  onEquipItem,
  onBack,
}: ShopScreenProps) {
  const [showMocLanGuide, setShowMocLanGuide] = useState(showFirstVisitTutorial);
  const [bannerFailed, setBannerFailed] = useState(false);
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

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

  return (
    <div className="relative flex h-full flex-col bg-[#120e0b] text-[#f4ede2]">
      {showMocLanGuide && (
        <TutorialQuickToast
          speaker="Mộc Lan"
          text={tut11Text}
          onDismiss={() => setShowMocLanGuide(false)}
        />
      )}

      {/* Illustrated Shop Banner Header */}
      <div className="relative h-32 sm:h-40 shrink-0 overflow-hidden bg-gradient-to-br from-[#2a1d11] via-[#1e150e] to-[#120e0b]">
        {!bannerFailed && (
          <img
            src={shopBannerImg}
            alt="Mộc Lan Pháp Khí Các"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0d0a08]/75 via-[#0d0a08]/30 to-[#120e0b]" />

        <div className="absolute inset-x-3.5 top-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
          >
            <DuoIcon name="quay-lai" className="h-4 w-4" />
            Quay lại
          </button>
          <div className="game-panel flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 py-1 font-mono text-xs font-bold text-[#f3cf7a] tabular-nums">
            {linhDongIcon && !failedIcons['linhDong'] ? (
              <img
                src={linhDongIcon}
                alt="Linh Đồng"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setFailedIcons((prev) => ({ ...prev, linhDong: true }))}
                className="h-5 w-5 shrink-0 object-contain"
              />
            ) : (
              <Coins className="h-3.5 w-3.5 text-[#f5b942]" />
            )}
            {saveState.coins.toLocaleString('vi-VN')} Linh Đồng
          </div>
        </div>

        <div className="absolute inset-x-4 bottom-2">
          <p className="text-[11px] font-semibold text-[#f3cf7a] drop-shadow">
            Tiệm Rèn & Bùa Chú Cổ
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#faf0dc] drop-shadow leading-tight">
            Mộc Lan Pháp Khí Các
          </h2>
        </div>
      </div>

      <p className="px-4 pt-2 pb-2 text-xs leading-relaxed text-[#cbbda6] border-b border-[#d4a24c]/20">
        Trang bị tối đa 1 vật phẩm hỗ trợ chiến đấu (dùng khi đầy 100 Tụ Khí). Hồi Mạch Ngọc tự kích hoạt khi cạn Linh Lực ở màn thường.
      </p>

      <div className="no-scrollbar flex-1 space-y-3 overflow-y-auto p-3.5 sm:p-4">
        {ITEMS.filter((it) => it.inDemo).map((item) => {
          const isOwned = saveState.ownedItems.includes(item.itemId);
          const isEquipped = saveState.equippedSupportItem === item.itemId;
          const consumableCount = saveState.consumableInventory[item.itemId] ?? 0;
          const canAfford = saveState.coins >= item.purchasePrice;
          const customIcon = resolveImageSrc(`item_${item.itemId}` as ImageSlotKey);

          return (
            <div
              key={item.itemId}
              className={`rounded-2xl border p-3.5 transition-colors ${
                isEquipped
                  ? 'border-[#f0c975] bg-gradient-to-br from-[#2a2011] to-[#19140f] shadow-[0_0_20px_rgba(240,201,117,0.14)]'
                  : 'border-[#3b2f22] bg-[#18130f]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border ${
                    isEquipped
                      ? 'border-[#f0c975] bg-[#140e07]'
                      : 'border-[#3e3326] bg-[#110e0b]'
                  }`}
                >
                  {customIcon && !failedIcons[item.itemId] ? (
                    <img
                      src={customIcon}
                      alt={item.displayName}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setFailedIcons((prev) => ({ ...prev, [item.itemId]: true }))}
                      className="h-12 w-12 rounded-lg object-contain"
                    />
                  ) : (
                    <DefaultItemEmblem itemId={item.itemId} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#faf0dc]">
                      {item.displayName}
                    </h3>
                    <span className="text-xs font-medium text-[#d4a24c]">
                      · {item.categoryLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#cbbda6]">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#2d241b] pt-2.5 text-xs text-[#9c8e7a] tabular-nums">
                <span>
                  {item.isConsumable
                    ? `Đang có: ${consumableCount} · Tối đa 1/màn`
                    : `Hồi chiêu ${item.cooldown}s · ${item.maxUsesPerLevel} lần/màn`}
                </span>

                {item.isConsumable ? (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item.itemId)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                      canAfford
                        ? 'game-btn-gold'
                        : 'bg-[#26201a] text-[#6d6050] border border-[#362c22] cursor-not-allowed'
                    }`}
                  >
                    Mua ({item.purchasePrice.toLocaleString('vi-VN')})
                  </button>
                ) : isOwned ? (
                  <button
                    type="button"
                    onClick={() => onEquipItem(item.itemId)}
                    disabled={isEquipped}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 ${
                      isEquipped
                        ? 'bg-[#122e29] text-[#38d9c0] border border-[#38d9c0]/45 cursor-default'
                        : 'game-btn-wood cursor-pointer'
                    }`}
                  >
                    {isEquipped && <DuoIcon name="xac-nhan" className="h-4 w-4" />}
                    {isEquipped ? 'Đang trang bị' : 'Trang bị'}
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyItem(item.itemId)}
                    className={`min-h-[44px] rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
                      canAfford
                        ? 'game-btn-gold'
                        : 'bg-[#26201a] text-[#6d6050] border border-[#362c22] cursor-not-allowed'
                    }`}
                  >
                    <DuoIcon name="cua-hang" className="h-4 w-4" />
                    Mua ({item.purchasePrice.toLocaleString('vi-VN')})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
