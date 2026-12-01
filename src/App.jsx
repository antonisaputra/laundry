import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'sonner';
import { AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { DashboardPage } from './pages/DashboardPage';
import { NewOrderPage } from './pages/NewOrderPage';
import { HistoryPage } from './pages/HistoryPage';
import { ServicesSettingsPage } from './pages/ServicesSettingsPage';
import { useLaundryStore } from './store/useLaundryStore';
import { useServiceStore } from './store/useServiceStore';
import { useThemeStore } from './store/useThemeStore';

const pageVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 32 : -32,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -32 : 32,
    opacity: 0,
  }),
};

export default function App() {
  const initOrders = useLaundryStore((s) => s.initOrders);
  const initServices = useServiceStore((s) => s.initServices);
  const activeTab = useLaundryStore((s) => s.activeTab);
  const tabDirection = useLaundryStore((s) => s.tabDirection);
  const orderError = useLaundryStore((s) => s.error);
  const serviceError = useServiceStore((s) => s.error);
  const theme = useThemeStore((s) => s.theme);

  const error = orderError || serviceError;

  useEffect(() => {
    initOrders();
    initServices();
  }, [initOrders, initServices]);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 text-slate-900 dark:bg-[#09090b] dark:text-zinc-50">
      <Header />

      <main className="mx-auto max-w-lg overflow-x-hidden px-4 pt-5">
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <AnimatePresence mode="wait" custom={tabDirection}>
          <motion.div
            key={activeTab}
            custom={tabDirection}
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: 'easeOut' }}
          >
            {activeTab === 'dashboard' && <DashboardPage />}
            {activeTab === 'new' && <NewOrderPage />}
            {activeTab === 'history' && <HistoryPage />}
            {activeTab === 'services' && <ServicesSettingsPage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <BottomNav />

      <Toaster
        position="top-center"
        theme={theme}
        richColors
        toastOptions={{
          className: 'font-sans rounded-2xl',
        }}
      />
    </div>
  );
}
