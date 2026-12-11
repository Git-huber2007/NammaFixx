import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import StatusBadge from './StatusBadge';

export default function ComplaintMap({ complaints = [], height = '360px' }) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200" style={{ height }}>
      <MapContainer center={[12.9716, 77.5946]} zoom={11} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {complaints.map((c) => {
          const coords = c.location?.coordinates;
          if (!coords || coords.length < 2) return null;
          return (
            <Marker key={c._id} position={[coords[1], coords[0]]}>
              <Popup>
                <div className="space-y-1 text-xs">
                  <div className="font-mono text-slate-500">{c.ticketId}</div>
                  <div className="font-semibold text-slate-900">{c.title}</div>
                  <StatusBadge status={c.status} />
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
