import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title = 'No data', description = '' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
      <span className="rounded-full bg-canvas p-3 text-ink-400"><Icon className="h-6 w-6" aria-hidden="true" /></span>
      <p className="text-sm font-medium text-ink-900">{title}</p>
      {description && <p className="max-w-xs text-sm text-ink-500">{description}</p>}
    </div>
  );
}
