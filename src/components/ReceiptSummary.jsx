import { Receipt } from 'lucide-react';
import { Card, CardContent } from './ui/card';
import { formatRupiah, formatWeight, formatPickupDateTime } from '../utils/formatters';

export function ReceiptSummary({ customerName, weight, pricePerKg, pickupDate, totalPrice }) {
  return (
    <Card className="overflow-hidden border-sky-200/80 bg-gradient-to-br from-sky-50/90 to-white dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950">
      <CardContent className="p-5">
        <div className="flex items-center justify-between border-b border-dashed border-sky-200 pb-3 dark:border-zinc-800">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-700 dark:text-sky-400">
            <Receipt className="h-4 w-4" />
            <span>Struk Ringkasan</span>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
            Real-time
          </span>
        </div>

        <dl className="mt-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-zinc-400">Pelanggan</dt>
            <dd className="truncate font-semibold text-slate-800 dark:text-zinc-100">
              {customerName.trim() || '—'}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-zinc-400">Rincian Tarif</dt>
            <dd className="font-medium text-slate-700 tabular-nums dark:text-zinc-200">
              {formatWeight(weight)} × {formatRupiah(pricePerKg)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-slate-500 dark:text-zinc-400">Estimasi Ambil</dt>
            <dd className="font-medium text-slate-700 dark:text-zinc-200">
              {pickupDate ? formatPickupDateTime(pickupDate) : '—'}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-sky-200 pt-3.5 dark:border-zinc-800">
          <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300">
            Total Harga
          </span>
          <span className="text-2xl font-bold tracking-tight text-sky-700 tabular-nums dark:text-sky-400">
            {formatRupiah(totalPrice)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
