import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Save, User, Tag, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { ReceiptSummary } from '../components/ReceiptSummary';
import { DEFAULT_PRICE_PER_KG, PRICE_PRESETS, ORDER_STATUS } from '../constants/laundry';
import { getDefaultPickupInputValue } from '../utils/formatters';
import { useLaundryStore } from '../store/useLaundryStore';

const QUICK_WEIGHTS = [1, 2, 3, 5];

export function NewOrderPage() {
  const addOrder = useLaundryStore((s) => s.addOrder);
  const setActiveTab = useLaundryStore((s) => s.setActiveTab);

  const [customerName, setCustomerName] = useState('');
  const [weight, setWeight] = useState(2);
  const [pricePerKg, setPricePerKg] = useState(String(DEFAULT_PRICE_PER_KG));
  const [pickupDate, setPickupDate] = useState(() => getDefaultPickupInputValue(24));
  const [submitting, setSubmitting] = useState(false);

  const numericWeight = useMemo(() => {
    const parsed = parseFloat(weight);
    return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [weight]);

  const numericPrice = useMemo(() => {
    const parsed = parseFloat(pricePerKg);
    return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [pricePerKg]);

  const totalPrice = useMemo(
    () => Math.round(numericWeight * numericPrice),
    [numericWeight, numericPrice]
  );

  const adjustWeight = (delta) => {
    setWeight((prev) => {
      const current = parseFloat(prev) || 0;
      const next = Math.max(0.5, Math.round((current + delta) * 10) / 10);
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerName.trim()) {
      toast.error('Nama pelanggan wajib diisi');
      return;
    }
    if (numericWeight <= 0) {
      toast.error('Berat cucian harus lebih dari 0 kg');
      return;
    }
    if (!pickupDate) {
      toast.error('Jadwal pengambilan wajib ditentukan');
      return;
    }

    setSubmitting(true);
    try {
      await addOrder({
        customer_name: customerName.trim(),
        weight: numericWeight,
        price_per_kg: numericPrice,
        total_price: totalPrice,
        pickup_date: new Date(pickupDate).toISOString(),
        status: ORDER_STATUS.PENDING,
      });

      toast.success(`Pesanan ${customerName.trim()} berhasil disimpan`);
      setCustomerName('');
      setWeight(2);
      setPricePerKg(String(DEFAULT_PRICE_PER_KG));
      setPickupDate(getDefaultPickupInputValue(24));
      setActiveTab('dashboard');
    } catch (err) {
      console.error('[NewOrderPage] Gagal menyimpan:', err);
      toast.error('Gagal menyimpan pesanan ke database');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Input Pesanan Baru</CardTitle>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Lengkapi data cucian untuk menghitung struk otomatis.
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          {/* Nama Pelanggan */}
          <div className="space-y-2">
            <Label htmlFor="customer_name">Nama Pelanggan</Label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <Input
                id="customer_name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Contoh: Siti Rahmawati"
                className="pl-10"
              />
            </div>
          </div>

          {/* Berat Cucian dengan Tombol + dan - Ramah Sentuhan */}
          <div className="space-y-2">
            <Label htmlFor="weight_input">Berat Cucian (kg)</Label>
            <div className="flex items-center gap-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => adjustWeight(-0.5)}
                aria-label="Kurangi berat 0.5 kg"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100/80 text-slate-700 transition hover:bg-slate-200 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                <Minus className="h-5 w-5" />
              </motion.button>

              <div className="relative flex-1">
                <Input
                  id="weight_input"
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="pr-10 text-center text-base font-bold tabular-nums"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 dark:text-zinc-500">
                  kg
                </span>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => adjustWeight(0.5)}
                aria-label="Tambah berat 0.5 kg"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm shadow-sky-600/25 transition hover:bg-sky-700 dark:bg-sky-500 dark:text-zinc-950"
              >
                <Plus className="h-5 w-5" />
              </motion.button>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {QUICK_WEIGHTS.map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWeight(w)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    Number(weight) === w
                      ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-zinc-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300'
                  }`}
                >
                  {w} kg
                </button>
              ))}
            </div>
          </div>

          {/* Harga per Kg */}
          <div className="space-y-2">
            <Label htmlFor="price_per_kg">Harga per Kg (Rp)</Label>
            <div className="relative">
              <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <Input
                id="price_per_kg"
                type="number"
                inputMode="numeric"
                step="500"
                min="0"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                className="pl-10 font-semibold tabular-nums"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {PRICE_PRESETS.map((preset) => {
                const isSelected = numericPrice === preset.price;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPricePerKg(String(preset.price))}
                    className={`rounded-xl px-3 py-1.5 text-[11px] font-medium transition ${
                      isSelected
                        ? 'bg-sky-600 text-white dark:bg-sky-500 dark:text-zinc-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300'
                    }`}
                  >
                    {preset.label} · {preset.price / 1000}rb
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile-Friendly Pickup Date Picker */}
          <div className="space-y-2">
            <Label htmlFor="pickup_date">Jadwal Pengambilan</Label>
            <div className="relative">
              <CalendarClock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
              <Input
                id="pickup_date"
                type="datetime-local"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              {[
                { label: '+6 Jam', hours: 6 },
                { label: 'Besok (+1H)', hours: 24 },
                { label: '+2 Hari', hours: 48 },
              ].map((opt) => (
                <button
                  key={opt.hours}
                  type="button"
                  onClick={() => setPickupDate(getDefaultPickupInputValue(opt.hours))}
                  className="rounded-xl bg-slate-100 py-2 text-[11px] font-medium text-slate-700 transition active:scale-95 hover:bg-slate-200 dark:bg-zinc-800 dark:text-zinc-300"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Struk Ringkasan Real-time */}
      <ReceiptSummary
        customerName={customerName}
        weight={numericWeight}
        pricePerKg={numericPrice}
        pickupDate={pickupDate}
        totalPrice={totalPrice}
      />

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        <Save className="h-4 w-4" />
        <span>{submitting ? 'Menyimpan ke SQLite...' : 'Simpan Pesanan'}</span>
      </Button>
    </form>
  );
}
