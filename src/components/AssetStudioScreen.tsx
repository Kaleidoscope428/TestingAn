import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Image as ImageIcon,
  Music,
  PenTool,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  AUDIO_SLOT_META,
  IMAGE_SLOT_META,
  clearAudioOverride,
  clearImageOverride,
  clearSymbolOverride,
  getAssetPack,
  getEffectiveDemoSymbols,
  importAssetPack,
  processUploadedImageFile,
  readFileAsDataUrl,
  resetAllCustomAssets,
  resolveAudioSrc,
  resolveImageSrc,
  setAudioOverride,
  setImageOverride,
  setSymbolOverride,
  subscribeAssets,
  type AudioSlotKey,
  type CustomAssetPack,
  type ImageSlotKey,
} from '../services/assetStore';
import { strokesToCustomTemplate } from '../services/gestureRecognizer';
import type { Point2D, SymbolDefinition } from '../types/game';
import { SymbolGlyph } from './SymbolGlyph';

interface AssetStudioScreenProps {
  onBack: () => void;
}

type StudioTab = 'IMAGES' | 'SYMBOLS' | 'AUDIO';

export function AssetStudioScreen({ onBack }: AssetStudioScreenProps) {
  const [tab, setTab] = useState<StudioTab>('IMAGES');
  const [, setVersion] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [editingSymbol, setEditingSymbol] = useState<SymbolDefinition | null>(null);
  const packInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return subscribeAssets(() => setVersion((v) => v + 1));
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 2600);
  };

  const handleImagePick = async (
    key: ImageSlotKey,
    isBackground: boolean | undefined,
    file: File | null
  ) => {
    if (!file) return;
    try {
      const dataUrl = await processUploadedImageFile(file, isBackground ? 1080 : 384);
      await setImageOverride(key, dataUrl);
      flashStatus('Đã cập nhật hình ảnh');
    } catch {
      flashStatus('Không thể tải ảnh này');
    }
  };

  const handleAudioPick = async (key: AudioSlotKey, file: File | null) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      flashStatus('Vui lòng chọn file âm thanh nhỏ hơn 2MB');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await setAudioOverride(key, dataUrl);
      flashStatus('Đã cập nhật âm thanh');
    } catch {
      flashStatus('Không thể tải file âm thanh');
    }
  };

  const handleExportPack = () => {
    const pack = getAssetPack();
    const blob = new Blob([JSON.stringify(pack, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'homach-asset-pack.json';
    a.click();
    URL.revokeObjectURL(url);
    flashStatus('Đã xuất gói Asset JSON');
  };

  const handleImportPack = async (file: File | null) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CustomAssetPack;
      if (!parsed || parsed.version !== 1) {
        flashStatus('Tệp gói Asset không hợp lệ');
        return;
      }
      await importAssetPack(parsed);
      flashStatus('Đã nhập gói Asset thành công');
    } catch {
      flashStatus('Lỗi đọc tệp Asset JSON');
    }
  };

  const handleResetAll = async () => {
    await resetAllCustomAssets();
    flashStatus('Đã khôi phục toàn bộ Asset mặc định');
  };

  const demoSymbols = getEffectiveDemoSymbols();

  return (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#1a140f] to-[#110d0a] p-4 sm:p-5 text-[#f4ede2]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#d4a24c]/25 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="game-btn-wood flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-[#f4ede2] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại
        </button>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportPack}
            className="flex min-h-[40px] items-center gap-1 rounded-lg border border-[#d4a24c]/30 bg-[#1e1914] px-2.5 text-xs font-medium text-[#e2b25c] hover:border-[#d4a24c] cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Xuất
          </button>
          <button
            type="button"
            onClick={() => packInputRef.current?.click()}
            className="flex min-h-[40px] items-center gap-1 rounded-lg border border-[#38d9c0]/35 bg-[#132220] px-2.5 text-xs font-medium text-[#38d9c0] hover:border-[#38d9c0] cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Nhập
          </button>
          <input
            ref={packInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void handleImportPack(e.target.files?.[0] ?? null);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Title & Status */}
      <div className="mt-3">
        <h2 className="font-display text-2xl font-bold">Xưởng Thay Asset</h2>
        <p className="mt-0.5 text-xs text-[#cbbda6]">
          Chọn ảnh trực tiếp từ điện thoại, vẽ lại hình dạng ấn chú, hoặc nạp âm thanh mới và thử chơi ngay.
        </p>
        {statusMsg && (
          <p className="mt-2 rounded-lg border border-[#38d9c0]/40 bg-[#122623] px-3 py-1.5 text-xs text-[#38d9c0]">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-xl bg-[#1b1713] p-1 border border-[#32291f]">
        <button
          type="button"
          onClick={() => setTab('IMAGES')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'IMAGES'
              ? 'bg-[#d4a24c] text-[#17120c]'
              : 'text-[#cbbda6] hover:text-[#f4ede2]'
          }`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          Hình ảnh
        </button>
        <button
          type="button"
          onClick={() => setTab('SYMBOLS')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'SYMBOLS'
              ? 'bg-[#d4a24c] text-[#17120c]'
              : 'text-[#cbbda6] hover:text-[#f4ede2]'
          }`}
        >
          <PenTool className="h-3.5 w-3.5" />
          Ký tự
        </button>
        <button
          type="button"
          onClick={() => setTab('AUDIO')}
          className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            tab === 'AUDIO'
              ? 'bg-[#d4a24c] text-[#17120c]'
              : 'text-[#cbbda6] hover:text-[#f4ede2]'
          }`}
        >
          <Music className="h-3.5 w-3.5" />
          Âm thanh
        </button>
      </div>

      {/* Tab Content */}
      <div className="no-scrollbar mt-3 flex-1 space-y-2.5 overflow-y-auto">
        {tab === 'IMAGES' &&
          IMAGE_SLOT_META.map((slot) => {
            const currentSrc = resolveImageSrc(slot.key);
            return (
              <div
                key={slot.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#32291f] bg-[#1b1713] p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#3e3326] bg-[#120f0c]">
                    {currentSrc ? (
                      <img
                        src={currentSrc}
                        alt={slot.label}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-[#6b5d4d]" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#f4ede2] truncate">
                      {slot.label}
                    </p>
                    <p className="text-[11px] text-[#9c8e7a] truncate">
                      {slot.group} · {currentSrc ? 'Đã tùy chỉnh' : slot.hint}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {currentSrc && (
                    <button
                      type="button"
                      onClick={() => void clearImageOverride(slot.key)}
                      aria-label={`Khôi phục ${slot.label}`}
                      className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#3e3326] text-[#cbbda6] hover:text-[#f87171] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  )}
                  <label className="flex min-h-[40px] items-center rounded-lg bg-[#2a2116] border border-[#d4a24c]/40 px-3 text-xs font-semibold text-[#e2b25c] hover:border-[#d4a24c] cursor-pointer whitespace-nowrap">
                    Chọn ảnh
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        void handleImagePick(
                          slot.key,
                          slot.isBackground,
                          e.target.files?.[0] ?? null
                        );
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            );
          })}

        {tab === 'SYMBOLS' &&
          demoSymbols.map((sym) => (
            <div
              key={sym.symbolId}
              className="rounded-xl border border-[#32291f] bg-[#1b1713] p-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#3e3326] bg-[#120f0c]">
                    <SymbolGlyph symbolId={sym.symbolId} size={30} strokeWidth={9} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#f4ede2] truncate">
                      {sym.displayName} ({sym.codeName})
                    </p>
                    <p className="text-[11px] text-[#9c8e7a]">
                      {sym.strokeCount} nét · Ngưỡng {Math.round(sym.recognitionThreshold * 100)}%
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void clearSymbolOverride(sym.symbolId)}
                    aria-label={`Khôi phục ${sym.displayName}`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#3e3326] text-[#cbbda6] hover:text-[#f87171] cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingSymbol(sym)}
                    className="min-h-[40px] rounded-lg bg-[#d4a24c] px-3 text-xs font-bold text-[#17120c] hover:bg-[#e2b25c] cursor-pointer whitespace-nowrap"
                  >
                    Vẽ lại nét
                  </button>
                </div>
              </div>
            </div>
          ))}

        {tab === 'AUDIO' &&
          AUDIO_SLOT_META.map((slot) => {
            const currentSrc = resolveAudioSrc(slot.key);
            return (
              <div
                key={slot.key}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#32291f] bg-[#1b1713] p-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#f4ede2] truncate">
                    {slot.label}
                  </p>
                  <p className="text-[11px] text-[#9c8e7a] truncate">
                    {currentSrc ? 'Đã thay âm thanh riêng' : slot.hint}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {currentSrc && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const audio = new Audio(currentSrc);
                          void audio.play();
                        }}
                        className="min-h-[40px] rounded-lg border border-[#38d9c0]/40 px-2.5 text-xs font-medium text-[#38d9c0] cursor-pointer"
                      >
                        Nghe
                      </button>
                      <button
                        type="button"
                        onClick={() => void clearAudioOverride(slot.key)}
                        aria-label={`Khôi phục ${slot.label}`}
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#3e3326] text-[#cbbda6] hover:text-[#f87171] cursor-pointer"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </>
                  )}
                  <label className="flex min-h-[40px] items-center rounded-lg bg-[#2a2116] border border-[#d4a24c]/40 px-3 text-xs font-semibold text-[#e2b25c] hover:border-[#d4a24c] cursor-pointer whitespace-nowrap">
                    Chọn file
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        void handleAudioPick(slot.key, e.target.files?.[0] ?? null);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            );
          })}
      </div>

      {/* Footer reset */}
      <div className="mt-3 border-t border-[#d4a24c]/15 pt-3 flex items-center justify-between">
        <span className="text-[11px] text-[#8d7f6c]">
          Tự động lưu trên thiết bị này
        </span>
        <button
          type="button"
          onClick={() => void handleResetAll()}
          className="min-h-[40px] px-2 text-xs font-medium text-[#f87171] hover:underline cursor-pointer"
        >
          Khôi phục toàn bộ mặc định
        </button>
      </div>

      {/* Symbol Customizer Modal */}
      {editingSymbol && (
        <SymbolTemplateModal
          symbol={editingSymbol}
          onClose={() => setEditingSymbol(null)}
          onSave={async (payload) => {
            await setSymbolOverride(editingSymbol.symbolId, payload);
            setEditingSymbol(null);
            flashStatus(`Đã cập nhật ký tự ${payload.displayName}`);
          }}
        />
      )}
    </div>
  );
}

interface SymbolTemplateModalProps {
  symbol: SymbolDefinition;
  onClose: () => void;
  onSave: (override: {
    displayName: string;
    color: string;
    recognitionThreshold: number;
    svgPaths: string[];
    gestureTemplates: Point2D[][][];
    strokeCount: number;
    minStrokes: number;
    maxStrokes: number;
    guideHint: string;
  }) => Promise<void>;
}

function SymbolTemplateModal({ symbol, onClose, onSave }: SymbolTemplateModalProps) {
  const [displayName, setDisplayName] = useState(symbol.displayName);
  const [color, setColor] = useState(symbol.color);
  const [threshold, setThreshold] = useState(symbol.recognitionThreshold);
  const [strokes, setStrokes] = useState<Point2D[][]>([]);
  const [current, setCurrent] = useState<Point2D[]>([]);
  const [drawing, setDrawing] = useState(false);

  const getPt = (e: React.PointerEvent<SVGSVGElement>): Point2D => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 260,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 220,
    };
  };

  const handleSave = async () => {
    if (strokes.length === 0) return;
    const { template, svgPaths } = strokesToCustomTemplate(strokes);
    await onSave({
      displayName: displayName.trim() || symbol.displayName,
      color,
      recognitionThreshold: threshold,
      svgPaths,
      gestureTemplates: [template],
      strokeCount: strokes.length,
      minStrokes: strokes.length,
      maxStrokes: Math.max(strokes.length, 2),
      guideHint: `Mẫu tùy chỉnh (${strokes.length} nét)`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-[#d4a24c]/35 bg-[#1b1713] p-5 text-[#f4ede2]">
        <h3 className="font-display text-xl font-bold">
          Vẽ Mẫu Mới · {symbol.codeName}
        </h3>
        <p className="mt-1 text-xs text-[#cbbda6]">
          Vẽ 1 hoặc 2 nét lên khung dưới để đặt làm hình dạng mới cho ký tự này.
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <label className="block">
            <span className="text-[#cbbda6]">Tên hiển thị</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#3e3326] bg-[#120f0c] px-2.5 py-2 text-xs text-[#f4ede2]"
            />
          </label>
          <label className="block">
            <span className="text-[#cbbda6]">Màu ấn chú</span>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-[#3e3326] bg-[#120f0c] p-1 cursor-pointer"
            />
          </label>
        </div>

        <label className="mt-2.5 block text-xs">
          <span className="text-[#cbbda6] flex justify-between">
            <span>Độ chặt nhận diện</span>
            <span className="font-mono text-[#e2b25c]">{Math.round(threshold * 100)}%</span>
          </span>
          <input
            type="range"
            min="0.65"
            max="0.90"
            step="0.01"
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="mt-1 w-full accent-[#d4a24c]"
          />
        </label>

        <div className="mt-3">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-[#cbbda6]">
              Đã vẽ: {strokes.length} nét (tối đa 2 nét)
            </span>
            <button
              type="button"
              onClick={() => {
                setStrokes([]);
                setCurrent([]);
              }}
              className="text-[#f87171] hover:underline cursor-pointer"
            >
              Vẽ lại
            </button>
          </div>
          <svg
            viewBox="0 0 260 220"
            onPointerDown={(e) => {
              if (strokes.length >= 2) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrawing(true);
              setCurrent([getPt(e)]);
            }}
            onPointerMove={(e) => {
              if (!drawing) return;
              setCurrent((prev) => [...prev, getPt(e)]);
            }}
            onPointerUp={(e) => {
              if (!drawing) return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              setDrawing(false);
              if (current.length >= 2) {
                setStrokes((prev) => [...prev, current]);
              }
              setCurrent([]);
            }}
            className="w-full h-44 rounded-xl border border-[#d4a24c]/35 bg-[#120f0c] touch-none cursor-crosshair"
          >
            {[...strokes, current].map((s, i) => {
              if (s.length < 2) return null;
              const d = s
                .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                .join(' ');
              return (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })}
          </svg>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-lg border border-[#3e3326] text-xs font-medium text-[#cbbda6] cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={strokes.length === 0}
            onClick={() => void handleSave()}
            className={`flex-1 min-h-[44px] flex items-center justify-center gap-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              strokes.length > 0
                ? 'bg-[#38d9c0] text-[#0b1715]'
                : 'bg-[#2a231c] text-[#756857] cursor-not-allowed'
            }`}
          >
            <Check className="h-4 w-4" />
            Lưu mẫu mới
          </button>
        </div>
      </div>
    </div>
  );
}
