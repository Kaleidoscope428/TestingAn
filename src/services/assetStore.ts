import staticAssets from '../data/assets.json';
import { SYMBOLS } from './dataRegistry';
import type { Point2D, SymbolDefinition } from '../types/game';

export type ImageSlotKey = keyof typeof staticAssets.images;
export type AudioSlotKey = keyof typeof staticAssets.audio;

export interface SymbolOverride {
  displayName?: string;
  color?: string;
  recognitionThreshold?: number;
  guideHint?: string;
  svgPaths?: string[];
  gestureTemplates?: Point2D[][][];
  strokeCount?: number;
  minStrokes?: number;
  maxStrokes?: number;
}

export interface CustomAssetPack {
  version: 1;
  images: Partial<Record<ImageSlotKey, string>>;
  audio: Partial<Record<AudioSlotKey, string>>;
  symbols: Record<string, SymbolOverride>;
}

export interface AssetSlotMeta {
  key: ImageSlotKey;
  label: string;
  group: 'Nhân vật & Trống' | 'Quái vật' | 'Nền màn chơi' | 'Pháp khí' | 'Ký tự';
  hint: string;
  isBackground?: boolean;
}

export const IMAGE_SLOT_META: AssetSlotMeta[] = [
  { key: 'heroLam', label: 'Lam (Người Hộ Mạch)', group: 'Nhân vật & Trống', hint: 'Mặc định dùng spritesheet 5 trạng thái; tải ảnh PNG nếu muốn thay ảnh tĩnh' },
  { key: 'trongDong', label: 'Trống Đồng', group: 'Nhân vật & Trống', hint: 'PNG nền trong suốt, tỉ lệ 1:1' },
  { key: 'bossXuongCuong', label: 'Boss Xương Cuồng', group: 'Nhân vật & Trống', hint: 'Mặc định dùng bộ hoạt ảnh đa trạng thái; tải PNG nếu muốn thay ảnh tĩnh' },
  { key: 'enemy_EN01', label: 'Ma Da (EN01)', group: 'Quái vật', hint: 'Mặc định dùng spritesheet động; tải PNG nếu muốn thay ảnh tĩnh' },
  { key: 'enemy_EN02', label: 'Ma Trơi (EN02)', group: 'Quái vật', hint: 'Mặc định dùng spritesheet động; tải PNG nếu muốn thay ảnh tĩnh' },
  { key: 'enemy_EN03', label: 'Mộc Tinh (EN03)', group: 'Quái vật', hint: 'Mặc định dùng spritesheet động; tải PNG nếu muốn thay ảnh tĩnh' },
  { key: 'bgNormal', label: 'Nền Làng Đông Sơn', group: 'Nền màn chơi', hint: 'Ảnh dọc 9:16 (ví dụ 1080×1920)', isBackground: true },
  { key: 'bgBoss', label: 'Nền Rừng Thẳm Boss', group: 'Nền màn chơi', hint: 'Ảnh dọc 9:16 (ví dụ 1080×1920)', isBackground: true },
  { key: 'fogTop', label: 'Sương Mù Cạnh Trên', group: 'Nền màn chơi', hint: 'PNG nền trong suốt phủ mép trên 9:16', isBackground: true },
  { key: 'fogBottom', label: 'Sương Mù Cạnh Dưới', group: 'Nền màn chơi', hint: 'JPG nền đen (screen) hoặc PNG trong suốt mép dưới', isBackground: true },
  { key: 'item_IT01', label: 'Icon Hộ Mệnh Phù', group: 'Pháp khí', hint: 'Icon vuông 1:1' },
  { key: 'item_IT02', label: 'Icon Trấn Yêu Linh', group: 'Pháp khí', hint: 'Icon vuông 1:1' },
  { key: 'item_IT03', label: 'Icon Diệt Yêu Ấn', group: 'Pháp khí', hint: 'Icon vuông 1:1' },
  { key: 'item_IT04', label: 'Icon Hồi Mạch Ngọc', group: 'Pháp khí', hint: 'Icon vuông 1:1' },
  { key: 'item_linhDong', label: 'Icon Linh Đồng', group: 'Pháp khí', hint: 'Icon vuông 1:1' },
  { key: 'sym_SYM_01', label: 'Icon Ấn SYM_01 (∧)', group: 'Ký tự', hint: 'Sơn Ấn (07_medium_caret)' },
  { key: 'sym_SYM_02', label: 'Icon Ấn SYM_02 (○)', group: 'Ký tự', hint: 'Nhật Ấn (04_easy_O)' },
  { key: 'sym_SYM_03', label: 'Icon Ấn SYM_03 (Z)', group: 'Ký tự', hint: 'Lôi Ấn (10_hard_Z)' },
  { key: 'sym_SYM_04', label: 'Icon Ấn SYM_04 (∨)', group: 'Ký tự', hint: 'Cốc Ấn (08_medium_V)' },
  { key: 'sym_SYM_05', label: 'Icon Ấn SYM_05 (|)', group: 'Ký tự', hint: 'Trụ Ấn (02_easy_I)' },
  { key: 'sym_SYM_06', label: 'Icon Ấn SYM_06 (—)', group: 'Ký tự', hint: 'Hoành Ấn (03_easy_dash)' },
  { key: 'sym_SYM_07', label: 'Icon Ấn SYM_07 (L)', group: 'Ký tự', hint: 'Giác Ấn (01_easy_L)' },
  { key: 'sym_SYM_08', label: 'Icon Ấn SYM_08 (>)', group: 'Ký tự', hint: 'Đông Ấn (05_medium_gt)' },
  { key: 'sym_SYM_09', label: 'Icon Ấn SYM_09 (<)', group: 'Ký tự', hint: 'Tây Ấn (06_medium_lt)' },
  { key: 'sym_SYM_10', label: 'Icon Ấn SYM_10 (W)', group: 'Ký tự', hint: 'Thủy Ấn (09_hard_W)' },
  { key: 'sym_SYM_11', label: 'Icon Ấn SYM_11 (♡)', group: 'Ký tự', hint: 'Tâm Ấn (11_hard_heart)' },
  { key: 'sym_SYM_12', label: 'Icon Ấn SYM_12 (α)', group: 'Ký tự', hint: 'Mạch Ấn (12_hard_alpha)' },
];

