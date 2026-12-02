'use client';

import { useEffect } from 'react';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet';

export type MapLocation = { lat: number; lng: number; label?: string };

export type OsmMapProps = {
  center: MapLocation;
  zoom?: number;
  marker?: MapLocation | null;
  className?: string;
  interactive?: boolean;
  onPick?: (location: MapLocation) => void;
};

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: (markerIcon2x as unknown as { src?: string }).src ?? markerIcon2x,
  iconUrl: (markerIcon as unknown as { src?: string }).src ?? markerIcon,
  shadowUrl: (markerShadow as unknown as { src?: string }).src ?? markerShadow,
});

function ClickPicker({ onPick }: { onPick?: (location: MapLocation) => void }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function Recenter({ center, zoom }: { center: MapLocation; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    map.setView([center.lat, center.lng], zoom);
  }, [center.lat, center.lng, zoom, map]);

  return null;
}

export default function OsmMap({
  center,
  zoom = 13,
  marker = null,
  interactive = false,
  onPick,
}: OsmMapProps) {
  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={zoom}
      scrollWheelZoom={interactive}
      className="h-full w-full"
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <Recenter center={center} zoom={zoom} />
      {interactive ? <ClickPicker onPick={onPick} /> : null}
      {marker ? (
        <Marker position={[marker.lat, marker.lng]}>
          <Popup>{marker.label ?? 'Selected location'}</Popup>
        </Marker>
      ) : null}
    </MapContainer>
  );
}
