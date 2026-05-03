export const fmtIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export const fmtTime = (s: number) =>
  `${Math.floor(s / 3600)}j ${Math.floor((s % 3600) / 60)}m`;

export const addBusinessDays = (start: Date, days: number) => {
  const date = new Date(start);
  let added = 0;
  while (added < days) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay(); // 0 Minggu, 6 Sabtu
    if (day !== 0 && day !== 6) added++;
  }
  return date;
}

export const formatDateID = (date: Date) => {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: '2-digit',
    month: 'long',
  }).format(date);
}

export const secondFormatDateID = (date: Date) => {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
  }).format(date);
}
