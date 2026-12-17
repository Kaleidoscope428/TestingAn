import { useState } from 'react';
import { TUTORIAL_CATALOG } from '../data/tutorials';
import type { TutorialCategory } from '../types/game';
import { DuoIcon } from './GameIcon';
import { CharacterPortrait } from './TutorialOverlay';

interface TutorialCodexModalProps {
  completedTutorials: string[];
  onClose: () => void;
  onResetTutorials?: () => void;
}

const CATEGORY_TABS: { id: 'ALL' | TutorialCategory; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'BASIC', label: 'Cơ bản' },
  { id: 'MECHANICS', label: 'Cơ chế' },
  { id: 'BOSS', label: 'Boss' },
  { id: 'OUT_OF_COMBAT', label: 'Ngoài trận' },
];

export function TutorialCodexModal({
  completedTutorials,
  onClose,
  onResetTutorials,
}: TutorialCodexModalProps) {
  const [filter, setFilter] = useState<'ALL' | TutorialCategory>('ALL');

  const items =
    filter === 'ALL'
      ? TUTORIAL_CATALOG
      : TUTORIAL_CATALOG.filter((t) => t.category === filter);

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#0c0907]/92 p-4 backdrop-blur-sm text-[#f4ede2]">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[#d4a24c]/30 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4a24c]/55 bg-[#22190f]">
            <DuoIcon name="huong-dan" className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#38d9c0]">
              Cẩm Nang Hộ Mạch
            </p>
            <h2 className="font-display text-2xl font-bold leading-tight text-[#faf0dc]">
              Hướng Dẫn Chơi
            </h2>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng hướng dẫn"
          className="game-btn-wood flex h-11 w-11 items-center justify-center rounded-xl cursor-pointer"
        >
          <DuoIcon name="dong" className="h-5 w-5" />
        </button>
      </div>

      {/* Category Filter Row */}
      <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`min-h-[38px] shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              filter === tab.id
                ? 'border border-[#f0c975] bg-[#362611] text-[#fef08a]'
                : 'border border-[#3a2f22] bg-[#18130e] text-[#cbbda6] hover:border-[#d4a24c]/50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tutorial Cards List */}
      <div className="no-scrollbar mt-3 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
        {items.map((entry) => {
          const isSeen = completedTutorials.includes(entry.id);
          return (
            <div
              key={entry.id}
              className="rounded-2xl border border-[#d4a24c]/30 bg-[#17120d]/95 p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold text-[#d4a24c]">
                    {entry.triggerCondition}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#faf0dc]">{entry.title}</h3>
                </div>
                {isSeen && (
                  <span className="flex shrink-0 items-center gap-1 rounded-lg bg-[#102925] px-2 py-0.5 text-[10px] font-bold text-[#38d9c0]">
                    <DuoIcon name="xac-nhan" className="h-3.5 w-3.5" />
                    Đã xem
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {entry.lines.map((line, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <CharacterPortrait speaker={line.speaker} size={36} />
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold text-[#f3cf7a]">
                        {line.speaker}:
                      </span>
                      <p className="text-xs leading-relaxed text-[#dfd2bc]">{line.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {entry.bullets && entry.bullets.length > 0 && (
                <ul className="space-y-0.5 rounded-xl bg-[#100c08] px-2.5 py-2 text-[11px] text-[#cbbda6]">
                  {entry.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-[#d4a24c]/25 pt-3">
        {onResetTutorials && (
          <button
            type="button"
            onClick={onResetTutorials}
            className="game-btn-wood flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold text-[#f3cf7a] cursor-pointer"
          >
            <DuoIcon name="dat-lai" className="h-4 w-4" />
            Xem lại từ đầu
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className="game-btn-gold flex-1 min-h-[44px] rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer"
        >
          Đóng
        </button>
      </div>
    </div>
  );
}
