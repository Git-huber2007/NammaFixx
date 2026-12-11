import { useEffect } from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Fix default Leaflet marker icon paths under Vite bundler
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

export default function MapPicker({ lat, lng, onChange, readOnly = false, height = '260px' }) {
  const center = [lat || 12.9716, lng || 77.5946]; // Default: Bengaluru center

  useEffect(() => {
    // Ensure coordinates are initialized if parent passes null
    if (!readOnly && (!lat || !lng)) {
      onChange?.({ lat: 12.9716, lng: 77.5946 });
    }
  }, [lat, lng, readOnly, onChange]);

  return (
    <div className="rounded-xl overflow-hidden border border-slate-300" style={{ height }}>
      <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {!readOnly && <LocationClickHandler onSelect={onChange} />}
        {lat && lng && <Marker position={[lat, lng]} />}
      </MapContainer>
    </div>
  );
}
