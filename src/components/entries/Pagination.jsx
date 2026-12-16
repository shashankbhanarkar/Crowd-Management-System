import { ChevronLeft, ChevronRight } from "lucide-react";

// 1 2 3 … 5 : always first, last, current and its neighbours (plus 2 and 3 near the start).
const pageItems = (page, total) => {
  if (!total) return [page];
  const wanted = new Set([1, 2, 3, total, page - 1, page, page + 1].filter((p) => p >= 1 && p <= total));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(`gap-${p}`);
    out.push(p);
  });
  return out;
};

const slot = "relative flex h-8 w-8 items-center justify-center text-sm text-[#3f4041]";
const arrow = `${slot} transition-colors hover:text-black disabled:pointer-events-none disabled:opacity-60`;

export default function Pagination({ page, totalPages, hasNext, onChange, disabled = false }) {
  const canNext = totalPages ? page < totalPages : hasNext;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center">
      <button type="button" className={arrow} aria-label="Previous page" disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </button>
      {pageItems(page, totalPages).map((item) =>
        typeof item === "string" ? (
          <span key={item} className={slot} aria-hidden="true">
            <span className="flex h-[22px] w-[23px] items-center justify-center rounded-[4px] border border-[#4a4b4d] pb-1.5 text-[13px] font-semibold leading-none">...</span>
          </span>
        ) : (
          <button
            key={item}
            type="button"
            disabled={disabled}
            aria-current={item === page ? "page" : undefined}
            aria-label={`Page ${item}`}
            onClick={() => onChange(item)}
            className={`${slot} transition-colors hover:text-black`}
          >
            {item}
            {item === page && <span className="absolute bottom-0 left-1/2 h-[3px] w-4 -translate-x-1/2 rounded-full bg-[#009490]" />}
          </button>
        ),
      )}
      <button type="button" className={arrow} aria-label="Next page" disabled={disabled || !canNext} onClick={() => onChange(page + 1)}>
        <ChevronRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
      </button>
    </nav>
  );
}