export const AUDIO_SLOT_META: { key: AudioSlotKey; label: string; hint: string }[] = [
  { key: 'sfx_correct', label: 'Âm vẽ đúng ấn chú', hint: 'MP3 / WAV / OGG ngắn (< 1s)' },
  { key: 'sfx_wrong', label: 'Âm vẽ sai', hint: 'MP3 / WAV / OGG ngắn' },
  { key: 'sfx_drumHit', label: 'Tiếng Trống Đồng bị đánh', hint: 'MP3 / WAV / OGG' },
  { key: 'sfx_item', label: 'Âm kích hoạt Pháp khí', hint: 'MP3 / WAV / OGG' },
  { key: 'sfx_telegraph', label: 'Cảnh báo Boss ra đòn', hint: 'MP3 / WAV / OGG' },
  { key: 'sfx_victory', label: 'Nhạc Chiến Thắng', hint: 'MP3 / WAV / OGG' },
  { key: 'sfx_defeat', label: 'Nhạc Thất Bại', hint: 'MP3 / WAV / OGG' },
];

const DB_NAME = 'homach_asset_studio_v1';
const STORE_NAME = 'asset_packs';
const PACK_KEY = 'active_pack';

const EMPTY_PACK: CustomAssetPack = {
  version: 1,
  images: {},
  audio: {},
  symbols: {},
};

let currentPack: CustomAssetPack = structuredClone(EMPTY_PACK);
const imageCache = new Map<string, HTMLImageElement>();
const listeners = new Set<() => void>();

function notifyListeners() {
  for (const fn of listeners) fn();
}

export function subscribeAssets(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function savePackToDB(pack: CustomAssetPack): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(pack, PACK_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback ignored if private browsing blocks IndexedDB
  }
}

export async function initAssetStore(): Promise<void> {
  try {
    const db = await openDB();
    const loaded = await new Promise<CustomAssetPack | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(PACK_KEY);
      req.onsuccess = () => resolve(req.result as CustomAssetPack | undefined);
      req.onerror = () => reject(req.error);
    });
    if (loaded && loaded.version === 1) {
      currentPack = {
        version: 1,
        images: loaded.images ?? {},
        audio: loaded.audio ?? {},
        symbols: loaded.symbols ?? {},
      };
    }
  } catch {
    currentPack = structuredClone(EMPTY_PACK);
  }
  preloadAllImageSlots();
  notifyListeners();
}

export function getAssetPack(): CustomAssetPack {
  return currentPack;
}

export function resolvePublicUrl(rawUrl: string): string {
  if (!rawUrl) return '';
  if (
    rawUrl.startsWith('data:') ||
    rawUrl.startsWith('blob:') ||
    rawUrl.startsWith('http://') ||
    rawUrl.startsWith('https://')
  ) {
    return rawUrl;
  }
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const trimmed = rawUrl.startsWith('/') ? rawUrl.slice(1) : rawUrl;
  return `${normalizedBase}${trimmed}`;
}

export function resolveImageSrc(key: ImageSlotKey): string {
  const raw = currentPack.images[key] || staticAssets.images[key] || '';
  return resolvePublicUrl(raw);
}

export function resolveAudioSrc(key: AudioSlotKey): string {
  const raw = currentPack.audio[key] || staticAssets.audio[key] || '';
  return resolvePublicUrl(raw);
}

