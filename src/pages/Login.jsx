import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Users2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/common/Input.jsx';
import Button from '../components/common/Button.jsx';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Already signed in (or just signed in): go to the dashboard / the page the user wanted.
  if (isAuthenticated) return <Navigate to={location.state?.from?.pathname ?? '/'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return; // block duplicate submissions
    setLoading(true);
    setError('');
    try {
      await login({ identifier: identifier.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
      setLoading(false);
    }
  };

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="card w-full max-w-md p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Users2 className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-xl font-semibold text-ink-900 sm:text-2xl">Welcome to the Crowd Management System</h1>
          <p className="mt-1.5 text-sm text-ink-500">Sign in to view live occupancy and visitor analytics.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            id="identifier"
            label="Email / Login ID"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
          />
          <Input
            id="password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="rounded-md p-2 text-ink-400 hover:text-ink-700"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            }
          />

          {error && (
            <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-negative">{error}</p>
          )}

          <Button type="submit" loading={loading} disabled={!identifier || !password} className="w-full">
            {loading ? 'Signing in…' : 'Login'}
          </Button>
        </form>
      </motion.div>
    </motion.main>
  );
}
