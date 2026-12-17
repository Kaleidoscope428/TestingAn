import {
  getEffectiveSymbol,
  getLoadedImage,
  resolvePublicUrl,
  type ImageSlotKey,
} from './assetStore';

const BASE_PATH = resolvePublicUrl('/assets/final/fx/textbox/');

const TEX_PATHS = [
  'png/left.png',
  'png/center.png',
  'png/right.png',
  'glyphs/caret.png',
  'glyphs/O.png',
  'glyphs/Z.png',
  'glyphs/V.png',
  'glyphs/C.png',
  'glyphs/L.png',
  'glyphs/S.png',
  'glyphs/W.png',
  'fx/burn_caret.png',
  'fx/burn_O.png',
  'fx/burn_Z.png',
  'fx/burn_V.png',
  'fx/burn_C.png',
  'fx/burn_L.png',
  'fx/burn_S.png',
  'fx/burn_W.png',
  'fx/vanish_1.png',
  'fx/vanish_2.png',
  'fx/vanish_3.png',
  'fx/vanish_4.png',
  'fx/vanish_5.png',
  'fx/vanish_6.png',
  'fx/vanish_7.png',
  'fx/vanish_8.png',
] as const;

const imgCache = new Map<string, HTMLImageElement>();
const imgFailCounts = new Map<string, number>();
const customBurnCache = new Map<string, HTMLCanvasElement[]>();
const customGlyphCache = new Map<string, HTMLCanvasElement>();

function loadTex(rel: string): HTMLImageElement {
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => {
    imgFailCounts.delete(rel);
  };
  im.onerror = () => {
    imgFailCounts.set(rel, (imgFailCounts.get(rel) ?? 0) + 1);
    imgCache.delete(rel);
  };
  im.src = `${BASE_PATH}${rel}`;
  imgCache.set(rel, im);
  return im;
}

export function preloadRuneEffectKit(): void {
  for (const rel of TEX_PATHS) {
    if (!imgCache.has(rel)) {
      loadTex(rel);
    }
  }
}

export function waitForCoreRuneKit(timeoutMs = 1500): Promise<void> {
  const core = ['png/left.png', 'png/center.png', 'png/right.png'];
  return Promise.all(
    core.map((rel) => {
      const cached = imgCache.get(rel);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        return Promise.resolve();
      }
      const im = cached ?? loadTex(rel);
      return new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };
        const timer = setTimeout(finish, timeoutMs);
        im.addEventListener('load', () => { clearTimeout(timer); finish(); }, { once: true });
        im.addEventListener('error', () => { clearTimeout(timer); finish(); }, { once: true });
      });
    })
  ).then(() => undefined);
}

function getTex(rel: string): HTMLImageElement | null {
  const im = imgCache.get(rel);
  if (im) {
    if (im.complete && im.naturalWidth > 0) return im;
    if (im.complete && im.naturalWidth === 0) {
      imgCache.delete(rel);
    } else {
      return null;
    }
  }
  if ((imgFailCounts.get(rel) ?? 0) >= 3) return null;
  loadTex(rel);
  return null;
}

function mapSymbolToAssetName(symbolId: string): string | null {
  switch (symbolId) {
    case 'SYM_01':
    case '^':
      return 'caret';
    case 'SYM_02':
    case 'O':
      return 'O';
    case 'SYM_03':
    case 'Z':
      return 'Z';
    case 'SYM_04':
    case 'V':
      return 'V';
    case 'SYM_07':
    case 'L':
      return 'L';
    case 'SYM_10':
    case 'W':
      return 'W';
    case 'C':
    case 'S':
      return symbolId;
    default:
      return null;
  }
}

