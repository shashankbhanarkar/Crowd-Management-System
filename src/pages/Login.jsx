import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Logo from '../components/layout/Logo.jsx';
import loginBackground from '../assets/background-image.webp';

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to={location.state?.from?.pathname ?? '/'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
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
      transition={{ duration: 0.35 }}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#dfe7ea] px-5"
      style={{
        backgroundImage:
          `linear-gradient(rgba(13, 34, 48, 0.58), rgba(13, 34, 48, 0.58)), url('${loginBackground}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="z-10 hidden w-full max-w-[1040px] grid-cols-[1fr_340px] items-center gap-10 md:grid">
        <h1 className="max-w-[510px] text-[34px] font-semibold leading-[1.18] text-white">
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <motion.section
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          aria-label="Login"
          className="w-[340px] justify-self-end overflow-hidden rounded-[7px] bg-white shadow-[0_10px_28px_rgba(0,0,0,0.16)]"
        >
        <div className="flex h-[86px] items-center justify-center bg-[#4e8586]">
          <Logo />
        </div>

        <form onSubmit={handleSubmit} noValidate className="px-6 py-[18px]">
          <div>
            <label htmlFor="identifier" className="mb-[6px] block text-[11px] leading-4 text-[#666]">
              Log In <span className="text-[#e43b43]">*</span>
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="h-[40px] w-full rounded-[5px] border border-[#dfe3e6] bg-white px-3 text-[13px] text-[#202224] outline-none transition-shadow focus:border-[#1a9c9b] focus:ring-2 focus:ring-[#1a9c9b]/15"
            />
          </div>

          <div className="mt-[16px]">
            <label htmlFor="password" className="mb-[6px] block text-[11px] leading-4 text-[#666]">
              Password <span className="text-[#e43b43]">*</span>
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-[40px] w-full rounded-[5px] border border-[#dfe3e6] bg-white px-3 pr-11 text-[13px] text-[#202224] outline-none transition-shadow focus:border-[#1a9c9b] focus:ring-2 focus:ring-[#1a9c9b]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#5d6568] hover:bg-[#f1f5f5]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-negative">{error}</p>
          )}

          <button
            type="submit"
            disabled={!identifier || !password || loading}
            className="mt-[18px] h-[40px] w-full rounded-[5px] bg-[#169f9d] text-[13px] font-medium text-white transition-colors hover:bg-[#137f7e] disabled:cursor-not-allowed disabled:bg-[#70bebe]"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
        </motion.section>
      </div>

      <motion.section
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        aria-label="Login"
        className="z-10 w-full max-w-[340px] overflow-hidden rounded-[7px] bg-white shadow-[0_10px_28px_rgba(0,0,0,0.16)] md:hidden"
      >
        <div className="flex h-[86px] items-center justify-center bg-[#4e8586]">
          <Logo />
        </div>
        <form onSubmit={handleSubmit} noValidate className="px-6 py-[18px]">
          <div>
            <label htmlFor="identifier-mobile" className="mb-[6px] block text-[11px] leading-4 text-[#666]">
              Log In <span className="text-[#e43b43]">*</span>
            </label>
            <input
              id="identifier-mobile"
              name="identifier"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
              className="h-[40px] w-full rounded-[5px] border border-[#dfe3e6] bg-white px-3 text-[13px] text-[#202224] outline-none transition-shadow focus:border-[#1a9c9b] focus:ring-2 focus:ring-[#1a9c9b]/15"
            />
          </div>
          <div className="mt-[16px]">
            <label htmlFor="password-mobile" className="mb-[6px] block text-[11px] leading-4 text-[#666]">
              Password <span className="text-[#e43b43]">*</span>
            </label>
            <div className="relative">
              <input
                id="password-mobile"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-[40px] w-full rounded-[5px] border border-[#dfe3e6] bg-white px-3 pr-11 text-[13px] text-[#202224] outline-none transition-shadow focus:border-[#1a9c9b] focus:ring-2 focus:ring-[#1a9c9b]/15"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#5d6568] hover:bg-[#f1f5f5]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
          {error && <p role="alert" className="mt-3 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-negative">{error}</p>}
          <button type="submit" disabled={!identifier || !password || loading} className="mt-[18px] h-[40px] w-full rounded-[5px] bg-[#169f9d] text-[13px] font-medium text-white transition-colors hover:bg-[#137f7e] disabled:cursor-not-allowed disabled:bg-[#70bebe]">
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>
      </motion.section>
    </motion.main>
  );
}
