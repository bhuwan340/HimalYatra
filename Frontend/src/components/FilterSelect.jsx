import { Select } from './ui/primitives.jsx';

/**
 * Generic filter dropdown used in filters bars.
 * `options`: [{ value, label }] — empty value renders "All".
 */
export function FilterSelect({ label, value, onChange, options = [], placeholder = 'All' }) {
  return (
    <div className="field">
      <label>{label}</label>
      <Select value={value || ''} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label ?? opt.value}
          </option>
        ))}
      </Select>
    </div>
  );
}

/** Reusable options from constants. */
export function toOptions(values) {
  return values.map((v) => ({ value: v, label: v }));
}
