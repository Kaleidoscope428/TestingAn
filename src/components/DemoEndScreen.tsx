import { useEffect, useRef, useState } from 'react';
import { Star } from 'lucide-react';
import menuBackdropImg from '../assets/images/homach_menu_backdrop_1797347708111.jpg';
import { resolvePublicUrl } from '../services/assetStore';
import { audioManager } from '../services/audioManager';
import { ITEMS, LEVELS } from '../services/dataRegistry';
import type { SaveState } from '../types/game';
import { DuoIcon, HomeIcon, LAC_ONG_UI } from './GameIcon';

const HOME_BG_VIDEO = resolvePublicUrl('/assets/final/home-bg.mp4');
const LOGO_IMG = resolvePublicUrl('/assets/final/logo.png');

interface DemoEndScreenProps {
  saveState: SaveState;
  fromBossVictory?: boolean;
  onBackToMenu: () => void;
  onBackToMap: () => void;
  onChallengeBoss: () => void;
}

export function DemoEndScreen({
  saveState,
  fromBossVictory = false,
  onBackToMenu,
  onBackToMap,
  onChallengeBoss,
}: DemoEndScreenProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (vid) {
      vid.muted = true;
      void vid.play().catch(() => {});
    }
    if (fromBossVictory) {
      audioManager.playRestorationComplete();
    }
  }, [fromBossVictory]);

  const totalStars = LEVELS.reduce(
    (sum, lvl) => sum + (saveState.levelStars[lvl.levelId] ?? 0),
    0
  );
  const maxStars = LEVELS.length * 3;
  const supportItemsTotal = ITEMS.filter((it) => it.itemType === 'COMBAT_SUPPORT').length;
  const bossCleared = saveState.completedLevels.includes('BOSS_01');
  const ds01Best = saveState.highScores['DS_01'] ?? 0;
  const bossBest = saveState.highScores['BOSS_01'] ?? 0;

  return (
    <div className="no-scrollbar relative flex h-full flex-col justify-between gap-3 overflow-y-auto bg-[#0e0b09] p-4 sm:p-5 text-[#f4ede2]">
      {/* Living Background Video & Atmospheric Vignette */}
      <video
        ref={videoRef}
        src={HOME_BG_VIDEO}
        poster={menuBackdropImg}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0c0907]/90 via-[#0e0b09]/70 to-[#0a0806]/95" />

      {/* Header Crest */}
      <div className="relative z-10 flex flex-col items-center text-center pt-1">
        {!logoFailed ? (
          <img
            src={LOGO_IMG}
            alt="Hộ Mạch"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setLogoFailed(true)}
            className="h-14 w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)]"
          />
        ) : (
          <span className="font-display text-2xl font-bold text-[#f6dc9c]">HỘ MẠCH</span>
        )}
        <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.2em] text-[#38d9c0]">
          Phiên Bản Trải Nghiệm Đông Sơn
        </p>
        <h2 className="mt-0.5 font-display text-3xl sm:text-4xl font-bold text-[#f6dc9c] drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
          Hết Bản Demo
        </h2>
      </div>

      {/* Lạc Ông Epilogue Card */}
      <div className="relative z-10 rounded-2xl border border-[#d4a24c]/45 bg-[#18120d]/90 p-3.5 shadow-[0_12px_30px_rgba(0,0,0,0.7)]">
        <div className="flex items-start gap-3">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#f0c975]/65 bg-radial from-[#382714] to-[#17110a]">
            {!portraitFailed ? (
              <img
                src={LAC_ONG_UI.portrait}
                alt="Lạc Ông"
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setPortraitFailed(true)}
                className="h-full w-full object-contain scale-110 select-none"
              />
            ) : (
              <span className="font-display text-base font-bold text-[#f3cf7a]">LÔ</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold tracking-wide text-[#f3cf7a]">
              Lời Nhắn Từ Lạc Ông
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#ece0cc]">
              {bossCleared
                ? 'Hồi trống Đông Sơn đã vang vọng khắp rừng thẳm, Cổ Thụ Xương Cuồng đã bị đẩy lùi! Nhưng mạch đất tổ vẫn còn nhiều bí ẩn đang chờ bạn ở các chương tiếp theo.'
                : 'Đây là điểm kết của bản Demo Đông Sơn. Hãy vượt qua Làng Đông Sơn, nối lại Long Mạch và đối đầu Cổ Thụ Xương Cuồng để hoàn tất trọn vẹn hành trình mở đầu!'}
            </p>
          </div>
        </div>
      </div>

      {/* Demo Progress Summary */}
      <div className="relative z-10 game-panel rounded-2xl p-3.5 space-y-2.5">
        <div className="flex items-center justify-between border-b border-[#d4a24c]/25 pb-2">
          <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#f3cf7a]">
            <DuoIcon name="thanh-tich" className="h-4 w-4" />
            Tổng Kết Hành Trình Demo
          </span>
          <span className="flex items-center gap-1 font-mono text-xs font-bold text-[#fbbf24] tabular-nums">
            <Star className="h-3.5 w-3.5 fill-[#fbbf24] text-[#fbbf24]" />
            {totalStars}/{maxStars}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="rounded-xl border border-[#3a2f22] bg-[#120e0a]/90 p-2.5">
            <span className="block text-[10px] text-[#cbbda6]">Ải đã hoàn thành</span>
            <span className="mt-0.5 block font-mono text-base font-extrabold text-[#faf0dc] tabular-nums">
              {saveState.completedLevels.length} / {LEVELS.length}
            </span>
          </div>
          <div className="rounded-xl border border-[#3a2f22] bg-[#120e0a]/90 p-2.5">
            <span className="block text-[10px] text-[#cbbda6]">Long Mạch khôi phục</span>
            <span className="mt-0.5 block font-mono text-base font-extrabold text-[#38d9c0] tabular-nums">
              {saveState.restoredLocations.length} / 1
            </span>
          </div>
          <div className="rounded-xl border border-[#3a2f22] bg-[#120e0a]/90 p-2.5">
            <span className="block text-[10px] text-[#cbbda6]">Kỷ lục Làng Đông Sơn</span>
            <span className="mt-0.5 block font-mono text-sm font-bold text-[#f3cf7a] tabular-nums">
              {ds01Best > 0 ? `${ds01Best.toLocaleString('vi-VN')} đ` : 'Chưa có'}
            </span>
          </div>
          <div className="rounded-xl border border-[#3a2f22] bg-[#120e0a]/90 p-2.5">
            <span className="block text-[10px] text-[#cbbda6]">Kỷ lục Xương Cuồng</span>
            <span className="mt-0.5 block font-mono text-sm font-bold text-[#fca5a5] tabular-nums">
              {bossBest > 0 ? `${bossBest.toLocaleString('vi-VN')} đ` : 'Chưa có'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-[#cbbda6] pt-0.5 tabular-nums">
          <span>Pháp khí đã mở: {saveState.ownedItems.length}/{supportItemsTotal}</span>
          <span>Linh Đồng hiện có: {saveState.coins.toLocaleString('vi-VN')}</span>
        </div>
      </div>

      {/* Upcoming Content Teaser */}
      <div className="relative z-10 rounded-2xl border border-[#38d9c0]/35 bg-[#0e201d]/85 p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#38d9c0]">
          <DuoIcon name="long-mach" className="h-4 w-4" />
          <span>Sắp Ra Mắt Trong Bản Chính Thức</span>
        </div>
        <ul className="space-y-1 text-[11px] leading-snug text-[#d6f5ef]">
          <li>• Chương 2: Đền Hùng & Sơn Tinh – Thủy Tinh với địa hình sông núi mới.</li>
          <li>• Ấn chú cổ nâng cao, Pháp Khí mới và nghi thức Nối Mạch 4×4.</li>
          <li>• Những Đại Yêu truyền thuyết mới ẩn mình sau màn sương đất Việt.</li>
        </ul>
      </div>

      {/* Bottom Action Buttons */}
      <div className="relative z-10 flex flex-col gap-2 shrink-0 pb-1">
        <button
          type="button"
          onClick={() => {
            audioManager.playUiClick();
            onChallengeBoss();
          }}
          className="game-btn-gold w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold cursor-pointer"
        >
          <DuoIcon name={bossCleared ? 'choi-lai' : 'boss'} className="h-4 w-4" />
          {bossCleared ? 'Tái Đấu Boss Xương Cuồng' : 'Thử Khiêu Chiến Boss Xương Cuồng'}
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              audioManager.playPanelClose();
              onBackToMap();
            }}
            className="game-btn-jade min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer"
          >
            <HomeIcon name="hanh-trinh" className="h-4 w-4" />
            Bản Đồ
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.playPanelClose();
              onBackToMenu();
            }}
            className="game-btn-wood min-h-[44px] flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-[#f4ede2] cursor-pointer"
          >
            <DuoIcon name="quay-lai" className="h-4 w-4" />
            Sảnh Chính
          </button>
        </div>
      </div>
    </div>
  );
}
