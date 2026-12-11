import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair } from 'lucide-react';
import toast from 'react-hot-toast';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import MapModeSwitcher, { MAP_MODES } from './MapModeSwitcher';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

function LocationClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat && lng) {
      map.setView([lat, lng], map.getZoom(), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

async function reverseGeocode(lat, lng) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`,
    { headers: { Accept: 'application/json' } }
  );
  if (!res.ok) return '';
  const data = await res.json();
  const a = data.address || {};
  const parts = [
    a.road || a.pedestrian || a.neighbourhood || a.suburb,
    a.suburb !== a.road ? a.suburb : null,
    a.city || a.town || a.state_district || 'Bengaluru',
  ].filter(Boolean);
  return [...new Set(parts)].join(', ') || data.display_name || '';
}

export default function MapPicker({
  lat,
  lng,
  onChange,
  onAddressResolve,
  readOnly = false,
  height = '260px',
}) {
  const [locating, setLocating] = useState(false);
  const [resolvingAddress, setResolvingAddress] = useState(false);
  const [mapMode, setMapMode] = useState('street');
  const center = [lat || 12.9716, lng || 77.5946];
  const activeTile = MAP_MODES[mapMode] || MAP_MODES.street;

  useEffect(() => {
    if (!readOnly && (!lat || !lng)) {
      onChange?.({ lat: 12.9716, lng: 77.5946 });
    }
  }, [lat, lng, readOnly, onChange]);

  const handlePinSelect = async (nextCoords) => {
    onChange?.(nextCoords);
    if (!onAddressResolve) return;
    setResolvingAddress(true);
    try {
      const addr = await reverseGeocode(nextCoords.lat, nextCoords.lng);
      if (addr) onAddressResolve(addr);
    } catch {
      // Silently ignore reverse-geocode network errors
    } finally {
      setResolvingAddress(false);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void handlePinSelect({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success('Pinned your current GPS location.');
        setLocating(false);
      },
      () => {
        toast.error('Could not access GPS location. Please click on the map.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <MapModeSwitcher mode={mapMode} onChange={setMapMode} />
        {!readOnly && (
          <div className="flex items-center gap-2">
            {resolvingAddress && (
              <span className="font-mono-label text-[10px] text-ink-3">
                Resolving address...
              </span>
            )}
            <button
              type="button"
              disabled={locating}
              onClick={handleUseMyLocation}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mi-btn-secondary disabled:opacity-50"
            >
              <Crosshair className="w-3.5 h-3.5 text-accent-ink" />
              {locating ? 'Locating...' : 'Use My Location'}
            </button>
          </div>
        )}
      </div>
      <div className="overflow-hidden border border-[var(--rule-strong)]" style={{ height }}>
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer key={activeTile.id} attribution={activeTile.attribution} url={activeTile.url} />
          <RecenterMap lat={center[0]} lng={center[1]} />
          {!readOnly && <LocationClickHandler onSelect={handlePinSelect} />}
          {lat && lng && <Marker position={[lat, lng]} />}
        </MapContainer>
      </div>
    </div>
  );
}
