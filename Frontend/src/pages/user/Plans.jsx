import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Calendar, Wallet, Clock, MapPin } from 'lucide-react';
import { tripService } from '../../services/tripService.js';
import { Pagination } from '../../components/ui/table.jsx';
import { PageHeader, EmptyState, ErrorState, SkeletonCards } from '../../components/ui/feedback.jsx';
import { Badge } from '../../components/ui/primitives.jsx';
import { usePage } from '../../hooks/usePage.js';
import { formatDate, formatNPR } from '../../utils/format.js';
import { TRIP_STATUSES } from '../../utils/constants.js';

const statusTone = (s) =>
  ({ planned: 'marigold', active: 'green', completed: 'blue', cancelled: 'red' }[s] || 'neutral');

/** My travel plans (GET /trips) — own trips only, newest first. */
export default function Plans() {
  const { limit, offset, page, hasMore, setHasMore, next, prev, changeLimit, reset } = usePage(9);
  const [trips, setTrips] = useState(null);
  const [error, setError] = useState(null);

  const fetchTrips = useCallback(
    async (l, o) => {
      try {
        const rows = await tripService.list(l, o);
        setTrips(rows);
        setHasMore(rows.length === l);
        setError(null);
      } catch (err) {
        setError(err?.message || 'Failed to load trips');
        setTrips([]);
      }
    },
    [setHasMore]
  );

  useEffect(() => {
    fetchTrips(limit, offset);
  }, [limit, offset, fetchTrips]);

  return (
    <div className="container section-pad fade-in">
      <PageHeader
        title="My travel plans"
        subtitle="Every journey begins with a plan"
        actions={
          <Link to="/plans/new" className="btn btn-primary">
            <Plus size={16} /> New plan
          </Link>
        }
      />

      {error ? <ErrorState message={error} onRetry={() => fetchTrips(limit, offset)} /> : null}
      {!trips && !error ? <SkeletonCards count={3} /> : null}
      {trips && trips.length === 0 && !error ? (
        <EmptyState
          title="No plans yet"
          message="Create your first travel plan — pick places, hotels and bus stops, and see the route on the map."
          action={
            <Link to="/plans/new" className="btn btn-primary">
              <Plus size={15} /> Plan a trip
            </Link>
          }
        />
      ) : null}

      {trips && trips.length > 0 ? (
        <>
          <div className="grid-3">
            {trips.map((t) => (
              <Link key={t.trip_id} to={`/plans/${t.trip_id}`} className="card card-pad link-card fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="flex justify-between items-center gap-1">
                  <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{t.trip_name}</h3>
                  <Badge tone={statusTone(t.status)}>{t.status}</Badge>
                </div>
                <div className="flex wrap gap-2 text-small text-muted">
                  {t.start_date ? (
                    <span className="flex items-center gap-1"><Calendar size={13} /> {formatDate(t.start_date)}{t.end_date ? ` → ${formatDate(t.end_date)}` : ''}</span>
                  ) : null}
                  {t.estimated_time ? <span className="flex items-center gap-1"><Clock size={13} /> {t.estimated_time}</span> : null}
                  {t.estimated_budget ? <span className="flex items-center gap-1"><Wallet size={13} /> {formatNPR(t.estimated_budget)}</span> : null}
                </div>
                <p className="text-small text-muted" style={{ margin: 0 }}>
                  <MapPin size={12} style={{ verticalAlign: -1 }} /> Created {formatDate(t.created_at)}
                </p>
              </Link>
            ))}
          </div>
          <Pagination page={page} hasMore={hasMore} onPrev={prev} onNext={() => next(trips.length)} info={`Page ${page}`} />
        </>
      ) : null}
    </div>
  );
}

export { TRIP_STATUSES };
