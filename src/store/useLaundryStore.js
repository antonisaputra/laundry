import { create } from 'zustand';
import {
  initDatabase,
  getOrders,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  getStorageEngine,
} from '../services/db';
import { NAV_TABS, ORDER_STATUS, DEFAULT_SERVICE_PACKAGE } from '../constants/laundry';

const TAB_INDEX = NAV_TABS.reduce((acc, tab, idx) => {
  acc[tab.id] = idx;
  return acc;
}, {});

export const useLaundryStore = create((set, get) => ({
  orders: [],
  isLoading: true,
  error: null,
  storageEngine: getStorageEngine(),
  activeTab: 'dashboard',
  tabDirection: 1,
  selectedService: DEFAULT_SERVICE_PACKAGE,

  setSelectedService: (servicePackage) => {
    set({ selectedService: servicePackage });
  },

  resetSelectedService: () => {
    set({ selectedService: DEFAULT_SERVICE_PACKAGE });
  },

  setActiveTab: (nextTab) => {
    const currentTab = get().activeTab;
    if (nextTab === currentTab) return;
    const direction = (TAB_INDEX[nextTab] ?? 0) >= (TAB_INDEX[currentTab] ?? 0) ? 1 : -1;
    set({ activeTab: nextTab, tabDirection: direction });
  },

  initOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      const engine = await initDatabase();
      const rows = await getOrders();
      set({ orders: rows, storageEngine: engine, isLoading: false });
    } catch (err) {
      console.error('[useLaundryStore] Gagal memuat data:', err);
      set({
        error: 'Gagal memuat data pesanan dari database lokal.',
        isLoading: false,
      });
    }
  },

  addOrder: async (payload) => {
    const created = await createOrder(payload);
    set((state) => ({
      orders: [created, ...state.orders],
    }));
    return created;
  },

  setOrderStatus: async (id, nextStatus) => {
    await updateOrderStatus(id, nextStatus);
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === id ? { ...order, status: nextStatus } : order
      ),
    }));
  },

  toggleOrderComplete: async (id) => {
    const target = get().orders.find((o) => o.id === id);
    if (!target) return null;
    const nextStatus =
      target.status === ORDER_STATUS.COMPLETED
        ? ORDER_STATUS.PENDING
        : ORDER_STATUS.COMPLETED;
    await get().setOrderStatus(id, nextStatus);
    return nextStatus;
  },

  removeOrder: async (id) => {
    await deleteOrder(id);
    set((state) => ({
      orders: state.orders.filter((order) => order.id !== id),
    }));
  },
}));
