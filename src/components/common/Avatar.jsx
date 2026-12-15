import { useState } from 'react';
import { initials } from '../../utils/formatters';

// Shows the real photo only when the backend supplied one (and it loads); otherwise initials.
export default function Avatar({ name, src, className = 'h-6 w-6 text-[10px]' }) {
  const [failed, setFailed] = useState(false);
  if (src && !failed) {
    return <img src={src} alt="" onError={() => setFailed(true)} className={`${className} shrink-0 rounded-full object-cover`} />;
  }
  return (
    <span aria-hidden="true" className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700`}>
      {initials(name)}
    </span>
  );
}
