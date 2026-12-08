import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { hotelService } from '../../services/hotelService.js';
import { placeService } from '../../services/placeService.js';
import { busStopService } from '../../services/busStopService.js';
import MapView from '../../maps/MapView.jsx';
import { PageHeader, Notice } from '../../components/ui/feedback.jsx';
import { FilterSelect, toOptions } from '../../components/FilterSelect.jsx';
import { NEPAL_CITIES } from '../../utils/constants.js';
import { SAMPLE_HOTELS, SAMPLE_PLACES, SAMPLE_BUS_STOPS, hasSampleFallback } from '../../maps/data/sampleData.js';

const MAP_LIMIT = 120;

/**
 * Explore map — backend data with the maps.zip features:
 * inbuilt PNG icons, card popups (image+name+address+rating+Navigate),
 * marker clustering and live navigation with the rotating arrow.
 *
 * When the backend has no entities with coordinates (empty dev DB), the
 * labelled Kathmandu sample coordinates from maps.zip are shown instead.
 */
export default function MapPage() {
  const navigate = useNavigate();
  const [city, setCity] = useState('');
  const [showHotels, setShowHotels] = useState(true);
  const [showPlaces, setShowPlaces] = useState(true);
  const [showBus, setShowBus] = useState(true);
  const [hotels, setHotels] = useState([]);
  const [places, setPlaces] = useState([]);
  const [busStops, setBusStops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingSample, setUsingSample] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const [h, p, b] = await Promise.all([
          city ? hotelService.getByCity(city, MAP_LIMIT, 0) : hotelService.getTopRated(MAP_LIMIT, 0),
          city ? placeService.getByCity(city, MAP_LIMIT, 0) : placeService.getByRating(MAP_LIMIT, 0),
          city ? busStopService.getByCity(city, MAP_LIMIT, 0) : busStopService.getAll(MAP_LIMIT, 0),
        ]);
        if (cancelled) return;

        // Sample fallback from maps.zip coordinates (labelled, backend-first)
        if (!city && hasSampleFallback(h, p, b)) {
          setHotels(SAMPLE_HOTELS);
          setPlaces(SAMPLE_PLACES);
          setBusStops(SAMPLE_BUS_STOPS);
          setUsingSample(true);
        } else {
          setHotels(h);
          setPlaces(p);
          setBusStops(b);
          setUsingSample(false);
        }
      } catch (err) {
        if (!cancelled) setError(err?.message || 'Failed to load map data');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [city]);

  const openHotel = (hotel) => {
    if (Number.isInteger(Number(hotel.hotel_id))) navigate(`/hotels/${hotel.hotel_id}`);
  };

  return (
    <div className="container section-pad fade-in">
      <PageHeader
        title="Explore the map"
        subtitle="Inbuilt icons, card popups and live navigation — click Navigate on any marker"
      />

      <div className="filters-bar" style={{ maxWidth: 760 }}>
        <FilterSelect label="City" value={city} onChange={setCity} options={toOptions(NEPAL_CITIES)} placeholder="All cities" />
        <label className="checkline" style={{ padding: '6px 0' }}>
          <input type="checkbox" checked={showHotels} onChange={(e) => setShowHotels(e.target.checked)} /> Hotels
        </label>
        <label className="checkline" style={{ padding: '6px 0' }}>
          <input type="checkbox" checked={showPlaces} onChange={(e) => setShowPlaces(e.target.checked)} /> Places
        </label>
        <label className="checkline" style={{ padding: '6px 0' }}>
          <input type="checkbox" checked={showBus} onChange={(e) => setShowBus(e.target.checked)} /> Bus stops
        </label>
      </div>

      {usingSample ? (
        <Notice tone="info" >
          <Info size={16} className="n-icon" />
          <div>
            The backend has no entities with coordinates yet — showing the labelled sample Kathmandu data from maps.zip.
            Add real entries (with latitude/longitude) in the admin panel to replace them.
          </div>
        </Notice>
      ) : null}
      {error ? (
        <div className="notice danger mb-2">
          <Info size={16} className="n-icon" /> {error}
        </div>
      ) : null}
      {loading ? (
        <div className="skeleton" style={{ height: 560, borderRadius: 'var(--r-lg)' }} />
      ) : (
        <MapView
          hotels={showHotels ? hotels : []}
          places={showPlaces ? places : []}
          busStops={showBus ? busStops : []}
          onHotelDetails={openHotel}
          height={560}
        />
      )}

      <div className="legend">
        <span className="lg"><span className="dot" style={{ background: 'var(--green-700)' }} /> Hotels ({hotels.length})</span>
        <span className="lg"><span className="dot" style={{ background: 'var(--terracotta)' }} /> Places ({places.length})</span>
        <span className="lg"><span className="dot" style={{ background: 'var(--info)' }} /> Bus stops ({busStops.length})</span>
        <span className="lg"><span className="dot" style={{ background: 'var(--marigold)' }} /> You (live)</span>
      </div>
    </div>
  );
}
