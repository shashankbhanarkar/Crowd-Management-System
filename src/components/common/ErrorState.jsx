import { AlertTriangle } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorState({ message = 'Something went wrong.', details = '', onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 px-4 py-10 text-center">
      <span className="rounded-full bg-red-50 p-3 text-negative"><AlertTriangle className="h-6 w-6" aria-hidden="true" /></span>
      <p className="max-w-sm text-sm text-ink-700">{message}</p>
      {details && <p className="max-w-md break-words font-mono text-xs text-ink-500">{details}</p>}
      {onRetry && <Button variant="ghost" onClick={onRetry} className="!py-1.5">Try again</Button>}
    </div>
  );
}
