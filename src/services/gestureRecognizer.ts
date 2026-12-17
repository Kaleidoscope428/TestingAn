import { CONSTANTS } from './dataRegistry';
import { getEffectiveDemoSymbols, subscribeAssets } from './assetStore';
import type { Point2D, SymbolDefinition } from '../types/game';

export interface RecognitionResult {
  isValid: boolean;
  symbolId: string | null;
  score: number;
  secondBestScore: number;
  reason?: string;
}

interface NormalizedTemplate {
  symbol: SymbolDefinition;
  strokeCount: number;
  strokes: Point2D[][];
  aspectStrokes: Point2D[][];
  aspectRatio: number;
}

function distance(a: Point2D, b: Point2D): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function computeStrokesPathLength(strokes: Point2D[][]): number {
  let total = 0;
  for (const stroke of strokes) {
    for (let i = 1; i < stroke.length; i++) {
      total += distance(stroke[i - 1], stroke[i]);
    }
  }
  return total;
}

function resampleStroke(points: Point2D[], n: number): Point2D[] {
  if (points.length === 0) return [];
  if (points.length === 1) return Array.from({ length: n }, () => ({ ...points[0] }));

  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    totalLength += distance(points[i - 1], points[i]);
  }
  if (totalLength < 1e-6) {
    return Array.from({ length: n }, () => ({ ...points[0] }));
  }

  const interval = totalLength / (n - 1);
  const resampled: Point2D[] = [{ ...points[0] }];
  let accumulated = 0;

  let i = 1;
  let prev = { ...points[0] };
  while (i < points.length) {
    const curr = points[i];
    const segLen = distance(prev, curr);
    if (accumulated + segLen >= interval) {
      const t = (interval - accumulated) / Math.max(segLen, 1e-6);
      const nx = prev.x + t * (curr.x - prev.x);
      const ny = prev.y + t * (curr.y - prev.y);
      const newPt = { x: nx, y: ny };
      resampled.push(newPt);
      prev = newPt;
      accumulated = 0;
    } else {
      accumulated += segLen;
      prev = curr;
      i++;
    }
  }

  while (resampled.length < n) {
    resampled.push({ ...points[points.length - 1] });
  }
  return resampled.slice(0, n);
}

function getBoundingBox(strokes: Point2D[][]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const stroke of strokes) {
    for (const pt of stroke) {
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }
  }

  const width = Math.max(maxX - minX, 1e-5);
  const height = Math.max(maxY - minY, 1e-5);
  return {
    minX,
    maxX,
    minY,
    maxY,
    width,
    height,
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2,
  };
}

export function normalizeMultiStrokeToUnit(
  strokes: Point2D[][],
  pointsPerStroke: number
): Point2D[][] {
  const resampled = strokes.map((s) => resampleStroke(s, pointsPerStroke));
  const box = getBoundingBox(resampled);
  const scale = Math.max(box.width, box.height, 1e-5);

  return resampled.map((stroke) =>
    stroke.map((pt) => ({
      x: (pt.x - box.cx) / scale,
      y: (pt.y - box.cy) / scale,
    }))
  );
}

function normalizeMultiStrokeAspectClamped(
  strokes: Point2D[][],
  pointsPerStroke: number,
  maxStretch = 1.9
): { normalized: Point2D[][]; aspectRatio: number } {
  const resampled = strokes.map((s) => resampleStroke(s, pointsPerStroke));
  const box = getBoundingBox(resampled);
  const baseScale = Math.max(box.width, box.height, 1e-5);
  const scaleX = Math.max(box.width, baseScale / maxStretch);
  const scaleY = Math.max(box.height, baseScale / maxStretch);

  return {
    normalized: resampled.map((stroke) =>
      stroke.map((pt) => ({
        x: (pt.x - box.cx) / scaleX,
        y: (pt.y - box.cy) / scaleY,
      }))
    ),
    aspectRatio: box.width / box.height,
  };
}

