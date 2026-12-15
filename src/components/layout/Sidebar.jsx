import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Menu, Power, Users } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Logo from './Logo.jsx';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: Home, end: true },
  { to: '/entries', label: 'Crowd Entries', icon: Users },
];

// Shared by the desktop sidebar and the mobile drawer. `idPrefix` keeps the animated
// active highlight (shared layoutId) separate between the two instances.
export function NavList({ collapsed = false, onNavigate, idPrefix = 'desktop' }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1 px-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) =>
            `relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors duration-200 ${isActive ? 'font-medium text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'} ${collapsed ? 'justify-center' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId={`nav-active-${idPrefix}`}
                  className="absolute inset-0 rounded-md bg-white/20"
                  transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                />
              )}
              <Icon className="relative h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className={`relative ${collapsed ? 'sr-only' : ''}`}>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function LogoutButton({ collapsed = false }) {
  const { logout } = useAuth();
  return (
    <button
      type="button"
      onClick={logout}
      title={collapsed ? 'Logout' : undefined}
      className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-white/70 transition-colors duration-200 hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : ''}`}
    >
      <Power className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
      <span className={collapsed ? 'sr-only' : ''}>Logout</span>
    </button>
  );
}

export default function Sidebar({ collapsed, onToggle }) {
  const toggle = (
    <button type="button" onClick={onToggle} aria-label="Toggle sidebar" aria-expanded={!collapsed} className="rounded-md p-1.5 text-white/80 transition-colors hover:bg-white/10 hover:text-white">
      <Menu className="h-5 w-5" aria-hidden="true" />
    </button>
  );
  return (
    <aside
      className={`sidebar-surface fixed inset-y-0 left-0 z-30 hidden flex-col transition-[width] duration-300 md:flex ${collapsed ? 'w-20' : 'w-60'}`}
    >
      {collapsed ? (
        <div className="flex flex-col items-center gap-2 pb-3 pt-4">
          <Logo compact />
          {toggle}
        </div>
      ) : (
        <div className="flex h-14 items-center justify-between px-5">
          <Logo />
          {toggle}
        </div>
      )}
      <div className="mt-2"><NavList collapsed={collapsed} /></div>
      <div className="mt-auto px-3 pb-4"><LogoutButton collapsed={collapsed} /></div>
    </aside>
  );
}
