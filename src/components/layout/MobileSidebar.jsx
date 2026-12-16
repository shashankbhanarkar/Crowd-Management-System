import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import Logo from './Logo.jsx';
import { LogoutButton, NavList } from './Sidebar.jsx';

// Slide-in drawer for screens below the `md` breakpoint.
export default function MobileSidebar({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <motion.div
            className="absolute inset-0 bg-slate-900/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="sidebar-surface absolute inset-y-0 left-0 flex w-64 max-w-[85vw] flex-col shadow-pop"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
          >
            <div className="flex h-[60px] items-center justify-between pl-[18px] pr-4">
              <Logo />
              <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-md p-1.5 text-white/80 hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-[15px]"><NavList onNavigate={onClose} idPrefix="mobile" /></div>
            <div className="mt-auto px-3 pb-4"><LogoutButton /></div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
