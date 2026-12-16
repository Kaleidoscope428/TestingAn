import { AlertTriangle, Check, ChevronRight, Hand, Sparkles, X } from 'lucide-react';
import type {
  TutorialDialogueLine,
  TutorialSpeaker,
  TutorialStepEntry,
} from '../types/game';

export function CharacterPortrait({
  speaker,
  size = 52,
}: {
  speaker: TutorialSpeaker;
  size?: number;
}) {
  if (speaker === 'Lạc Vũ') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="shrink-0 rounded-xl border border-[#38d9c0]/65 bg-[#0e221f] shadow-[0_0_12px_rgba(56,217,192,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lacVuBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#123833" />
            <stop offset="100%" stopColor="#0a1615" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="12" fill="url(#lacVuBg)" />
        {/* Cloak shoulders */}
        <path d="M12 62 C14 48, 22 44, 32 44 C42 44, 50 48, 52 62 Z" fill="#166f62" />
        <path d="M20 46 L32 54 L44 46" fill="none" stroke="#5eead4" strokeWidth="2.2" />
        {/* Hair & feather ornament */}
        <path d="M18 32 C18 16, 46 16, 46 32 L44 40 L20 40 Z" fill="#231812" />
        <path d="M41 18 C48 11, 53 10, 54 13 C50 18, 46 21, 42 22 Z" fill="#38d9c0" />
        {/* Face */}
        <circle cx="32" cy="30" r="11" fill="#f3cfa8" />
        {/* Jade headband */}
        <path d="M20 24 Q32 19 44 24" fill="none" stroke="#38d9c0" strokeWidth="3.5" strokeLinecap="round" />
        {/* Eyes & brow */}
        <path d="M25 29 L29 30 M35 30 L39 29" stroke="#231812" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="27.5" cy="32" r="1.5" fill="#1f1510" />
        <circle cx="36.5" cy="32" r="1.5" fill="#1f1510" />
        <path d="M29 36 Q32 37.5 35 36" fill="none" stroke="#8a4d35" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (speaker === 'Mộc Lan') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        className="shrink-0 rounded-xl border border-[#e2b25c]/65 bg-[#231812] shadow-[0_0_12px_rgba(226,178,92,0.28)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="mocLanBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#322014" />
            <stop offset="100%" stopColor="#140d09" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="12" fill="url(#mocLanBg)" />
        {/* Collar & tunic */}
        <path d="M12 62 C14 48, 22 44, 32 44 C42 44, 50 48, 52 62 Z" fill="#8f4620" />
        <path d="M23 45 L32 54 L41 45" fill="none" stroke="#f3cf7a" strokeWidth="2.2" />
        {/* Hair & bun */}
        <circle cx="32" cy="14" r="7" fill="#1e1510" />
        <path d="M21 14 L43 12" stroke="#f3cf7a" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="44" cy="12" r="2.2" fill="#38d9c0" />
        <path d="M19 31 C19 16, 45 16, 45 31 L44 41 L20 41 Z" fill="#231812" />
        {/* Face */}
        <circle cx="32" cy="30" r="11" fill="#f7d8b6" />
        {/* Eyes & warm smile */}
        <circle cx="27.5" cy="30.5" r="1.5" fill="#1e1510" />
        <circle cx="36.5" cy="30.5" r="1.5" fill="#1e1510" />
        <path d="M28.5 35.5 Q32 38 35.5 35.5" fill="none" stroke="#9e523a" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: Lạc Ông
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className="shrink-0 rounded-xl border border-[#f0c975]/75 bg-[#22180d] shadow-[0_0_14px_rgba(240,201,117,0.3)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lacOngBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#352512" />
          <stop offset="100%" stopColor="#140e08" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="12" fill="url(#lacOngBg)" />
      {/* Bronze ceremonial robe */}
      <path d="M10 62 C13 46, 21 42, 32 42 C43 42, 51 46, 54 62 Z" fill="#68451b" />
      <path d="M20 44 L32 54 L44 44" fill="none" stroke="#f0c975" strokeWidth="2.4" />
      {/* Traditional khăn đóng headband */}
      <path d="M19 25 C19 13, 45 13, 45 25 Z" fill="#4f3314" stroke="#e2b25c" strokeWidth="1.8" />
      {/* Face */}
      <circle cx="32" cy="29" r="10.5" fill="#eec49a" />
      {/* White brows & beard */}
      <path d="M24 26 Q27 24.5 29.5 26 M34.5 26 Q37 24.5 40 26" fill="none" stroke="#f5efe6" strokeWidth="2" strokeLinecap="round" />
      <circle cx="27.5" cy="29" r="1.4" fill="#231810" />
      <circle cx="36.5" cy="29" r="1.4" fill="#231810" />
      <path d="M22 33 C22 44, 27 52, 32 54 C37 52, 42 44, 42 33 C38 36, 26 36, 22 33 Z" fill="#f2ece2" />
    </svg>
  );
}

