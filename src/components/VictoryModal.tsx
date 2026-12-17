import { Coins, Star } from 'lucide-react';
import { resolveImageSrc } from '../services/assetStore';
import type { VictorySummary } from '../types/game';
import { DuoIcon } from './GameIcon';

const VICTORY_VIDEO_SRC = '/assets/final/end-game/victory.mp4';

interface VictoryModalProps {
  summary: VictorySummary;
  onContinueToRestoration: () => void;
  onReplay: () => void;
  onBackToMap: () => void;
}

export function VictoryModal({
  summary,
  onContinueToRestoration,
  onReplay,
  onBackToMap,
}: VictoryModalProps) {
  const linhDongIcon = resolveImageSrc('item_linhDong');
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-[#050403] p-5 text-[#f4ede2]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(circle_at_50%_24%,rgba(240,201,117,0.18),transparent_70%)]" />

      {/* Top End-Game Victory Video Showcase */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="relative w-full max-w-[340px] aspect-[7/5] overflow-hidden rounded-2xl bg-black">
          <video
            src={VICTORY_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            aria-label="Chiến Thắng"
            className="h-full w-full object-contain mix-blend-screen"
          />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_54%,#050403_98%)]" />
        </div>

        <h2 className="sr-only">Chiến Thắng</h2>
        <p className="-mt-2 text-xs font-bold tracking-wider text-[#38d9c0]">
          {summary.isReplay ? 'Hoàn Thành (Chơi Lại)' : 'Chiến Thắng Lần Đầu'} ·{' '}
          {summary.isBoss ? 'Đã Đẩy Lùi Xương Cuồng' : 'Bảo Vệ Làng Thành Công'}
        </p>

        {/* 3 Stars Trophy Medallions */}
        <div className="mt-3 flex items-end justify-center gap-3">
          {[1, 2, 3].map((s) => {
            const earned = s <= summary.starsEarned;
            const isCenter = s === 2;
            return (
              <div
                key={s}
                className={`flex items-center justify-center rounded-2xl border transition-transform ${
                  isCenter ? 'h-14 w-14 -translate-y-1' : 'h-11 w-11'
                } ${
                  earned
                    ? 'border-[#f6dc9c] bg-[#36250b] shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                    : 'border-[#3a2f22] bg-[#18130e]'
                }`}
              >
                <Star
                  className={`${isCenter ? 'h-8 w-8' : 'h-6 w-6'} ${
                    earned
                      ? 'fill-[#fbbf24] text-[#fbbf24]'
                      : 'fill-transparent text-[#4a3e30]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <p className="mt-2 text-xs text-[#cbbda6] tabular-nums">
          Linh lực còn {summary.spiritRemaining}/{summary.maxSpirit} · Multi Kill ≥3:{' '}
          {summary.multiKill3PlusCount} lần
        </p>
      </div>

      {/* Score & Coin Breakdown */}
      <div className="relative z-10 game-panel rounded-2xl p-3.5 space-y-2 text-sm">
        <div className="flex items-center justify-between border-b border-[#3a2f22] pb-2">
          <span className="text-[#cbbda6] font-medium">Tổng điểm</span>
          <span className="font-mono text-lg font-extrabold text-[#faf0dc] tabular-nums">
            {summary.score.toLocaleString('vi-VN')}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#cbbda6]">
          <span>Thưởng qua màn {summary.isReplay ? '(30%)' : '(100%)'}</span>
          <span className="font-mono font-semibold text-[#f4ede2] tabular-nums">
            +{summary.victoryCoinsFinal}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#cbbda6]">
          <span>Diệt quái {summary.isReplay ? '(50%)' : '(100%)'}</span>
          <span className="font-mono font-semibold text-[#f4ede2] tabular-nums">
            +{summary.enemyCoinsFinal}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-[#cbbda6]">
          <span>Thưởng Multi Kill {summary.isReplay ? '(50%)' : '(100%)'}</span>
          <span className="font-mono font-semibold text-[#f4ede2] tabular-nums">
            +{summary.multiKillCoinsFinal}
          </span>
        </div>

        {summary.starCoinsFinal > 0 && (
          <div className="flex items-center justify-between text-xs font-semibold text-[#fbbf24]">
            <span>Thưởng sao mới đạt</span>
            <span className="font-mono tabular-nums">+{summary.starCoinsFinal}</span>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#3a2f22] pt-2 font-bold text-[#f3cf7a]">
          <span className="flex items-center gap-1.5">
            {linhDongIcon ? (
              <img
                src={linhDongIcon}
                alt="Linh Đồng"
                referrerPolicy="no-referrer"
                className="h-5 w-5 shrink-0 object-contain"
              />
            ) : (
              <Coins className="h-4 w-4 text-[#f5b942]" />
            )}
            Tổng Linh Đồng nhận
          </span>
          <span className="font-mono text-lg tabular-nums">
            +{summary.totalCoinsEarned}
          </span>
        </div>
      </div>

      {/* Tactile Game Actions */}
      <div className="relative z-10 flex flex-col gap-2">
        {!summary.isBoss && (
          <button
            type="button"
            onClick={onContinueToRestoration}
            className="game-btn-jade w-full min-h-[46px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold cursor-pointer"
          >
            <DuoIcon name="khoi-phuc" className="h-4 w-4" />
            Tiếp Tục: Khôi Phục Long Mạch
          </button>
        )}
        <button
          type="button"
          onClick={onReplay}
          className="game-btn-gold w-full min-h-[44px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-extrabold cursor-pointer"
        >
          <DuoIcon name="choi-lai" className="h-4 w-4" />
          Chơi Lại Màn Này
        </button>
        <button
          type="button"
          onClick={onBackToMap}
          className="game-btn-wood w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-[#cbbda6] cursor-pointer"
        >
          <DuoIcon name="quay-lai" className="h-4 w-4" />
          Về Bản Đồ Đông Sơn
        </button>
      </div>
    </div>
  );
}
