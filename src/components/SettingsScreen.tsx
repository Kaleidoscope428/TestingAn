import { useRef, useState } from 'react';
import {
  ArrowLeft,
  AudioLines,
  BookOpen,
  Check,
  ChevronRight,
  Database,
  Gamepad2,
  Globe,
  Layers,
  Monitor,
  Music,
  RotateCcw,
  Smartphone,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { audioManager } from '../services/audioManager';

interface SettingsScreenProps {
  onBack: () => void;
}

type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH';
type LanguageChoice = 'vi' | 'en';

function SectionCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="relative pt-3">
      {/* Overlapping Brown Header Tab */}
      <div className="relative z-10 ml-3 -mb-3 inline-flex items-center gap-1.5 rounded-lg border border-[#c69754] bg-gradient-to-b from-[#7a5230] to-[#5d3c20] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#f8ecd2] shadow-[0_3px_8px_rgba(0,0,0,0.45)]">
        <span className="text-[#f0cf8b]">{icon}</span>
        <span>{title}</span>
      </div>

      {/* Parchment Body */}
      <div
        className="relative rounded-xl border border-[#c9a96e] bg-[#f2e5c6] px-3.5 pt-5 pb-3 text-[#2f1e12] shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
        style={{
          clipPath:
            'polygon(10px 0, calc(100% - 10px) 0, 100% 10px, 100% calc(100% - 10px), calc(100% - 10px) 100%, 10px 100%, 0 calc(100% - 10px), 0 10px)',
        }}
      >
        <div className="pointer-events-none absolute inset-[3px] rounded-lg border border-[#d6bc87]/75" />
        <div className="relative z-10">{children}</div>
      </div>
    </section>
  );
}

