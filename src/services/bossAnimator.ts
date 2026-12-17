import { resolvePublicUrl } from './assetStore';

export type BossAction =
  | 'idle'
  | 'summon'
  | 'hurt'
  | 'attack'
  | 'interrupt'
  | 'finisher'
  | 'victory'
  | 'death'
  | 'hidden';

export type BossAnimEvent =
  | 'portal_ready'
  | 'root_impact'
  | 'release'
  | 'bird_hit'
  | 'phase_clear'
  | 'burn'
  | 'hurt_end'
  | 'attack_end'
  | 'interrupt_end'
  | 'summon_end'
  | 'finisher_end'
  | 'victory_end'
  | 'death_end';

interface BossClipData {
  loop: boolean;
  durationMs: number;
  width: number;
  height: number;
  anchor: [number, number];
  pages: string[];
  frames: [number, number, number][];
}

interface BossAtlasData {
  fps: number;
  clips: Record<string, BossClipData>;
}

interface BossLayer {
  id: string;
  t: number;
}

export interface BossAnimState {
  action: BossAction;
  elapsedMs: number;
  holdMs: number;
  attackWarnSpeed: number;
}

export interface BossRenderOptions {
  x: number;
  y: number;
  width: number;
  line: number;
  lamX: number;
  lamY: number;
  lamWidth: number;
  portalX?: number;
  portalY?: number;
}

const BOSS_BASE_URL = resolvePublicUrl('/assets/final/boss/');

let atlasData: BossAtlasData | null = null;
let loadPromise: Promise<void> | null = null;
const pageImages = new Map<string, HTMLImageElement>();

function loadAtlasPage(pg: string): Promise<void> {
  const existing = pageImages.get(pg);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve();
    img.onerror = () => {
      pageImages.delete(pg);
      resolve();
    };
    img.src = `${BOSS_BASE_URL}${pg}`;
    pageImages.set(pg, img);
  });
}

export function preloadBossAssets(): Promise<void> {
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    try {
      const res = await fetch(`${BOSS_BASE_URL}animations.json`);
      if (!res.ok) {
        loadPromise = null;
        return;
      }
      const data = (await res.json()) as BossAtlasData;
      atlasData = data;

      const coreKeys = ['idle', 'summon_open', 'portal_open', 'hurt'];
      const corePages = new Set<string>();
      for (const key of coreKeys) {
        for (const pg of data.clips[key]?.pages ?? []) {
          corePages.add(pg);
        }
      }

      // Load essential idle & summon pages first so Android WebView renders Boss immediately
      await Promise.all(Array.from(corePages).map((pg) => loadAtlasPage(pg)));

      const remainingPages: string[] = [];
      for (const clip of Object.values(data.clips)) {
        for (const pg of clip.pages) {
          if (!corePages.has(pg) && !remainingPages.includes(pg)) {
            remainingPages.push(pg);
          }
        }
      }
      await Promise.all(remainingPages.map((pg) => loadAtlasPage(pg)));
    } catch {
      loadPromise = null;
    }
  })();

  return loadPromise;
}

export function isBossAssetsReady(): boolean {
  if (!atlasData) return false;
  const idleClip = atlasData.clips.idle;
  if (!idleClip) return false;
  return idleClip.pages.every((pg) => {
    const img = pageImages.get(pg);
    return Boolean(img && img.complete && img.naturalWidth > 0);
  });
}

export function createInitialBossAnim(): BossAnimState {
  return {
    action: 'idle',
    elapsedMs: 0,
    holdMs: Infinity,
    attackWarnSpeed: 1,
  };
}

export function playBossAction(
  state: BossAnimState,
  action: BossAction,
  telegraphDurationMs = 1500
): void {
  state.action = action;
  state.elapsedMs = 0;
  state.holdMs = Infinity;
  state.attackWarnSpeed =
    action === 'attack' ? 1500 / Math.max(400, telegraphDurationMs) : 1;
}

export function finishBossSummon(state: BossAnimState): void {
  if (state.action === 'summon') {
    state.holdMs = Math.max(0, state.elapsedMs - 500);
  }
}

export function interruptBossAttack(state: BossAnimState): boolean {
  if (state.action === 'attack' && state.elapsedMs < 1500) {
    playBossAction(state, 'interrupt');
    return true;
  }
  return false;
}

export function isBossSceneDrawingLam(state: BossAnimState): boolean {
  return state.action === 'finisher' || state.action === 'victory';
}

export function advanceBossAnim(
  state: BossAnimState,
  dtSec: number
): BossAnimEvent[] {
  const fired: BossAnimEvent[] = [];
  if (state.action === 'hidden') return fired;

  const rawDtMs = Math.max(0, dtSec * 1000);
  const prev = state.elapsedMs;

  if (state.action === 'attack' && prev < 1500) {
    state.elapsedMs += rawDtMs * state.attackWarnSpeed;
  } else {
    state.elapsedMs += rawDtMs;
  }

  const elapsed = state.elapsedMs;

  const eventMarks: [number, BossAnimEvent][] =
    state.action === 'summon'
      ? [[500, 'portal_ready']]
      : state.action === 'attack'
      ? [[1500, 'root_impact']]
      : state.action === 'finisher' || state.action === 'victory'
      ? [
          [900, 'release'],
          [1550, 'bird_hit'],
          [1950, state.action === 'victory' ? 'burn' : 'phase_clear'],
        ]
      : [];

  for (const [at, ev] of eventMarks) {
    if (prev < at && elapsed >= at) {
      fired.push(ev);
    }
  }

  const endMap: Partial<Record<BossAction, number>> = {
    hurt: 400,
    attack: 3000,
    interrupt: 500,
    summon: Number.isFinite(state.holdMs) ? state.holdMs + 1000 : Infinity,
    finisher: 2150,
    victory: 2750,
    death: 800,
  };

  const endMs = endMap[state.action];
  if (endMs !== undefined && elapsed >= endMs) {
    const ended = state.action;
    if (ended === 'death' || ended === 'victory') {
      playBossAction(state, 'hidden');
    } else if (ended === 'finisher') {
      // Hold final frame or return to idle cleanly when caller transitions
      playBossAction(state, 'idle');
    } else {
      playBossAction(state, 'idle');
    }
    fired.push(`${ended}_end` as BossAnimEvent);
  }

  return fired;
}

