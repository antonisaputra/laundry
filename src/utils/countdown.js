/**
 * Hitung sisa waktu menuju jadwal pengambilan (pickup_date).
 * Mengembalikan label yang mudah dibaca dan level urgensi untuk styling badge.
 */
export function getPickupCountdown(pickupDateStr, nowMs, status) {
  if (status === 'completed') {
    return {
      text: 'Sudah diambil',
      urgency: 'completed',
      isOverdue: false,
    };
  }

  const targetMs = new Date(pickupDateStr).getTime();
  if (Number.isNaN(targetMs)) {
    return {
      text: 'Jadwal tidak valid',
      urgency: 'normal',
      isOverdue: false,
    };
  }

  const diffMs = targetMs - nowMs;
  const isOverdue = diffMs <= 0;
  const absSeconds = Math.floor(Math.abs(diffMs) / 1000);

  const days = Math.floor(absSeconds / 86400);
  const hours = Math.floor((absSeconds % 86400) / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;

  const parts = [];
  if (days > 0) parts.push(`${days}h`);
  if (hours > 0 || days > 0) parts.push(`${hours}j`);
  parts.push(`${minutes}m`);
  if (days === 0) parts.push(`${String(seconds).padStart(2, '0')}d`);

  const durationText = parts.join(' ');

  if (isOverdue) {
    return {
      text: `Terlambat ${durationText}`,
      urgency: 'overdue',
      isOverdue: true,
    };
  }

  const isUrgent = diffMs <= 2 * 60 * 60 * 1000; // <= 2 jam
  return {
    text: `${durationText} lagi`,
    urgency: isUrgent ? 'urgent' : 'normal',
    isOverdue: false,
  };
}
