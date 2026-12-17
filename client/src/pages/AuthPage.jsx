import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { registerAccount, submitPasswordReset } from '../api/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const copy = {
  login: { title: 'Sign in', intro: 'Use the mobile number linked to your LifeDrop account.', action: 'Sign in' },
  register: { title: 'Create an account', intro: 'Get started with a Pakistani mobile number.', action: 'Create account' },
  reset: { title: 'Request password help', intro: 'An administrator must verify your identity offline before a reset can be arranged.', action: 'Request help' },
};

export default function AuthPage({ mode }) {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ phone: '', email: '', password: '' });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const { title, intro, action } = copy[mode];

  const reportId = location.state?.reportRequestId;
  const returnToReport = mode === 'login' && typeof reportId === 'string' && /^[a-f\d]{24}$/i.test(reportId);
  const signedInPath = returnToReport ? `/requests/${reportId}` : '/account';
  const signedInState = returnToReport ? { report: true } : undefined;
  if (!loading && user && mode !== 'reset') return <Navigate to={signedInPath} replace state={signedInState} />;

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    setError('');
    setFieldErrors({});

    const { phone, email, password } = form;
    if (mode === 'register' && (!password.trim() || [...password].length < 12)) {
      setFieldErrors({ password: 'Use at least 12 characters for your password.' });
      return;
    }
    if (mode !== 'reset' && new TextEncoder().encode(password).length > 72) {
      setFieldErrors({ password: 'Use a password that is at most 72 UTF-8 bytes.' });
      return;
    }

    setPending(true);
    try {
      if (mode === 'register') {
        await registerAccount({ phone: phone.trim(), ...(email.trim() && { email: email.trim() }), password });
        navigate('/login', { replace: true, state: { registered: true } });
      } else if (mode === 'login') {
        await login({ phone: phone.trim(), password });
        navigate(signedInPath, { replace: true, state: signedInState });
      } else {
        await submitPasswordReset({ phone: phone.trim() });
        setSubmitted(true);
        setForm({ phone: '', email: '', password: '' });
      }
    } catch (failure) {
      setError(failure.message);
      const errors = {};
      for (const issue of failure.errors ?? []) {
        const name = issue.field?.split('.').at(-1);
        if (['phone', 'email', 'password'].includes(name)) errors[name] = issue.message;
      }
      setFieldErrors(errors);
    } finally {
      setPending(false);
    }
  }

  function field(name, label, options = {}) {
    const hint = options.hint;
    return (
      <div className="mb-3">
        <label className="form-label fw-semibold" htmlFor={name}>{label}</label>
        <input
          id={name}
          name={name}
          className={`form-control ${fieldErrors[name] ? 'is-invalid' : ''}`}
          value={form[name]}
          onChange={change}
          aria-invalid={Boolean(fieldErrors[name])}
          aria-describedby={fieldErrors[name] ? `${name}-error` : hint ? `${name}-hint` : undefined}
          type={options.type}
          autoComplete={options.autoComplete}
          required={options.required}
        />
        {fieldErrors[name] && <div id={`${name}-error`} className="invalid-feedback" role="alert">{fieldErrors[name]}</div>}
        {hint && !fieldErrors[name] && <div id={`${name}-hint`} className="form-text">{hint}</div>}
      </div>
    );
  }

  return (
    <section className="auth-panel mx-auto">
      <h1 className="mb-2">{title}</h1>
      <p className="text-secondary mb-4">{intro}</p>
      {location.state?.registered && mode === 'login' &&
        <p className="alert alert-success" role="status">Account created. Sign in to continue.</p>}
      {location.state?.signedOut && mode === 'login' &&
        <p className="alert alert-success" role="status">You’re signed out.</p>}
      {submitted ? (
        <p className="alert alert-success" role="status">
          If the account is eligible, your request has been recorded for admin review.
        </p>
      ) : (
        <form onSubmit={submit} aria-busy={pending}>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <fieldset disabled={pending || (loading && mode !== 'reset')}>
            {field('phone', 'Mobile number', {
              type: 'tel', autoComplete: mode === 'login' ? 'username' : 'tel', required: true,
              hint: 'Use 03…, +923…, or 00923… format.',
            })}
            {mode === 'register' && field('email', 'Email (optional)', { type: 'email', autoComplete: 'email' })}
            {mode !== 'reset' && field('password', 'Password', {
              type: 'password', autoComplete: mode === 'register' ? 'new-password' : 'current-password',
              required: true, hint: mode === 'register' ? 'At least 12 characters.' : undefined,
            })}
            <button className="btn btn-danger w-100 mt-2" type="submit">
              {pending ? 'Submitting…' : action}
            </button>
          </fieldset>
        </form>
      )}
      <div className="d-flex flex-wrap gap-3 mt-4">
        {mode === 'login' ? (
          <>
            <Link to="/register">Create an account</Link>
            <Link to="/password-help">Forgot password?</Link>
          </>
        ) : <Link to="/login">Back to sign in</Link>}
      </div>
    </section>
  );
}
