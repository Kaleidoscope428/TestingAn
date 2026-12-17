import { useState } from 'react';
import { Hand } from 'lucide-react';
import type {
  TutorialDialogueLine,
  TutorialSpeaker,
  TutorialStepEntry,
} from '../types/game';
import { DuoIcon, LAC_ONG_UI } from './GameIcon';
import { audioManager } from '../services/audioManager';

export function CharacterPortrait({
  speaker,
  size = 52,
}: {
  speaker: TutorialSpeaker;
  size?: number;
}) {
  const [imgErr, setImgErr] = useState(false);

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

  // Default: Lạc Ông V2 illustrated portrait with crisp fallback
  return (
    <div
      style={{ width: size, height: size }}
      className="shrink-0 overflow-hidden rounded-xl border border-[#f0c975]/70 bg-radial from-[#382714] to-[#17110a] shadow-[0_0_14px_rgba(240,201,117,0.28)] flex items-end justify-center"
      aria-hidden="true"
    >
      {!imgErr ? (
        <img
          src={LAC_ONG_UI.portrait}
          alt="Lạc Ông"
          draggable={false}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="h-full w-full object-contain scale-110 select-none"
        />
      ) : (
        <span className="mb-1.5 font-display text-sm font-bold text-[#f3cf7a]">LÔ</span>
      )}
    </div>
  );
}

function speakerColor(speaker: TutorialSpeaker, parchment = false): string {
  if (parchment) {
    if (speaker === 'Lạc Vũ') return 'text-[#0e6b5c]';
    if (speaker === 'Mộc Lan') return 'text-[#8c4a16]';
    return 'text-[#6c3d12]';
  }
  if (speaker === 'Lạc Vũ') return 'text-[#38d9c0]';
  if (speaker === 'Mộc Lan') return 'text-[#f5b942]';
  return 'text-[#f3cf7a]';
}

interface TutorialOverlayProps {
  tutorial: TutorialStepEntry;
  overrideText?: string;
  practiceError?: string | null;
  bossQteTopPx?: number;
  bossTopPx?: number;
  onConfirm: () => void;
}