function getCustomGlyphCanvas(symbolId: string): { canvas: HTMLCanvasElement; fromSvg: boolean } | null {
  if (typeof document === 'undefined') return null;
  const cached = customGlyphCache.get(symbolId);
  if (cached) return { canvas: cached, fromSvg: true };

  const customImg = getLoadedImage(`sym_${symbolId}` as ImageSlotKey);
  const sym = getEffectiveSymbol(symbolId);
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 70;
  const g = c.getContext('2d');
  if (!g) return null;

  if (customImg) {
    g.drawImage(customImg, 4, 7, 56, 56);
    customGlyphCache.set(symbolId, c);
    return { canvas: c, fromSvg: true };
  }

  g.translate(32, 35);
  g.strokeStyle = '#eff8da';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  if (sym?.gestureTemplates?.[0]) {
    const size = 44;
    g.lineWidth = 8.5;
    for (const stroke of sym.gestureTemplates[0]) {
      if (stroke.length < 2) continue;
      g.beginPath();
      g.moveTo((stroke[0].x - 0.5) * size, (stroke[0].y - 0.5) * size);
      for (let i = 1; i < stroke.length; i++) {
        g.lineTo((stroke[i].x - 0.5) * size, (stroke[i].y - 0.5) * size);
      }
      g.stroke();
    }
  } else {
    g.fillStyle = '#eff8da';
    g.font = 'bold 46px sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(symbolId, 0, 0, 56);
  }

  return { canvas: c, fromSvg: false };
}

// Pre-render 9-frame golden burn sequence (identical shader to final-asset/effect/frame.js)
function getBurnFramesForCustomSymbol(symbolId: string): HTMLCanvasElement[] | null {
  if (typeof document === 'undefined') return null;
  const cached = customBurnCache.get(symbolId);
  if (cached) return cached;

  const res = getCustomGlyphCanvas(symbolId);
  if (!res) return null;
  const baseGlyph = res.canvas;

  const frames: HTMLCanvasElement[] = [];
  for (let i = 0; i < 9; i++) {
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 128;
    const g = c.getContext('2d');
    if (!g) continue;

    const t = i / 9;
    g.translate(48, 64);
    g.drawImage(baseGlyph, -32, -35);

    if (i > 0) {
      const edge = 36 - 78 * t;
      const pixels = g.getImageData(0, 0, 96, 128);
      const d = pixels.data;
      for (let x = 0; x < 96; x++) {
        for (let y = 0; y < 128; y++) {
          const p = (y * 96 + x) * 4;
          const dist =
            edge + 4 * Math.sin((x - 48) * 0.43 + i) + 2 * Math.sin(x * 1.7) - (y - 64);
          if (dist < 0) {
            d[p + 3] = 0;
          } else if (d[p + 3]) {
            d[p] = 255;
            d[p + 1] = Math.min(255, 146 + Math.abs(dist - 13) * 9);
            d[p + 2] = Math.max(4, 209 - dist * 21);
          }
        }
      }
      g.resetTransform();
      g.putImageData(pixels, 0, 0);
      g.translate(48, 64);

      const glow = g.createRadialGradient(0, edge, 0, 0, edge, 36);
      glow.addColorStop(0, '#ffcf49');
      glow.addColorStop(1, 'rgba(255, 150, 0, 0)');
      g.globalAlpha = 0.74 * Math.sin(Math.PI * t);
      g.fillStyle = glow;
      g.fillRect(-40, edge - 32, 80, 64);

      g.globalAlpha = 1;
      g.shadowColor = '#ffad05';
      g.shadowBlur = 6;
      for (let j = 0; j < 19; j++) {
        const u = (t - 0.055 * (j % 7)) / 0.61;
        if (u <= 0 || u >= 1) continue;
        const px = 20 * Math.sin(78 * j) + u * 9 * Math.sin(j);
        const py = 25 - 6 * (j % 7) - 37 * u;
        const dd = (1.5 + (j % 3)) * Math.sin(Math.PI * u);
        g.fillStyle = j % 3 ? '#ffca31' : '#fffbd6';
        g.beginPath();
        g.moveTo(px, py - 2.6 * dd);
        g.lineTo(px + dd, py);
        g.lineTo(px, py + dd);
        g.lineTo(px - dd, py);
        g.fill();
      }
    }
    frames.push(c);
  }

  if (res.fromSvg) {
    customBurnCache.set(symbolId, frames);
  }
  return frames;
}

