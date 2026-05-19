'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import StickerGrid from '@/components/catalog/StickerGrid';
import { useAlbumStore, type Sticker } from '@/lib/stores/albumStore';
import { useInventoryStore } from '@/lib/stores/inventoryStore';
import { useRequireAuth } from '@/lib/hooks/useRequireAuth';
import { ROUTES } from '@/lib/constants';

const ACTIVE_ALBUM_SLUG = 'mundial-26';

export default function WishlistPage() {
  const { isAuthenticated } = useRequireAuth();

  const wishlist = useInventoryStore((s) => s.wishlist);
  const wishlistLoaded = useInventoryStore((s) => s.wishlistLoaded);
  const fetchWishlist = useInventoryStore((s) => s.fetchWishlist);
  const fetchStickers = useAlbumStore((s) => s.fetchStickers);
  const allStickers = useAlbumStore((s) => s.stickers);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    void fetchWishlist(ACTIVE_ALBUM_SLUG).catch(() => setError('load_failed'));
    void fetchStickers(ACTIVE_ALBUM_SLUG, {}).catch(() => undefined);
  }, [isAuthenticated, fetchWishlist, fetchStickers]);

  const wantedStickers: Sticker[] = useMemo(
    () => allStickers.filter((s) => wishlist[s.id]),
    [allStickers, wishlist],
  );

  if (!isAuthenticated) return null;

  return (
    <main className="max-w-6xl mx-auto px-6 py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Mi wishlist</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Cromos que quieres conseguir. Toca el corazón en un cromo para quitarlo.
        </p>
      </header>

      {error && (
        <p data-testid="wishlist-error" className="mb-4 text-sm text-red-600">
          No pudimos cargar tu wishlist. Intenta recargar.
        </p>
      )}

      {wishlistLoaded && wantedStickers.length === 0 ? (
        <div
          data-testid="wishlist-empty"
          className="rounded-lg border border-dashed border-border bg-card p-10 text-center"
        >
          <p className="text-base font-medium">Aún no has marcado cromos.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Explora el catálogo y toca el corazón en los cromos que quieres conseguir.
          </p>
          <Link
            href={ROUTES.CATALOG}
            className="mt-4 inline-block bg-primary text-primary-foreground rounded-full px-4 py-2 hover:bg-primary/90"
          >
            Ir al catálogo
          </Link>
        </div>
      ) : (
        <StickerGrid stickers={wantedStickers} isLoading={!wishlistLoaded} />
      )}
    </main>
  );
}
