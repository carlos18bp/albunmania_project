'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { Heart } from 'lucide-react';

import { cn } from '@/lib/utils';
import type { Sticker } from '@/lib/stores/albumStore';
import { useInventoryStore } from '@/lib/stores/inventoryStore';

type Props = {
  sticker: Sticker;
  readonly?: boolean;
};

const LONG_PRESS_MS = 600;

export default function StickerCard({ sticker, readonly = false }: Props) {
  const count = useInventoryStore((s) => s.entries[sticker.id]?.count ?? 0);
  const wanted = useInventoryStore((s) => s.wishlist[sticker.id] ?? false);
  const tap = useInventoryStore((s) => s.tap);
  const longPressReset = useInventoryStore((s) => s.longPressReset);
  const toggleWishlist = useInventoryStore((s) => s.toggleWishlist);

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressFired = useRef(false);

  const startPress = () => {
    if (readonly) return;
    longPressFired.current = false;
    longPressTimer.current = setTimeout(() => {
      longPressFired.current = true;
      longPressReset(sticker.id);
    }, LONG_PRESS_MS);
  };

  const endPress = () => {
    if (readonly) return;
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    if (!longPressFired.current) tap(sticker.id);
  };

  const cancelPress = () => {
    if (readonly) return;
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    longPressFired.current = false;
  };

  const stateLabel = readonly ? 'preview' : count === 0 ? 'missing' : count === 1 ? 'pasted' : 'repeated';
  const Element = readonly ? 'div' : 'button';

  return (
    <Element
      {...(!readonly && { type: 'button' as const })}
      data-testid={`sticker-card-${sticker.id}`}
      data-state={stateLabel}
      data-count={readonly ? undefined : count}
      data-readonly={readonly || undefined}
      onMouseDown={startPress}
      onMouseUp={endPress}
      onMouseLeave={cancelPress}
      onTouchStart={startPress}
      onTouchEnd={endPress}
      onTouchCancel={cancelPress}
      aria-label={`${sticker.number} · ${sticker.name}${readonly ? '' : ` (${stateLabel})`}`}
      className={cn(
        'relative flex flex-col items-center justify-between gap-2 rounded-lg border p-3 transition-all select-none',
        readonly && 'border-border bg-card cursor-default',
        !readonly && count === 0 && 'border-dashed border-border bg-card opacity-60',
        !readonly && count === 1 && 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30',
        !readonly && count >= 2 && 'border-amber-500 bg-amber-50 dark:bg-amber-950/30',
      )}
    >
      {sticker.is_special_edition && (
        <span
          data-testid="special-badge"
          className="absolute -top-2 -right-2 rounded-full bg-yellow-400 px-2 py-0.5 text-xs font-bold text-yellow-950 shadow-md ring-2 ring-yellow-200"
          title={sticker.special_tier}
        >
          ★
        </span>
      )}
      <div className="text-xs text-muted-foreground font-mono">#{sticker.number}</div>
      {sticker.image_url ? (
        <Image
          src={sticker.image_url}
          alt={sticker.name}
          width={80}
          height={100}
          className="h-20 w-auto object-contain"
          unoptimized
        />
      ) : (
        <div className="h-20 w-16 rounded bg-muted" aria-hidden />
      )}
      <div className="text-center">
        <div className="text-sm font-medium leading-tight line-clamp-1">{sticker.name}</div>
        <div className="text-xs text-muted-foreground">{sticker.team}</div>
      </div>
      {!readonly && count > 0 && (
        <span
          data-testid="count-badge"
          className={cn(
            'absolute top-1 left-1 rounded-full px-2 py-0.5 text-xs font-bold',
            count === 1 ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-white',
          )}
        >
          {count >= 2 ? `${count}×` : '✓'}
        </span>
      )}
      {!readonly && (
        <span
          role="button"
          tabIndex={0}
          data-testid={`sticker-wishlist-${sticker.id}`}
          aria-label={wanted ? 'Quitar de wishlist' : 'Añadir a wishlist'}
          aria-pressed={wanted}
          onClick={(e) => {
            e.stopPropagation();
            void toggleWishlist(sticker.id, !wanted).catch(() => undefined);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              void toggleWishlist(sticker.id, !wanted).catch(() => undefined);
            }
          }}
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          className={cn(
            'absolute bottom-1 right-1 inline-flex h-7 w-7 items-center justify-center rounded-full border bg-card/90 backdrop-blur-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            wanted ? 'border-rose-400 text-rose-500' : 'border-border text-muted-foreground',
          )}
        >
          <Heart className="h-4 w-4" fill={wanted ? 'currentColor' : 'none'} aria-hidden="true" />
        </span>
      )}
    </Element>
  );
}
