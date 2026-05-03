import { fmtIDR } from "@/libs/format";
import {capitalizeFirstWord, convertPaymentType} from "@/helper/helper";
import React from "react";

export function PaymentTable({ row }: { row: any }) {
  return (
    <div className="mt-6 hidden md:block">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <colgroup>
            <col className="w-[33%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
            <col className="w-[16%]" />
          </colgroup>
          <thead>
          <tr className="text-left text-gray-600 dark:text-white/60 border-b border-gray-200 dark:border-white/10">
            <th className="py-3 pr-4">Item</th>
            <th className="py-3 pr-4">Tipe</th>
            <th className="py-3 pr-4">Kategori</th>
            <th className="py-3 pr-4">Level</th>
          </tr>
          </thead>
          <tbody>
          <tr className="border-b border-gray-100 dark:border-white/5">
            <td className="py-3 pr-4">{row.product.name}</td>
            <td className="py-3 pr-4">{row.product.type.name}</td>
            <td className="py-3 pr-4 font-medium">{row.product.category.name}</td>
            <td className="py-3 pr-4">{capitalizeFirstWord(row.product.level)}</td>
          </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function PaymentMobileCard({ row }: { row: any }) {
  return (
    <div className="mt-6 space-y-3 md:hidden">
      <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-gray-50 dark:bg-white/5 p-4">
        <div className="text-[11px] font-medium tracking-wide text-gray-500 dark:text-white/60">ITEM</div>
        <div className="mt-1 text-base font-semibold leading-6">{row.product.name}</div>
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
          <div className="leading-6">
            <div className="text-xs text-gray-500 dark:text-white/60">Tipe</div>
            <div className="font-medium">{row.product.type.name}</div>
          </div>
          <div className="leading-6">
            <div className="text-xs text-gray-500 dark:text-white/60">Metode</div>
            <div className="font-medium">{convertPaymentType(row.payment.payment_type)}</div>
          </div>
        </div>
        <div className="mt-4 pt-3 border-t border-gray-200 dark:border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-500 dark:text-white/60">Harga</span>
          <span className="text-lg font-semibold">{fmtIDR(row.amount)}</span>
        </div>
      </div>
    </div>
  );
}
