'use client';

import { Pause, Play } from 'lucide-react';
import Link from 'next/link';

interface MediaCardProps {
  href: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  roundImage?: boolean;
  isActivePlaying?: boolean;
  onPlay?: (e: React.MouseEvent) => void;
}

export function MediaCard({
  href,
  imageUrl,
  title,
  subtitle,
  roundImage = false,
  isActivePlaying = false,
  onPlay,
}: MediaCardProps) {
  return (
    <div className="group relative flex flex-col rounded-2xl bg-[var(--ms-surface)] p-3 hover-lift transition-colors hover:bg-[var(--ms-elevated)]">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[var(--ms-elevated)]">
        <Link href={href} className="block size-full">
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            className={`size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.03] ${
              roundImage ? 'rounded-full' : ''
            }`}
          />
        </Link>

        {onPlay && (
          <button
            type="button"
            onClick={onPlay}
            aria-label={isActivePlaying ? `Pause ${title}` : `Play ${title}`}
            className={`pressable absolute right-2.5 bottom-2.5 flex size-11 items-center justify-center rounded-full bg-[var(--ms-accent)] text-[#09090B] shadow-lg transition-all duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              isActivePlaying
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0'
            }`}
          >
            {isActivePlaying ? (
              <Pause className="size-5 fill-current" />
            ) : (
              <Play className="size-5 fill-current translate-x-[1px]" />
            )}
          </button>
        )}
      </div>

      <Link href={href} className="mt-3 block min-w-0">
        <div className="truncate text-[14px] font-semibold tracking-[-0.01em] text-[var(--ms-text)]">
          {title}
        </div>
        <div className="mt-0.5 truncate text-[12px] text-[var(--ms-text-secondary)]">
          {subtitle}
        </div>
      </Link>
    </div>
  );
}
