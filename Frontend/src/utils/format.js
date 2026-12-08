/** Formatting helpers (Nepal context). */

/** Format amount as Nepali Rupees: 50000 -> "रू 50,000" */
export function formatNPR(amount) {
  const n = Number(amount);
  if (Number.isNaN(n)) return '—';
  return 'रू ' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

/** "2025-10-01" -> "Oct 1, 2025" */
export function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

/** ISO datetime -> "Oct 1, 2025, 14:30" */
export function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Meters -> "12.4 km" */
export function distanceKm(meters) {
  if (meters == null) return '—';
  const km = meters / 1000;
  return km >= 100 ? `${km.toFixed(0)} km` : `${km.toFixed(1)} km`;
}

/** OSRM duration seconds -> "2 h 15 min" */
export function durationText(seconds) {
  if (seconds == null) return '—';
  const mins = Math.round(seconds / 60);
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

/** Truncate long text */
export function truncate(text, max = 120) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
}

export function pluralize(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}
