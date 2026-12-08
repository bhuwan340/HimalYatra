import { Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminTopbar({ title, onMenu }) {
  const { user } = useAuth();
  return (
    <div className="admin-topbar">
      <button className="btn btn-ghost btn-icon admin-burger" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <h2 className="at-title">{title}</h2>
      <div className="at-user">
        <span className="text-small text-muted">{user?.name}</span>
        <span className="avatar">{user?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
      </div>
    </div>
  );
}
