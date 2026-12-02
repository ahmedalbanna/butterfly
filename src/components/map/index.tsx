'use client';

import dynamic from 'next/dynamic';

import { cn } from '@/lib/utils';

import type { MapLocation, OsmMapProps } from './osm-map';

const OsmMapInner = dynamic<OsmMapProps>(() => import('./osm-map'), {
  ssr: false,
  loading: () => (
    <div
      className="h-full w-full bg-surface-container-low animate-pulse"
      aria-label="Loading map"
      role="status"
    />
  ),
});

export function OsmMap(props: OsmMapProps) {
  return (
    <div
      className={cn(
        'w-full border border-border bg-surface-container-lowest',
        props.className ?? 'h-[320px]',
      )}
    >
      <OsmMapInner {...props} className="h-full w-full" />
    </div>
  );
}

export type { MapLocation, OsmMapProps } from './osm-map';
