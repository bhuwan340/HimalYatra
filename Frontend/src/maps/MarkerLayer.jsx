import { Marker, Popup } from 'react-leaflet';
import MarkerClusterGroupLib from 'react-leaflet-cluster';
// The package ships CommonJS (exports.default) — Vite's interop can hand back
// the module object, so unwrap defensively before using it as a component.
const MarkerClusterGroup = MarkerClusterGroupLib?.default ?? MarkerClusterGroupLib;
import mapIcons from './mapIcons.js';
import { PlacePopup, HotelPopup, BusStopPopup } from './MapPopups.jsx';

/**
 * One clustered marker layer per entity kind, using the inbuilt PNG icons and
 * the popup card designs from the uploaded maps.zip.
 *
 * props:
 *   hotels/places/busStops — entity arrays (backend model)
 *   onNavigate(entity)     — starts live navigation to the entity
 *   onHotelDetails(hotel)  — optional link to the hotel detail page
 *   clustered (default true) — wraps markers in MarkerClusterGroup
 */
export default function MarkerLayer({ hotels = [], places = [], busStops = [], onNavigate, onHotelDetails, clustered = true }) {
  const wrap = (children) =>
    clustered ? (
      <MarkerClusterGroup chunkedLoading iconCreateFunction={mapIcons.clusterIcon}>
        {children}
      </MarkerClusterGroup>
    ) : (
      <>{children}</>
    );

  const valid = (list, key) => list.filter((i) => i?.[key] != null && i?.latitude != null && i?.longitude != null);

  return (
    <>
      {wrap(
        valid(hotels, 'hotel_id').map((h) => (
          <Marker key={`h-${h.hotel_id}`} position={[h.latitude, h.longitude]} icon={mapIcons.hotelIcon}>
            <Popup>
              <HotelPopup hotel={h} onNavigate={() => onNavigate?.(h)} onDetails={onHotelDetails ? () => onHotelDetails(h) : null} />
            </Popup>
          </Marker>
        ))
      )}

      {wrap(
        valid(places, 'place_id').map((p) => (
          <Marker key={`p-${p.place_id}`} position={[p.latitude, p.longitude]} icon={mapIcons.placeIcon}>
            <Popup>
              <PlacePopup place={p} onNavigate={() => onNavigate?.(p)} />
            </Popup>
          </Marker>
        ))
      )}

      {wrap(
        valid(busStops, 'bus_stop_id').map((b) => (
          <Marker key={`b-${b.bus_stop_id}`} position={[b.latitude, b.longitude]} icon={mapIcons.busStopIcon}>
            <Popup>
              <BusStopPopup busStop={b} onNavigate={() => onNavigate?.(b)} />
            </Popup>
          </Marker>
        ))
      )}
    </>
  );
}
