import { resolvePublicUrl } from './assetStore';

export type EnemyClipName = 'move' | 'death';

export interface EnemyClipConfig {
  image: string;
  columns: number;
  rows: number;
  count: number;
  fps: number;
  loop: boolean;
}

export interface EnemySheetSpec {
  id: string;
  frameWidth: number;
  frameHeight: number;
  anchorPx: [number, number];
  drawSize: number;
  medallionOffsetY: number;
  bodyCenterOffsetY: number;
  spotlightRadius: number;
  clips: Record<EnemyClipName, EnemyClipConfig>;
}

export const ENEMY_SHEET_SPECS: Record<string, EnemySheetSpec> = {
  EN01: {
    id: 'MaDa',
    frameWidth: 256,
    frameHeight: 256,
    anchorPx: [128, 236],
    drawSize: 210,
    medallionOffsetY: -206,
    bodyCenterOffsetY: -92,
    spotlightRadius: 142,
    clips: {
      move: {
        image: '/assets/final/enemies/ma_da/move.png',
        columns: 8,
        rows: 8,
        count: 60,
        fps: 30,
        loop: true,
      },
      death: {
        image: '/assets/final/enemies/ma_da/death.png',
        columns: 6,
        rows: 4,
        count: 24,
        fps: 30,
        loop: false,
      },
    },
  },
  EN02: {
    id: 'MaTroi',
    frameWidth: 256,
    frameHeight: 256,
    anchorPx: [128, 224],
    drawSize: 196,
    medallionOffsetY: -188,
    bodyCenterOffsetY: -80,
    spotlightRadius: 136,
    clips: {
      move: {
        image: '/assets/final/enemies/ma_troi/move.png',
        columns: 8,
        rows: 8,
        count: 60,
        fps: 30,
        loop: true,
      },
      death: {
        image: '/assets/final/enemies/ma_troi/death.png',
        columns: 6,
        rows: 3,
        count: 18,
        fps: 30,
        loop: false,
      },
    },
  },
  EN03: {
    id: 'MocTinh',
    frameWidth: 256,
    frameHeight: 256,
    anchorPx: [128, 222],
    drawSize: 252,
    medallionOffsetY: -214,
    bodyCenterOffsetY: -94,
    spotlightRadius: 164,
    clips: {
      move: {
        image: '/assets/final/enemies/moc_tinh/move.png',
        columns: 8,
        rows: 8,
        count: 60,
        fps: 30,
        loop: true,
      },
      death: {
        image: '/assets/final/enemies/moc_tinh/death.png',
        columns: 6,
        rows: 4,
        count: 24,
        fps: 30,
        loop: false,
      },
    },
  },
};

const sheetCache = new Map<string, HTMLImageElement>();
const sheetFailCounts = new Map<string, number>();
let flashScratchCanvas: HTMLCanvasElement | null = null;

function getFlashScratchCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!flashScratchCanvas) {
    flashScratchCanvas = document.createElement('canvas');
    flashScratchCanvas.width = 256;
    flashScratchCanvas.height = 256;
  }
  return flashScratchCanvas;
}

export function hasEnemySheet(enemyId: string): boolean {
  return enemyId in ENEMY_SHEET_SPECS;
}

export function getEnemySheetSpec(enemyId: string): EnemySheetSpec | null {
  return ENEMY_SHEET_SPECS[enemyId] ?? null;
}

function loadEnemySheet(rawSrc: string): HTMLImageElement {
  const src = resolvePublicUrl(rawSrc);
  const img = new Image();
  img.decoding = 'async';
  img.onload = () => {
    sheetFailCounts.delete(rawSrc);
  };
  img.onerror = () => {
    sheetFailCounts.set(rawSrc, (sheetFailCounts.get(rawSrc) ?? 0) + 1);
    sheetCache.delete(rawSrc);
  };
  img.src = src;
  sheetCache.set(rawSrc, img);
  return img;
}

export function preloadEnemySheets(): void {
  Object.values(ENEMY_SHEET_SPECS).forEach((spec) => {
    (['move', 'death'] as EnemyClipName[]).forEach((clip) => {
      const src = spec.clips[clip].image;
      if (!sheetCache.has(src)) {
        loadEnemySheet(src);
      }
    });
  });
}

export function waitForCoreEnemySheets(timeoutMs = 1600): Promise<void> {
  const srcs = Object.values(ENEMY_SHEET_SPECS).map((spec) => spec.clips.move.image);
  return Promise.all(
    srcs.map((rawSrc) => {
      const cached = sheetCache.get(rawSrc);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        return Promise.resolve();
      }
      const img = cached ?? loadEnemySheet(rawSrc);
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

function getLoadedSheet(src: string): HTMLImageElement | null {
  const img = sheetCache.get(src);
  if (img) {
    if (img.complete && img.naturalWidth > 0) return img;
    if (img.complete && img.naturalWidth === 0) {
      sheetCache.delete(src);
    } else {
      return null;
    }
  }
  if ((sheetFailCounts.get(src) ?? 0) >= 3) return null;
  loadEnemySheet(src);
  return null;
}

export interface DrawEnemySpriteOptions {
  enemyId: string;
  clip: EnemyClipName;
  animTimeSec: number;
  deathProgress?: number; // 0..1 across death state
  hitFlashAlpha?: number; // 0..1 silhouette flash
}

export function drawEnemySprite(
  ctx: CanvasRenderingContext2D,
  opts: DrawEnemySpriteOptions
): boolean {
  const spec = ENEMY_SHEET_SPECS[opts.enemyId];
  if (!spec) return false;

  const cfg = spec.clips[opts.clip];
  const img = getLoadedSheet(cfg.image);
  if (!img) return false;

  let frameIdx = 0;
  if (opts.clip === 'death') {
    const p = Math.max(0, Math.min(0.9999, opts.deathProgress ?? 0));
    frameIdx = Math.min(cfg.count - 1, Math.floor(p * cfg.count));
  } else {
    frameIdx = Math.floor(Math.max(0, opts.animTimeSec) * cfg.fps) % cfg.count;
  }

  const col = frameIdx % cfg.columns;
  const row = Math.floor(frameIdx / cfg.columns);
  const cellW = img.width / cfg.columns;
  const cellH = img.height / cfg.rows;

  const scale = spec.drawSize / spec.frameWidth;
  const drawW = spec.frameWidth * scale;
  const drawH = spec.frameHeight * scale;
  const dx = -spec.anchorPx[0] * scale;
  const dy = -spec.anchorPx[1] * scale;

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

  const flash = opts.hitFlashAlpha ?? 0;
  if (flash > 0.02) {
    const scratch = getFlashScratchCanvas();
    const sctx = scratch?.getContext('2d');
    if (scratch && sctx) {
      sctx.clearRect(0, 0, scratch.width, scratch.height);
      sctx.globalCompositeOperation = 'source-over';
      sctx.drawImage(
        img,
        col * cellW,
        row * cellH,
        cellW,
        cellH,
        0,
        0,
        scratch.width,
        scratch.height
      );
      sctx.globalCompositeOperation = 'source-atop';
      sctx.fillStyle = `rgba(255, 250, 224, ${Math.min(0.85, flash)})`;
      sctx.fillRect(0, 0, scratch.width, scratch.height);
      ctx.drawImage(scratch, dx, dy, drawW, drawH);
    }
  }

  return true;
}
