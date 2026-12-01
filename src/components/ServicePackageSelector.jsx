import { motion } from 'framer-motion';
import { Droplets, Shirt, BedDouble, Zap, Check } from 'lucide-react';
import { SERVICE_PACKAGES } from '../constants/laundry';
import { formatRupiah } from '../utils/formatters';

const ICON_MAP = {
  droplets: Droplets,
  shirt: Shirt,
  bed: BedDouble,
  zap: Zap,
};

export function ServicePackageSelector({ selectedPackage, onSelect }) {
  return (
    <div
      role="radiogroup"
      aria-label="Pilih Paket Layanan"
      className="grid grid-cols-2 gap-3"
    >
      {SERVICE_PACKAGES.map((pkg) => {
        const isSelected = selectedPackage?.id === pkg.id;
        const Icon = ICON_MAP[pkg.icon] || Droplets;

        return (
          <motion.button
            key={pkg.id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            whileTap={{ scale: 0.96 }}
            animate={{
              scale: isSelected ? 1 : 0.99,
            }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={() => onSelect(pkg)}
            className={`relative flex min-h-[112px] flex-col justify-between rounded-2xl border-2 p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
              isSelected
                ? 'border-sky-500 bg-sky-50/90 shadow-sm shadow-sky-500/15 dark:border-sky-400 dark:bg-sky-500/15'
                : 'border-slate-200/80 bg-white/80 hover:border-slate-300 hover:bg-slate-50/80 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700'
            }`}
          >
            {/* Baris Atas: Ikon + Radio Check Indicator */}
            <div className="flex w-full items-start justify-between gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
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

            {/* Info Nama Paket & Harga */}
            <div className="mt-3">
              <p
                className={`text-xs font-bold leading-snug ${
                  isSelected
                    ? 'text-sky-900 dark:text-sky-100'
                    : 'text-slate-800 dark:text-zinc-100'
                }`}
              >
                {pkg.name}
              </p>
              <p className="mt-0.5 line-clamp-1 text-[10px] text-slate-500 dark:text-zinc-400">
                {pkg.subtitle}
              </p>
              <p
                className={`mt-1.5 text-sm font-bold tabular-nums ${
                  isSelected
                    ? 'text-sky-700 dark:text-sky-300'
                    : 'text-slate-900 dark:text-zinc-200'
                }`}
              >
                {formatRupiah(pkg.price)}
                <span className="text-[10px] font-medium opacity-75">/kg</span>
              </p>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
