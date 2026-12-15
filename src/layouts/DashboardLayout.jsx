import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Sidebar from '../components/layout/Sidebar.jsx';
import MobileSidebar from '../components/layout/MobileSidebar.jsx';
import Header from '../components/layout/Header.jsx';

export default function DashboardLayout() {
  const { pathname } = useLocation();
  // Tablet widths start with the icon-only sidebar; desktop starts expanded.
  const [collapsed, setCollapsed] = useState(() => window.innerWidth < 1024);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => setDrawerOpen(false), [pathname]); // close drawer after navigating

  return (
    <div className="min-h-screen bg-canvas">
      <a href="#main" className="sr-only z-50 rounded bg-white px-3 py-2 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <MobileSidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className={`min-w-0 transition-[padding] duration-300 ${collapsed ? 'md:pl-20' : 'md:pl-60'}`}>
        <Header onOpenDrawer={() => setDrawerOpen(true)} />
        <main id="main" className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
          {/* keyed by route so each page fades in on navigation */}
          <motion.div key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
