import { resolvePublicUrl } from './assetStore';

export type LamClipName =
  | 'enter'
  | 'idle'
  | 'raise'
  | 'charge'
  | 'cast'
  | 'recover'
  | 'defeat'
  | 'defeat_charge';

export type LamAnimEvent = 'arrive' | 'ready' | 'cast_peak' | 'kneel' | 'defeat_end';

export interface LamClipConfig {
  image: string;
  columns: number;
  rows: number;
  frameWidth?: number;
  frameHeight?: number;
  count: number;
  fps: number;
  loop: boolean;
  holdLast?: boolean;
  next: LamClipName | null;
  durationMs?: number[];
  offsetY?: number[];
  indexTipPx?: [number, number][];
  events?: { name: LamAnimEvent; frame: number; tipPx?: [number, number] }[];
}

export const LAM_SHEET_SPEC = {
  id: 'Lam',
  version: 11,
  frameWidth: 256,
  frameHeight: 256,
  anchorPx: [128, 247] as [number, number],
  order: 'row-major' as const,
  clips: {
    enter: {
      image: '/assets/final/lam/enter.png',
      columns: 6,
      rows: 6,
      frameWidth: 256,
      frameHeight: 288,
      count: 36,
      fps: 30,
      loop: false,
      next: 'idle',
      offsetY: [
        392, 375.6667, 359.3333, 343, 326.6667, 310.3333,
        294, 277.6667, 261.3333, 245, 228.6667, 212.3333,
        196, 179.6667, 163.3333, 147, 130.6667, 114.3333,
        98, 81.6667, 65.3333, 50.0208, 36.75, 25.5208,
        16.3333, 9.1875, 4.0833, 1.0208, 0, 0,
        0, 0, 0, 0, 0, 0,
      ],
      events: [{ name: 'arrive', frame: 28 }],
    },
    idle: {
      image: '/assets/final/lam/idle.png',
      columns: 8,
      rows: 8,
      count: 60,
      fps: 30,
      loop: true,
      next: null,
    },
    raise: {
      image: '/assets/final/lam/raise.png',
      columns: 6,
      rows: 3,
      count: 18,
      fps: 60,
      loop: false,
      next: 'charge',
    },
    charge: {
      image: '/assets/final/lam/charge.png',
      columns: 6,
      rows: 6,
      count: 36,
      fps: 30,
      loop: true,
      next: null,
      indexTipPx: [
        [62, 119], [62, 119], [62, 119], [63, 118], [64, 117], [65, 116],
        [66, 115], [67, 114], [67, 113], [68, 113], [67, 113], [67, 114],
        [66, 115], [65, 116], [64, 117], [63, 118], [62, 119], [62, 119],
        [62, 119], [62, 119], [62, 119], [62, 120], [61, 121], [60, 122],
        [59, 123], [58, 125], [58, 126], [57, 126], [58, 126], [58, 125],
        [59, 123], [60, 122], [61, 121], [62, 120], [62, 119], [62, 119],
      ],
    },
    cast: {
      image: '/assets/final/lam/cast.png',
      columns: 7,
      rows: 2,
      count: 14,
      fps: 45,
      loop: false,
      next: 'recover',
      events: [{ name: 'cast_peak', frame: 10, tipPx: [61, 80] }],
      durationMs: [
        11.11111111111111, 11.11111111111111, 11.11111111111111,
        11.11111111111111, 11.11111111111111, 11.11111111111111,
        22.22222222222222, 22.22222222222222, 22.22222222222222,
        22.22222222222222, 22.22222222222222, 22.22222222222222,
        22.22222222222222, 22.22222222222222,
      ],
      indexTipPx: [
        [62, 119], [62, 119], [62, 121], [60, 124], [58, 129],
        [57, 133], [57, 134], [55, 126], [55, 106], [58, 87],
        [61, 80], [60, 80], [60, 81], [58, 83],
      ],
    },
    recover: {
      image: '/assets/final/lam/recover.png',
      columns: 7,
      rows: 4,
      count: 28,
      fps: 45,
      loop: false,
      next: 'idle',
    },
    defeat: {
      image: '/assets/final/lam/defeat.png',
      columns: 7,
      rows: 6,
      count: 42,
      fps: 30,
      loop: false,
      holdLast: true,
      next: null,
      events: [{ name: 'kneel', frame: 18 }],
    },
    defeat_charge: {
      image: '/assets/final/lam/defeat_charge.png',
      columns: 7,
      rows: 6,
      count: 42,
      fps: 30,
      loop: false,
      holdLast: true,
      next: null,
      events: [{ name: 'kneel', frame: 18 }],
    },
  } as Record<LamClipName, LamClipConfig>,
};

