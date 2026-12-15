import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { fadeUp } from '../../utils/motion';
import Skeleton from '../common/Skeleton.jsx';

// Smoothly counts from the previous value to the new one whenever `value` changes.
function AnimatedValue({ value, format }) {
  const reduce = useReducedMotion();
  const motionValue = useMotionValue(typeof value === 'number' ? value : 0);
  const [text, setText] = useState(() => format(value));

  useEffect(() => {
    if (typeof value !== 'number' || reduce) {
      setText(format(value));
      return undefined;
    }
    const controls = animate(motionValue, value, {
      duration: 0.6,
      ease: 'easeOut',
      onUpdate: (v) => setText(format(v)),
    });
    return () => controls.stop();
  }, [value, reduce, format, motionValue]);

  return <span>{text}</span>;
}

// Comparison line - rendered ONLY when the backend supplied a comparison number.
function Change({ change }) {
  if (typeof change !== 'number') return null;
  const up = change > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  const text = change === 0 ? 'Same as yesterday' : `${Math.abs(change).toFixed(0)}% ${up ? 'More' : 'Less'} than yesterday`;
  return (
    <p className="mt-2 flex items-center gap-1.5 text-xs text-ink-500">
      {change !== 0 && <Icon className={`h-3.5 w-3.5 ${up ? 'text-positive' : 'text-negative'}`} aria-hidden="true" />}
      {text}
    </p>
  );
}

// White card that holds one or more KPIs; several are separated by a thin divider.
export default function StatCard({ children, className = '' }) {
  return (
    <motion.section variants={fadeUp} whileHover={{ y: -2 }} className={`card ${className}`}>
      <div className="flex h-full flex-col divide-y divide-line sm:flex-row sm:divide-x sm:divide-y-0">{children}</div>
    </motion.section>
  );
}

export function StatItem({ title, value, format, change, loading, error, onRetry }) {
  return (
    <div className="flex-1 p-4 sm:p-5">
      <h3 className="text-xs font-semibold text-ink-900">{title}</h3>
      <div className="mt-3" aria-live="polite">
        {loading ? (
          <Skeleton className="h-8 w-28" />
        ) : error ? (
          <div role="alert" title={error.message} className="text-sm text-negative">
            Unavailable.{' '}
            <button type="button" onClick={onRetry} className="font-medium underline">Retry</button>
          </div>
        ) : (
          <>
            <p className="text-2xl font-semibold tracking-tight text-ink-900"><AnimatedValue value={value} format={format} /></p>
            <Change change={change} />
          </>
        )}
      </div>
    </div>
  );
}
