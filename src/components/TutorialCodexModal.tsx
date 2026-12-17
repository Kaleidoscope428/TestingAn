import { useRef, useState } from 'react';
import { TUTORIAL_CATALOG } from '../data/tutorials';
import { getEffectiveDemoSymbols, getEffectiveSymbol } from '../services/assetStore';
import { recognizeGesture } from '../services/gestureRecognizer';
import type { Point2D, TutorialCategory } from '../types/game';
import { DuoIcon } from './GameIcon';
import { SymbolGlyph } from './SymbolGlyph';
import { CharacterPortrait } from './TutorialOverlay';

interface TutorialCodexModalProps {
  completedTutorials: string[];
  onClose: () => void;
  onResetTutorials?: () => void;
}

type CodexSectionTab = 'GUIDE' | 'RUNES' | 'PRACTICE';

const SECTION_TABS: { id: CodexSectionTab; label: string }[] = [
  { id: 'GUIDE', label: 'Hướng dẫn' },
  { id: 'RUNES', label: '12 Ấn Chú' },
  { id: 'PRACTICE', label: 'Luyện vẽ' },
];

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
  const [section, setSection] = useState<CodexSectionTab>('GUIDE');
  const [filter, setFilter] = useState<'ALL' | TutorialCategory>('ALL');

  const items =
    filter === 'ALL'
      ? TUTORIAL_CATALOG
      : TUTORIAL_CATALOG.filter((t) => t.category === filter);

  const demoSymbols = getEffectiveDemoSymbols();

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#0c0907]/95 p-4 backdrop-blur-sm text-[#f4ede2]">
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
              Cẩm Nang & Luyện Ấn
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

      {/* Primary Section Tabs: Guide / 12 Runes / Practice */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl border border-[#3a2f22] bg-[#15110d] p-1">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
              section === tab.id
                ? 'bg-[#3b2912] text-[#fde68a] border border-[#f0c975]/75 shadow-sm'
                : 'text-[#cbbda6] hover:text-[#faf0dc]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {section === 'GUIDE' && (
        <>
          {/* Category Filter Row */}
          <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[36px] shrink-0 rounded-xl px-3 py-1 text-xs font-bold transition-colors cursor-pointer ${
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
          <div className="no-scrollbar mt-2.5 flex-1 space-y-2.5 overflow-y-auto pr-0.5">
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
        </>
      )}

      {section === 'RUNES' && (
        <div className="no-scrollbar mt-3 flex-1 space-y-2 overflow-y-auto pr-0.5">
          <p className="text-xs leading-relaxed text-[#cbbda6] pb-1">
            Vẽ trực tiếp 1 nét (hoặc 2 nét theo hướng dẫn) lên màn hình chiến đấu để phá ấn trên mọi quái cùng ký tự.
          </p>
          {demoSymbols.map((sym) => (
            <div
              key={sym.symbolId}
              className="flex items-center gap-3 rounded-xl border border-[#3a2f22] bg-[#16120e] p-2.5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#d4a24c]/35 bg-[#100d0a]">
                <SymbolGlyph symbolId={sym.symbolId} size={28} strokeWidth={9} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-bold text-[#faf0dc]">{sym.displayName}</span>
                  <span className="text-[#9c8e7a]">· {sym.codeName}</span>
                  <span className="text-[#38d9c0] font-semibold">· {sym.strokeCount} nét</span>
                </div>
                <p className="mt-0.5 text-[11px] text-[#cbbda6] leading-snug">
                  {sym.guideHint}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {section === 'PRACTICE' && (
        <div className="no-scrollbar mt-3 flex-1 flex flex-col gap-3 overflow-y-auto">
          <MobileSymbolPracticePad />

          <div>
            <p className="mb-1.5 text-[11px] font-bold text-[#d4a24c]">
              Tham chiếu nhanh 12 Ấn Chú
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {demoSymbols.map((sym) => (
                <div
                  key={sym.symbolId}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#3a2f22] bg-[#16120e] py-2 px-1"
                >
                  <SymbolGlyph symbolId={sym.symbolId} size={22} strokeWidth={9} />
                  <span className="text-[10px] font-semibold text-[#cbbda6] truncate max-w-full">
                    {sym.displayName}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-3 flex items-center gap-2 border-t border-[#d4a24c]/25 pt-3 shrink-0">
        {section === 'GUIDE' && onResetTutorials && (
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

function MobileSymbolPracticePad() {
  const [strokes, setStrokes] = useState<Point2D[][]>([]);
  const [current, setCurrent] = useState<Point2D[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; matched: boolean }>({
    text: 'Vẽ thử một ấn chú vào khung bên dưới',
    matched: false,
  });
  const timerRef = useRef<number | null>(null);

  const getPointsFromEvent = (e: React.PointerEvent<SVGSVGElement>): Point2D[] => {
    const rect = e.currentTarget.getBoundingClientRect();
    const w = Math.max(1, rect.width);
    const h = Math.max(1, rect.height);
    const rawEvents = e.nativeEvent.getCoalescedEvents?.();
    const evs = rawEvents && rawEvents.length > 0 ? rawEvents : [e.nativeEvent];
    return evs.map((ev) => ({
      x: ((ev.clientX - rect.left) / w) * 280,
      y: ((ev.clientY - rect.top) / h) * 200,
    }));
  };

  const evaluate = (allStrokes: Point2D[][]) => {
    const scaled = allStrokes.map((s) => s.map((p) => ({ x: p.x * 4, y: p.y * 4 })));
    const res = recognizeGesture(scaled);
    if (res.isValid && res.symbolId) {
      const sym = getEffectiveSymbol(res.symbolId);
      setFeedback({
        text: `Nhận diện: ${sym?.displayName} (${Math.round(res.score * 100)}%)`,
        matched: true,
      });
    } else {
      setFeedback({
        text: 'Chưa khớp ấn chú nào — hãy vẽ nét dứt khoát hơn',
        matched: false,
      });
    }
  };

  const clearPendingTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  return (
    <div className="rounded-2xl border border-[#d4a24c]/35 bg-[#15110d] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[#f3cf7a]">Bảng Luyện Nét Cảm Ứng</span>
        <button
          type="button"
          onClick={() => {
            clearPendingTimer();
            setStrokes([]);
            setCurrent([]);
            setFeedback({ text: 'Đã xóa nét vẽ', matched: false });
          }}
          className="rounded-lg border border-[#3a2f22] bg-[#1e1812] px-2.5 py-1 text-[11px] font-bold text-[#cbbda6] hover:text-[#faf0dc] cursor-pointer"
        >
          Xóa nét
        </button>
      </div>

      <svg
        viewBox="0 0 280 200"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={(e) => {
          clearPendingTimer();
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrawing(true);
          const pts = getPointsFromEvent(e);
          setCurrent(pts);
        }}
        onPointerMove={(e) => {
          if (!drawing) return;
          const pts = getPointsFromEvent(e);
          setCurrent((prev) => [...prev, ...pts]);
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
              setFeedback({ text: 'Đang chờ nét thứ 2...', matched: false });
              timerRef.current = window.setTimeout(() => {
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
        onPointerCancel={() => {
          setDrawing(false);
          setCurrent([]);
        }}
        className="h-44 w-full rounded-xl border border-[#3a3024] bg-[#0e0b09] touch-none cursor-crosshair"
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
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          );
        })}
      </svg>

      <p
        className={`mt-2 text-xs font-semibold ${
          feedback.matched ? 'text-[#38d9c0]' : 'text-[#cbbda6]'
        }`}
      >
        {feedback.text}
      </p>
    </div>
  );
}