// Convert user-drawn strokes into [0..1] template coordinates + SVG path strings (0..100 viewBox)
export function strokesToCustomTemplate(rawStrokes: Point2D[][]): {
  template: Point2D[][];
  svgPaths: string[];
} {
  const resampled = rawStrokes.map((s) => resampleStroke(s, 18));
  const box = getBoundingBox(resampled);
  const scale = Math.max(box.width, box.height, 1e-5);

  const template = resampled.map((stroke) =>
    stroke.map((pt) => ({
      x: Number((0.5 + ((pt.x - box.cx) / scale) * 0.74).toFixed(3)),
      y: Number((0.5 + ((pt.y - box.cy) / scale) * 0.74).toFixed(3)),
    }))
  );

  const svgPaths = template.map((stroke) =>
    stroke
      .map(
        (pt, i) =>
          `${i === 0 ? 'M' : 'L'} ${(pt.x * 100).toFixed(1)} ${(pt.y * 100).toFixed(1)}`
      )
      .join(' ')
  );

  return { template, svgPaths };
}

let NORMALIZED_TEMPLATES: NormalizedTemplate[] = [];
const N_POINTS = CONSTANTS.recognition.resamplePointsPerStroke;

export function rebuildSymbolTemplates(): void {
  const next: NormalizedTemplate[] = [];
  for (const sym of getEffectiveDemoSymbols()) {
    for (const template of sym.gestureTemplates) {
      const aspectFit = normalizeMultiStrokeAspectClamped(template, N_POINTS);
      next.push({
        symbol: sym,
        strokeCount: template.length,
        strokes: normalizeMultiStrokeToUnit(template, N_POINTS),
        aspectStrokes: aspectFit.normalized,
        aspectRatio: aspectFit.aspectRatio,
      });
    }
  }
  NORMALIZED_TEMPLATES = next;
}

rebuildSymbolTemplates();
subscribeAssets(() => rebuildSymbolTemplates());

