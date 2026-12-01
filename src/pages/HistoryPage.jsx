import { useState, useMemo } from 'react';
import { CheckCircle2, Search, X, Archive } from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { OrderCard } from '../components/OrderCard';
import { OrderSkeletonList } from '../components/OrderSkeletonList';
import { useLaundryStore } from '../store/useLaundryStore';
import { ORDER_STATUS } from '../constants/laundry';
import { formatRupiah } from '../utils/formatters';

export function HistoryPage() {
  const orders = useLaundryStore((s) => s.orders);
  const isLoading = useLaundryStore((s) => s.isLoading);
  const [search, setSearch] = useState('');

  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === ORDER_STATUS.COMPLETED),
    [orders]
  );

  const completedRevenue = useMemo(
    () => completedOrders.reduce((sum, o) => sum + (Number(o.total_price) || 0), 0),
    [completedOrders]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return completedOrders;
    return completedOrders.filter(
      (o) =>
        o.customer_name.toLowerCase().includes(q) ||
        (o.service_type || '').toLowerCase().includes(q) ||
        String(o.id).includes(q)
    );
  }, [completedOrders, search]);

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="flex items-center justify-between p-5">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">
              Total Pemasukan Selesai
            </span>
            <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {isLoading ? '—' : formatRupiah(completedRevenue)}
            </p>
            <span className="text-[11px] text-slate-500 dark:text-zinc-400">
              {completedOrders.length} transaksi selesai
            </span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
        <Input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari riwayat pelanggan..."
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

      {isLoading ? (
        <OrderSkeletonList count={2} />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
              <Archive className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-zinc-100">
              {search ? 'Riwayat tidak ditemukan' : 'Belum ada riwayat selesai'}
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-zinc-400">
              {search
                ? 'Coba kata kunci nama pelanggan lain.'
                : 'Pesanan yang telah Anda tandai selesai akan tercatat rapi di sini.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <OrderCard key={order.id} order={order} now={Date.now()} />
          ))}
        </div>
      )}
    </div>
  );
}
