import { useState } from "react";
import { Bell, ChevronDown, Menu, User } from "lucide-react";
import { useSocket } from "../../hooks/useSocket";
import { useSite } from "../../hooks/useSite";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import { useEntries } from "../../hooks/useEntries";
import Avatar from "../common/Avatar.jsx";
import AlertPanel from "./AlertPanel.jsx";

const STATUS_TEXT = {
  connected: "live updates connected",
  connecting: "connecting to live updates",
  disconnected: "live updates offline",
  unconfigured: "live updates off",
};

// Filled map pin (the reference uses a solid icon, not an outline).
function PinIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"
      />
    </svg>
  );
}

// Site selector: always a real <select> (with one site it simply has one option).
function SiteSelector() {
  const { sites, siteId, site, setSiteId } = useSite();
  return (
    <div className="relative min-w-0">
      <PinIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1e1e1f]" />
      <select
        aria-label="Site"
        value={siteId ?? ""}
        onChange={(e) => setSiteId(e.target.value)}
        className="h-9 max-w-[11rem] cursor-pointer appearance-none truncate rounded-md border border-[#e2e4e8] bg-white pl-9 pr-9 text-base text-[#1e1e1f] transition-colors hover:bg-canvas sm:max-w-[16rem]"
      >
        {sites.length === 0 && <option value="">{site?.name ?? "—"}</option>}
        {sites.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1e1e1f]" aria-hidden="true" />
    </div>
  );
}

// Visual only: the design shows an English / Arabic switch, but the app has no translations,
// so it is hidden from assistive tech and not clickable. Delete this block to remove it.
function LanguagePill() {
  return (
    <div aria-hidden="true" title="Language" className="hidden h-12 w-20 items-center justify-between rounded-full border border-[#e6e8ec] bg-white pl-[7px] pr-3 md:flex">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#47b2b0] text-sm text-white">En</span>
      <span className="text-xl leading-none text-[#1e1e1f]">ع</span>
    </div>
  );
}

export default function Header({ onOpenDrawer }) {
  const { status, alerts, unreadAlerts, clearAlerts } = useSocket();
  const { timezone } = useSite();
  const [alertPanelOpen, setAlertPanelOpen] = useState(false);
  const entriesQuery = useEntries(1);
  const user = useCurrentUser();

  const toggleAlerts = () => {
    setAlertPanelOpen((open) => {
      if (!open) clearAlerts();
      return !open;
    });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center border-b border-[#eceff2] bg-white pl-3 pr-3">
      <button type="button" onClick={onOpenDrawer} aria-label="Open menu" className="mr-2 rounded-md p-2 text-ink-700 hover:bg-canvas md:hidden">
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="hidden whitespace-nowrap text-lg font-medium text-[#1e1e1f] sm:block">Crowd Solutions</span>
      <span className="mx-6 hidden h-6 w-px bg-[#d9dce0] sm:block" aria-hidden="true" />
      <SiteSelector />

      <div className="ml-auto flex items-center gap-5 pl-3">
        <LanguagePill />
        {/* Bell: the red dot appears when `alert` events arrived over Socket.IO; clicking clears it. */}
        <button
          type="button"
          onClick={toggleAlerts}
          aria-expanded={alertPanelOpen}
          aria-label={`Notifications: ${unreadAlerts ? `${unreadAlerts} new` : "none new"} (${STATUS_TEXT[status]})`}
          title={`Alerts - ${STATUS_TEXT[status]}`}
          className="relative rounded-full p-1 text-[#1e1e1f] transition-colors hover:bg-canvas"
        >
          <Bell className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
          {unreadAlerts > 0 && <span className="absolute right-1 top-0.5 h-2 w-2 rounded-full bg-[#ff5c63]" />}
        </button>
        {user.name || user.picture ? (
          <Avatar name={user.name} src={user.picture} className="h-8 w-8 text-xs" />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-canvas text-ink-500" aria-label="Signed-in user">
            <User className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      <AlertPanel
        open={alertPanelOpen}
        onClose={() => setAlertPanelOpen(false)}
        alerts={alerts}
        records={entriesQuery.data?.records ?? []}
        timezone={timezone}
        loading={entriesQuery.isLoading}
      />
    </header>
  );
}
