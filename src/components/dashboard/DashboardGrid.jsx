import { motion } from 'framer-motion';
import { fadeUp } from '../../utils/motion';
import Skeleton from '../common/Skeleton.jsx';
import ErrorState from '../common/ErrorState.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { formatErrorDetails } from '../../utils/formatters';

// Demographics row: donut (narrow) + analysis chart (wide) from `lg`, stacked below.
export default function DashboardGrid({ children }) {
  return <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]">{children}</div>;
}

// Small coloured-dot legend shown at the top-right of a chart card.
function Legend({ items }) {
  return (
    <ul className="flex items-center gap-3 text-xs text-ink-500">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: i.color }} aria-hidden="true" />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

// Card shell that owns loading / error / empty states so each chart stays focused on drawing.
export function ChartCard({ title, legend, loading, error, onRetry, isEmpty, children, className = '' }) {
  let body = children;
  if (loading) body = <Skeleton className="h-56 w-full" />;
  else if (error) body = <ErrorState message={error.message} details={formatErrorDetails(error.details)} onRetry={onRetry} />;
  else if (isEmpty) body = <EmptyState title="No data available" description="The backend returned no points for this period." />;

  return (
    <motion.section variants={fadeUp} className={`card p-4 ${className}`} aria-label={title}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-ink-900">{title}</h3>
        {legend && !loading && !error && !isEmpty && <Legend items={legend} />}
      </div>
      {body}
    </motion.section>
  );
}
