import { useState } from 'react';
import { Package } from 'lucide-react';
import { ASSET_IMAGES } from '../data/wakalahData';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackSrc?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackSrc = ASSET_IMAGES.piston,
}: ResilientImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failedCompletely, setFailedCompletely] = useState(false);

  if (failedCompletely) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-zinc-200 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.5} />
        <span className="text-xs font-medium line-clamp-2 max-w-[16ch]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      className={className}
      onError={() => {
        if (currentSrc !== fallbackSrc) {
          setCurrentSrc(fallbackSrc);
        } else {
          setFailedCompletely(true);
        }
      }}
    />
  );
}
