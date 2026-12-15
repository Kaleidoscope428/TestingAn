export type LamClipName = 'idle' | 'raise' | 'charge' | 'cast' | 'recover';

export interface LamClipConfig {
  image: string;
  columns: number;
  rows: number;
  count: number;
  fps: number;
  loop: boolean;
  next: LamClipName | null;
  durationMs?: number[];
  indexTipPx?: [number, number][];
  events?: { name: string; frame: number; tipPx: [number, number] }[];
}

export const LAM_SHEET_SPEC = {
  id: 'Lam',
  version: 9,
  frameWidth: 256,
  frameHeight: 256,
  anchorPx: [128, 247] as [number, number],
  order: 'row-major' as const,
  clips: {
    idle: {
      image: '/assets/aistudio/idle_a3366017.png',
      columns: 8,
      rows: 8,
      count: 60,
      fps: 30,
      loop: true,
      next: null,
    },
    raise: {
      image: '/assets/aistudio/raise_c86b7667.png',
      columns: 6,
      rows: 3,
      count: 18,
      fps: 60,
      loop: false,
      next: 'charge',
    },
    charge: {
      image: '/assets/aistudio/charge_5e6e2071.png',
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
      image: '/assets/aistudio/cast_2dd793a3.png',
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
      image: '/assets/aistudio/recover_ac6fdc57.png',
      columns: 7,
      rows: 4,
      count: 28,
      fps: 45,
      loop: false,
      next: 'idle',
    },
  } as Record<LamClipName, LamClipConfig>,
};

export interface LamAnimState {
  clip: LamClipName;
  frame: number;
  elapsedSec: number;
}

const sheetCache = new Map<LamClipName, HTMLImageElement>();

export function preloadLamSheets(): void {
  (Object.keys(LAM_SHEET_SPEC.clips) as LamClipName[]).forEach((name) => {
    if (!sheetCache.has(name)) {
      const img = new Image();
      img.src = LAM_SHEET_SPEC.clips[name].image;
      sheetCache.set(name, img);
    }
  });
}

export function getLamSheetImage(clip: LamClipName): HTMLImageElement | null {
  let img = sheetCache.get(clip);
  if (!img) {
    img = new Image();
    img.src = LAM_SHEET_SPEC.clips[clip].image;
    sheetCache.set(clip, img);
  }
  if (img.complete && img.naturalWidth > 0) return img;
  return null;
}

export function createInitialLamAnim(): LamAnimState {
  return { clip: 'idle', frame: 0, elapsedSec: 0 };
}

export function setLamClip(anim: LamAnimState, nextClip: LamClipName): void {
  if (anim.clip === nextClip) return;
  anim.clip = nextClip;
  anim.frame = 0;
  anim.elapsedSec = 0;
}

export function advanceLamAnim(anim: LamAnimState, dtSec: number): void {
  const cfg: LamClipConfig = LAM_SHEET_SPEC.clips[anim.clip];
  anim.elapsedSec += dtSec;

  while (true) {
    const frameDurSec =
      cfg.durationMs && cfg.durationMs[anim.frame] !== undefined
        ? cfg.durationMs[anim.frame] / 1000
        : 1 / cfg.fps;

    if (anim.elapsedSec < frameDurSec) break;
    anim.elapsedSec -= frameDurSec;

    if (anim.frame + 1 < cfg.count) {
      anim.frame += 1;
    } else if (cfg.loop) {
      anim.frame = 0;
    } else if (cfg.next) {
      anim.clip = cfg.next;
      anim.frame = 0;
      return;
    } else {
      anim.frame = cfg.count - 1;
      anim.elapsedSec = 0;
      break;
    }
  }
}

export function getLamTipWorldPos(
  anim: LamAnimState,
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

  const scale = drawSize / LAM_SHEET_SPEC.frameWidth;
  const drawW = LAM_SHEET_SPEC.frameWidth * scale;
  const drawH = LAM_SHEET_SPEC.frameHeight * scale;
  const dx = anchorX - LAM_SHEET_SPEC.anchorPx[0] * scale;
  const dy = anchorY - LAM_SHEET_SPEC.anchorPx[1] * scale;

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
