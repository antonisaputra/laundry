export const SERVICE_PACKAGES = [
  {
    id: 'cuci',
    name: 'Cuci',
    price: 4000,
    subtitle: 'Cuci bersih & lipat rapi',
    icon: 'droplets',
  },
  {
    id: 'cuci-setrika',
    name: 'Cuci + Setrika',
    price: 6000,
    subtitle: 'Cuci wangi & setrika uap',
    icon: 'shirt',
  },
  {
    id: 'cuci-selimut',
    name: 'Cuci Selimut',
    price: 10000,
    subtitle: 'Selimut, bedcover & tebal',
    icon: 'bed',
  },
  {
    id: 'cuci-cepat',
    name: 'Cuci Cepat',
    price: 10000,
    subtitle: 'Prioritas express selesai',
    icon: 'zap',
  },
];

export const DEFAULT_SERVICE_PACKAGE = SERVICE_PACKAGES[1]; // Cuci + Setrika (Rp 6.000)

export const ORDER_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
};

export const NAV_TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'new', label: 'Pesanan Baru' },
  { id: 'history', label: 'Riwayat' },
];