export function TutorialOverlay({
  tutorial,
  overrideText,
  practiceError,
  bossQteTopPx,
  bossTopPx,
  onConfirm,
}: TutorialOverlayProps) {
  const [portraitErr, setPortraitErr] = useState(false);
  const [dialogueErr, setDialogueErr] = useState(false);
  const [nameErr, setNameErr] = useState(false);
  const [nextErr, setNextErr] = useState(false);

  const isPractice = Boolean(tutorial.requiresPractice);
  const region = tutorial.targetRegion;

  const lines: TutorialDialogueLine[] =
    overrideText && tutorial.lines.length > 0
      ? [{ ...tutorial.lines[0], text: overrideText }, ...tutorial.lines.slice(1)]
      : tutorial.lines;

  const primarySpeaker: TutorialSpeaker = lines[0]?.speaker ?? 'Lạc Ông';
  const showLacOngHero = primarySpeaker === 'Lạc Ông';

  // Position card so it never covers the spotlighted target
  const cardPositionClass =
    region === 'item-btn'
      ? 'items-center justify-center pb-14'
      : region === 'boss-qte' || region === 'boss-top'
      ? 'items-end justify-center pb-14'
      : isPractice
      ? 'items-end justify-center pb-[64px]'
      : 'items-end justify-center pb-8';

  return (
    <div
      className={`absolute inset-0 z-30 flex flex-col p-3 ${cardPositionClass} ${
        isPractice ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Dimmed 65% backdrop or Spotlight Cutout */}
      {region === 'none' && (
        <div className="pointer-events-none absolute inset-0 bg-[#080604]/64 backdrop-blur-[1.5px]" />
      )}

      {region === 'spirit-bar' && (
        <div className="pointer-events-none absolute left-1.5 top-1/2 -translate-y-1/2 h-[168px] sm:h-[196px] w-[46px] rounded-2xl border-2 border-[#38d9c0] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_24px_rgba(56,217,192,0.75)]">
          <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg border border-[#38d9c0]/65 bg-[#0e221f]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#5eead4] whitespace-nowrap shadow-lg">
            <span>← LINH LỰC 100/100</span>
          </div>
        </div>
      )}

      {region === 'tukhi-bar' && (
        <div className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-[168px] sm:h-[196px] w-[48px] rounded-2xl border-2 border-[#f3cf7a] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_24px_rgba(243,207,122,0.75)]">
          <div className="absolute right-full mr-2 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-lg border border-[#f3cf7a]/65 bg-[#24190c]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#fde68a] whitespace-nowrap shadow-lg">
            <span>TỤ KHÍ 10/100 →</span>
          </div>
        </div>
      )}

      {region === 'item-btn' && (
        <div className="pointer-events-none absolute bottom-1.5 right-1.5 h-[54px] w-[178px] rounded-2xl border-2 border-[#fde047] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_28px_rgba(253,224,71,0.85)] animate-pulse">
          <div className="absolute -top-9 right-1 flex items-center gap-1 rounded-lg border border-[#fde047]/70 bg-[#261a0a]/95 px-2.5 py-1 text-[11px] font-extrabold text-[#fef08a] whitespace-nowrap shadow-lg">
            <Hand className="h-3.5 w-3.5" />
            <span>Nhấn pháp khí ở đây</span>
          </div>
        </div>
      )}

      {region === 'boss-qte' && (
        <div
          style={{ top: `${Math.max(48, (bossQteTopPx ?? 72) - 18)}px` }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 h-[168px] w-[236px] rounded-3xl border-2 border-[#f3cf7a] shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_28px_rgba(243,207,122,0.65)]"
        />
      )}

      {region === 'boss-top' && (
        <div
          style={{ top: `${bossTopPx ?? 46}px` }}
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 h-[142px] w-[270px] rounded-3xl border-2 border-[#f87171]/80 shadow-[0_0_0_9999px_rgba(8,6,4,0.68),0_0_26px_rgba(239,68,68,0.55)]"
        />
      )}

      {/* Dramatic Boss Title Card for TUT14 */}
      {tutorial.headline && (
        <div className="relative z-10 mb-auto mt-8 w-full max-w-[min(92vw,356px)] self-center rounded-2xl border border-[#f87171]/60 bg-gradient-to-b from-[#2b100e]/94 to-[#160a09]/96 px-4 py-2.5 text-center shadow-[0_12px_32px_rgba(0,0,0,0.8)]">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#fca5a5]">
            Đại Yêu Xuất Thế
          </p>
          <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#faf0dc]">
            {tutorial.headline}
          </h2>
          {tutorial.subheadline && (
            <p className="text-xs font-semibold text-[#f3cf7a]">{tutorial.subheadline}</p>
          )}
        </div>
      )}

      {/* Practice Error Callout */}
      {isPractice && practiceError && (
        <div className="relative z-10 mb-2 flex items-center gap-1.5 self-center rounded-xl border border-[#f87171]/70 bg-[#2a0c0c]/92 px-3.5 py-1.5 text-xs font-bold text-[#fecaca] shadow-lg">
          <DuoIcon name="thong-tin" className="h-4 w-4" />
          <span>{practiceError}</span>
        </div>
      )}

      {/* HoMach-Lac-Ong-V2 Parchment Dialogue Box */}
      <div
        className={`relative z-10 w-full max-w-[min(94vw,362px)] self-center ${
          showLacOngHero && !isPractice ? 'mt-16' : showLacOngHero ? 'mt-10' : ''
        } ${isPractice ? 'pointer-events-none' : 'pointer-events-auto'}`}
      >
        {/* Floating Lạc Ông Portrait above Nameplate */}
        {showLacOngHero && !portraitErr && (
          <img
            src={LAC_ONG_UI.portrait}
            alt="Lạc Ông"
            draggable={false}
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setPortraitErr(true)}
            className={`pointer-events-none absolute select-none drop-shadow-[0_10px_18px_rgba(0,0,0,0.72)] ${
              isPractice
                ? '-top-[68px] left-4 h-[76px] w-[76px]'
                : '-top-[88px] left-3.5 h-[96px] w-[96px] sm:-top-[96px] sm:h-[106px] sm:w-[106px]'
            } object-contain`}
          />
        )}

        {/* Parchment Frame */}
        <div
          className={`relative overflow-visible rounded-2xl shadow-[0_18px_42px_rgba(0,0,0,0.82)] ${
            dialogueErr ? 'border-2 border-[#d4a24c] bg-[#f4e4c1]' : ''
          }`}
        >
          {/* Stretched official parchment box */}
          {!dialogueErr && (
            <img
              src={LAC_ONG_UI.dialogue}
              alt=""
              aria-hidden="true"
              draggable={false}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setDialogueErr(true)}
              className="pointer-events-none absolute inset-0 h-full w-full rounded-2xl object-fill select-none"
            />
          )}

          {/* Official Teal & Gold Nameplate */}
          <div
            className={`relative -top-4 left-4 inline-flex h-[36px] w-[130px] items-center justify-center ${
              nameErr ? 'rounded-xl border border-[#f0c975] bg-[#0f4c43]' : ''
            }`}
          >
            {!nameErr && (
              <img
                src={LAC_ONG_UI.name}
                alt=""
                aria-hidden="true"
                draggable={false}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setNameErr(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
              />
            )}
            <span className="relative z-10 font-display text-base font-bold tracking-wide text-[#ffdf92] drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
              {primarySpeaker}
            </span>
          </div>

          {/* Card Content over Parchment */}
          <div className="relative z-10 -mt-2 max-h-[46dvh] overflow-y-auto no-scrollbar px-4 sm:px-5 pb-3.5 pt-0.5 text-[#382118]">
            {tutorial.badgeLabel && (
              <div className="mb-1.5 flex items-center gap-1.5 border-b border-[#8a5e2b]/25 pb-1">
                <DuoIcon name="huong-dan" className="h-3.5 w-3.5" />
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0f5c50]">
                  {tutorial.badgeLabel}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              {lines.map((line, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  {(!showLacOngHero || idx > 0) && line.speaker !== primarySpeaker && (
                    <CharacterPortrait speaker={line.speaker} size={36} />
                  )}
                  <div className="min-w-0 flex-1">
                    {(idx > 0 || !showLacOngHero) && line.speaker !== primarySpeaker && (
                      <p
                        className={`text-[11px] font-extrabold tracking-wide ${speakerColor(
                          line.speaker,
                          true
                        )}`}
                      >
                        {line.speaker}
                      </p>
                    )}
                    <p className="text-[12.5px] sm:text-[13px] font-semibold leading-snug text-[#382118]">
                      {line.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {tutorial.bullets && tutorial.bullets.length > 0 && (
              <ul className="mt-2 space-y-1 rounded-xl border border-[#8f6430]/35 bg-[#e6d1a4]/75 px-3 py-2 text-[11px] font-medium leading-snug text-[#382118]">
                {tutorial.bullets.map((b, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="mt-0.5 font-extrabold text-[#0f5c50]">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {isPractice ? (
              <div className="mt-2.5 flex items-center justify-center gap-1.5 rounded-xl border border-[#0f5c50]/40 bg-[#0e3f37]/15 px-3 py-1.5 text-[11px] font-extrabold text-[#0b4d42]">
                <Hand className="h-3.5 w-3.5" />
                <span>Vẽ trực tiếp lên màn hình để tiếp tục</span>
              </div>
            ) : (
              <div className="mt-2.5 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    audioManager.playUiClick();
                    onConfirm();
                  }}
                  className="game-btn-gold inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-1.5 text-xs font-extrabold cursor-pointer shadow-md"
                >
                  <span>{tutorial.confirmLabel || 'Tiếp tục'}</span>
                  {tutorial.confirmLabel === 'Đã hiểu' || nextErr ? (
                    <DuoIcon name="xac-nhan" className="h-4 w-4" />
                  ) : (
                    <img
                      src={LAC_ONG_UI.next}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() => setNextErr(true)}
                      className="h-3.5 w-5 object-contain animate-pulse"
                    />
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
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
            <DuoIcon name="huong-dan" className="h-4 w-4" />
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
            onClick={() => {
              audioManager.playPanelClose();
              onDismiss();
            }}
            aria-label="Đóng thông báo"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#cbbda6] hover:bg-white/10 hover:text-[#faf0dc] cursor-pointer"
          >
            <DuoIcon name="dong" className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}

