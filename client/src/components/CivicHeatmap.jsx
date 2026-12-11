import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';
import { getPublicHeatmapApi } from '../api/public.api';
import MapModeSwitcher, { MAP_MODES } from './MapModeSwitcher';

function getHotspotColor(intensity) {
  if (intensity >= 0.75) return '#e8481f';
  if (intensity >= 0.5) return '#d97706';
  return '#0f766e';
}

/**
 * Displays active Bengaluru civic complaints as intensity-weighted hotspot circles.
 */
export default function CivicHeatmap({ title = 'Live Bengaluru Civic Heatmap' }) {
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mapMode, setMapMode] = useState('street');
  const activeTile = MAP_MODES[mapMode] || MAP_MODES.street;

  useEffect(() => {
    getPublicHeatmapApi()
      .then((res) => setPoints(res.data?.data?.points || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mi-surface p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-mono-label text-ink-2">{title}</h2>
          <p className="text-xs text-ink-3 mt-0.5">
            Active open issues across Bengaluru sized &amp; colored by priority intensity.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono-label text-[10px] text-ink-2">
          <MapModeSwitcher mode={mapMode} onChange={setMapMode} />
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#e8481f]" /> High Priority
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#d97706]" /> Medium
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0f766e]" /> Normal
          </span>
        </div>
      </div>

      <div className="h-72 w-full border border-[var(--rule)] overflow-hidden relative z-0">
        {loading ? (
          <div className="h-full flex items-center justify-center text-xs font-mono text-ink-3">
            Loading hotspot coordinates...
          </div>
        ) : (
          <MapContainer
            center={[12.9716, 77.5946]}
            zoom={11}
            className="h-full w-full"
            scrollWheelZoom={false}
          >
            <TileLayer
              key={activeTile.id}
              attribution={activeTile.attribution}
              url={activeTile.url}
            />
            {points.map((pt) => {
              const color = getHotspotColor(pt.intensity);
              return (
                <CircleMarker
                  key={pt.ticketId}
                  center={[pt.lat, pt.lng]}
                  radius={Math.round(7 + pt.intensity * 10)}
                  pathOptions={{
                    color,
                    fillColor: color,
                    fillOpacity: 0.45,
                    weight: 1.5,
                  }}
                >
                  <Popup>
                    <div className="text-xs space-y-1">
                      <p className="font-mono font-semibold">{pt.ticketId}</p>
                      <p className="font-medium">{pt.title}</p>
                      <p className="text-gray-600">
                        {pt.category?.replace('_', ' ')} · {pt.status}
                      </p>
                      <Link
                        to={`/track/${pt.ticketId}`}
                        className="inline-block underline font-medium text-[#e8481f]"
                      >
                        Track ticket →
                      </Link>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        )}
      </div>
    </div>
  );
}
