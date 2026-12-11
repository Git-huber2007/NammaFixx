export const MAP_MODES = {
  street: {
    id: 'street',
    label: 'Street',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    id: 'satellite',
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
  },
  terrain: {
    id: 'terrain',
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap',
  },
  dark: {
    id: 'dark',
    label: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
};

/**
 * Compact segmented switcher for Leaflet tile layers (Street / Satellite / Terrain / Dark).
 */
export default function MapModeSwitcher({ mode, onChange }) {
  return (
    <div className="inline-flex border border-[var(--rule)] bg-paper-2 p-0.5">
      {Object.values(MAP_MODES).map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            type="button"
            onClick={() => onChange(m.id)}
            className={`px-2.5 py-1 font-mono-label text-[10px] transition-colors ${
              active ? 'bg-ink text-paper' : 'text-ink-2 hover:text-ink'
            }`}
          >
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
