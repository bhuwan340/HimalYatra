import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container section-pad">
      <div className="empty-state" style={{ padding: '90px 24px' }}>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '5rem', color: 'var(--green-200)', lineHeight: 1 }}>
          404
        </div>
        <h4>Lost on the trail?</h4>
        <p>The page you're looking for doesn't exist — maybe the sherpa took it to base camp.</p>
        <Link to="/" className="btn btn-primary">
          <Home size={16} /> Back to home
        </Link>
      </div>
    </div>
  );
}
