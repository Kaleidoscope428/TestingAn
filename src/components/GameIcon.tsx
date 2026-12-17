import { useState } from 'react';
import { resolvePublicUrl } from '../services/assetStore';

export const PLAYER_AVATARS = {
  male: resolvePublicUrl('/assets/final/lam/avatar-male.png'),
  female: resolvePublicUrl('/assets/final/lam/avatar-female.png'),
} as const;

export const LAC_ONG_UI = {
  portrait: resolvePublicUrl('/assets/final/ui/lac-ong.png'),
  dialogue: resolvePublicUrl('/assets/final/ui/dialogue.png'),
  name: resolvePublicUrl('/assets/final/ui/name.png'),
  next: resolvePublicUrl('/assets/final/ui/next.png'),
} as const;

export type HomeIconName =
  | 'hanh-trinh'
  | 'cua-hang'
  | 'kho-do'
  | 'nhan-vat';

export function HomeIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: HomeIconName;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full bg-[#e2b25c]/30 ${className}`}
      />
    );
  }
  return (
    <img
      src={resolvePublicUrl(`/assets/final/icons/hm-home-${name}.svg`)}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain select-none ${className}`}
    />
  );
}

export function DuoIcon({
  name,
  className = 'h-4 w-4',
}: {
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full bg-[#e2b25c]/25 ${className}`}
      />
    );
  }
  return (
    <img
      src={resolvePublicUrl(`/assets/final/icons/duo/hm-${name}-duo.svg`)}
      alt=""
      aria-hidden="true"
      draggable={false}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`shrink-0 object-contain select-none ${className}`}
    />
  );
}