function AudioSliderRow({
  icon,
  label,
  value,
  onChange,
  onPreviewRelease,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  onChange: (next: number) => void;
  onPreviewRelease?: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5 py-2.5 first:pt-1 last:pb-1">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <span className="shrink-0 text-[#4a321e]">{icon}</span>
        <span className="truncate text-[11px] font-extrabold uppercase tracking-tight text-[#2f1e12]">
          {label}
        </span>
      </div>

      {/* Custom Olive-Green & Diamond-Thumb Slider */}
      <div className="relative flex h-7 w-[112px] sm:w-[126px] shrink-0 items-center select-none">
        <div className="h-[5px] w-full overflow-hidden rounded-full bg-[#6d4c31]">
          <div
            className="h-full rounded-full bg-[#596e3b]"
            style={{ width: `${value}%` }}
          />
        </div>
        {/* Diamond Thumb */}
        <div
          className="pointer-events-none absolute top-1/2 flex h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rotate-45 items-center justify-center border-[1.5px] border-[#7a5429] bg-[#f7ebd1] shadow-sm"
          style={{ left: `${value}%` }}
        >
          <div className="h-1.5 w-1.5 border border-[#b48a4e]/75 bg-[#e6cb8e]" />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          aria-label={label}
          onChange={(e) => onChange(Number(e.target.value))}
          onPointerUp={onPreviewRelease}
          onKeyUp={onPreviewRelease}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>

      <span className="w-9 shrink-0 text-right font-mono text-[11px] font-extrabold text-[#2f1e12] tabular-nums">
        {value}%
      </span>
    </div>
  );
}

function DemoTogglePill({
  checked,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={`relative flex h-7 w-[72px] shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked
          ? 'border-[#485b2f] bg-[#596e3b]'
          : 'border-[#aba08a] bg-[#d6d0bf]'
      }`}
    >
      <span
        className={`absolute top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border border-[#a99b82] bg-[#faf7ef] shadow transition-all duration-150 ${
          checked ? 'left-[47px]' : 'left-[3px]'
        }`}
      />
      <span
        className={`w-full text-[10px] font-extrabold uppercase tracking-wide transition-all ${
          checked
            ? 'pr-6 text-left pl-2.5 text-[#f7f2e3]'
            : 'pl-6 text-right pr-2.5 text-[#756d5f]'
        }`}
      >
        {checked ? 'BẬT' : 'TẮT'}
      </span>
    </button>
  );
}

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const initialVolumes = audioManager.getVolumeSettings();
  const [masterVol, setMasterVol] = useState<number>(initialVolumes.masterVolume);
  const [bgmVol, setBgmVol] = useState<number>(initialVolumes.bgmVolume);
  const [sfxVol, setSfxVol] = useState<number>(initialVolumes.sfxVolume);
  const lastPreviewAtRef = useRef<number>(0);

  // Purely interactive UI demo states (non-functional per user spec)
  const [hapticOn, setHapticOn] = useState(false);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('HIGH');
  const [assistEffectsOn, setAssistEffectsOn] = useState(false);
  const [language, setLanguage] = useState<LanguageChoice>('vi');
  const [guideTapped, setGuideTapped] = useState(false);
  const [resetDemoTapped, setResetDemoTapped] = useState(false);

  const playSfxPreview = () => {
    const now = performance.now();
    if (now - lastPreviewAtRef.current < 140) return;
    lastPreviewAtRef.current = now;
    audioManager.playUiClick();
  };

  const handleMasterChange = (val: number) => {
    setMasterVol(val);
    audioManager.setMasterVolume(val);
  };

  const handleBgmChange = (val: number) => {
    setBgmVol(val);
    audioManager.setBgmVolume(val);
  };

  const handleSfxChange = (val: number) => {
    setSfxVol(val);
    audioManager.setSfxVolume(val);
  };

  return (
    <div className="relative flex h-full flex-col bg-[#281a11] text-[#f4e6c8]">
      {/* Top Bar */}
      <header className="relative flex shrink-0 items-center justify-center border-b border-[#7a562d]/70 bg-[#23160e] px-4 py-3">
        <button
          type="button"
          onClick={() => {
            audioManager.playPanelClose();
            onBack();
          }}
          aria-label="Quay lại"
          className="absolute left-3.5 flex h-9 w-11 items-center justify-center border border-[#c6954e] bg-gradient-to-b from-[#49301b] to-[#2e1e11] text-[#f3d48c] shadow-md transition-transform active:scale-95 cursor-pointer"
          style={{
            clipPath:
              'polygon(20% 0, 80% 0, 100% 50%, 80% 100%, 20% 100%, 0 50%)',
          }}
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.5]" />
        </button>

        <h1 className="font-display text-2xl font-bold tracking-wider text-[#f3e5c6] uppercase">
          CÀI ĐẶT
        </h1>
      </header>

      {/* Scrollable Inner Bronze Frame */}
      <div className="flex-1 overflow-hidden p-3">
        <div className="no-scrollbar h-full overflow-y-auto rounded-2xl border border-[#7c5930]/60 bg-[#24170f]/80 px-3 py-3.5 space-y-4">
          {/* 1. ÂM THANH (Real Audio Engine Controls) */}
          <SectionCard icon={<Music className="h-3.5 w-3.5" />} title="ÂM THANH">
            <div className="divide-y divide-[#cdb482]/65">
              <AudioSliderRow
                icon={<Volume2 className="h-4 w-4" />}
                label="ÂM LƯỢNG TỔNG"
                value={masterVol}
                onChange={handleMasterChange}
                onPreviewRelease={playSfxPreview}
              />
              <AudioSliderRow
                icon={<Music className="h-4 w-4" />}
                label="NHẠC NỀN (BGM)"
                value={bgmVol}
                onChange={handleBgmChange}
              />
              <AudioSliderRow
                icon={<AudioLines className="h-4 w-4" />}
                label="HIỆU ỨNG ÂM THANH (SFX)"
                value={sfxVol}
                onChange={handleSfxChange}
                onPreviewRelease={playSfxPreview}
              />
            </div>
          </SectionCard>

          {/* 2. ĐIỀU KHIỂN (Interactive Demo UI) */}
          <SectionCard icon={<Gamepad2 className="h-3.5 w-3.5" />} title="ĐIỀU KHIỂN">
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex min-w-0 items-center gap-2">
                <Smartphone className="h-4 w-4 shrink-0 text-[#4a321e]" />
                <span className="text-[11px] font-extrabold uppercase leading-tight text-[#2f1e12]">
                  RUNG PHẢN HỒI KHI VẼ KÝ TỰ
                </span>
              </div>
              <DemoTogglePill
                checked={hapticOn}
                ariaLabel="Rung phản hồi khi vẽ ký tự"
                onToggle={() => {
                  audioManager.playUiClick();
                  setHapticOn((prev) => !prev);
                }}
              />
            </div>
          </SectionCard>

          {/* 3. HIỂN THỊ (Interactive Demo UI) */}
          <SectionCard icon={<Monitor className="h-3.5 w-3.5" />} title="HIỂN THỊ">
            <div className="divide-y divide-[#cdb482]/65">
              <div className="flex items-center justify-between gap-2 pb-2.5 pt-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Layers className="h-4 w-4 shrink-0 text-[#4a321e]" />
                  <span className="text-[11px] font-extrabold uppercase leading-tight text-[#2f1e12]">
                    CHẤT LƯỢNG ĐỒ HỌA
                  </span>
                </div>

                <div className="flex shrink-0 items-center rounded-full border border-[#8e6f47] bg-[#efe1bf] p-0.5">
                  {(
                    [
                      { id: 'LOW', label: 'THẤP' },
                      { id: 'MEDIUM', label: 'TRUNG BÌNH' },
                      { id: 'HIGH', label: 'CAO' },
                    ] as const
                  ).map((opt) => {
                    const active = graphicsQuality === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          audioManager.playUiClick();
                          setGraphicsQuality(opt.id);
                        }}
                        className={`rounded-full px-2 py-1 text-[10px] font-extrabold uppercase transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#596e3b] text-[#faf3e0] shadow-xs'
                            : 'text-[#3b2819] hover:text-[#1f130a]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2.5 pb-0.5">
                <div className="flex min-w-0 items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#4a321e]" />
                  <span className="text-[11px] font-extrabold uppercase leading-tight text-[#2f1e12]">
                    HIỆU ỨNG BỔ TRỢ
                  </span>
                </div>
                <DemoTogglePill
                  checked={assistEffectsOn}
                  ariaLabel="Hiệu ứng bổ trợ"
                  onToggle={() => {
                    audioManager.playUiClick();
                    setAssistEffectsOn((prev) => !prev);
                  }}
                />
              </div>
            </div>
          </SectionCard>

          {/* 4. NGÔN NGỮ (Interactive Demo UI) */}
          <SectionCard icon={<Globe className="h-3.5 w-3.5" />} title="NGÔN NGỮ">
            <div className="grid grid-cols-2 gap-2.5 py-0.5">
              {(
                [
                  { id: 'vi', label: 'TIẾNG VIỆT' },
                  { id: 'en', label: 'ENGLISH' },
                ] as const
              ).map((lang) => {
                const active = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => {
                      audioManager.playUiClick();
                      setLanguage(lang.id);
                    }}
                    style={{
                      clipPath:
                        'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
                    }}
                    className={`flex min-h-[38px] items-center justify-center gap-1.5 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#596e3b] text-[#faf3e0] shadow-sm'
                        : 'bg-[#e7d6af] text-[#3a2617] hover:bg-[#dec99b]'
                    }`}
                  >
                    {active && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>
          </SectionCard>

          {/* 5. HƯỚNG DẪN (Interactive Demo UI) */}
          <SectionCard icon={<BookOpen className="h-3.5 w-3.5" />} title="HƯỚNG DẪN">
            <button
              type="button"
              onClick={() => {
                audioManager.playUiClick();
                setGuideTapped((prev) => !prev);
              }}
              style={{
                clipPath:
                  'polygon(10px 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0 50%)',
              }}
              className="flex min-h-[38px] items-center gap-2 bg-[#e8d8b4] px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#2f1e12] transition-colors hover:bg-[#dfcba0] cursor-pointer"
            >
              <Gamepad2 className="h-4 w-4 text-[#4a321e]" />
              <span>HƯỚNG DẪN CHƠI</span>
              <ChevronRight
                className={`h-3.5 w-3.5 transition-transform ${
                  guideTapped ? 'rotate-90' : ''
                }`}
              />
            </button>
            {guideTapped && (
              <p className="mt-2 rounded-lg border border-[#c6aa74]/70 bg-[#eadbb8] px-2.5 py-1.5 text-[11px] font-semibold text-[#4c3420]">
                Mục minh họa tương tác (xem hướng dẫn đầy đủ tại nút Hướng dẫn ở sảnh chính).
              </p>
            )}
          </SectionCard>

          {/* 6. DỮ LIỆU (Interactive Demo UI) */}
          <SectionCard icon={<Database className="h-3.5 w-3.5" />} title="DỮ LIỆU">
            <div className="flex items-center justify-between gap-2 py-0.5">
              <div className="flex min-w-0 items-center gap-2">
                <RotateCcw className="h-4 w-4 shrink-0 text-[#4a321e]" />
                <span className="text-[11px] font-extrabold uppercase leading-tight text-[#2f1e12]">
                  ĐẶT LẠI TIẾN TRÌNH TRÒ CHƠI
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  audioManager.playUiClick();
                  setResetDemoTapped((prev) => !prev);
                }}
                style={{
                  clipPath:
                    'polygon(8px 0, calc(100% - 8px) 0, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0 50%)',
                }}
                className={`shrink-0 px-4 py-1.5 text-[11px] font-extrabold uppercase tracking-wide text-[#faf0dc] shadow transition-colors cursor-pointer ${
                  resetDemoTapped
                    ? 'bg-[#596e3b] hover:bg-[#4e6133]'
                    : 'bg-[#aa221d] hover:bg-[#931c18]'
                }`}
              >
                {resetDemoTapped ? 'ĐÃ BẤM THỬ' : 'ĐẶT LẠI'}
              </button>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
