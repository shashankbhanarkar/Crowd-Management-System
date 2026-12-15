import { ChevronLeft, ChevronRight } from 'lucide-react';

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

const arrow = 'rounded p-1.5 text-ink-500 transition-colors hover:bg-white hover:text-ink-900 disabled:pointer-events-none disabled:opacity-40';

export default function Pagination({ page, totalPages, hasNext, onChange, disabled = false }) {
  const canNext = totalPages ? page < totalPages : hasNext;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-1 text-xs">
      <button type="button" className={arrow} aria-label="Previous page" disabled={disabled || page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pageItems(page, totalPages).map((item) =>
        typeof item === 'string' ? (
          <span key={item} className="rounded border border-line px-1.5 text-ink-500" aria-hidden="true">…</span>
        ) : (
          <button
            key={item}
            type="button"
            disabled={disabled}
            aria-current={item === page ? 'page' : undefined}
            aria-label={`Page ${item}`}
            onClick={() => onChange(item)}
            className={`min-w-[1.75rem] border-b-2 px-2 py-1 transition-colors ${item === page ? 'border-brand-600 font-semibold text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-900'}`}
          >
            {item}
          </button>
        ),
      )}
      <button type="button" className={arrow} aria-label="Next page" disabled={disabled || !canNext} onClick={() => onChange(page + 1)}>
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
