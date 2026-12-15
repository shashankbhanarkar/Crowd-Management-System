// Placeholder wordmark + mark. To use the official asset, drop it into src/assets and swap the <svg> for an <img>.
export default function Logo({ compact = false }) {
  return (
    <span className="flex items-center gap-2 text-white">
      <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="14" fill="#fff" />
        <path d="M10 8v12M10 8h5a4 4 0 010 8h-5" stroke="#0d4543" strokeWidth="3" fill="none" strokeLinecap="round" />
      </svg>
      {!compact && <span className="text-lg font-semibold tracking-tight">kloudspot</span>}
      <span className="sr-only">Kloudspot</span>
    </span>
  );
}
