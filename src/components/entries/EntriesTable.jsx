import { motion } from "framer-motion";
import { Users } from "lucide-react";
import Skeleton from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import Avatar from "../common/Avatar.jsx";
import { capitalize, formatClock, formatDwellClock, formatErrorDetails } from "../../utils/formatters";

// Column widths measured from the design: Name is slightly narrower than the other four.
const COLUMNS = [
  { label: "Name", width: "19%" },
  { label: "Sex", width: "20.25%" },
  { label: "Entry", width: "20.25%" },
  { label: "Exit", width: "20.25%" },
  { label: "Dwell Time", width: "20.25%" },
];
const cell = "px-6 text-sm text-[#75757f]";

export default function EntriesTable({ records, loading, error, onRetry, pageSize, timezone }) {
  if (error) return <ErrorState message={error.message} details={formatErrorDetails(error.details)} onRetry={onRetry} />;
  if (!loading && records.length === 0) {
    return <EmptyState icon={Users} title="No entries found" description="There are no visitor records for this page." />;
  }

  return (
    // Horizontal scroll lives INSIDE this container so the page never overflows sideways.
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] table-fixed text-left">
        <caption className="sr-only">Visitor entry and exit records</caption>
        <colgroup>{COLUMNS.map((c) => <col key={c.label} style={{ width: c.width }} />)}</colgroup>
        <thead>
          <tr className="h-[52px] bg-[#e8e8e8]">
            {COLUMNS.map((c) => (
              <th key={c.label} scope="col" className="whitespace-nowrap px-6 text-sm font-semibold text-[#0d0d0d]">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading
            ? Array.from({ length: pageSize }, (_, i) => (
                <tr key={i} className="h-[49px] border-b border-[#eee] last:border-b-0">
                  {COLUMNS.map((c) => (
                    <td key={c.label} className="px-6"><Skeleton className="h-4 w-20" /></td>
                  ))}
                </tr>
              ))
            : records.map((r, i) => (
                <motion.tr
                  key={r.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: Math.min(i * 0.02, 0.2) }}
                  className="h-[49px] border-b border-[#eee] transition-colors duration-150 last:border-b-0 hover:bg-brand-50/60"
                >
                  <td className={cell}>
                    <span className="flex items-center gap-2">
                      <Avatar name={r.name} src={r.avatar} />
                      <span className="truncate">{r.name ?? "--"}</span>
                    </span>
                  </td>
                  <td className={cell}>{capitalize(r.gender)}</td>
                  <td className={cell}>{formatClock(r.entryTime, timezone)}</td>
                  <td className={cell}>{formatClock(r.exitTime, timezone)}</td>
                  <td className={cell}>{formatDwellClock(r.dwell)}</td>
                </motion.tr>
              ))}
        </tbody>
      </table>
    </div>
  );
}
