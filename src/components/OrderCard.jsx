import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Calendar,
  Scale,
  Sparkles,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { ORDER_STATUS } from '../constants/laundry';
import { formatRupiah, formatWeight, formatPickupDateTime } from '../utils/formatters';
import { getPickupCountdown } from '../utils/countdown';
import { useLaundryStore } from '../store/useLaundryStore';

export function OrderCard({ order, now }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const toggleOrderComplete = useLaundryStore((s) => s.toggleOrderComplete);
  const removeOrder = useLaundryStore((s) => s.removeOrder);

  const isCompleted = order.status === ORDER_STATUS.COMPLETED;
  const countdown = getPickupCountdown(order.pickup_date, now, order.status);

  const countdownVariant =
    countdown.urgency === 'completed'
      ? 'completed'
      : countdown.urgency === 'overdue'
        ? 'overdue'
        : countdown.urgency === 'urgent'
          ? 'urgent'
          : 'default';

  const handleToggleStatus = async () => {
    try {
      const nextStatus = await toggleOrderComplete(order.id);
      if (nextStatus === ORDER_STATUS.COMPLETED) {
        toast.success(`Pesanan ${order.customer_name} ditandai selesai`);
      } else {
        toast.success(`Pesanan ${order.customer_name} diproses ulang`);
      }
    } catch {
      toast.error('Gagal memperbarui status pesanan');
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await removeOrder(order.id);
      setDeleteOpen(false);
      toast.success(`Pesanan ${order.customer_name} dihapus`);
    } catch {
      toast.error('Gagal menghapus pesanan');
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.2 }}
    >
      <Card>
        <CardContent className="p-5">
          {/* Header Kartu */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-400 tabular-nums dark:text-zinc-500">
                  #{String(order.id).padStart(3, '0')}
                </span>
                <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-50">
                  {order.customer_name}
                </h3>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge variant={isCompleted ? 'completed' : 'pending'}>
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {isCompleted ? 'Selesai' : 'Diproses'}
                </Badge>

                <Badge variant="info">
                  <Sparkles className="h-3 w-3" />
                  {order.service_type || 'Cuci'}
                </Badge>

                <Badge variant={countdownVariant} className="tabular-nums">
                  <Clock className="h-3 w-3" />
                  {countdown.text}
                </Badge>
              </div>
            </div>

            <div className="text-right">
              <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                Total
              </span>
              <span className="text-base font-bold text-slate-900 tabular-nums dark:text-zinc-50">
                {formatRupiah(order.total_price)}
              </span>
            </div>
          </div>

          {/* Info Berat & Jadwal */}
          <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100/75 px-3.5 py-2.5 text-xs dark:bg-zinc-950">
            <div className="flex items-center gap-2 text-slate-600 dark:text-zinc-300">
              <Scale className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
              <span className="truncate tabular-nums">
                <strong className="font-semibold text-slate-800 dark:text-zinc-100">
                  {formatWeight(order.weight)}
                </strong>{' '}
                × {formatRupiah(order.price_per_kg)}
              </span>
            </div>
            <div className="flex items-center justify-end gap-1.5 text-slate-600 dark:text-zinc-300">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-zinc-500" />
              <span className="truncate">{formatPickupDateTime(order.pickup_date)}</span>
            </div>
          </div>

          {/* Aksi */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <Button
              type="button"
              size="sm"
              variant={isCompleted ? 'secondary' : 'success'}
              onClick={handleToggleStatus}
              className="flex-1"
            >
              {isCompleted ? (
                <>
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Proses Ulang</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Tandai Selesai</span>
                </>
              )}
            </Button>

            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`Hapus pesanan ${order.customer_name}`}
                  className="text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Hapus Pesanan?</DialogTitle>
                  <DialogDescription>
                    Pesanan atas nama <strong>{order.customer_name}</strong> ({formatRupiah(order.total_price)}) akan dihapus permanen dari penyimpanan offline.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="secondary" size="sm" onClick={() => setDeleteOpen(false)}>
                    Batal
                  </Button>
                  <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
                    Hapus
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
