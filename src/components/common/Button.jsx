import { motion } from 'framer-motion';
import LoadingSpinner from './LoadingSpinner.jsx';

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 disabled:bg-brand-500/60',
  ghost: 'border border-line bg-white text-ink-700 hover:bg-canvas disabled:opacity-50',
};

export default function Button({ variant = 'primary', loading = false, disabled = false, className = '', children, ...rest }) {
  const inactive = disabled || loading;
  return (
    <motion.button
      whileHover={inactive ? undefined : { scale: 1.01 }}
      whileTap={inactive ? undefined : { scale: 0.98 }}
      disabled={inactive}
      aria-busy={loading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {loading && <LoadingSpinner className="h-4 w-4" label="Please wait" />}
      {children}
    </motion.button>
  );
}
