import { useRef } from "react";
import { Calendar } from "lucide-react";
import { useSite } from "../../hooks/useSite";
import { todayKey } from "../../utils/dates";

const labelFor = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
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
    <label className="relative inline-flex h-10 w-full min-w-[160px] cursor-pointer items-center gap-1.5 rounded-[4px] border border-[#e3e5e9] bg-white px-4 text-base text-[#1e1e1f] transition-colors hover:bg-canvas focus-within:ring-2 focus-within:ring-brand-500 sm:w-[200px]">
      <Calendar className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
      <span>{dateKey ? labelFor(dateKey) : "Today"}</span>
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
