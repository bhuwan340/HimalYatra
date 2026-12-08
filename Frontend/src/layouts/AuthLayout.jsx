import { Outlet, Link } from 'react-router-dom';
import { PrayerFlags } from '../components/Footer.jsx';

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <svg className="auth-mountains" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true">
        <path
          fill="rgba(255,255,255,0.08)"
          d="M0,240 L220,60 L380,190 L560,20 L760,210 L980,80 L1180,200 L1440,90 L1440,320 L0,320 Z"
        />
        <path
          fill="rgba(255,255,255,0.05)"
          d="M0,290 L180,140 L360,260 L540,110 L720,250 L900,150 L1080,260 L1260,170 L1440,250 L1440,320 L0,320 Z"
        />
      </svg>
      <PrayerFlags className="auth-flags" />
      <div className="auth-card-wrap">
        <Link to="/" className="auth-brand">
          <span className="brand-mark">
            <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
              <path d="M3 22 L10 8 L15 16 L19 6 L26 20 L29 14" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="24" cy="7" r="2.2" fill="currentColor" />
            </svg>
          </span>
          <span className="brand-text">
            <strong>HimalYatra</strong>
            <small>हिमालयात्रा · travel with soul</small>
          </span>
        </Link>
        <div className="auth-card card">
          <Outlet />
        </div>
        <p className="auth-foot">© {new Date().getFullYear()} HimalYatra — Kathmandu, Nepal</p>
      </div>
    </div>
  );
}
