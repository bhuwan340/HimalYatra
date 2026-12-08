import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';
import { ROLES } from '../../utils/constants.js';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.email) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const user = await login(form);
      toast.success(`Namaste, ${user.name}!`);
      if (user.role === ROLES.ADMIN) navigate('/admin', { replace: true });
      else navigate(from || '/', { replace: true });
    } catch (err) {
      toast.error(err?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <h2>Welcome back</h2>
      <p className="auth-sub">Log in to continue your Himalayan journey</p>

      <form onSubmit={handleSubmit} noValidate>
        <Field label="Email" required error={errors.email}>
          <Input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" error={errors.email} autoComplete="email" />
        </Field>
        <Field label="Password" required error={errors.password}>
          <Input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" error={errors.password} autoComplete="current-password" />
        </Field>
        <Button type="submit" className="btn-block btn-lg" loading={loading}>
          <LogIn size={16} /> Login
        </Button>
      </form>

      <div className="auth-switch">
        <Link to="/forgot-password">Forgot password?</Link> · New here? <Link to="/register">Create account</Link>
      </div>
    </div>
  );
}
