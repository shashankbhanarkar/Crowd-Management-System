import { motion } from 'framer-motion';
import { Users } from 'lucide-react';
import Skeleton from '../common/Skeleton.jsx';
import EmptyState from '../common/EmptyState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import Avatar from '../common/Avatar.jsx';
import { capitalize, formatClock, formatDwellClock, formatErrorDetails } from '../../utils/formatters';

const COLUMNS = ['Name', 'Sex', 'Entry', 'Exit', 'Dwell Time'];

export default function EntriesTable({ records, loading, error, onRetry, pageSize, timezone }) {
  if (error) return <ErrorState message={error.message} details={formatErrorDetails(error.details)} onRetry={onRetry} />;
  if (!loading && records.length === 0) {
    return <EmptyState icon={Users} title="No entries found" description="There are no visitor records for this page." />;
  }

  return (
    // Horizontal scroll lives INSIDE this container so the page never overflows sideways.
    <div className="overflow-x-auto">
      <table className="w-full min-w-[620px] text-left text-[13px]">
        <caption className="sr-only">Visitor entry and exit records</caption>
        <thead className="bg-[#f1f3f5] text-xs text-ink-900">
          <tr>
            {COLUMNS.map((c) => (
              <th key={c} scope="col" className="whitespace-nowrap px-5 py-3 font-semibold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {loading
            ? Array.from({ length: pageSize }, (_, i) => (
                <tr key={i}>
                  {COLUMNS.map((c) => (
                    <td key={c} className="px-5 py-3"><Skeleton className="h-4 w-20" /></td>
                  ))}
                </tr>
              ))
            : records.map((r, i) => (
                <motion.tr
                  key={r.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.2) }}
                  className="transition-colors duration-150 hover:bg-brand-50/60"
                >
                  <td className="whitespace-nowrap px-5 py-2.5 text-ink-700">
                    <span className="flex items-center gap-2.5"><Avatar name={r.name} src={r.avatar} />{r.name ?? '--'}</span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-ink-700">{capitalize(r.gender)}</td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-ink-700">{formatClock(r.entryTime, timezone)}</td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-ink-700">{formatClock(r.exitTime, timezone)}</td>
                  <td className="whitespace-nowrap px-5 py-2.5 text-ink-700">{formatDwellClock(r.dwell)}</td>
                </motion.tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
