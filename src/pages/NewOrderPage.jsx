import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Save, User, CalendarClock, Tag, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Button } from '../components/ui/button';
import { ServicePackageSelector } from '../components/ServicePackageSelector';
import { ReceiptSummary } from '../components/ReceiptSummary';
import { CUSTOM_SERVICE_ID, ORDER_STATUS } from '../constants/laundry';
import { getDefaultPickupInputValue } from '../utils/formatters';
import { useLaundryStore } from '../store/useLaundryStore';
import { useServiceStore } from '../store/useServiceStore';

const QUICK_WEIGHTS = [1, 2, 3, 5];

export function NewOrderPage() {
  const addOrder = useLaundryStore((s) => s.addOrder);
  const setActiveTab = useLaundryStore((s) => s.setActiveTab);

  const services = useServiceStore((s) => s.services);
  const servicesLoading = useServiceStore((s) => s.isLoading);

  const [customerName, setCustomerName] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [customServiceName, setCustomServiceName] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [weight, setWeight] = useState(2);
  const [pickupDate, setPickupDate] = useState(() => getDefaultPickupInputValue(24));
  const [submitting, setSubmitting] = useState(false);

  // Sinkronisasi pilihan layanan awal / saat daftar layanan berubah
  useEffect(() => {
    if (servicesLoading) return;
    if (selectedServiceId === CUSTOM_SERVICE_ID) return;

    const exists = services.some((s) => s.id === selectedServiceId);
    if (!exists) {
      setSelectedServiceId(services[0]?.id ?? CUSTOM_SERVICE_ID);
    }
  }, [services, servicesLoading, selectedServiceId]);

  const isCustomMode = selectedServiceId === CUSTOM_SERVICE_ID;

  const selectedService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) || null,
    [services, selectedServiceId]
  );

  const activeServiceName = useMemo(() => {
    if (isCustomMode) {
      return customServiceName.trim() || 'Layanan Kustom';
    }
    return selectedService?.name || 'Cuci';
  }, [isCustomMode, customServiceName, selectedService]);

  const activePrice = useMemo(() => {
    if (isCustomMode) {
      const parsed = parseFloat(customPrice);
      return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
    }
    return selectedService?.price ?? 0;
  }, [isCustomMode, customPrice, selectedService]);

  const numericWeight = useMemo(() => {
    const parsed = parseFloat(weight);
    return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }, [weight]);

  // Kalkulasi real-time: Berat * Harga Terpilih atau Harga Custom
  const totalPrice = useMemo(
    () => Math.round(numericWeight * activePrice),
    [numericWeight, activePrice]
  );

  const adjustWeight = (delta) => {
    setWeight((prev) => {
      const current = parseFloat(prev) || 0;
      return Math.max(0.5, Math.round((current + delta) * 10) / 10);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!customerName.trim()) {
      toast.error('Nama pelanggan wajib diisi');
      return;
    }

    if (isCustomMode) {
      if (!customServiceName.trim()) {
        toast.error('Nama layanan kustom wajib diisi');
        return;
      }
      const parsedCustomPrice = parseFloat(customPrice);
      if (Number.isNaN(parsedCustomPrice) || parsedCustomPrice < 0) {
        toast.error('Harga custom tidak valid');
        return;
      }
    } else if (!selectedService) {
      toast.error('Pilih paket layanan terlebih dahulu');
      return;
    }

    if (numericWeight <= 0) {
      toast.error('Berat/jumlah cucian harus lebih dari 0');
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
        service_type: activeServiceName,
        weight: numericWeight,
        price_per_kg: activePrice,
        total_price: totalPrice,
        pickup_date: new Date(pickupDate).toISOString(),
        status: ORDER_STATUS.PENDING,
      });

      toast.success(
        `Pesanan ${customerName.trim()} (${activeServiceName}) berhasil disimpan`
      );
      setCustomerName('');
      setCustomServiceName('');
      setCustomPrice('');
      setSelectedServiceId(services[0]?.id ?? CUSTOM_SERVICE_ID);
      setWeight(2);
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
            Pilih paket dari master layanan atau buat tarif kustom.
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

          {/* Paket Layanan Dinamis dari SQLite + Layanan Kustom */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label>Paket Layanan</Label>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="text-[11px] font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                Atur Tarif
              </button>
            </div>

            <ServicePackageSelector
              services={services}
              selectedId={selectedServiceId}
              onSelect={setSelectedServiceId}
              isLoading={servicesLoading}
            />

            {/* Animasi Input Tambahan saat Layanan Kustom Dipilih */}
            <AnimatePresence initial={false}>
              {isCustomMode && (
                <motion.div
                  key="custom-service-fields"
                  initial={{ opacity: 0, height: 0, y: -6 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="mt-2 space-y-3 rounded-2xl border border-sky-200/80 bg-sky-50/60 p-4 dark:border-sky-500/25 dark:bg-sky-500/10">
                    <div className="space-y-1.5">
                      <Label htmlFor="custom_service_name">Nama Layanan</Label>
                      <div className="relative">
                        <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
                        <Input
                          id="custom_service_name"
                          type="text"
                          value={customServiceName}
                          onChange={(e) => setCustomServiceName(e.target.value)}
                          placeholder="Contoh: Cuci Karpet / Sepatu"
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="custom_service_price">Harga Custom (Rp)</Label>
                      <div className="relative">
                        <Tag className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-500" />
                        <Input
                          id="custom_service_price"
                          type="number"
                          inputMode="numeric"
                          min="0"
                          step="500"
                          value={customPrice}
                          onChange={(e) => setCustomPrice(e.target.value)}
                          placeholder="15000"
                          className="pl-10 font-semibold tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Berat/Jumlah dengan Tombol + dan - Ramah Sentuhan */}
          <div className="space-y-2">
            <Label htmlFor="weight_input">Berat / Jumlah Cucian (kg)</Label>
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

      {/* Live Struk Real-time */}
      <ReceiptSummary
        customerName={customerName}
        serviceType={activeServiceName}
        weight={numericWeight}
        pricePerKg={activePrice}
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
