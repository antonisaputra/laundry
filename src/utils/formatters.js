/**
 * Format angka menjadi mata uang Rupiah (IDR).
 */
export function formatRupiah(amount) {
  const numeric = Number(amount) || 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numeric);
}

/**
 * Format berat cucian (kg) dengan desimal ringkas.
 */
export function formatWeight(weight) {
  const numeric = Number(weight) || 0;
  return `${Number.isInteger(numeric) ? numeric : numeric.toFixed(1)} kg`;
}

/**
 * Format ISO / datetime-local string ke tampilan lokal Indonesia.
 */
export function formatPickupDateTime(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

/**
 * Menghasilkan nilai default input datetime-local (+24 jam dari sekarang).
 */
export function getDefaultPickupInputValue(hoursAhead = 24) {
  const date = new Date(Date.now() + hoursAhead * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
