import { ChevronDown, Menu, MapPin, Wifi, WifiOff } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket';
import { useSite } from '../../hooks/useSite';

const STATUS = {
  connected: { label: 'Live', cls: 'bg-green-50 text-positive', icon: Wifi },
  connecting: { label: 'Connecting…', cls: 'bg-amber-50 text-amber-700', icon: Wifi },
  disconnected: { label: 'Offline', cls: 'bg-red-50 text-negative', icon: WifiOff },
  unconfigured: { label: 'Live updates off', cls: 'bg-canvas text-ink-500', icon: WifiOff },
};

// Site selector: a real <select> when the backend returns several sites, a static pill for one.
function SiteSelector() {
  const { sites, siteId, site, setSiteId } = useSite();
  const pill = 'rounded-md border border-line bg-white py-1.5 pl-8 text-sm text-ink-700';
  return (
    <div className="relative min-w-0">
      <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-700" aria-hidden="true" />
      {sites.length > 1 ? (
        <>
          <select
            aria-label="Site"
            value={siteId ?? ''}
            onChange={(e) => setSiteId(e.target.value)}
            className={`${pill} max-w-[11rem] cursor-pointer appearance-none truncate pr-8 transition-colors hover:bg-canvas sm:max-w-[15rem]`}
          >
            {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" aria-hidden="true" />
        </>
      ) : (
        <span className={`${pill} block max-w-[11rem] truncate pr-3 sm:max-w-[15rem]`}>{site?.name ?? '—'}</span>
      )}
    </div>
  );
}

export default function Header({ onOpenDrawer }) {
  const { status } = useSocket();
  const s = STATUS[status];
  const StatusIcon = s.icon;

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
      <button type="button" onClick={onOpenDrawer} aria-label="Open menu" className="-ml-1 rounded-md p-2 text-ink-700 hover:bg-canvas md:hidden">
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="hidden whitespace-nowrap text-sm font-semibold text-ink-900 sm:block">Crowd Solutions</span>
      <span className="hidden h-5 w-px bg-line sm:block" aria-hidden="true" />
      <SiteSelector />
      <span role="status" className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${s.cls}`}>
        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{s.label}</span>
        <span className="sr-only sm:hidden">{s.label}</span>
      </span>
    </header>
  );
}