export interface LamAnimState {
  clip: LamClipName;
  frame: number;
  elapsedSec: number;
  travelScale: number;
  lost: boolean;
  ended: boolean;
}

const sheetCache = new Map<LamClipName, HTMLImageElement>();
const sheetFailCounts = new Map<LamClipName, number>();

function loadSheet(name: LamClipName): HTMLImageElement {
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    sheetFailCounts.delete(name);
  };
  img.onerror = () => {
    sheetFailCounts.set(name, (sheetFailCounts.get(name) ?? 0) + 1);
    sheetCache.delete(name);
  };
  img.src = resolvePublicUrl(LAM_SHEET_SPEC.clips[name].image);
  sheetCache.set(name, img);
  return img;
}

export function preloadLamSheets(): void {
  (Object.keys(LAM_SHEET_SPEC.clips) as LamClipName[]).forEach((name) => {
    if (!sheetCache.has(name)) {
      loadSheet(name);
    }
  });
}

export function waitForCoreLamSheets(timeoutMs = 1600): Promise<void> {
  const core: LamClipName[] = ['enter', 'idle', 'raise', 'charge', 'cast', 'recover'];
  return Promise.all(
    core.map((name) => {
      const cached = sheetCache.get(name);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        return Promise.resolve();
      }
      const img = cached ?? loadSheet(name);
      return new Promise<void>((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve();
        };
        const timer = setTimeout(finish, timeoutMs);
        img.addEventListener('load', () => { clearTimeout(timer); finish(); }, { once: true });
        img.addEventListener('error', () => { clearTimeout(timer); finish(); }, { once: true });
      });
    })
  ).then(() => undefined);
}

export function getLamSheetImage(clip: LamClipName): HTMLImageElement | null {
  let img = sheetCache.get(clip);
  if (img) {
    if (img.complete && img.naturalWidth > 0) return img;
    if (img.complete && img.naturalWidth === 0) {
      sheetCache.delete(clip);
    } else {
      return null;
    }
  }
  if ((sheetFailCounts.get(clip) ?? 0) >= 3) return null;
  loadSheet(clip);
  return null;
}

export function createInitialLamAnim(): LamAnimState {
  return {
    clip: 'idle',
    frame: 0,
    elapsedSec: 0,
    travelScale: 1,
    lost: false,
    ended: false,
  };
}

export function startLamEnter(anim: LamAnimState, distanceInSpritePx = 392): void {
  anim.clip = 'enter';
  anim.frame = 0;
  anim.elapsedSec = 0;
  anim.travelScale = distanceInSpritePx / 392;
  anim.lost = false;
  anim.ended = false;
}

export function triggerLamDefeat(anim: LamAnimState): void {
  if (anim.lost) return;
  const high =
    anim.clip === 'charge' ||
    anim.clip === 'cast' ||
    (anim.clip === 'raise' && anim.frame >= 8) ||
    (anim.clip === 'recover' && anim.frame < 10);
  anim.lost = true;
  anim.ended = false;
  anim.clip = high ? 'defeat_charge' : 'defeat';
  anim.frame = 0;
  anim.elapsedSec = 0;
}

export function resetLamAnim(anim: LamAnimState): void {
  anim.clip = 'idle';
  anim.frame = 0;
  anim.elapsedSec = 0;
  anim.travelScale = 1;
  anim.lost = false;
  anim.ended = false;
}

export function setLamClip(anim: LamAnimState, nextClip: LamClipName): void {
  if (anim.lost && nextClip !== 'defeat' && nextClip !== 'defeat_charge') return;
  if (anim.clip === nextClip) return;
  anim.clip = nextClip;
  anim.frame = 0;
  anim.elapsedSec = 0;
}