// Bounded Sakoe-Chiba Dynamic Time Warping distance per stroke
function dtwStrokeDistance(strokeA: Point2D[], strokeB: Point2D[], band: number): number {
  const n = strokeA.length;
  const m = strokeB.length;
  if (n === 0 || m === 0) return 1;

  const INF = 1e9;
  let prev = new Float64Array(m).fill(INF);
  let curr = new Float64Array(m).fill(INF);

  for (let i = 0; i < n; i++) {
    curr.fill(INF);
    const jStart = Math.max(0, i - band);
    const jEnd = Math.min(m - 1, i + band);
    for (let j = jStart; j <= jEnd; j++) {
      const d = distance(strokeA[i], strokeB[j]);
      if (i === 0 && j === 0) {
        curr[j] = d;
      } else {
        const bestPrev = Math.min(
          i > 0 ? prev[j] : INF,
          j > 0 ? curr[j - 1] : INF,
          i > 0 && j > 0 ? prev[j - 1] : INF
        );
        curr[j] = d + bestPrev;
      }
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[m - 1] / Math.max(n, m);
}

function compareNormalizedStrokesDTW(
  a: Point2D[][],
  b: Point2D[][],
  band: number
): number {
  let totalDist = 0;
  for (let s = 0; s < a.length; s++) {
    totalDist += dtwStrokeDistance(a[s], b[s], band);
  }
  const avgDist = totalDist / Math.max(1, a.length);
  return Math.max(0, Math.min(1, 1 - avgDist / 0.72));
}

export function canAcceptMoreStrokes(
  currentStrokeCount: number,
  allowedSymbolIds?: string[]
): boolean {
  const activeSymbols = getEffectiveDemoSymbols().filter(
    (s) => !allowedSymbolIds || allowedSymbolIds.includes(s.symbolId)
  );
  return activeSymbols.some((s) => s.maxStrokes > currentStrokeCount);
}

export function recognizeGesture(
  rawStrokes: Point2D[][],
  allowedSymbolIds?: string[]
): RecognitionResult {
  const nonEmpty = rawStrokes.filter((s) => s.length >= 2);
  if (nonEmpty.length === 0) {
    return { isValid: false, symbolId: null, score: 0, secondBestScore: 0, reason: 'EMPTY' };
  }

  const pathLength = computeStrokesPathLength(nonEmpty);
  if (pathLength < CONSTANTS.recognition.minPathLength) {
    return { isValid: false, symbolId: null, score: 0, secondBestScore: 0, reason: 'TOO_SHORT' };
  }

  const normalizedInput = normalizeMultiStrokeToUnit(nonEmpty, N_POINTS);
  const aspectFitInput = normalizeMultiStrokeAspectClamped(nonEmpty, N_POINTS);

  // Separate ○ (SYM_02) from ♡ (SYM_11) by measuring the upper-center dip (heart cleft)
  let topCleftDepth = 0;
  if (normalizedInput.length === 1) {
    let leftLobeY = Infinity;
    let rightLobeY = Infinity;
    let centerTopY = Infinity;
    for (const pt of normalizedInput[0]) {
      if (pt.y < 0.08) {
        if (pt.x < -0.14 && pt.y < leftLobeY) leftLobeY = pt.y;
        if (pt.x > 0.14 && pt.y < rightLobeY) rightLobeY = pt.y;
        if (Math.abs(pt.x) <= 0.12 && pt.y < centerTopY) centerTopY = pt.y;
      }
    }
    if (leftLobeY < Infinity && rightLobeY < Infinity && centerTopY < Infinity) {
      topCleftDepth = centerTopY - Math.max(leftLobeY, rightLobeY);
    }
  }

  const bestBySymbol = new Map<string, number>();

  for (const tpl of NORMALIZED_TEMPLATES) {
    if (allowedSymbolIds && !allowedSymbolIds.includes(tpl.symbol.symbolId)) {
      continue;
    }
    if (tpl.strokeCount !== normalizedInput.length) {
      continue;
    }

    // Bounded DTW handles uneven segment lengths / curved corners gracefully
    const band = tpl.strokeCount === 1 ? 9 : 6;
    const uniformScore = compareNormalizedStrokesDTW(normalizedInput, tpl.strokes, band);
    const aspectRawScore = compareNormalizedStrokesDTW(
      aspectFitInput.normalized,
      tpl.aspectStrokes,
      band
    );
    const ratioDiff = Math.abs(
      Math.log(Math.max(0.15, aspectFitInput.aspectRatio) / Math.max(0.15, tpl.aspectRatio))
    );
    const aspectPenalty = Math.min(0.11, ratioDiff * 0.065);
    let score = Math.max(uniformScore, aspectRawScore - aspectPenalty);

    if (tpl.symbol.symbolId === 'SYM_11' && topCleftDepth < 0.05) {
      score -= 0.14;
    } else if (tpl.symbol.symbolId === 'SYM_02' && topCleftDepth > 0.08) {
      score -= 0.14;
    }

    const prev = bestBySymbol.get(tpl.symbol.symbolId) ?? 0;
    if (score > prev) {
      bestBySymbol.set(tpl.symbol.symbolId, score);
    }
  }

  if (bestBySymbol.size === 0) {
    return { isValid: false, symbolId: null, score: 0, secondBestScore: 0, reason: 'NO_TEMPLATE' };
  }

  const sorted = Array.from(bestBySymbol.entries()).sort((a, b) => b[1] - a[1]);
  const [bestSymbolId, bestScore] = sorted[0];
  const secondBestScore = sorted.length > 1 ? sorted[1][1] : 0;

  const symbolDef = getEffectiveDemoSymbols().find((s) => s.symbolId === bestSymbolId);
  const threshold = symbolDef?.recognitionThreshold ?? CONSTANTS.recognition.threshold;
  const gapOk =
    sorted.length === 1 ||
    bestScore - secondBestScore >= CONSTANTS.recognition.minGapBetweenTopTwo;

  if (bestScore >= threshold && gapOk) {
    return {
      isValid: true,
      symbolId: bestSymbolId,
      score: bestScore,
      secondBestScore,
    };
  }

  return {
    isValid: false,
    symbolId: null,
    score: bestScore,
    secondBestScore,
    reason: bestScore < threshold ? 'LOW_SCORE' : 'AMBIGUOUS',
  };
}
