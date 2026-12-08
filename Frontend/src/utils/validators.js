/** Lightweight client-side validation helpers. */

export const validators = {
  required: (value) => (value === undefined || value === null || String(value).trim() === '' ? 'This field is required' : null),
  email: (value) => (!value ? null : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? null : 'Enter a valid email address'),
  number: (value) => (!value && value !== 0 ? null : Number.isNaN(Number(value)) ? 'Must be a number' : null),
  minMax: (value, min, max) => {
    if (value === '' || value == null) return null;
    const n = Number(value);
    if (Number.isNaN(n)) return 'Must be a number';
    if (min != null && n < min) return `Minimum is ${min}`;
    if (max != null && n > max) return `Maximum is ${max}`;
    return null;
  },
  rating: (value) => {
    const n = Number(value);
    if (Number.isNaN(n) || n < 1 || n > 5) return 'Rating must be between 1 and 5';
    return null;
  },
  lat: (value) => {
    if (value === '' || value == null) return null;
    const n = Number(value);
    return Number.isNaN(n) || n < -90 || n > 90 ? 'Latitude must be between -90 and 90' : null;
  },
  lng: (value) => {
    if (value === '' || value == null) return null;
    const n = Number(value);
    return Number.isNaN(n) || n < -180 || n > 180 ? 'Longitude must be between -180 and 180' : null;
  },
};

/** Run an array of [value, validator, errorSetter] rules; returns true if all pass. */
export function runRules(rules) {
  let ok = true;
  rules.forEach(([value, validator, setError]) => {
    const err = validator(value);
    setError(err);
    if (err) ok = false;
  });
  return ok;
}
