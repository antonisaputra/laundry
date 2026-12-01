import { create } from 'zustand';
import {
  getServices,
  createService,
  updateService,
  deleteService,
} from '../services/db';

export const useServiceStore = create((set) => ({
  services: [],
  isLoading: true,
  error: null,

  initServices: async () => {
    set({ isLoading: true, error: null });
    try {
      const rows = await getServices();
      set({ services: rows, isLoading: false });
    } catch (err) {
      console.error('[useServiceStore] Gagal memuat master layanan:', err);
      set({
        error: 'Gagal memuat data layanan dari database lokal.',
        isLoading: false,
      });
    }
  },

  addService: async ({ name, price }) => {
    const created = await createService({ name, price });
    set((state) => ({
      services: [...state.services, created],
    }));
    return created;
  },

  editService: async (id, { name, price }) => {
    const updated = await updateService(id, { name, price });
    set((state) => ({
      services: state.services.map((item) =>
        item.id === id ? { ...item, ...updated } : item
      ),
    }));
    return updated;
  },

  removeService: async (id) => {
    await deleteService(id);
    set((state) => ({
      services: state.services.filter((item) => item.id !== id),
    }));
  },
}));