const sm = (x: number) => {
  const v = Math.min(1, Math.max(0, x));
  return v * v * (3 - 2 * v);
};

export const plateWidthForCount = (n: number): number => 56 + 64 * n;

function drawPlate(ctx: CanvasRenderingContext2D, w: number): void {
  const left = getTex('png/left.png');
  const center = getTex('png/center.png');
  const right = getTex('png/right.png');
  if (left && center && right) {
    ctx.drawImage(left, -w / 2, -48);
    ctx.drawImage(center, -w / 2 + 27, -48, Math.max(0, w - 54), 96);
    ctx.drawImage(right, w / 2 - 28, -48);
  } else {
    ctx.fillStyle = 'rgba(13, 30, 29, 0.92)';
    ctx.strokeStyle = '#6fe6cb';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -44, w, 88, 16);
    ctx.fill();
    ctx.stroke();
  }
}

function drawProceduralVanish(ctx: CanvasRenderingContext2D, w: number, ms: number): void {
  if (ms >= 500) return;
  const t = ms / 500;
  const q = sm((t - 0.23) / 0.45);
  ctx.save();
  ctx.globalAlpha *= 1 - sm((t - 0.32) / 0.38);
  ctx.scale(1 - 0.24 * q, 1 - 0.98 * q);
  drawPlate(ctx, w);
  ctx.restore();

  const f = Math.sin(Math.PI * sm((t - 0.22) / 0.73));
  if (f > 0.0001) {
    ctx.save();
    ctx.globalAlpha *= f;
    ctx.shadowColor = `rgba(0,255,206,${f})`;
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#32eaca';
    const l = (w * 0.5 + 10) * (1 - sm((t - 0.64) / 0.36));
    ctx.beginPath();
    ctx.moveTo(-l, 0);
    ctx.lineTo(0, -8);
    ctx.lineTo(l, 0);
    ctx.lineTo(0, 8);
    ctx.fill();
    ctx.fillStyle = '#cbfff3';
    ctx.fillRect(-l * 0.86, -2, 1.72 * l, 4);
    ctx.restore();
  }

  for (let j = 0; j < w / 16; j++) {
    const u = sm((t - 0.37 - 0.04 * (j % 4)) / 0.5);
    const r = (2 + (j % 4)) * Math.sin(Math.PI * u);
    if (r < 0.1) continue;
    ctx.save();
    ctx.translate((j * 16 + 8 - w / 2) * 0.9, (j % 2 ? 1 : -1) * (11 + ((j * 23) % 38)) * u);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = j % 2 ? '#55e4c9' : '#baffea';
    ctx.fillRect(-r / 2, -r / 2, r, r);
    ctx.restore();
  }
}

export interface RuneSlotRuntime {
  symbolId: string;
  ageMs: number; // -1 = active, >=0 = burning/collapsed
}

export interface RuneLabelInstance {
  readonly slots: RuneSlotRuntime[];
  readonly initialMulti: boolean;
  readonly baseWidth: number;
  readonly done: boolean;
  hit: (symbolId?: string) => boolean;
  update: (dtMs: number) => void;
  draw: (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, scale?: number) => void;
}

