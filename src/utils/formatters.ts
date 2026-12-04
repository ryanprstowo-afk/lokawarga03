export function formatRupiah(amount: number): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
  return formatted.replace('Rp', 'Rp ');
}

export function formatTanggalIndo(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatTanggalPanjang(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function maskNumber(value: string, visibleEnd = 4): string {
  if (value.length <= visibleEnd + 4) return value;
  const start = value.slice(0, 4);
  const end = value.slice(-visibleEnd);
  return `${start}••••••••${end}`;
}

export function formatMonthYearCode(dateStr: string): string {
  const monthsRoman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'XII/2026';
  const m = monthsRoman[date.getMonth()] ?? 'XII';
  return `${m}/${date.getFullYear()}`;
}
