"use client";

import apiConfig from "@/config/api";
import Link from "next/link";
import React, {useState, useMemo, useEffect} from "react";
import axios from "axios";
import {indonesianDateFormat} from "@/helper/helper";

function formatIDR(n: number) {
  return new Intl.NumberFormat("id-ID", {style: "currency", currency: "IDR", maximumFractionDigits: 0}).format(n);
}

function Badge({status}: { status: number }) {
  const map: Record<number, string> = {
    200: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    100: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    300: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  };
  const label: Record<number, string> = {200: "Sukses", 100: "Pending", 300: "Gagal"};
  return <span
    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${map[status]}`}>{label[status] ?? status}</span>;
}

export function MyTransactionHistory({
                                       rows,
                                       page = 1,
                                       limit = 10,
                                       totalPage = 1,
                                       totalData = 0,
                                       setPage
                                     }: {
  rows: any[];
  page: number;
  limit: number;
  totalPage: number;
  totalData: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
}) {
  return (
    <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 sm:px-6">
        <div className="font-semibold">Riwayat Transaksi</div>
      </div>

      <section className="w-full max-w-[100vw] overflow-x-hidden">
        <div className="px-4 sm:px-6">
          <div className="mt-4 overflow-x-auto max-w-full [scrollbar-gutter:stable] [-webkit-overflow-scrolling:touch]">
            <table className="w-max min-w-[720px] sm:min-w-full text-sm border-collapse">
              <thead className="text-left">
              <tr className="border-b border-gray-200 dark:border-white/10">
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">No</th>
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">Tanggal</th>
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">Order ID</th>
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">Produk</th>
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">Harga</th>
                <th className="py-3 px-4 whitespace-nowrap text-gray-600 dark:text-white/70">Status</th>
                <th className="py-3 px-4 text-gray-600 dark:text-white/70">Action</th>
              </tr>
              </thead>

              <tbody>
              {rows.map((t: any, idx: any) => (
                <tr
                  key={idx}
                  className="
                      odd:bg-gray-50 even:bg-white
                      dark:odd:bg-white/[0.05] dark:even:bg-white/[0.03]
                      border-b border-gray-100 dark:border-white/5
                      hover:bg-gray-50/70 dark:hover:bg-white/10
                      text-gray-900 dark:text-gray-100
                    "
                >
                  <td className="py-3 px-4 whitespace-nowrap">{(page - 1) * limit + idx + 1}</td>
                  <td className="py-3 px-4 whitespace-nowrap">{indonesianDateFormat(t.date, 'datetime')}</td>
                  <td className="py-3 px-4 font-mono text-[13px]">{t.code}</td>
                  <td className="py-3 px-4">{t.product?.name ?? '-'}</td>
                  <td className="py-3 px-4 font-medium">{formatIDR(t.amount)}</td>
                  <td className="py-3 px-4">
                    <Badge status={t.status}/>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      title="Lihat Detail"
                      href={`/transaction-detail/${t.uuid}`}
                      className="cursor-pointer inline-grid place-items-center w-9 h-9 rounded-lg bg-primary/10 text-primary hover:bg-primary/15 dark:hover:bg-primary/20"
                    >
                      <i className="fa-regular fa-eye"/>
                    </Link>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div
        className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-white/60 pl-4 pr-4 sm:pl-6 sm:pr-6">
        <div>Menampilkan {rows.length} dari {totalData} transaksi</div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage((p: any) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Sebelumnya
          </button>

          <span>{page} / {totalPage}</span>

          <button
            onClick={() => setPage((p: any) => Math.min(totalPage, p + 1))}
            disabled={page >= totalPage}
            className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}
