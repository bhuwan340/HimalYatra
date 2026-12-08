import { Inbox, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { Spinner } from './primitives.jsx';

/* ── Empty state ──────────────────────────────────────────────────────── */
export function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div className="empty-state">
      <div className="icon">
        <Inbox size={44} strokeWidth={1.4} />
      </div>
      <h4>{title}</h4>
      {message ? <p>{message}</p> : null}
      {action}
    </div>
  );
}

/* ── Error state ──────────────────────────────────────────────────────── */
export function ErrorState({ message = 'Something went wrong', onRetry, title = 'Failed to load' }) {
  return (
    <div className="error-state">
      <div className="icon">
        <AlertCircle size={40} strokeWidth={1.4} />
      </div>
      <h4>{title}</h4>
      <p>{message}</p>
      {onRetry ? (
        <button className="btn btn-outline" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}

/* ── Notice banner ────────────────────────────────────────────────────── */
export function Notice({ tone = 'info', children }) {
  const icons = {
    info: <Info size={16} className="n-icon" />,
    warning: <AlertTriangle size={16} className="n-icon" />,
    danger: <AlertCircle size={16} className="n-icon" />,
  };
  return (
    <div className={`notice ${tone}`}>
      {icons[tone] || icons.info}
      <div>{children}</div>
    </div>
  );
}

/* ── Page header ──────────────────────────────────────────────────────── */
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle ? <p className="sub">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex gap-1">{actions}</div> : null}
    </div>
  );
}

/* ── Stat card ────────────────────────────────────────────────────────── */
export function StatCard({ icon, label, value, tone = 'green' }) {
  const tones = {
    green: { bg: 'var(--green-100)', color: 'var(--green-700)' },
    marigold: { bg: 'var(--marigold-soft)', color: '#a06a00' },
    blue: { bg: 'var(--info-soft)', color: 'var(--info)' },
    red: { bg: 'var(--danger-soft)', color: 'var(--danger)' },
  };
  const t = tones[tone] || tones.green;
  return (
    <div className="card stat-card">
      <div className="sc-icon" style={{ background: t.bg, color: t.color }}>
        {icon}
      </div>
      <div>
        <div className="sc-value">{value ?? '—'}</div>
        <div className="sc-label">{label}</div>
      </div>
    </div>
  );
}

/* ── Skeleton loaders ─────────────────────────────────────────────────── */
export function SkeletonCards({ count = 6 }) {
  return (
    <div className="grid-cards">
      {Array.from({ length: count }).map((_, i) => (
        <div className="card sk-card" key={i}>
          <div className="skeleton sk-thumb" />
          <div className="card-body">
            <div className="skeleton sk-line w80" />
            <div className="skeleton sk-line w60" />
            <div className="skeleton sk-line w40" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i}>
              {Array.from({ length: cols }).map((__, j) => (
                <td key={j}>
                  <div className="skeleton sk-line" style={{ marginBottom: 0 }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonLines({ lines = 4 }) {
  return (
    <div>
      {Array.from({ length: lines }).map((_, i) => (
        <div className="skeleton sk-line" key={i} style={{ width: `${100 - i * 15}%` }} />
      ))}
    </div>
  );
}
