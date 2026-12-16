import { MapPin, X } from "lucide-react";

const toneFor = (severity) => {
  const value = String(severity ?? "").toLowerCase();
  if (/high|critical|severe|danger/.test(value)) return "bg-[#ff3038] text-white";
  if (/med|medium|warn/.test(value)) return "bg-[#ff9f1a] text-white";
  if (/low|normal/.test(value)) return "bg-[#12b8a6] text-white";
  return "";
};

const formatDateTime = (value) => {
  if (!value) return null;
  const date = new Date(typeof value === "number" ? value : String(value));
  if (Number.isNaN(date.getTime())) return null;
  const dateText = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
  const timeText = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return { dateText, timeText };
};

export default function AlertPanel({ open, onClose, alerts, records, timezone, loading }) {
  if (!open) return null;

  const liveItems = alerts.map((alert) => ({
    id: alert.id,
    name: alert.name,
    action: alert.action,
    zone: alert.zone,
    site: alert.site,
    severity: alert.severity,
    occurredAt: alert.occurredAt,
  }));

  const fallbackItems = records
    .filter((record) => record.name)
    .map((record) => ({
      id: record.id,
      name: record.name,
      action: record.action || "Entered",
      zone: record.zone,
      site: record.site,
      severity: record.severity,
      occurredAt: record.entryTime,
    }))
    .filter((record) => !liveItems.some((alert) => alert.name === record.name && alert.occurredAt === record.occurredAt));

  const items = [...liveItems, ...fallbackItems].slice(0, 20);

  return (
    <>
      <button
        type="button"
        aria-label="Close notifications"
        onClick={onClose}
        className="fixed inset-0 z-40 cursor-default bg-black/20"
      />
      <aside
        role="dialog"
        aria-label="Alerts"
        aria-modal="true"
        className="fixed right-0 top-0 z-50 flex h-dvh w-[320px] flex-col border-l border-[#dfe3e7] bg-white shadow-[-8px_0_24px_rgba(15,23,42,0.12)]"
      >
        <div className="flex h-14 shrink-0 items-center justify-between px-4">
          <h2 className="text-base font-semibold text-[#101010]">Alerts</h2>
          <button type="button" onClick={onClose} aria-label="Close alerts" className="rounded p-1 text-[#333] hover:bg-canvas">
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-4">
          {loading && items.length === 0 ? (
            <div className="space-y-3 px-2 pt-1">
              {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="h-[92px] animate-pulse rounded-[10px] border border-[#dde1e5] bg-[#f4f5f6]" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <p className="px-3 py-6 text-sm text-ink-500">No alerts found.</p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const dateTime = formatDateTime(item.occurredAt);
                const action = String(item.action ?? "Entry");
                const title = /exit/i.test(action)
                  ? "Exited"
                  : /entry|enter/i.test(action)
                    ? "Entered"
                    : action;
                const isEntry = !/exit/i.test(title);
                const borderTone = isEntry && /high|critical|severe|danger/i.test(String(item.severity))
                  ? "border-[#39baca]"
                  : "border-[#cfd3d8]";

                return (
                  <article key={item.id} className={`relative min-h-[92px] rounded-[10px] border ${borderTone} bg-white px-3 py-3`}>
                    {dateTime && (
                      <p className="mb-1 flex items-baseline gap-2 text-xs text-[#2e8d91]">
                        <span>{dateTime.dateText}</span>
                        <span className="font-medium text-[#252525]">{dateTime.timeText}</span>
                      </p>
                    )}
                    <p className="truncate text-sm font-semibold leading-5 text-[#202020]">
                      {item.name ? `${item.name} ${title}` : title}
                    </p>
                    {(item.zone || item.site) && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs leading-4 text-[#666]">
                        <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
                        <span className="truncate">{[item.zone, item.site].filter(Boolean).join(" · ")}</span>
                      </p>
                    )}
                    {item.severity && (
                      <span className={`absolute bottom-3 right-3 rounded-[4px] px-2 py-1 text-[10px] font-semibold capitalize ${toneFor(item.severity)}`}>
                        {String(item.severity)}
                      </span>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