const failedSrcCounts = new Map<string, number>();

function loadCacheImage(src: string): HTMLImageElement {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    failedSrcCounts.delete(src);
    notifyListeners();
  };
  img.onerror = () => {
    const count = (failedSrcCounts.get(src) ?? 0) + 1;
    failedSrcCounts.set(src, count);
    // Allow automatic retry if image failed transiently
    imageCache.delete(src);
  };
  img.src = src;
  imageCache.set(src, img);
  return img;
}

export function getLoadedImage(key: ImageSlotKey): HTMLImageElement | null {
  const src = resolveImageSrc(key);
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (cached.complete && cached.naturalWidth === 0) {
      imageCache.delete(src);
    } else {
      return null;
    }
  }
  if ((failedSrcCounts.get(src) ?? 0) >= 3) {
    return null;
  }
  loadCacheImage(src);
  return null;
}

export function preloadAllImageSlots(): void {
  (Object.keys(staticAssets.images) as ImageSlotKey[]).forEach((key) => {
    const src = resolveImageSrc(key);
    if (src && !imageCache.has(src)) {
      loadCacheImage(src);
    }
  });
}

export function waitForImageSlot(key: ImageSlotKey, timeoutMs = 1800): Promise<void> {
  const src = resolveImageSrc(key);
  if (!src) return Promise.resolve();
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    const img = cached ?? loadCacheImage(src);
    img.addEventListener(
      'load',
      () => {
        clearTimeout(timer);
        finish();
      },
      { once: true }
    );
    img.addEventListener(
      'error',
      () => {
        clearTimeout(timer);
        finish();
      },
      { once: true }
    );
  });
}

export function getEffectiveSymbol(symbolId: string): SymbolDefinition | undefined {
  const base = SYMBOLS.find((s) => s.symbolId === symbolId);
  if (!base) return undefined;
  const ov = currentPack.symbols[symbolId];
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    gestureTemplates: ov.gestureTemplates ?? base.gestureTemplates,
    svgPaths: ov.svgPaths ?? base.svgPaths,
  };
}

export function getEffectiveDemoSymbols(): SymbolDefinition[] {
  return SYMBOLS.filter((s) => s.inDemo).map(
    (s) => getEffectiveSymbol(s.symbolId) ?? s
  );
}

export async function setImageOverride(key: ImageSlotKey, dataUrl: string): Promise<void> {
  currentPack = {
    ...currentPack,
    images: { ...currentPack.images, [key]: dataUrl },
  };
  preloadAllImageSlots();
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function clearImageOverride(key: ImageSlotKey): Promise<void> {
  const nextImages = { ...currentPack.images };
  delete nextImages[key];
  currentPack = { ...currentPack, images: nextImages };
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function setAudioOverride(key: AudioSlotKey, dataUrl: string): Promise<void> {
  currentPack = {
    ...currentPack,
    audio: { ...currentPack.audio, [key]: dataUrl },
  };
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function clearAudioOverride(key: AudioSlotKey): Promise<void> {
  const nextAudio = { ...currentPack.audio };
  delete nextAudio[key];
  currentPack = { ...currentPack, audio: nextAudio };
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function setSymbolOverride(
  symbolId: string,
  override: SymbolOverride
): Promise<void> {
  currentPack = {
    ...currentPack,
    symbols: {
      ...currentPack.symbols,
      [symbolId]: { ...currentPack.symbols[symbolId], ...override },
    },
  };
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function clearSymbolOverride(symbolId: string): Promise<void> {
  const nextSymbols = { ...currentPack.symbols };
  delete nextSymbols[symbolId];
  currentPack = { ...currentPack, symbols: nextSymbols };
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function importAssetPack(pack: CustomAssetPack): Promise<void> {
  currentPack = {
    version: 1,
    images: pack.images ?? {},
    audio: pack.audio ?? {},
    symbols: pack.symbols ?? {},
  };
  imageCache.clear();
  preloadAllImageSlots();
  await savePackToDB(currentPack);
  notifyListeners();
}

export async function resetAllCustomAssets(): Promise<void> {
  currentPack = structuredClone(EMPTY_PACK);
  imageCache.clear();
  preloadAllImageSlots();
  await savePackToDB(currentPack);
  notifyListeners();
}

// Resize/optimize image picked from phone camera or gallery
export function processUploadedImageFile(
  file: File,
  maxDimension: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh'));
    reader.onload = () => {
      const src = String(reader.result);
      const img = new Image();
      img.onerror = () => reject(new Error('Định dạng ảnh không hợp lệ'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        // Preserve PNG transparency for sprites; JPEG for large opaque backgrounds if needed
        const mime = file.type === 'image/jpeg' && maxDimension > 600 ? 'image/jpeg' : 'image/png';
        resolve(canvas.toDataURL(mime, 0.88));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc tệp'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
