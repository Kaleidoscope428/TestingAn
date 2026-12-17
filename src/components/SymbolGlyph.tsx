import { useEffect, useState } from 'react';
import {
  getEffectiveSymbol,
  resolveImageSrc,
  subscribeAssets,
  type ImageSlotKey,
} from '../services/assetStore';

interface SymbolGlyphProps {
  symbolId: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function SymbolGlyph({
  symbolId,
  size = 28,
  className = '',
  strokeWidth = 9,
}: SymbolGlyphProps) {
  const [, setTick] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    return subscribeAssets(() => {
      setImgFailed(false);
      setTick((t) => t + 1);
    });
  }, []);

  const def = getEffectiveSymbol(symbolId);
  if (!def) return null;

  const imgSlot = `sym_${symbolId}` as ImageSlotKey;
  const customSrc = resolveImageSrc(imgSlot);

  useEffect(() => {
    setImgFailed(false);
  }, [symbolId, customSrc]);

  if (customSrc && !imgFailed) {
    return (
      <img
        src={customSrc}
        alt={def.displayName}
        width={size}
        height={size}
        decoding="async"
        draggable={false}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`object-contain select-none ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      aria-label={def.displayName}
    >
      {def.svgPaths.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke={def.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
