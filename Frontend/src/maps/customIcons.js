import L from 'leaflet';

/**
 * Custom divIcon markers (avoids broken default icon URLs from bundlers).
 * The pin shape is a rotated square; the icon glyph is counter-rotated.
 * Plain SVG strings — no React rendering needed.
 */
const GLYPHS = {
  hotel: '<path d="M3 10h4v10h4V10h4v10h4V10h4v13h-4v-3H7v3H3z" fill="currentColor"/>',
  place: '<path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="currentColor"/>',
  bus: '<path d="M4 16c0 .88.46 1.66 1.18 2.08L6 20.5a.5.5 0 0 0 .46.5h2.08a.5.5 0 0 0 .46-.5l.82-2.42h4L15 20.5a.5.5 0 0 0 .46.5h2.08a.5.5 0 0 0 .46-.5l.82-2.42A2.5 2.5 0 0 0 20 16V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2zm3-8h10v5H7zm1 10.5a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm8 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" fill="currentColor"/>',
  user: '<circle cx="12" cy="7" r="4" fill="currentColor"/><path d="M12 14c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5z" fill="currentColor"/>',
};

export function markerIcon(kind) {
  const colors = {
    hotel: '#0b6fa8', // --color-primary (blue)
    place: '#c05b3a', // --terracotta
    bus: '#17879a',   // --info (teal)
    user: '#f2b705',  // --color-accent-gold
  };
  const isUser = kind === 'user';
  const size = isUser ? 24 : 30;
  const glyph = GLYPHS[kind] || GLYPHS.hotel;
  const html = `
    <div style="
      width:${size}px; height:${size}px; border-radius:50% 50% 50% 0; transform:rotate(-45deg);
      background:${colors[kind] || colors.hotel}; border:2px solid #fff;
      box-shadow:0 2px 8px rgba(0,0,0,.35);
      display:flex; align-items:center; justify-content:center;
    ">
      <svg width="${size * 0.55}" height="${size * 0.55}" viewBox="0 0 24 24" style="transform:rotate(45deg)" aria-hidden="true">${glyph}</svg>
    </div>`;
  return L.divIcon({
    className: 'leaflet-div-icon',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size + 4],
  });
}

/** Fix for default Leaflet marker asset paths (grey boxes otherwise). */
export function fixLeafletIcon() {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  });
}
