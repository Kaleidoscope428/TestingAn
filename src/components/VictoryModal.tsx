import { Coins, RotateCcw, Sparkles, Star } from 'lucide-react';
import type { VictorySummary } from '../types/game';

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
  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden bg-gradient-to-b from-[#23190c] via-[#15110d] to-[#0f0c09] p-6 text-[#f4ede2]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle_at_50%_22%,rgba(240,201,117,0.22),transparent_70%)]" />

      <div className="relative z-10 text-center pt-2">
        <p className="text-xs font-bold tracking-wider text-[#38d9c0]">
          {summary.isReplay ? 'Hoàn Thành (Chơi Lại)' : 'Chiến Thắng Lần Đầu'}
        </p>
        <h2 className="mt-1 font-display text-4xl font-bold text-[#faf0dc] drop-shadow">
          {summary.isBoss ? 'Đã Đẩy Lùi Xương Cuồng' : 'Bảo Vệ Làng Thành Công'}
        </h2>

        {/* 3 Stars Trophy Medallions */}
        <div className="mt-5 flex items-end justify-center gap-3">
          {[1, 2, 3].map((s) => {
            const earned = s <= summary.starsEarned;
            const isCenter = s === 2;
            return (
              <div
                key={s}
                className={`flex items-center justify-center rounded-2xl border transition-transform ${
                  isCenter ? 'h-16 w-16 -translate-y-1.5' : 'h-13 w-13'
                } ${
                  earned
                    ? 'border-[#f6dc9c] bg-[#36250b] shadow-[0_0_24px_rgba(251,191,36,0.35)]'
                    : 'border-[#3a2f22] bg-[#18130e]'
                }`}
              >
                <Star
                  className={`${isCenter ? 'h-9 w-9' : 'h-7 w-7'} ${
                    earned
                      ? 'fill-[#fbbf24] text-[#fbbf24]'
                      : 'fill-transparent text-[#4a3e30]'
                  }`}
                />
              </div>
            );
          })}
        </div>

        <p className="mt-3 text-xs text-[#cbbda6] tabular-nums">
          Linh lực còn {summary.spiritRemaining}/{summary.maxSpirit} · Multi Kill ≥3:{' '}
          {summary.multiKill3PlusCount} lần
        </p>
      </div>

      {/* Score & Coin Breakdown */}
      <div className="relative z-10 game-panel rounded-2xl p-4 space-y-2.5 text-sm">
        <div className="flex items-center justify-between border-b border-[#3a2f22] pb-2.5">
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

        <div className="flex items-center justify-between border-t border-[#3a2f22] pt-2.5 font-bold text-[#f3cf7a]">
          <span className="flex items-center gap-1.5">
            <Coins className="h-4 w-4 text-[#f5b942]" />
            Tổng Linh Đồng nhận
          </span>
          <span className="font-mono text-lg tabular-nums">
            +{summary.totalCoinsEarned}
          </span>
        </div>
      </div>

      {/* Tactile Game Actions */}
      <div className="relative z-10 flex flex-col gap-2.5">
        {!summary.isBoss && (
          <button
            type="button"
            onClick={onContinueToRestoration}
            className="game-btn-jade w-full min-h-[50px] flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            Tiếp Tục: Khôi Phục Long Mạch
          </button>
        )}
        <button
          type="button"
          onClick={onReplay}
          className="game-btn-gold w-full min-h-[48px] flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Chơi Lại Màn Này
        </button>
        <button
          type="button"
          onClick={onBackToMap}
          className="game-btn-wood w-full min-h-[46px] rounded-xl px-4 py-2.5 text-sm font-semibold text-[#cbbda6] cursor-pointer"
        >
          Về Bản Đồ Đông Sơn
        </button>
      </div>
    </div>
  );
}
