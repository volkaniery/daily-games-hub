import { useEffect, useState } from 'react';
import { getFaviconUrl } from '../utils/url';

interface GameAvatarProps {
  name: string;
  url: string;
  accentColor: string;
  icon?: string;
  size?: 'sm' | 'md';
}

export function GameAvatar({ name, url, accentColor, icon, size = 'md' }: GameAvatarProps) {
  const resolvedSrc = icon || getFaviconUrl(url);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const initial = (name.trim().charAt(0) || '?').toUpperCase();
  const dimensions = size === 'sm' ? 'h-9 w-9 rounded-xl text-sm' : 'h-12 w-12 rounded-xl text-base';
  const imgDimensions = icon
    ? 'h-full w-full object-cover'
    : size === 'sm'
      ? 'h-5 w-5 rounded-sm object-contain'
      : 'h-6 w-6 rounded-sm object-contain';

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex shrink-0 items-center justify-center font-bold text-white shadow-xs ${dimensions}`}
        style={{ backgroundColor: accentColor }}
        aria-hidden="true"
      >
        {initial}
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-stone-200/80 bg-stone-50 shadow-2xs dark:border-zinc-700/80 dark:bg-zinc-950 ${dimensions}`}
      aria-hidden="true"
    >
      <img
        src={resolvedSrc}
        alt=""
        loading="lazy"
        className={imgDimensions}
        style={icon ? { imageRendering: 'pixelated' } : undefined}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
