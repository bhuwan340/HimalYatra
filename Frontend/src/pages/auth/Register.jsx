import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', country: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Full name is required';
    if (!form.country.trim()) errs.country = 'Country is required';
    if (!form.email) errs.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) errs.confirm = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const user = await register({
        name: form.name.trim(),
        country: form.country.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success(`Welcome to HimalYatra, ${user.name}! 🙏`);
      navigate('/plans', { replace: true });
    } catch (err) {
      toast.error(err?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <h2>Join HimalYatra</h2>
      <p className="auth-sub">Create a free account to plan your trips</p>

      <form onSubmit={handleSubmit} noValidate>
        <Field label="Full name" required error={errors.name}>
          <Input value={form.name} onChange={set('name')} placeholder="Sushil Shrestha" error={errors.name} autoComplete="name" />
        </Field>
        <div className="input-group">
          <Field label="Country" required error={errors.country}>
            <Input value={form.country} onChange={set('country')} placeholder="Nepal" error={errors.country} list="country-hints" autoComplete="country-name" />
            <datalist id="country-hints">
              <option value="Nepal" />
              <option value="India" />
              <option value="United States" />
              <option value="United Kingdom" />
              <option value="Australia" />
              <option value="Germany" />
            </datalist>
          </Field>
        </div>
        <Field label="Email" required error={errors.email}>
          <Input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" error={errors.email} autoComplete="email" />
        </Field>
        <Field label="Password" required error={errors.password} hint="At least 6 characters">
          <Input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" error={errors.password} autoComplete="new-password" />
        </Field>
        <Field label="Confirm password" required error={errors.confirm}>
          <Input type="password" value={form.confirm} onChange={set('confirm')} placeholder="••••••••" error={errors.confirm} autoComplete="new-password" />
        </Field>
        <Button type="submit" className="btn-block btn-lg" loading={loading}>
          <UserPlus size={16} /> Create account
        </Button>
      </form>

      <div className="auth-switch">
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </div>
  );
}
