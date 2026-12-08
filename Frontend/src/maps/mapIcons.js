import L from 'leaflet';
import hotelIconImg from '../assets/icons/maps/hotelIcon1.png';
import placeIconImg from '../assets/icons/maps/place2.png';
import busStopIconImg from '../assets/icons/maps/location.png';
import navigatorImg from '../assets/icons/maps/navigation3.png';

/**
 * Inbuilt PNG icons from the uploaded maps.zip (icons/icon.js), adapted with
 * proper icon anchors so the pins sit on their coordinates.
 */

const hotelIcon = new L.Icon({
  iconUrl: hotelIconImg,
  iconSize: [38, 38],
  iconAnchor: [19, 34],
  popupAnchor: [0, -32],
});

const placeIcon = new L.Icon({
  iconUrl: placeIconImg,
  iconSize: [38, 38],
  iconAnchor: [19, 34],
  popupAnchor: [0, -32],
});

const busStopIcon = new L.Icon({
  iconUrl: busStopIconImg,
  iconSize: [38, 38],
  iconAnchor: [19, 34],
  popupAnchor: [0, -32],
});

const NavigatorIcon = new L.Icon({
  iconUrl: navigatorImg,
  iconSize: [26, 26],
  iconAnchor: [13, 13],
  popupAnchor: [0, -16],
});

/**
 * Visible cluster icon (the maps.zip ClusterIcon rendered an empty div, which
 * made clusters disappear when zoomed out — replaced with a branded counter).
 */
function clusterIcon(cluster) {
  const count = cluster.getChildCount();
  const size = count > 99 ? 48 : count > 9 ? 42 : 36;
  const html = `
    <div style="
      width:${size}px; height:${size}px; border-radius:50%;
      background:var(--color-primary, #0b6fa8); color:#fff;
      border:3px solid #fff; box-shadow:0 2px 10px rgba(0,0,0,.35);
      display:flex; align-items:center; justify-content:center;
      font:600 14px/1 Poppins, sans-serif; font-family:inherit;
    ">${count}</div>`;
  return new L.DivIcon({ html, iconSize: [size, size], iconAnchor: [size / 2, size / 2] });
}

const mapIcons = { hotelIcon, placeIcon, busStopIcon, NavigatorIcon, clusterIcon };

export default mapIcons;
