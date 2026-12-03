'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

import type { OsmMapProps } from './osm-map';

const OsmMapInner = dynamic<OsmMapProps>(() => import('./osm-map'), {
  ssr: false,
});

export function OsmMap({
  loadingLabel = 'Loading map',
  ...props
}: OsmMapProps & { loadingLabel?: string }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      dir="ltr"
      className={cn(
        'relative w-full border border-border bg-surface-container-lowest',
        props.className ?? 'h-[320px]',
      )}
    >
      {!mounted && (
        <div
          className="absolute inset-0 h-full w-full bg-surface-container-low animate-pulse"
          aria-label={loadingLabel}
          role="status"
        />
      )}
      <OsmMapInner {...props} className="h-full w-full" />
    </div>
  );
}

export type { MapLocation, OsmMapProps } from './osm-map';
