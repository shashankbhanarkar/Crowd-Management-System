import { useRef } from 'react';
import { Calendar } from 'lucide-react';
import { useSite } from '../../hooks/useSite';
import { todayKey } from '../../utils/dates';

const labelFor = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
};

// "Today" by default. Picking another day re-requests the analytics for that day (site timezone).
export default function DateFilter() {
  const { dateKey, setDateKey, timezone } = useSite();
  const inputRef = useRef(null);
  const today = todayKey(timezone);

  const openPicker = () => {
    try { inputRef.current?.showPicker?.(); } catch { /* browser without showPicker: native click handles it */ }
  };
  const onChange = (e) => {
    const v = e.target.value;
    if (v) setDateKey(v === today ? null : v);
  };

  return (
    <label className="relative inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-white px-3 py-1.5 text-sm text-ink-700 shadow-card transition-colors hover:bg-canvas focus-within:ring-2 focus-within:ring-brand-500">
      <Calendar className="h-4 w-4 text-ink-500" aria-hidden="true" />
      <span>{dateKey ? labelFor(dateKey) : 'Today'}</span>
      <input
        ref={inputRef}
        type="date"
        aria-label="Select date"
        max={today}
        value={dateKey ?? today}
        onChange={onChange}
        onClick={openPicker}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  );
}