function speakerColor(speaker: TutorialSpeaker): string {
  if (speaker === 'Lạc Vũ') return 'text-[#38d9c0]';
  if (speaker === 'Mộc Lan') return 'text-[#f5b942]';
  return 'text-[#f3cf7a]';
}

interface TutorialOverlayProps {
  tutorial: TutorialStepEntry;
  overrideText?: string;
  practiceError?: string | null;
  onConfirm: () => void;
}

export function TutorialOverlay({
  tutorial,
  overrideText,
  practiceError,
  onConfirm,
}: TutorialOverlayProps) {
  const isPractice = Boolean(tutorial.requiresPractice);
  const region = tutorial.targetRegion;

  const lines: TutorialDialogueLine[] =
    overrideText && tutorial.lines.length > 0
      ? [{ ...tutorial.lines[0], text: overrideText }, ...tutorial.lines.slice(1)]
      : tutorial.lines;

  // Position card so it never covers the spotlighted target
  const cardPositionClass =
    region === 'item-btn'
      ? 'items-center justify-center pb-16'
      : region === 'boss-qte' || region === 'boss-top'
      ? 'items-end justify-center pb-16'
      : isPractice
      ? 'items-end justify-center pb-[68px]'
      : 'items-center justify-center';

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col p-3.5 ${cardPositionClass} ${
        isPractice ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Dimmed 65% backdrop or Spotlight Cutout */}
      {region === 'none' && (
        <div className="pointer-events-none absolute inset-0 bg-[#080604]/68 backdrop-blur-[1.5px]" />
      )}

      {region === 'spirit-bar' && (
        <div
          className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 h-[196px] w-[50px] rounded-2xl border-2 border-[#38d9c0] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_24px_rgba(56,217,192,0.75)]"
        >
          <div className="absolute left-full ml-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg border border-[#38d9c0]/65 bg-[#0e221f]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#5eead4] whitespace-nowrap shadow-lg">
            <span>← LINH LỰC 100/100</span>
          </div>
        </div>
      )}

      {region === 'tukhi-bar' && (
        <div
          className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-[196px] w-[52px] rounded-2xl border-2 border-[#f3cf7a] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_24px_rgba(243,207,122,0.75)]"
        >
          <div className="absolute right-full mr-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg border border-[#f3cf7a]/65 bg-[#24190c]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#fde68a] whitespace-nowrap shadow-lg">
            <span>TỤ KHÍ 10/100 →</span>
          </div>
        </div>
      )}

      {region === 'item-btn' && (
        <div
          className="pointer-events-none absolute bottom-1.5 right-1.5 h-[54px] w-[178px] rounded-2xl border-2 border-[#fde047] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_28px_rgba(253,224,71,0.85)] animate-pulse"
        >
          <div className="absolute -top-9 right-1 flex items-center gap-1 rounded-lg border border-[#fde047]/70 bg-[#261a0a]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#fef08a] whitespace-nowrap shadow-lg">
            <Hand className="h-3.5 w-3.5" />
            <span>Nhấn pháp khí ở đây</span>
          </div>
        </div>
      )}

      {region === 'boss-qte' && (
        <div
          className="pointer-events-none absolute top-[54px] left-1/2 -translate-x-1/2 h-[168px] w-[236px] rounded-3xl border-2 border-[#f3cf7a] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_28px_rgba(243,207,122,0.65)]"
        />
      )}

      {region === 'boss-top' && (
        <div
          className="pointer-events-none absolute top-[46px] left-1/2 -translate-x-1/2 h-[142px] w-[270px] rounded-3xl border-2 border-[#f87171]/80 shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_26px_rgba(239,68,68,0.55)]"
        />
      )}

      {/* Dramatic Boss Title Card for TUT14 */}
      {tutorial.headline && (
        <div className="relative z-10 mb-3 w-full max-w-[356px] rounded-2xl border border-[#f87171]/60 bg-gradient-to-b from-[#2b100e]/94 to-[#160a09]/96 px-4 py-3 text-center shadow-[0_12px_32px_rgba(0,0,0,0.8)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#fca5a5]">
            Đại Yêu Xuất Thế
          </p>
          <h2 className="mt-0.5 font-display text-3xl font-bold tracking-wide text-[#faf0dc]">
            {tutorial.headline}
          </h2>
          {tutorial.subheadline && (
            <p className="text-xs font-semibold text-[#f3cf7a]">{tutorial.subheadline}</p>
          )}
        </div>
      )}

      {/* Practice Error Callout */}
      {isPractice && practiceError && (
        <div className="relative z-10 mb-2 flex items-center gap-1.5 rounded-xl border border-[#f87171]/70 bg-[#2a0c0c]/92 px-3.5 py-1.5 text-xs font-bold text-[#fecaca] shadow-lg">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#f87171]" />
          <span>{practiceError}</span>
        </div>
      )}

      {/* Đông Sơn Framed Dialogue Box */}
      <div
        className={`relative z-10 w-full max-w-[360px] rounded-2xl border-2 border-[#d4a24c]/75 bg-gradient-to-b from-[#241a10]/96 to-[#140e09]/97 p-3.5 shadow-[0_18px_46px_rgba(0,0,0,0.82),inset_0_1px_0_rgba(255,232,175,0.22)] ${
          isPractice ? 'pointer-events-none' : 'pointer-events-auto'
        }`}
      >
        {/* Subtle Đông Sơn corner diamonds */}
        <span className="pointer-events-none absolute top-1.5 left-1.5 h-1.5 w-1.5 rotate-45 bg-[#e2b25c]/75" />
        <span className="pointer-events-none absolute top-1.5 right-1.5 h-1.5 w-1.5 rotate-45 bg-[#e2b25c]/75" />
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-1.5 w-1.5 rotate-45 bg-[#e2b25c]/75" />
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-1.5 w-1.5 rotate-45 bg-[#e2b25c]/75" />

        {tutorial.badgeLabel && (
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#d4a24c]/25 pb-1.5">
            <span className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#38d9c0]">
              <Sparkles className="h-3 w-3" />
              {tutorial.badgeLabel}
            </span>
          </div>
        )}

        <div className="space-y-2.5">
          {lines.map((line, idx) => (
            <div key={idx} className="flex items-start gap-3">
              <CharacterPortrait speaker={line.speaker} size={50} />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-extrabold tracking-wide ${speakerColor(line.speaker)}`}>
                  {line.speaker}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#f4ede2]">{line.text}</p>
              </div>
            </div>
          ))}
        </div>

        {tutorial.bullets && tutorial.bullets.length > 0 && (
          <ul className="mt-2.5 space-y-1 rounded-xl border border-[#d4a24c]/20 bg-[#100b07]/75 px-3 py-2 text-[11px] leading-snug text-[#d9cbb8]">
            {tutorial.bullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <span className="mt-0.5 text-[#38d9c0]">•</span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}

        {isPractice ? (
          <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-[#38d9c0]/35 bg-[#0e221f]/80 px-3 py-2 text-[11px] font-bold text-[#5eead4]">
            <Hand className="h-3.5 w-3.5" />
            <span>Vẽ trực tiếp lên màn hình để tiếp tục</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onConfirm}
            className="game-btn-gold mt-3 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer"
          >
            <span>{tutorial.confirmLabel || 'Tiếp tục'}</span>
            {tutorial.confirmLabel === 'Đã hiểu' ? (
              <Check className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

interface TutorialQuickToastProps {
  speaker?: TutorialSpeaker;
  text: string;
  onDismiss?: () => void;
}

export function TutorialQuickToast({ speaker, text, onDismiss }: TutorialQuickToastProps) {
  return (
    <div
      className={`absolute inset-x-3 top-[66px] z-25 flex justify-center ${
        onDismiss ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="flex w-full max-w-[356px] items-center gap-2.5 rounded-xl border border-[#d4a24c]/60 bg-[#1a130c]/92 px-3 py-2 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md">
        {speaker ? (
          <CharacterPortrait speaker={speaker} size={40} />
        ) : (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#38d9c0]/45 bg-[#102622]">
            <Sparkles className="h-4 w-4 text-[#38d9c0]" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {speaker && (
            <span className={`block text-[10px] font-extrabold ${speakerColor(speaker)}`}>
              {speaker}
            </span>
          )}
          <p className="text-[11px] font-medium leading-snug text-[#f4ede2]">{text}</p>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Đóng thông báo"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#cbbda6] hover:bg-white/10 hover:text-[#faf0dc] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
