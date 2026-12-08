import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, Hotel as HotelIcon, Landmark, Bus, Map as MapIcon, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { userService } from '../../services/userService.js';
import { HERO_SLIDES, HERO_SLIDE_INTERVAL_MS } from '../../utils/constants.js';
import { EntityCard } from '../../components/EntityCard.jsx';
import { SkeletonCards, ErrorState } from '../../components/ui/feedback.jsx';

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [hotels, setHotels] = useState(null);
  const [places, setPlaces] = useState(null);
  const [error, setError] = useState(null);
  const [slide, setSlide] = useState(0);

  // Rotate the hero background image every HERO_SLIDE_INTERVAL_MS
  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), HERO_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        let h, p;
        if (isAuthenticated) {
          // Logged-in users get the personalized dashboard summary (top-rated items).
          const summary = await userService.getDashboardSummary(6);
          h = summary?.hotels ?? [];
          p = summary?.places ?? [];
        } else {
          [h, p] = await Promise.all([hotelService.getTopRated(6, 0), placeService.getByRating(6, 0)]);
        }
        if (!cancelled) {
          setHotels(h);
          setPlaces(p);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Failed to load highlights');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  return (
    <div className="fade-in">
      {/* ── Hero (rotating image background) ─────────────────────────── */}
      <section className="hero">
        <div className="hero-slides" aria-hidden="true">
          {HERO_SLIDES.map((src, i) => (
            <img
              key={src}
              src={src}
              alt=""
              className={i === slide ? 'active' : ''}
              loading={i === 0 ? 'eager' : 'lazy'}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
            />
          ))}
        </div>
        <div className="hero-overlay" aria-hidden="true" />
        <div className="prayer-flags">
          <svg width="100%" height="26" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <g key={i}>
                <line x1={i * 240 + 40} y1="0" x2={i * 240 + 40} y2="10" stroke="#ffffff" strokeWidth="1.4" opacity="0.5" />
                <polygon points={`${i * 240 + 40},10 ${i * 240 + 96},10 ${i * 240 + 68},26`} fill={['#8ab6e8', '#f5f2e8', '#e8847a', '#7cc79b', '#f2c14e'][i]} />
              </g>
            ))}
          </svg>
        </div>
        <div className="container hero-inner">
          <span className="hero-eyebrow">🇳🇵 NEPAL · THE LAND OF THE HIMALAYAS</span>
          <h1>
            Namaste, traveller.<br />
            Your Himalayan journey begins <span className="gold">here</span>.
          </h1>
          <p className="lead">
            Discover hand-picked hotels, heritage places and bus routes — then build a
            complete travel plan with a live route map across Nepal.
          </p>
          <div className="hero-actions">
            <Link to="/plans" className="btn btn-marigold btn-lg">
              <Compass size={17} /> Plan a trip
            </Link>
            <Link to="/map" className="btn btn-white btn-lg">
              <MapIcon size={17} /> Explore the map
            </Link>
            <Link to="/search" className="btn btn-outline btn-lg" style={{ borderColor: 'rgba(255,255,255,0.5)', color: '#fff' }}>
              <Search size={17} /> Search
            </Link>
          </div>
        </div>
        <div className="hero-slide-dots" role="tablist" aria-label="Hero slides">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              type="button"
              className={i === slide ? 'active' : ''}
              onClick={() => setSlide(i)}
              aria-label={`Show slide ${i + 1}`}
              aria-selected={i === slide}
            />
          ))}
        </div>
        <svg className="hero-mountains" viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
          <path fill="var(--cream)" d="M0,180 L0,110 L140,30 L300,120 L460,10 L640,130 L820,40 L1000,120 L1180,20 L1360,120 L1440,90 L1440,180 Z" />
          <path fill="#eef2e9" d="M0,180 L0,140 L160,70 L340,150 L520,60 L700,150 L880,80 L1060,150 L1240,90 L1440,150 L1440,180 Z" />
        </svg>
      </section>

      <div className="container">
        {/* ── Top hotels ─────────────────────────────────────────────── */}
        <section className="section">
          <div className="section-head">
            <h2>Top-rated hotels</h2>
            <Link to="/hotels" className="more">View all hotels →</Link>
          </div>
          {error ? <ErrorState message={error} /> : null}
          {!hotels ? (
            <SkeletonCards count={6} />
          ) : hotels.length === 0 ? (
            <div className="card card-pad text-muted">No hotels in the database yet.</div>
          ) : (
            <div className="grid-cards">
              {hotels.map((h) => (
                <EntityCard key={h.hotel_id} entity={h} kind="hotel" to={`/hotels/${h.hotel_id}`} />
              ))}
            </div>
          )}
        </section>

        {/* ── Top places ─────────────────────────────────────────────── */}
        <section className="section">
          <div className="section-head">
            <h2>Must-visit places</h2>
            <Link to="/places" className="more">View all places →</Link>
          </div>
          {!places ? (
            <SkeletonCards count={6} />
          ) : places.length === 0 ? (
            <div className="card card-pad text-muted">No places in the database yet.</div>
          ) : (
            <div className="grid-cards">
              {places.map((p) => (
                <EntityCard key={p.place_id} entity={p} kind="place" to={`/places/${p.place_id}`} />
              ))}
            </div>
          )}
        </section>

        {/* ── CTA strip ──────────────────────────────────────────────── */}
        <section className="section">
          <div className="card card-pad" style={{ background: 'linear-gradient(120deg, var(--green-800), var(--green-700))', border: 'none', color: '#fff' }}>
            <div className="flex justify-between items-center wrap gap-2">
              <div>
                <h3 style={{ color: '#fff', margin: '0 0 4px' }}>Ready to explore Nepal?</h3>
                <p style={{ margin: 0, opacity: 0.9, fontSize: 14 }}>
                  Build your itinerary — pick places, hotels and bus stops, then see the route on the map.
                </p>
              </div>
              <div className="flex gap-1">
                <Link to="/hotels" className="btn btn-white"><HotelIcon size={15} /> Hotels</Link>
                <Link to="/places" className="btn btn-white"><Landmark size={15} /> Places</Link>
                <Link to="/bus-stops" className="btn btn-white"><Bus size={15} /> Bus stops</Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
