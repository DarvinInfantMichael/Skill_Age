import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Reusable pagination bar.
 *
 * Props:
 *   page        – current 1-based page number
 *   totalPages  – total number of pages
 *   onPage      – (newPage: number) => void
 *   className   – optional extra classes for the wrapper
 */
export default function Pagination({
  page,
  totalPages,
  onPage,
  className = "",
}) {
  if (totalPages <= 1) return null;

  // Build page window: always show first/last + up to 3 around current
  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
      pages.push(i);
    }
  }
  // Dedupe & insert ellipsis markers
  const withGaps = [];
  let last = 0;
  for (const p of pages) {
    if (last && p - last > 1) withGaps.push("…");
    withGaps.push(p);
    last = p;
  }

  const btn =
    "flex h-8 w-8 items-center justify-center rounded-lg text-sm transition-all";
  const active = "bg-indigo-600 text-white font-semibold";
  const inactive =
    "border border-gray-200 bg-white text-slate-600 hover:bg-indigo-50 hover:border-indigo-300";
  const disabled =
    "border border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed";

  return (
    <div className={`flex items-center justify-center gap-1 pt-4 ${className}`}>
      <button
        onClick={() => onPage(page - 1)}
        disabled={page === 1}
        className={`${btn} ${page === 1 ? disabled : inactive}`}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {withGaps.map((p, i) =>
        p === "…" ? (
          <span
            key={`gap-${i}`}
            className="flex h-8 w-8 items-center justify-center text-sm text-slate-400"
          >
            …
          </span>
        ) : (
          <button
            key={p}
            onClick={() => onPage(p)}
            className={`${btn} ${p === page ? active : inactive}`}
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </button>
        ),
      )}

      <button
        onClick={() => onPage(page + 1)}
        disabled={page === totalPages}
        className={`${btn} ${page === totalPages ? disabled : inactive}`}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Helper: slice an array for the current page.
 * usePaginate(items, page, pageSize) → { slice, totalPages }
 */
export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const slice = items.slice((safePage - 1) * pageSize, safePage * pageSize);
  return { slice, totalPages, safePage };
}
