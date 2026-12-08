import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Home, Hotel, Landmark, Bus, Map as MapIcon, Search, Menu, X,
  User, LogOut, LayoutDashboard, Compass, LogIn, UserPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function Logo() {
  return (
    <Link to="/" className="brand" aria-label="HimalYatra home">
      <span className="brand-mark">
        <img src="fevicon.svg" alt="HimalYatra logo" />
      </span>
    </Link>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = [
    { to: '/', label: 'Home', icon: <Home size={15} />, end: true },
    { to: '/hotels', label: 'Hotels', icon: <Hotel size={15} /> },
    { to: '/places', label: 'Places', icon: <Landmark size={15} /> },
    { to: '/bus-stops', label: 'Bus Stops', icon: <Bus size={15} /> },
    { to: '/map', label: 'Map', icon: <MapIcon size={15} /> },
    { to: '/search', label: 'Search', icon: <Search size={15} /> },
  ];

  const handleLogout = async () => {
    await logout();
    toast.info('Logged out. Phir bhetaula!');
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main navigation">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.icon} {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <Link to="/plans" className="btn btn-outline btn-sm nav-cta">
                <Compass size={14} /> My Plans
              </Link>
              {isAdmin ? (
                <Link to="/admin" className="btn btn-marigold btn-sm nav-cta">
                  <LayoutDashboard size={14} /> Admin
                </Link>
              ) : null}
              <div className="user-chip">
                <Link to="/profile" className="avatar" title={user?.name}>
                  {(user?.name || 'U').charAt(0).toUpperCase()}
                </Link>
                <div className="user-menu">
                  <Link to="/profile" className="um-item">
                    <User size={14} /> Profile
                  </Link>
                  <button className="um-item" onClick={handleLogout}>
                    <LogOut size={14} /> Logout
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">
                <LogIn size={14} /> Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <UserPlus size={14} /> Register
              </Link>
            </>
          )}
          <button className="btn btn-ghost btn-icon nav-burger" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
      {open ? (
        <div className="nav-mobile">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}>
              {l.icon} {l.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <>
              <Link to="/plans" onClick={() => setOpen(false)}><Compass size={15} /> My Plans</Link>
              <Link to="/profile" onClick={() => setOpen(false)}><User size={15} /> Profile</Link>
              {isAdmin ? <Link to="/admin" onClick={() => setOpen(false)}><LayoutDashboard size={15} /> Admin Panel</Link> : null}
              <button onClick={handleLogout}><LogOut size={15} /> Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)}><LogIn size={15} /> Login</Link>
              <Link to="/register" onClick={() => setOpen(false)}><UserPlus size={15} /> Register</Link>
            </>
          )}
        </div>
      ) : null}
    </header>
  );
}
