import * as moment from "moment-timezone";

export function convertStatusNumberToString(status: number): string {
  switch (status) {
    case 100:
      return "Perlu ditinjau";
    case 200:
      return "Disetujui";
    case 300:
      return "Ditolak";
  }
  return "Tidak diketahui";
}

export function indonesianDateFormat(
  dateString: string,
  format: 'date' | 'datetime' | 'time' = 'date'
): string {
  const date = new Date(dateString);

  const namaBulan = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember"
  ];

  const m = moment.utc(date).tz("Asia/Jakarta");
  const day = m.date();
  const month = namaBulan[m.month()];
  const year = m.year();

  const hours = m.hour().toString().padStart(2, "0");
  const minutes = m.minute().toString().padStart(2, "0");

  switch (format) {
    case "datetime":
      return `${day} ${month} ${year} ${hours}:${minutes}`;
    case "time":
      return `${hours}:${minutes}`;
    default:
      return `${day} ${month} ${year}`;
  }
}

export function capitalizeFirstWord(text: string): string {
  if (!text) return text;
  const trimmed = text.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function convertPaymentType(type: string): string {
  switch (type) {
    case "bank_transfer":
      return "Virtual Account";
    case "credit_card":
      return "Kartu Kredit";
    case "qris":
      return "ShopeePay";
    case "cstore":
      return "Alfamart/Indomaret";
    default:
      return "Metode tidak diketahui";
  }
}

export function convertOrderStatusToLabel(status: number): string {
  switch (status) {
    case 100:
      return "Pending";
    case 200:
      return "Selesai";
    case 300:
      return "Gagal";
    default:
      return "Tidak diketahui";
  }
}

export function formatNumberWithDots(value: number) {
  return new Intl.NumberFormat('id-ID').format(value);
}

export function truncateText(text: string, limit = 50, fallback = "Tidak ada deskripsi"): string {
  if (!text) return fallback;
  return text.length > limit ? text.substring(0, limit) + "..." : text;
}


