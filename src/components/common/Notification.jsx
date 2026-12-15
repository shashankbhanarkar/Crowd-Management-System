import { AlertCircle, LogIn, LogOut, X } from 'lucide-react';

// Severity -> colour. Matching is loose because the exact severity vocabulary comes from the backend.
const toneFor = (severity) => {
  const s = String(severity ?? '').toLowerCase();
  if (/high|critical|severe|danger/.test(s)) return { box: 'border-red-200 bg-red-50', badge: 'bg-red-100 text-red-800', icon: 'text-negative' };
  if (/med|warn/.test(s)) return { box: 'border-amber-200 bg-amber-50', badge: 'bg-amber-100 text-amber-800', icon: 'text-amber-600' };
  return { box: 'border-line bg-white', badge: 'bg-brand-50 text-brand-700', icon: 'text-brand-600' };
};

// Real-time alert toast. Only fields present in the payload are rendered.
export default function Notification({ alert, visible = true, onDismiss }) {
  const action = String(alert.action ?? '');
  const isExit = /exit/i.test(action);
  const isEntry = /entry|enter/i.test(action);
  const Icon = isExit ? LogOut : isEntry ? LogIn : AlertCircle;
  const title = isExit ? 'Exit detected' : isEntry ? 'Entry detected' : 'Alert';
  const tone = toneFor(alert.severity);
  const where = [alert.zone, alert.site].filter(Boolean).join(' · ');

  return (
    <div
      role="status"
      className={`flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border p-3.5 shadow-pop transition-all duration-200 ${tone.box} ${visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${tone.icon}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-ink-900">{title}</p>
          {alert.severity && <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${tone.badge}`}>{String(alert.severity)}</span>}
        </div>
        {where && <p className="mt-0.5 truncate text-sm text-ink-500">{where}</p>}
      </div>
      <button type="button" onClick={onDismiss} className="rounded p-1 text-ink-400 hover:text-ink-700" aria-label="Dismiss notification">
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