export function createRuneLabel(symbolIds: string[]): RuneLabelInstance {
  const slots: RuneSlotRuntime[] = symbolIds.map((symbolId) => ({
    symbolId,
    ageMs: -1,
  }));
  const initialMulti = slots.length > 1;
  let endMs = -1;
  let vanishSlotCount = Math.max(1, Math.min(8, slots.length));

  function hit(symbolId?: string): boolean {
    if (endMs >= 0) return false;
    const activeBefore = slots.filter((s) => s.ageMs < 0).length;
    let matchedAny = false;
    for (const s of slots) {
      if (s.ageMs < 0 && (!symbolId || s.symbolId === symbolId)) {
        s.ageMs = 0;
        matchedAny = true;
      }
    }
    if (matchedAny && slots.every((s) => s.ageMs >= 0)) {
      vanishSlotCount = Math.max(1, Math.min(8, activeBefore));
      endMs = 0;
      return true;
    }
    return false;
  }

  function update(dtMs: number): void {
    const step = Math.max(0, dtMs);
    if (endMs >= 0) endMs += step;
    for (const s of slots) {
      if (s.ageMs >= 0) s.ageMs += step;
    }
  }

  function draw(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    scale = 0.8
  ): void {
    const vanishMs = endMs - (initialMulti ? 300 : 0);
    if (vanishMs >= 500) return;

    const weights = slots.map(
      (s) =>
        1 -
        sm(
          ((endMs >= 0 ? Math.min(s.ageMs, s.ageMs - endMs) : s.ageMs) - 300) /
            135
        )
    );
    const w = plateWidthForCount(weights.reduce((a, b) => a + b, 0));
    let pos = 28 - w / 2;

    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(scale, scale);

    if (vanishMs >= 0) {
      const vanishImg = getTex(`fx/vanish_${vanishSlotCount}.png`);
      const frame = Math.floor(vanishMs * 0.03);
      if (vanishImg && frame >= 0 && frame < 15) {
        const cellW = vanishImg.width / 5;
        const cellH = vanishImg.height / 3;
        const col = frame % 5;
        const row = Math.floor(frame / 5);
        ctx.drawImage(
          vanishImg,
          col * cellW,
          row * cellH,
          cellW,
          cellH,
          -cellW / 2,
          -cellH / 2,
          cellW,
          cellH
        );
      } else {
        drawProceduralVanish(ctx, w, vanishMs);
      }
    } else {
      drawPlate(ctx, w);
    }

    for (let j = 0; j < slots.length; j++) {
      const s = slots[j];
      const cx = pos + 32 * weights[j];
      if (s.ageMs < 0) {
        const customImg = getLoadedImage(`sym_${s.symbolId}` as ImageSlotKey);
        if (customImg) {
          ctx.drawImage(customImg, cx - 28, -28, 56, 56);
        } else {
          const assetKey = mapSymbolToAssetName(s.symbolId);
          const glyphImg = assetKey ? getTex(`glyphs/${assetKey}.png`) : null;
          if (glyphImg) {
            ctx.drawImage(glyphImg, cx - 32, -35);
          } else {
            const fallback = getCustomGlyphCanvas(s.symbolId);
            if (fallback) {
              ctx.drawImage(fallback.canvas, cx - 32, -35);
            }
          }
        }
      } else if (s.ageMs < 300) {
        const burnFrame = Math.max(0, Math.min(8, Math.floor(s.ageMs * 0.03)));
        const assetKey = mapSymbolToAssetName(s.symbolId);
        const burnSheet = assetKey ? getTex(`fx/burn_${assetKey}.png`) : null;
        if (burnSheet) {
          const col = burnFrame % 3;
          const row = Math.floor(burnFrame / 3);
          const cellW = burnSheet.width / 3;
          const cellH = burnSheet.height / 3;
          ctx.drawImage(
            burnSheet,
            col * cellW,
            row * cellH,
            cellW,
            cellH,
            cx - 48,
            -64,
            96,
            128
          );
        } else {
          const customFrames = getBurnFramesForCustomSymbol(s.symbolId);
          const frameCanvas = customFrames?.[burnFrame];
          if (frameCanvas) {
            ctx.drawImage(frameCanvas, cx - 48, -64);
          }
        }
      }
      pos += 64 * weights[j];
    }

    ctx.restore();
  }

  return {
    slots,
    initialMulti,
    baseWidth: plateWidthForCount(slots.length),
    get done() {
      return endMs >= (initialMulti ? 800 : 500);
    },
    hit,
    update,
    draw,
  };
}