function poseLayers(action: BossAction, ms: number, hold: number): BossLayer[] {
  const layer = (id: string, t: number): BossLayer => ({ id, t });

  if (action === 'hidden') return [];

  if (action === 'finisher' || action === 'victory') {
    const layers: BossLayer[] =
      ms < 1550
        ? poseLayers('idle', ms, hold)
        : ms < 1950
        ? poseLayers('hurt', ms - 1550, hold)
        : action === 'victory'
        ? poseLayers('death', ms - 1950, hold)
        : poseLayers('idle', ms - 1950, hold);

    layers.push(
      ms < 1800
        ? layer('lam_great_cast', ms)
        : layer('lam_idle', ms - 1800)
    );
    if (ms >= 900 && ms < 1550) {
      layers.push(layer('lac_bird', ms - 900));
    }
    if (ms >= 1550 && ms < 2150) {
      layers.push(layer('sun_impact', ms - 1550));
    }
    return layers;
  }

  if (action === 'summon') {
    const [part, t]: ['open' | 'hold' | 'close', number] =
      ms < 500
        ? ['open', ms]
        : ms < 500 + hold
        ? ['hold', ms - 500]
        : ['close', ms - 500 - hold];
    return ms < 1000 + hold
      ? [layer(`summon_${part}`, t), layer(`portal_${part}`, t)]
      : [layer('idle', ms - 1000 - hold)];
  }

  if (action === 'attack') {
    if (ms >= 3000) return [layer('idle', ms - 3000)];
    const a: BossLayer[] = [
      ms < 1500 ? layer('root_warn', ms) : layer('root_recover', ms - 1500),
    ];
    if (ms < 2400) {
      a.push(layer('roots', ms));
    }
    return a;
  }

  if (action === 'hurt' && ms >= 400) return [layer('idle', ms - 400)];
  if (action === 'interrupt' && ms >= 500) return [layer('idle', ms - 500)];
  if (action === 'death' && ms >= 800) return [];

  return [layer(action, ms)];
}

const OVERLAY_CLIP_IDS = new Set([
  'lam_idle',
  'lam_great_cast',
  'lac_bird',
  'sun_impact',
]);

export function drawBossLayers(
  ctx: CanvasRenderingContext2D,
  state: BossAnimState,
  opt: BossRenderOptions,
  pass: 'boss' | 'overlay' | 'all' = 'all'
): boolean {
  if (state.action === 'hidden') return true;
  if (!atlasData) return false;

  const layers = poseLayers(state.action, state.elapsedMs, state.holdMs);
  const portalX = opt.portalX ?? opt.x;
  const portalY = opt.portalY ?? opt.y + opt.width * 0.29;
  const { x, y, width, line, lamX, lamY, lamWidth } = opt;

  let drewAny = false;
  for (const { id, t } of layers) {
    const isOverlay = OVERLAY_CLIP_IDS.has(id);
    if (pass === 'boss' && isOverlay) continue;
    if (pass === 'overlay' && !isOverlay) continue;

    const clip = atlasData.clips[id];
    if (!clip || clip.frames.length === 0) continue;

    const frameCount = clip.frames.length;
    const rawIdx = Math.floor(Math.max(0, t) * atlasData.fps / 1000);
    const frameIdx = clip.loop
      ? rawIdx % frameCount
      : Math.min(rawIdx, frameCount - 1);
    const [pg, u, v] = clip.frames[frameIdx];

    const pageName = clip.pages[pg];
    const img = pageName ? pageImages.get(pageName) : undefined;
    if (!img || !img.complete || img.naturalWidth === 0) continue;

    let w = width;
    let h = (w * clip.height) / clip.width;
    let cx = x;
    let cy = y;

    if (id.startsWith('portal')) {
      w = width * 0.64;
      h = w / 2;
      cx = portalX;
      cy = portalY;
    } else if (id.startsWith('lam_')) {
      w = lamWidth;
      h = lamWidth;
      cx = lamX;
      cy = lamY;
    } else if (id === 'lac_bird') {
      const progress = Math.min(1, t / 650);
      const easeU = 0.62 * progress + 0.38 * progress * progress;
      cx =
        (lamX - (67 * lamWidth) / 320) * (1 - easeU) +
        x * easeU -
        ctx.canvas.width * 0.046 * Math.sin(Math.PI * easeU);
      cy = (lamY - (167 * lamWidth) / 320) * (1 - easeU) + y * easeU;
      const scale = 0.47 + 0.28 * Math.sin(progress * Math.PI);
      w = width * scale;
      h = width * scale;
    } else if (id === 'sun_impact') {
      w = width * 0.86;
      h = width * 0.86;
    } else if (id === 'roots') {
      h = ((line - y - width * 0.165) * 640) / (526 - 49);
      w = Math.min(h / 2, width * 0.87);
      cy = line;
    }

    ctx.drawImage(
      img,
      u,
      v,
      clip.width,
      clip.height,
      cx - w * clip.anchor[0],
      cy - h * clip.anchor[1],
      w,
      h
    );
    drewAny = true;
  }

  return drewAny || isBossAssetsReady();
}