export function advanceLamAnim(anim: LamAnimState, dtSec: number): LamAnimEvent[] {
  const fired: LamAnimEvent[] = [];
  if (anim.ended) return fired;

  anim.elapsedSec += Math.max(0, dtSec);

  while (true) {
    const cfg: LamClipConfig = LAM_SHEET_SPEC.clips[anim.clip];
    const frameDurSec =
      cfg.durationMs && cfg.durationMs[anim.frame] !== undefined
        ? cfg.durationMs[anim.frame] / 1000
        : 1 / cfg.fps;

    if (anim.elapsedSec + 1e-9 < frameDurSec) break;
    anim.elapsedSec -= frameDurSec;

    if (anim.frame + 1 < cfg.count) {
      anim.frame += 1;
      for (const ev of cfg.events ?? []) {
        if (ev.frame === anim.frame) {
          fired.push(ev.name);
        }
      }
    } else if (cfg.holdLast) {
      anim.frame = cfg.count - 1;
      anim.elapsedSec = 0;
      anim.ended = true;
      fired.push('defeat_end');
      return fired;
    } else if (cfg.loop) {
      anim.frame = 0;
    } else if (cfg.next) {
      const finishedClip = anim.clip;
      anim.clip = cfg.next;
      anim.frame = 0;
      if (finishedClip === 'enter') {
        fired.push('ready');
      }
      return fired;
    } else {
      anim.frame = cfg.count - 1;
      anim.elapsedSec = 0;
      break;
    }
  }

  return fired;
}

export function getLamOffsetYSpritePx(anim: LamAnimState): number {
  if (anim.clip !== 'enter') return 0;
  const offsets = LAM_SHEET_SPEC.clips.enter.offsetY;
  if (!offsets || offsets.length === 0) return 0;
  const idx = Math.max(0, Math.min(anim.frame, offsets.length - 1));
  return offsets[idx] * anim.travelScale;
}

export function getLamTipWorldPos(
  anim: Pick<LamAnimState, 'clip' | 'frame' | 'elapsedSec'>,
  anchorX: number,
  anchorY: number,
  drawSize: number
): { x: number; y: number } | null {
  const cfg: LamClipConfig = LAM_SHEET_SPEC.clips[anim.clip];
  if (!cfg.indexTipPx || cfg.indexTipPx.length === 0) return null;
  const tip = cfg.indexTipPx[Math.min(anim.frame, cfg.indexTipPx.length - 1)];
  const scale = drawSize / LAM_SHEET_SPEC.frameWidth;
  return {
    x: anchorX + (tip[0] - LAM_SHEET_SPEC.anchorPx[0]) * scale,
    y: anchorY + (tip[1] - LAM_SHEET_SPEC.anchorPx[1]) * scale,
  };
}

export function drawLamSprite(
  ctx: CanvasRenderingContext2D,
  anim: LamAnimState,
  anchorX: number,
  anchorY: number,
  drawSize: number
): boolean {
  const img = getLamSheetImage(anim.clip);
  if (!img) return false;

  const cfg = LAM_SHEET_SPEC.clips[anim.clip];
  const frameIdx = Math.max(0, Math.min(anim.frame, cfg.count - 1));
  const col = frameIdx % cfg.columns;
  const row = Math.floor(frameIdx / cfg.columns);

  const cellW = img.width / cfg.columns;
  const cellH = img.height / cfg.rows;

  const frameW = cfg.frameWidth ?? LAM_SHEET_SPEC.frameWidth;
  const frameH = cfg.frameHeight ?? LAM_SHEET_SPEC.frameHeight;
  const scale = drawSize / LAM_SHEET_SPEC.frameWidth;
  const drawW = frameW * scale;
  const drawH = frameH * scale;
  const offsetY = getLamOffsetYSpritePx(anim);
  const dx = anchorX - LAM_SHEET_SPEC.anchorPx[0] * scale;
  const dy = anchorY + (offsetY - LAM_SHEET_SPEC.anchorPx[1]) * scale;

  ctx.drawImage(
    img,
    col * cellW,
    row * cellH,
    cellW,
    cellH,
    dx,
    dy,
    drawW,
    drawH
  );

  // Subtle jade fingertip spark during charge / cast
  const tipWorld = getLamTipWorldPos(anim, anchorX, anchorY, drawSize);
  if (tipWorld) {
    ctx.save();
    ctx.fillStyle = anim.clip === 'cast' ? '#fde68a' : '#5eead4';
    ctx.shadowColor = anim.clip === 'cast' ? '#f59e0b' : '#38d9c0';
    ctx.shadowBlur = anim.clip === 'cast' ? 14 : 9;
    ctx.globalAlpha = anim.clip === 'cast' ? 0.92 : 0.72;
    ctx.beginPath();
    ctx.arc(tipWorld.x, tipWorld.y, anim.clip === 'cast' ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return true;
}
