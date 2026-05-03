export type ProductType = 'E-Course' | 'E-Book' | 'Webinar';
export type Status = 'Disetujui' | 'Perlu ditinjau' | 'Ditolak';

export type SubLesson = {
  title: string;
  url: string;
  duration: string; // "08:33" atau "HH:MM:SS"
};

/** util id kecil */
export function cryptoRandomId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    // @ts-ignore
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 10);
}

/** parse durasi "MM:SS" atau "HH:MM:SS" ke detik */
export function parseDurationToSeconds(dur: string): number {
  if (!dur) return 0;

  // coba parse langsung ke angka
  const minutes = parseInt(dur, 10);

  if (isNaN(minutes)) return 0;

  // konversi menit → detik
  return minutes * 60;
}
