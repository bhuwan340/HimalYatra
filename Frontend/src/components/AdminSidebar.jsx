import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Hotel, Landmark, Bus, Users, MessageSquare,
  Compass, Settings, LogOut, ExternalLink, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const items = [
  
  { to: '/admin/hotels', label: 'Hotels', icon: <Hotel size={17} /> , end: true},
  { to: '/admin/places', label: 'Places', icon: <Landmark size={17} /> },
  { to: '/admin/bus-stops', label: 'Bus Stops', icon: <Bus size={17} /> },
  { to: '/admin/users', label: 'Users', icon: <Users size={17} /> },
  { to: '/admin/reviews', label: 'Reviews', icon: <MessageSquare size={17} /> },
  { to: '/admin/settings', label: 'Settings', icon: <Settings size={17} /> },
];

export default function AdminSidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out');
    navigate('/login');
  };
  const goHome = () => {
    navigate('/');
  };
 
  return (
    <>
      {mobileOpen ? <div className="admin-backdrop" onClick={onClose} /> : null}
      <aside className={`admin-sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="as-brand">
          <span className="brand-mark">
            <img onClick={goHome} src="fevicon.svg" alt="HimalYatra Logo" />
          </span >
          <button className="as-close" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>

        <nav className="as-nav">
          {items.map((it) => (
            <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => (isActive ? 'active' : '')} onClick={onClose}>
              {it.icon} {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="as-foot">
          <div className="as-user">
            <span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
            <div>
              <strong>{user?.name || 'Admin'}</strong>
              <small>{user?.email}</small>
            </div>
          </div>
          <NavLink to="/" className="as-link">
            <ExternalLink size={15} /> View site
          </NavLink>
          <button className="as-link" onClick={handleLogout}>
            <LogOut size={15} /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
