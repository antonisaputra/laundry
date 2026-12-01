import { useState, useEffect, useMemo } from 'react';
import { Clock, Wallet, Search, X, PlusCircle, Inbox } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { OrderCard } from '../components/OrderCard';
import { OrderSkeletonList } from '../components/OrderSkeletonList';
import { useLaundryStore } from '../store/useLaundryStore';
import { ORDER_STATUS } from '../constants/laundry';
import { formatRupiah } from '../utils/formatters';

export function DashboardPage() {
  const orders = useLaundryStore((s) => s.orders);
  const isLoading = useLaundryStore((s) => s.isLoading);
  const setActiveTab = useLaundryStore((s) => s.setActiveTab);

  const [search, setSearch] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status === ORDER_STATUS.PENDING),
    [orders]
  );

  const pendingRevenue = useMemo(
    () => activeOrders.reduce((sum, o) => sum + (Number(o.total_price) || 0), 0),
    [activeOrders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeOrders;
    return activeOrders.filter(
      (o) =>
        o.customer_name.toLowerCase().includes(q) ||
        (o.service_type || '').toLowerCase().includes(q) ||
        String(o.id).includes(q)
    );
  }, [activeOrders, search]);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                Sedang Diproses
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                <Clock className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums dark:text-zinc-50">
              {isLoading ? '—' : activeOrders.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                Tagihan Aktif
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 truncate text-lg font-bold text-slate-900 tabular-nums dark:text-zinc-50">
              {isLoading ? '—' : formatRupiah(pendingRevenue)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama pelanggan atau nomor order..."
          className="pl-10 pr-9"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Daftar Pesanan Aktif */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Antrean Cucian ({filtered.length})
          </h2>
        </div>

        {isLoading ? (
          <OrderSkeletonList count={3} />
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
                <Inbox className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-zinc-100">
                {search ? 'Pesanan tidak ditemukan' : 'Belum ada cucian aktif'}
              </h3>
              <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-zinc-400">
                {search
                  ? 'Coba kata kunci pelanggan lain.'
                  : 'Tambahkan pesanan cucian baru untuk memantau proses dan countdown pengambilan.'}
              </p>
              {!search && (
                <Button
                  type="button"
                  size="sm"
                  className="mt-5"
                  onClick={() => setActiveTab('new')}
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Buat Pesanan Baru</span>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <OrderCard key={order.id} order={order} now={now} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
