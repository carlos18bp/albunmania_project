'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';

import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { TeamProgress } from '@/lib/stores/albumStore';

type Props = {
  progress: TeamProgress;
  children?: ReactNode;
  onExpand?: (team: string) => void;
};

export default function CountrySection({ progress, children, onExpand }: Props) {
  const [open, setOpen] = useState(false);
  const { team, owned, total, pct } = progress;
  const complete = pct >= 100;

  const handleToggle = () => {
    const next = !open;
    setOpen(next);
    if (next && onExpand) onExpand(team);
  };

  return (
    <Card data-testid={`country-section-${team}`} data-open={open || undefined} className="py-4 gap-3">
      <button
        type="button"
        onClick={handleToggle}
        aria-expanded={open}
        aria-controls={`country-panel-${team}`}
        className="flex items-center gap-3 px-6 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-semibold truncate">{team}</h3>
            <span className={cn('text-sm tabular-nums', complete ? 'text-success font-medium' : 'text-muted-foreground')}>
              {owned}/{total} · {pct.toFixed(1)}%
            </span>
          </div>
          <Progress value={pct} className="mt-2" />
        </div>
      </button>
      {open && (
        <div id={`country-panel-${team}`} className="px-6">
          {children ?? (
            <p className="text-sm text-muted-foreground">Cargando cromos…</p>
          )}
        </div>
      )}
    </Card>
  );
}
