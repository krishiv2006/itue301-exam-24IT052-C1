import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Email and password are required.');
      return;
    }

    const resolvedRole = email.toLowerCase().includes('agent') ? 'agent' : 'customer';
    const name = email.split('@')[0];

    login({
      token: `task1-local-${Date.now()}`,
      role: resolvedRole,
      customer: { name, email: email.toLowerCase() },
    });

    navigate(resolvedRole === 'agent' ? '/agent' : '/my-parcels');
  };

  return (
    <main className="page page-narrow">
      <h1>Sign in</h1>
      <p className="muted">
        Local session for Task 1. Use an email containing <strong>agent</strong> to open the
        agent panel.
      </p>
      <form className="card form" onSubmit={handleSubmit}>
        {error && <p className="alert alert-error">{error}</p>}
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Login
        </button>
      </form>
    </main>
  );
}
