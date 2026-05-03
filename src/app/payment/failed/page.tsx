"use client";

import Link from "next/link";

export default function PaymentFailed() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 text-slate-900 flex items-center justify-center p-6">
      <main className="w-full max-w-2xl">
        <div className="rounded-2xl bg-white shadow-md border p-8 text-center">
          {/* Illustration */}
          <div className="mx-auto w-28 h-28 flex items-center justify-center rounded-full bg-rose-50 border border-rose-100 mb-6 motion-safe:animate-pulse">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="10" stroke="#DC2626" strokeWidth="2" fill="none" />
              <path d="M15 9L9 15M9 9l6 6" stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <h1 className="text-3xl font-extrabold mb-2 text-rose-700">Pembayaran Gagal ❌</h1>
          <p className="text-slate-600 mb-6">
            Maaf, transaksi Anda tidak dapat diproses. Silakan periksa kembali metode pembayaran atau coba beberapa saat lagi.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/">
              <p className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-rose-600 text-white shadow-sm hover:scale-[1.02] transform transition motion-reduce:transform-none focus:outline-none focus:ring-4 focus:ring-rose-200">
                ← Kembali ke Beranda
              </p>
            </Link>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Butuh bantuan?{" "}
            <Link href="/contact">
              <span className="underline">Hubungi tim support</span>
            </Link>.
          </p>
        </div>

        <footer className="mt-6 text-center text-xs text-slate-400">
          <p>Halaman ini muncul jika pembayaran tidak berhasil — mohon periksa status transaksi di dashboard Anda.</p>
        </footer>
      </main>
    </div>
  );
}
