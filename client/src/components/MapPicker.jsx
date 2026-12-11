import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair } from 'lucide-react';
import toast from 'react-hot-toast';
import L from 'leaflet';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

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

export default function MapPicker({ lat, lng, onChange, readOnly = false, height = '260px' }) {
  const [locating, setLocating] = useState(false);
  const center = [lat || 12.9716, lng || 77.5946];

  useEffect(() => {
    if (!readOnly && (!lat || !lng)) {
      onChange?.({ lat: 12.9716, lng: 77.5946 });
    }
  }, [lat, lng, readOnly, onChange]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange?.({ lat: pos.coords.latitude, lng: pos.coords.longitude });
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
      {!readOnly && (
        <div className="flex justify-end">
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
      <div className="overflow-hidden border border-[var(--rule-strong)]" style={{ height }}>
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <RecenterMap lat={center[0]} lng={center[1]} />
          {!readOnly && <LocationClickHandler onSelect={onChange} />}
          {lat && lng && <Marker position={[lat, lng]} />}
        </MapContainer>
      </div>
    </div>
  );
}
