import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Skeleton } from '../components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import { useServiceStore } from '../store/useServiceStore';
import { formatRupiah } from '../utils/formatters';

export function ServicesSettingsPage() {
  const services = useServiceStore((s) => s.services);
  const isLoading = useServiceStore((s) => s.isLoading);
  const addService = useServiceStore((s) => s.addService);
  const editService = useServiceStore((s) => s.editService);
  const removeService = useServiceStore((s) => s.removeService);

  const [formOpen, setFormOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreateModal = () => {
    setEditingService(null);
    setServiceName('');
    setServicePrice('');
    setFormOpen(true);
  };

  const openEditModal = (service) => {
    setEditingService(service);
    setServiceName(service.name);
    setServicePrice(String(service.price));
    setFormOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedName = serviceName.trim();
    const numericPrice = parseInt(servicePrice, 10);

    if (!trimmedName) {
      toast.error('Nama layanan wajib diisi');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error('Harga layanan tidak valid');
      return;
    }

    setSaving(true);
    try {
      if (editingService) {
        await editService(editingService.id, {
          name: trimmedName,
          price: numericPrice,
        });
        toast.success(`Layanan "${trimmedName}" berhasil diperbarui`);
      } else {
        await addService({
          name: trimmedName,
          price: numericPrice,
        });
        toast.success(`Layanan "${trimmedName}" berhasil ditambahkan`);
      }
      setFormOpen(false);
    } catch (err) {
      console.error('[ServicesSettingsPage] Gagal menyimpan layanan:', err);
      toast.error('Gagal menyimpan data layanan');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeService(deleteTarget.id);
      toast.success(`Layanan "${deleteTarget.name}" dihapus`);
      setDeleteTarget(null);
    } catch {
      toast.error('Gagal menghapus layanan');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Pengaturan Layanan */}
      <Card>
        <CardContent className="flex items-center justify-between gap-3 p-5">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                Pengaturan Harga
              </h2>
              <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700 tabular-nums dark:bg-sky-500/15 dark:text-sky-300">
                {services.length} Layanan
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Kelola daftar paket & tarif layanan laundry Anda.
            </p>
          </div>

          <Button type="button" size="sm" onClick={openCreateModal} className="shrink-0">
            <Plus className="h-4 w-4" />
            <span>Tambah</span>
          </Button>
        </CardContent>
      </Card>

      {/* Daftar Master Data Layanan */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-2xl" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Skeleton className="h-9 w-9 rounded-xl" />
                  <Skeleton className="h-9 w-9 rounded-xl" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : services.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500">
              <Tag className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800 dark:text-zinc-100">
              Belum ada kategori layanan
            </h3>
            <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-zinc-400">
              Tambahkan paket layanan standar agar muncul sebagai pilihan cepat di form pesanan.
            </p>
            <Button type="button" size="sm" className="mt-5" onClick={openCreateModal}>
              <Plus className="h-4 w-4" />
              <span>Tambah Layanan Pertama</span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout">
            {services.map((service) => (
              <motion.div
                key={service.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.18 }}
              >
                <Card>
                  <CardContent className="flex items-center justify-between gap-3 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
                        <Sparkles className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-zinc-50">
                          {service.name}
                        </h3>
                        <p className="text-xs font-bold text-sky-600 tabular-nums dark:text-sky-400">
                          {formatRupiah(service.price)}
                          <span className="font-normal text-slate-400 dark:text-zinc-500">
                            {' '}
                            / kg
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Ubah ${service.name}`}
                        onClick={() => openEditModal(service)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        aria-label={`Hapus ${service.name}`}
                        onClick={() => setDeleteTarget(service)}
                        className="text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Modal Tambah / Edit Layanan */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingService ? 'Ubah Layanan' : 'Tambah Layanan Baru'}
            </DialogTitle>
            <DialogDescription>
              Perubahan harga akan langsung tersedia di form pesanan baru.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="service_name_input">Nama Layanan</Label>
              <Input
                id="service_name_input"
                type="text"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                placeholder="Contoh: Cuci Boneka / Setrika Saja"
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="service_price_input">Harga per Kg (Rp)</Label>
              <Input
                id="service_price_input"
                type="number"
                inputMode="numeric"
                min="0"
                step="500"
                value={servicePrice}
                onChange={(e) => setServicePrice(e.target.value)}
                placeholder="6000"
                className="font-semibold tabular-nums"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? 'Menyimpan...' : editingService ? 'Simpan Perubahan' : 'Tambah Layanan'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Konfirmasi Hapus */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hapus Layanan?</DialogTitle>
            <DialogDescription>
              Layanan <strong>{deleteTarget?.name}</strong> (
              {deleteTarget ? formatRupiah(deleteTarget.price) : ''}) akan dihapus dari daftar
              master layanan. Pesanan yang sudah tercatat tetap aman.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" size="sm" onClick={() => setDeleteTarget(null)}>
              Batal
            </Button>
            <Button variant="destructive" size="sm" onClick={handleConfirmDelete}>
              Hapus
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
