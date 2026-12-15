import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import LoadingSpinner from '../components/common/LoadingSpinner.jsx';

// Route-level code splitting keeps the initial bundle small.
const Login = lazy(() => import('../pages/Login.jsx'));
const Overview = lazy(() => import('../pages/Overview.jsx'));
const CrowdEntries = lazy(() => import('../pages/CrowdEntries.jsx'));

export default function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <LoadingSpinner className="h-8 w-8 text-brand-600" label="Loading page" />
        </div>
      }
    >
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="entries" element={<CrowdEntries />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
