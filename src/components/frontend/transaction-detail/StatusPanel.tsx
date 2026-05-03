"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  trx: {
    status: number;
    orderId: string;
    expiresAt?: string | null;
    type: string;
    date: string;
  };
};

const Pill = ({ className, children }: any) => (
  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${className}`}>{children}</span>
);

export default function StatusPanel({ trx }: Props) {
  const [left, setLeft] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const startCountdown = (iso?: string | null) => {
    if (!iso) return setLeft(null);
    const end = new Date(iso).getTime();
    const tick = () => {
      const d = Math.max(0, end - Date.now());
      const hh = String(Math.floor(d / 3600000)).padStart(2, "0");
      const mm = String(Math.floor(d / 60000) % 60).padStart(2, "0");
      const ss = String(Math.floor((d % 60000) / 1000)).padStart(2, "0");
      setLeft(`${hh}:${mm}:${ss}`);
      if (d <= 0 && timer.current) window.clearInterval(timer.current);
    };
    tick();
    timer.current = window.setInterval(tick, 1000);
  };

  useEffect(() => {
    if (trx.status === 100) startCountdown(trx.expiresAt);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [trx.status, trx.expiresAt]);

  const payIconCls =
    trx.status === 100
      ? "bg-amber/15 text-amber"
      : trx.status === 200
        ? "bg-success/15 text-success"
        : "bg-red-500/10 text-red-600 dark:text-red-400";

  const resultIconCls =
    trx.status === 200
      ? "bg-success/15 text-success"
      : trx.status === 100
        ? "bg-gray-200 dark:bg-white/10 text-gray-500"
        : "bg-red-500/10 text-red-600 dark:text-red-400";

  const paymentText =
    trx.status === 100
      ? <>Menunggu pembayaran <Pill className="bg-amber/15 text-amber">Pending</Pill></>
      : trx.status === 200
        ? <>Pembayaran terkonfirmasi <Pill className="bg-success/15 text-success">Sukses</Pill></>
        : <>Pembayaran dibatalkan <Pill className="bg-red-500/10 text-red-600 dark:text-red-400">Gagal</Pill></>;

  const note =
    trx.status === 100
      ? "Selesaikan pembayaran sebelum batas waktu agar order tidak kedaluwarsa."
      : trx.status === 200
        ? "Terima kasih! Nikmati konten yang telah Anda beli."
        : "Jika butuh bantuan, hubungi CS dengan menyertakan Order ID.";

  const CTA = useMemo(() => {
    if (trx.status === 100)
      return (
        <button
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm shadow-glow hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
          onClick={() => (location.href = "/bayar/" + trx.orderId)}
        >
          Bayar Sekarang
        </button>
      );
    if (trx.status === 200)
      return (
        <button className="px-4 py-2 rounded-xl bg-success/10 text-success text-sm cursor-not-allowed" disabled>
          Order Berhasil
        </button>
      );
    return (
      <button className="px-4 py-2 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm cursor-not-allowed" disabled>
        Dibatalkan Otomatis
      </button>
    );
  }, [trx.status, trx.orderId]);

  return (
    <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="font-semibold">Status Pembelian</div>
        <div className="flex items-center gap-2">{CTA}</div>
      </div>

      {trx.status === 100 && left && (
        <div className="mt-3 text-sm">
          Batas waktu pembayaran: <span className="font-medium text-amber-600">{left}</span>
        </div>
      )}

      <ol className="mt-4 grid gap-3" id="progressSteps">
        <li className="rounded-xl p-4 ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 shrink-0 grid place-items-center rounded-lg bg-primary/10 text-primary">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M4 5h16v2H4zM4 11h10v2H4zm0 6h16v2H4z"/></svg>
            </span>
            <div>
              <div className="font-medium">Order Dibuat</div>
              <div className="text-xs text-gray-500 dark:text-white/60">{trx.date} WIB</div>
            </div>
          </div>
        </li>

        <li className="rounded-xl p-4 ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center gap-3">
            <span className={`w-8 h-8 shrink-0 grid place-items-center rounded-lg ${payIconCls}`}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M3 7h18v2H3V7zm0 4h18v8a2 2 0 01-2 2H5a2 2 0 01-2-2v-8z"/></svg>
            </span>
            <div>
              <div className="font-medium">Pembayaran</div>
              <div className="text-xs text-gray-500 dark:text-white/60">{paymentText}</div>
            </div>
          </div>
        </li>

        <li className="rounded-xl p-4 ring-1 ring-black/5 dark:ring-white/10">
          <div className="flex items-center gap-3">
            <span className={`w-8 h-8 shrink-0 grid place-items-center rounded-lg ${resultIconCls}`}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M9 12l2 2 4-4 1.5 1.5L11 16l-3.5-3.5L9 12z"/></svg>
            </span>
            <div>
              <div className="font-medium" id="stepResultTitle">
                {trx.status === 300 ? "Transaksi Gagal" : "Akses Konten"}
              </div>
              <div className="text-xs text-gray-500 dark:text-white/60" id="stepResultDesc">
                {trx.status === 100
                  ? "Aktif setelah pembayaran berhasil."
                  : trx.status === 200
                    ? "Konten tersedia di perpustakaan belajar Anda."
                    : "Saldo tidak terdebet. Silakan coba lagi."}
              </div>
            </div>
          </div>
        </li>
      </ol>

      <p className="mt-4 text-xs text-gray-500 dark:text-white/60" id="noteUniversal">{note}</p>
    </div>
  );
}
