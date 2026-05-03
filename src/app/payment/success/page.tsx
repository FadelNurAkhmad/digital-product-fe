"use client";

import Link from "next/link";

export default function PaymentSuccess() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-gray-100 text-slate-900 flex items-center justify-center p-6">
      <main className="w-full max-w-2xl">
        <div className="rounded-2xl bg-white shadow-md border p-8 text-center">
          {/* Simple friendly illustration */}
          <div className="mx-auto w-28 h-28 flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-100 mb-6 motion-safe:animate-pulse">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M20 6L9 17l-5-5" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <h1 className="text-3xl font-extrabold mb-2">Pembayaran Berhasil 🎉</h1>
          <p className="text-slate-600 mb-6">
            Terima kasih — pembayaran Anda telah diterima. Kami akan mengirimkan bukti transaksi melalui email.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/">
              <p className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-emerald-600 text-white shadow-sm hover:scale-[1.02] transform transition motion-reduce:transform-none focus:outline-none focus:ring-4 focus:ring-emerald-200">
                ← Kembali ke Beranda
              </p>
            </Link>

            <Link href="/my-learning#transactions">
              <p className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition focus:outline-none focus:ring-2 focus:ring-slate-200">
                Lihat Pesanan
              </p>
            </Link>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Butuh bantuan? <Link href="/contact"><span className="underline">Hubungi tim support</span></Link>.
          </p>
        </div>

        <footer className="mt-6 text-center text-xs text-slate-400">
          <p>Halaman ringkas untuk konfirmasi — pastikan backend Anda memverifikasi pembayaran.</p>
        </footer>
      </main>
    </div>
  );
}
