export const PLAYER_AVATARS = {
  male: '/assets/final/lam/avatar-male.png',
  female: '/assets/final/lam/avatar-female.png',
} as const;

export const LAC_ONG_UI = {
  portrait: '/assets/final/ui/lac-ong.png',
  dialogue: '/assets/final/ui/dialogue.png',
  name: '/assets/final/ui/name.png',
  next: '/assets/final/ui/next.png',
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
  return (
    <img
      src={`/assets/final/icons/hm-home-${name}.svg`}
      alt=""
      aria-hidden="true"
      draggable={false}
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
  return (
    <img
      src={`/assets/final/icons/duo/hm-${name}-duo.svg`}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`shrink-0 object-contain select-none ${className}`}
    />
  );
}
