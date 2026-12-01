import { motion } from 'framer-motion';
import {
  Droplets,
  Shirt,
  BedDouble,
  Zap,
  Sparkles,
  PenLine,
  Check,
} from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { CUSTOM_SERVICE_ID } from '../constants/laundry';
import { formatRupiah } from '../utils/formatters';

function resolveServiceIcon(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('selimut') || lower.includes('bed')) return BedDouble;
  if (lower.includes('cepat') || lower.includes('express') || lower.includes('kilat'))
    return Zap;
  if (lower.includes('setrika')) return Shirt;
  if (lower.includes('cuci')) return Droplets;
  return Sparkles;
}

export function ServicePackageSelector({ services, selectedId, onSelect, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((idx) => (
          <Skeleton key={idx} className="h-[104px] w-full rounded-2xl" />
        ))}
      </div>
    );
  }

  const isCustomSelected = selectedId === CUSTOM_SERVICE_ID;

  return (
    <div
      role="radiogroup"
      aria-label="Pilih Paket Layanan"
      className="grid grid-cols-2 gap-3"
    >
      {services.map((service) => {
        const isSelected = selectedId === service.id;
        const Icon = resolveServiceIcon(service.name);

        return (
          <motion.button
            key={service.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            whileTap={{ scale: 0.96 }}
            animate={{ scale: isSelected ? 1 : 0.99 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => onSelect(service.id)}
            className={`relative flex min-h-[104px] flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isSelected
                ? 'border-sky-500 bg-sky-50/90 shadow-sm shadow-sky-500/15 dark:border-sky-400 dark:bg-sky-500/15'
                : 'border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-slate-50/80 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700'
            }`}
          >
            <div className="flex w-full items-start justify-between gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors ${
                  isSelected
                    ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-zinc-950'
                    : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>

              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-zinc-950'
                    : 'border-slate-300 bg-transparent dark:border-zinc-700'
                }`}
              >
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  >
                    <Check className="h-3 w-3 stroke-[3]" />
                  </motion.span>
                )}
              </span>
            </div>

            <div className="mt-2.5">
              <p
                className={`line-clamp-1 text-xs font-bold leading-snug ${
                  isSelected
                    ? 'text-sky-900 dark:text-sky-100'
                    : 'text-slate-800 dark:text-zinc-100'
                }`}
              >
                {service.name}
              </p>
              <p
                className={`mt-1 text-sm font-bold tabular-nums ${
                  isSelected
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-slate-900 dark:text-zinc-200'
                }`}
              >
                {formatRupiah(service.price)}
                <span className="text-[10px] font-medium opacity-75">/kg</span>
              </p>
            </div>
          </motion.button>
        );
      })}

      {/* Card Ekstra: Layanan Kustom / Lainnya */}
      <motion.button
        type="button"
        role="radio"
        aria-checked={isCustomSelected}
        whileTap={{ scale: 0.96 }}
        animate={{ scale: isCustomSelected ? 1 : 0.99 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        onClick={() => onSelect(CUSTOM_SERVICE_ID)}
        className={`relative col-span-2 flex min-h-[82px] items-center justify-between gap-3 rounded-2xl border-2 border-dashed p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
          isCustomSelected
            ? 'border-solid border-sky-500 bg-sky-50/90 shadow-sm shadow-sky-500/15 dark:border-sky-400 dark:bg-sky-500/15'
            : 'border-slate-300 bg-slate-50/60 hover:border-slate-400 hover:bg-slate-100/70 dark:border-zinc-700 dark:bg-zinc-950/60 dark:hover:border-zinc-600'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
              isCustomSelected
                ? 'bg-sky-600 text-white dark:bg-sky-400 dark:text-zinc-950'
                : 'bg-slate-200/70 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
          >
            <PenLine className="h-4 w-4" />
          </div>
          <div>
            <p
              className={`text-xs font-bold ${
                isCustomSelected
                  ? 'text-sky-900 dark:text-sky-100'
                  : 'text-slate-800 dark:text-zinc-100'
              }`}
            >
              Layanan Kustom / Lainnya
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-zinc-400">
              Masukkan nama layanan & tarif khusus secara manual
            </p>
          </div>
        </div>

        <span
          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
            isCustomSelected
              ? 'border-sky-600 bg-sky-600 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-zinc-950'
              : 'border-slate-300 bg-transparent dark:border-zinc-700'
          }`}
        >
          {isCustomSelected && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              <Check className="h-3 w-3 stroke-[3]" />
            </motion.span>
          )}
        </span>
      </motion.button>
    </div>
  );
}
