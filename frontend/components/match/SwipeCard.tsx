'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import ReviewWidget from '@/components/reviews/ReviewWidget';
import LiveBadge from '@/components/presence/LiveBadge';
import type { MatchCandidate } from '@/lib/stores/matchStore';

type Props = {
  candidate: MatchCandidate;
  onLike: () => void;
  onPass: () => void;
};

export default function SwipeCard({ candidate, onLike, onPass }: Props) {
  const { profile_preview: p, distance_km, stickers_offered, stickers_wanted } = candidate;
  const initials = p.email?.slice(0, 2).toUpperCase() ?? '?';

  return (
    <Card
      data-testid={`swipe-card-${candidate.user_id}`}
      className="w-full max-w-md mx-auto shadow-md gap-4"
    >
      <CardHeader className="flex flex-row items-center gap-3">
        <Avatar size="lg">
          <AvatarImage src={p.avatar_url || undefined} alt={p.email} />
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">
            {p.email} <LiveBadge online={p.is_online} size="sm" />
          </p>
          <p className="text-xs text-muted-foreground">
            {p.city || 'Cerca de ti'} · {distance_km.toFixed(1)} km
          </p>
        </div>
        <ReviewWidget ratingAvg={p.rating_avg} ratingCount={p.rating_count} />
      </CardHeader>

      <CardContent className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="font-medium text-success">Te puede dar</p>
          <p className="text-muted-foreground">{stickers_offered.length} cromos</p>
        </div>
        <div>
          <p className="font-medium text-warning">Te puede pedir</p>
          <p className="text-muted-foreground">{stickers_wanted.length} cromos</p>
        </div>
      </CardContent>

      <CardFooter className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={onPass}
          data-testid="swipe-pass"
        >
          Pasar
        </Button>
        <Button
          type="button"
          size="lg"
          className="flex-1 bg-success text-success-foreground hover:bg-success/90"
          onClick={onLike}
          data-testid="swipe-like"
        >
          Like
        </Button>
      </CardFooter>
    </Card>
  );
}
