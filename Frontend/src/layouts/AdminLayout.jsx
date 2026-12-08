import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar.jsx';
import AdminTopbar from '../components/AdminTopbar.jsx';

const titles = {
  '/admin/hotels': 'Hotels',
  '/admin/places': 'Places',
  '/admin/bus-stops': 'Bus Stops',
  '/admin/users': 'Users',
  '/admin/reviews': 'Reviews',
  '/admin/settings': 'Settings',
};

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = titles[location.pathname] || 'Admin';

  return (
    <div className="admin-shell">
      <AdminSidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="admin-main">
        <AdminTopbar title={title} onMenu={() => setMobileOpen(true)} />
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
