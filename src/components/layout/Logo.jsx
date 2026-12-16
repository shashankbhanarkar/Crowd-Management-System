// Placeholder mark + wordmark that approximates the reference. To use the official asset,
// drop it into src/assets and replace the <svg> below with an <img>.
export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2 text-white">
      <svg viewBox="0 0 28 32" className="h-8 w-7 shrink-0" aria-hidden="true">
        <path
          d="M14 1C7 1 2 6.2 2 12.500c0 3 1.2 5.7 3.200 7.700L3.5 29l7.200-4.3c1 .2 2 .3 3.300.3 7 0 12-5 12-11.7S21 1 14 1z"
          fill="#fff"
        />
        <g fill="none" stroke="#28292a" strokeWidth="2" strokeLinecap="round">
          <path d="M13 9.5a6.5 6.5 0 0 1 6.5 6.5" />
          <path d="M13 13a3 3 0 0 1 3 3" />
        </g>
        <circle cx="11.5" cy="16.5" r="1.6" fill="#28292a" />
      </svg>
      {!compact && <span className="text-lg font-bold tracking-tight">kloudspot</span>}
      <span className="sr-only">Kloudspot</span>
    </span>
  );
}
