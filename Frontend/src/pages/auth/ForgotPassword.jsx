import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, KeyRound, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';
import { Button, Field, Input } from '../../components/ui/primitives.jsx';
import { userService } from '../../services/userService.js';

/**
 * 3-step password reset backed by the real endpoints:
 *   1. POST /user/forgetPassword/   { email }          → sends OTP
 *   2. POST /user/verify_otp/       { email, otp }
 *   3. PUT  /user/setNewPassword/   { email, newPassword }
 */
export default function ForgotPassword() {
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: 'Enter a valid email' });
      return;
    }
    setLoading(true);
    try {
      await userService.forgetPassword(email.trim());
      toast.success('OTP sent — check your email inbox');
      setStep(2);
      setErrors({});
    } catch (err) {
      toast.error(err?.message || 'Could not send OTP');
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setErrors({ otp: 'Enter the 6-digit OTP' });
      return;
    }
    setLoading(true);
    try {
      await userService.verifyOtp(email.trim(), otp.trim());
      toast.success('OTP verified');
      setStep(3);
      setErrors({});
    } catch (err) {
      toast.error(err?.message || 'Invalid or expired OTP');
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrors({ newPassword: 'Password must be at least 6 characters' });
      return;
    }
    if (newPassword !== confirm) {
      setErrors({ confirm: 'Passwords do not match' });
      return;
    }
    setLoading(true);
    try {
      await userService.setNewPassword(email.trim(), newPassword);
      toast.success('Password reset — please log in');
      navigate('/login');
    } catch (err) {
      toast.error(err?.message || 'Could not reset password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      {step === 1 && (
        <>
          <h2>Reset password</h2>
          <p className="auth-sub">We'll email you a 6-digit OTP</p>
          <form onSubmit={sendOtp} noValidate>
            <Field label="Email" required error={errors.email}>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" error={errors.email} />
            </Field>
            <Button type="submit" className="btn-block btn-lg" loading={loading}>
              <Mail size={16} /> Send OTP
            </Button>
          </form>
        </>
      )}

      {step === 2 && (
        <>
          <h2>Enter OTP</h2>
          <p className="auth-sub">Check your inbox for <b>{email}</b></p>
          <div className="otp-box">
            <ShieldCheck size={18} style={{ verticalAlign: -3 }} /> The OTP expires after ~10 minutes.
          </div>
          <form onSubmit={verify} noValidate>
            <Field label="6-digit OTP" required error={errors.otp}>
              <Input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                inputMode="numeric"
                maxLength={6}
                error={errors.otp}
                style={{ letterSpacing: 6, fontWeight: 600, textAlign: 'center', fontSize: 18 }}
              />
            </Field>
            <Button type="submit" className="btn-block btn-lg" loading={loading}>
              <KeyRound size={16} /> Verify OTP
            </Button>
            <button type="button" className="btn btn-ghost btn-block mt-2" onClick={() => setStep(1)} disabled={loading}>
              <ArrowLeft size={14} /> Change email
            </button>
          </form>
        </>
      )}

      {step === 3 && (
        <>
          <h2>New password</h2>
          <p className="auth-sub">Set a new password for {email}</p>
          <form onSubmit={reset} noValidate>
            <Field label="New password" required error={errors.newPassword} hint="At least 6 characters">
              <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} error={errors.newPassword} autoComplete="new-password" />
            </Field>
            <Field label="Confirm new password" required error={errors.confirm}>
              <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} autoComplete="new-password" />
            </Field>
            <Button type="submit" className="btn-block btn-lg" loading={loading}>
              <KeyRound size={16} /> Set new password
            </Button>
          </form>
        </>
      )}

      <div className="auth-switch">
        Remembered it? <Link to="/login">Back to login</Link>
      </div>
    </div>
  );
}
