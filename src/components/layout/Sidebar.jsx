import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Home, Menu, Power } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Logo from "./Logo.jsx";

// Rounded square with a diagonal double arrow (the "Crowd Entries" icon in the design).
function EntriesIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="3.5" />
      <path d="M8.5 8.5l7 7M8.5 8.5v3.5M8.5 8.5H12M15.5 15.5V12M15.5 15.5H12" />
    </svg>
  );
}
function HomeIcon({ className }) {
  return <Home strokeWidth={1.5} className={className} aria-hidden="true" />;
}

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: HomeIcon, end: true },
  { to: "/entries", label: "Crowd Entries", icon: EntriesIcon },
];

const itemBase = "relative flex h-[50px] items-center gap-[14px] rounded-md px-4 text-[15px] text-white transition-colors duration-200";

// Shared by the desktop sidebar and the mobile drawer. `idPrefix` keeps the animated
// active highlight (shared layoutId) separate between the two instances.
export function NavList({ collapsed = false, onNavigate, idPrefix = "desktop" }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1 px-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          title={collapsed ? label : undefined}
          className={({ isActive }) => `${itemBase} ${isActive ? "" : "hover:bg-white/10"} ${collapsed ? "justify-center px-0" : ""}`}
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span layoutId={`nav-active-${idPrefix}`} className="absolute inset-0 rounded-md bg-white/30" transition={{ type: "spring", stiffness: 400, damping: 34 }}>
                  {/* white accent bar on the left edge */}
                  <span className="absolute left-0 top-1/2 h-8 w-1 -translate-y-1/2 rounded-full bg-white" />
                </motion.span>
              )}
              <Icon className="relative h-[22px] w-[22px] shrink-0" />
              <span className={`relative ${collapsed ? "sr-only" : ""}`}>{label}</span>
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
      title={collapsed ? "Logout" : undefined}
      className={`${itemBase} w-full hover:bg-white/10 ${collapsed ? "justify-center px-0" : ""}`}
    >
      <Power className="h-[22px] w-[22px] shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span className={collapsed ? "sr-only" : ""}>Logout</span>
    </button>
  );
}

export default function Sidebar({ collapsed, onToggle }) {
  const toggle = (
    <button type="button" onClick={onToggle} aria-label="Toggle sidebar" aria-expanded={!collapsed} className="rounded-md p-1 text-white/90 transition-colors hover:bg-white/10 hover:text-white">
      <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
    </button>
  );
  return (
    <aside className={`sidebar-surface fixed inset-y-0 left-0 z-30 hidden flex-col transition-[width] duration-300 md:flex ${collapsed ? "w-20" : "w-60"}`}>
      {collapsed ? (
        <div className="flex flex-col items-center gap-2 pb-2 pt-4">
          <Logo compact />
          {toggle}
        </div>
      ) : (
        <div className="flex h-[60px] items-center justify-between pl-[18px] pr-6">
          <Logo />
          {toggle}
        </div>
      )}
      <div className="mt-[15px]"><NavList collapsed={collapsed} /></div>
      <div className="mt-auto px-3 pb-4"><LogoutButton collapsed={collapsed} /></div>
    </aside>
  );
}
