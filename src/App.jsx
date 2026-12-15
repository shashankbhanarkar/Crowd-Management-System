import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext.jsx';
import { SiteProvider } from './context/SiteContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

// One shared cache. Never retry a 401 (the session is gone), retry other failures once.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (count, error) => error?.status !== 401 && count < 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" disables transform animations when the OS asks for it */}
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <AuthProvider>
            <SiteProvider>
              <SocketProvider>
                <AppRoutes />
              </SocketProvider>
            </SiteProvider>
          </AuthProvider>
        </BrowserRouter>
        <Toaster position="top-right" toastOptions={{ duration: 5000 }} />
      </MotionConfig>
    </QueryClientProvider>
  );
}
