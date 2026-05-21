'use client';

import { useCallback, useEffect, useState } from 'react';

import CountrySection from '@/components/album/CountrySection';
import StickerGrid from '@/components/catalog/StickerGrid';
import { Progress } from '@/components/ui/progress';
import { useAlbumStore } from '@/lib/stores/albumStore';
import { useInventoryStore } from '@/lib/stores/inventoryStore';
import { useRequireAuth } from '@/lib/hooks/useRequireAuth';

const ACTIVE_ALBUM_SLUG = 'mundial-26';

export default function MyAlbumPage() {
  const { isAuthenticated } = useRequireAuth();

  const progress = useAlbumStore((s) => s.progress);
  const progressLoaded = useAlbumStore((s) => s.progressLoaded);
  const fetchProgress = useAlbumStore((s) => s.fetchProgress);
  const fetchInventory = useInventoryStore((s) => s.fetch);
  const fetchWishlist = useInventoryStore((s) => s.fetchWishlist);
  const stickers = useAlbumStore((s) => s.stickers);
  const fetchStickers = useAlbumStore((s) => s.fetchStickers);

  const [stickersByTeam, setStickersByTeam] = useState<Record<string, typeof stickers>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    void fetchProgress(ACTIVE_ALBUM_SLUG).catch(() => setError('load_failed'));
    void fetchInventory(ACTIVE_ALBUM_SLUG).catch(() => undefined);
    void fetchWishlist(ACTIVE_ALBUM_SLUG).catch(() => undefined);
  }, [isAuthenticated, fetchProgress, fetchInventory, fetchWishlist]);

  const handleExpand = useCallback(
    async (team: string) => {
      if (stickersByTeam[team]) return;
      await fetchStickers(ACTIVE_ALBUM_SLUG, { team });
      setStickersByTeam((prev) => ({ ...prev, [team]: stickers }));
    },
    [fetchStickers, stickers, stickersByTeam],
  );

  if (!isAuthenticated) return null;

  return (
    <main className="max-w-5xl mx-auto px-6 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Mi álbum</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Progreso de tu colección del Mundial 26 por país.
        </p>
      </header>

      {error && (
        <p data-testid="album-progress-error" className="mb-4 text-sm text-red-600">
          No pudimos cargar tu progreso. Intenta recargar.
        </p>
      )}

      {progress && (
        <section data-testid="album-overall" className="mb-8 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">Total</h2>
            <span className="text-sm tabular-nums text-muted-foreground">
              {progress.overall.owned}/{progress.overall.total} · {progress.overall.pct.toFixed(1)}%
            </span>
          </div>
          <Progress value={progress.overall.pct} className="mt-3 h-3" />
        </section>
      )}

      <section className="space-y-3" data-testid="album-by-team">
        {!progressLoaded && (
          <div data-testid="album-progress-loading" className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        )}
        {progress?.by_team.map((team) => (
          <CountrySection key={team.team} progress={team} onExpand={handleExpand}>
            <StickerGrid stickers={stickersByTeam[team.team] ?? []} isLoading={!stickersByTeam[team.team]} />
          </CountrySection>
        ))}
        {progressLoaded && progress?.by_team.length === 0 && (
          <p data-testid="album-empty" className="text-center text-muted-foreground py-12">
            El catálogo aún no tiene cromos.
          </p>
        )}
      </section>
    </main>
  );
}
