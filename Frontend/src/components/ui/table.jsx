import { ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';

/* ── DataTable with client-side sorting ─────────────────────────────────
   Backend exposes no sort params, so sorting happens on the client. */
export function DataTable({ columns, rows = [], rowKey = (r) => r.id, onSort, sortKey, sortDir, empty, loading }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.sortable ? 'sortable' : ''}
                onClick={col.sortable ? () => onSort?.(col.key) : undefined}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.label}
                {col.sortable ? (
                  <span className="sort-arrow">
                    {sortKey === col.key ? (sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />) : ''}
                  </span>
                ) : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <tr key={`sk-${i}`}>
                  {columns.map((c) => (
                    <td key={c.key}>
                      <div className="skeleton sk-line" style={{ margin: 0 }} />
                    </td>
                  ))}
                </tr>
              ))
            : rows.map((row, i) => (
                <tr key={rowKey(row, i)}>
                  {columns.map((col) => (
                    <td key={col.key}>{col.render ? col.render(row) : row[col.key]}</td>
                  ))}
                </tr>
              ))}
          {!loading && rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                {empty || (
                  <div className="empty-state" style={{ padding: '32px 16px' }}>
                    <p>No records found.</p>
                  </div>
                )}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}

/* ── Pagination (limit/offset, no totals from backend) ────────────────── */
export function Pagination({ page, hasMore, onPrev, onNext, info }) {
  return (
    <div className="pagination">
      <span className="info">{info || `Page ${page}`}</span>
      <div className="controls">
        <button className="page-btn" onClick={onPrev} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft size={15} />
        </button>
        <span className="page-btn active">{page}</span>
        <button className="page-btn" onClick={onNext} disabled={!hasMore} aria-label="Next page">
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
