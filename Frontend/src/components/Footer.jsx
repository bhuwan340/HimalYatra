import { Link } from 'react-router-dom';
import { MapPin, Mail, Phone, Heart } from 'lucide-react';

/** Prayer-flag bunting used as a decorative divider. */
export function PrayerFlags({ className = '' }) {
  return (
    <div className={`prayer-flags ${className}`} aria-hidden="true">
      <svg width="100%" height="26" viewBox="0 0 1200 26" preserveAspectRatio="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={i * 240 + 40} y1="0" x2={i * 240 + 40} y2="10" stroke="#8a97d0" strokeWidth="1.4" opacity="0.6" />
            <polygon
              points={`${i * 240 + 40},10 ${i * 240 + 96},10 ${i * 240 + 68},26`}
              fill={['var(--flag-blue)', 'var(--flag-white)', 'var(--flag-red)', 'var(--flag-green)', 'var(--flag-yellow)'][i]}
              stroke="rgba(0,0,0,0.15)"
              strokeWidth="0.6"
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="footer">
      <PrayerFlags />
      <div className="container footer-grid">
        <div className="footer-brand">
          <h3 className="footer-title">HimalYatra</h3>
          <p>
            नमस्ते! Plan your Himalayan journey with curated hotels, heritage places and
            bus routes across Nepal — from Kathmandu's valleys to the Annapurna range.
          </p>
          <div className="footer-contact">
            <span><MapPin size={14} /> Kathmandu, Nepal</span>
            <span><Mail size={14} /> namaste@himalyatra.com</span>
            <span><Phone size={14} /> +977 1 400 0000</span>
          </div>
        </div>
        <div>
          <h4>Explore</h4>
          <ul className="footer-links">
            <li><Link to="/hotels">Hotels</Link></li>
            <li><Link to="/places">Tourist Places</Link></li>
            <li><Link to="/bus-stops">Bus Stops</Link></li>
            <li><Link to="/map">Interactive Map</Link></li>
          </ul>
        </div>
        <div>
          <h4>Plan</h4>
          <ul className="footer-links">
            <li><Link to="/plans">My Travel Plans</Link></li>
            <li><Link to="/search">Search</Link></li>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/login">Login</Link></li>
          </ul>
        </div>
        <div className="footer-namaste">
          <h4>शुभ यात्रा</h4>
          <p className="namaste-big">नमस्ते</p>
          <p className="text-small" style={{ opacity: 0.75 }}>
            May your travels be blessed by the mountains.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} HimalYatra · Made with <Heart size={12} style={{ verticalAlign: -2, color: 'var(--marigold)' }} /> in Nepal</span>
      </div>
    </footer>
  );
}
