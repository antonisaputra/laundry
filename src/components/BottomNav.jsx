import { motion } from 'framer-motion';
import { LayoutDashboard, PlusCircle, History, SlidersHorizontal } from 'lucide-react';
import { useLaundryStore } from '../store/useLaundryStore';
import { ORDER_STATUS } from '../constants/laundry';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new', label: 'Pesan', icon: PlusCircle },
  { id: 'history', label: 'Riwayat', icon: History },
  { id: 'services', label: 'Harga', icon: SlidersHorizontal },
];

export function BottomNav() {
  const activeTab = useLaundryStore((s) => s.activeTab);
  const setActiveTab = useLaundryStore((s) => s.setActiveTab);
  const pendingCount = useLaundryStore(
    (s) => s.orders.filter((o) => o.status === ORDER_STATUS.PENDING).length
  );

  return (
    <nav
      aria-label="Navigasi Utama"
      className="pb-safe fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200/70 bg-white/85 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2.5 py-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-2xl py-2 text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bottomNavHighlight"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-2xl bg-sky-50 dark:bg-sky-500/10"
                />
              )}

              <div className="relative z-10 flex items-center justify-center">
                <Icon className="h-5 w-5" />
                {tab.id === 'dashboard' && pendingCount > 0 && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-sky-600 px-1 text-[9px] font-bold text-white tabular-nums dark:bg-sky-500 dark:text-zinc-950">
                    {pendingCount}
                  </span>
                )}
              </div>
              <span className="relative z-10">{tab.label}</span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
