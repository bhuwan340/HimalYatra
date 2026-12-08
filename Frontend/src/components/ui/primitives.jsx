import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

/* ── Spinner ──────────────────────────────────────────────────────────── */
export function Spinner({ size = 'md', light = false }) {
  const cls = ['spinner', size === 'sm' ? 'sm' : '', light ? 'light' : ''].filter(Boolean).join(' ');
  return <span className={cls} role="status" aria-label="Loading" />;
}

export function CenterLoader({ text = 'Loading…' }) {
  return (
    <div className="center-loader">
      <Spinner />
      <span>{text}</span>
    </div>
  );
}

/* ── Button ───────────────────────────────────────────────────────────── */
export function Button({
  variant = 'primary',
  size,
  loading = false,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  const cls = ['btn', `btn-${variant}`, size ? `btn-${size}` : '', className].filter(Boolean).join(' ');
  return (
    <button type={type} className={cls} disabled={loading || rest.disabled} {...rest}>
      {loading ? <Loader2 size={15} className="spin" style={{ animation: 'spin 0.8s linear infinite' }} /> : null}
      {children}
    </button>
  );
}

/* ── Badge ────────────────────────────────────────────────────────────── */
export function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`badge badge-${tone} ${className}`}>{children}</span>;
}

/* ── Field wrapper (label + control + error) ──────────────────────────── */
export function Field({ label, required, error, hint, children, className = '' }) {
  return (
    <div className={`field ${className}`}>
      {label ? (
        <label>
          {label} {required ? <span className="req">*</span> : null}
        </label>
      ) : null}
      {children}
      {hint ? <div className="field-hint">{hint}</div> : null}
      {error ? <div className="field-error" role="alert">{error}</div> : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ error, className = '', ...rest }, ref) {
  return <input ref={ref} className={`input ${error ? 'error' : ''} ${className}`} {...rest} />;
});

export const Select = forwardRef(function Select({ error, className = '', children, ...rest }, ref) {
  return (
    <select ref={ref} className={`select ${error ? 'error' : ''} ${className}`} {...rest}>
      {children}
    </select>
  );
});

export const Textarea = forwardRef(function Textarea({ error, className = '', ...rest }, ref) {
  return <textarea ref={ref} className={`textarea ${error ? 'error' : ''} ${className}`} {...rest} />;
});
