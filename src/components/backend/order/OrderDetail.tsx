import Link from "next/link";
import {indonesianDateFormat} from "@/helper/helper";
import {PRODUCT_TYPE} from "@/constants/productType";
import React from "react";
import moment from "moment";

type OrderStatus = 'Selesai' | 'Pending' | 'Gagal';

function StatusBadge({status}: { status: OrderStatus }) {
  const styles = {
    Selesai:
      'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    Pending:
      'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    Gagal:
      'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
  } as const;

  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${styles[status]}`}>
      {status === 'Selesai' && <i className="fa fa-circle-check"/>}
      {status === 'Pending' && <i className="fa fa-clock"/>}
      {status === 'Gagal' && <i className="fa fa-triangle-exclamation"/>}
      {status}
    </span>
  );
}

export default function OrderDetail({order, role}: { order: any, role: string }) {
  const currency = (n: number) =>
    n.toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    });

  console.log(order)
  const noteText =
    order.status === 'Selesai'
      ? `Pembayaran dari member sudah berhasil diterima dan tervalidasi oleh sistem. Order dinyatakan selesai.`
      : order.status === 'Pending'
        ? `Menunggu pembayaran dari member. Pesanan sudah tercatat, tetapi sistem belum menerima konfirmasi pembayaran.`
        : `Order otomatis dibatalkan karena member tidak melakukan pembayaran dalam jangka waktu yang ditentukan.`;

  const total = +order.product.price - (order.discount_amount || 0);
  return (
    <>
      {/* Breadcrumb + actions */}
      <div className="mt-6 mb-4 flex items-center justify-between">
        <nav className="text-sm text-slate-500 dark:text-slate-400">
          <Link href={`/dashboard/${role}`} className="hover:underline">
            Dashboard
          </Link>{' '}
          <span className="mx-2">/</span>
          <Link href={`/dashboard/${role}/order`} className="hover:underline">
            Order
          </Link>{' '}
          <span className="mx-2">/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
              {order.code}
            </span>
        </nav>
      </div>

      {/* Summary Card */}
      <section
        className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
              <span
                className="grid h-12 w-12 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                <i className="fa fa-receipt"/>
              </span>
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Nomor Order
              </p>
              <p className="text-lg font-extrabold text-slate-900 dark:text-white">
                {order.code}
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {indonesianDateFormat(order.date, 'date')} • {indonesianDateFormat(order.date, 'time')} WIB
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={order.status}/>
            <span
              className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {order.payment.payment_type}
              </span>
            {order.payment.payment_type === 'Virtual Account' && (
              <span
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {order.payment.va_number}
              </span>
            )}
            <span
              className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                Total: {currency(order.amount)}
              </span>
          </div>
        </div>
      </section>

      {/* 2-column content */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* LEFT: Product + Buyer */}
        <div className="space-y-6 lg:col-span-2">
          {/* Product Card */}
          <div
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Detail Produk
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                    {order.product.category.name}
                  </span>
                <span
                  className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                    {order.product.type.name}
                  </span>
                <span
                  className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                    Level: {order.product.level}
                  </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="md:col-span-1">
                <div className="overflow-hidden rounded-xl ring-1 ring-slate-100 dark:ring-slate-700">
                  <img
                    src={order.product.image}
                    alt={order.product.name}
                    className="w-full object-cover md:h-44"
                  />
                </div>
              </div>
              <div className="md:col-span-2">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                  {order.product.name}
                </h4>

                <div className="mt-4 rounded-xl dark:border-slate-700">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {order.product.type.name.toLowerCase() === PRODUCT_TYPE.EBOOK
                          ? 'Jumlah Halaman'
                          : order.product.type.name === 'Webinar'
                            ? 'Waktu Webinar'
                            : 'Durasi'}
                      </p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {order.product.type.name.toLowerCase() === PRODUCT_TYPE.EBOOK
                          ? `${order.product.ebook_page_count} halaman`
                          : order.product.type.name.toLowerCase() === PRODUCT_TYPE.WEBINAR
                            ? `${indonesianDateFormat(order.product.webinar_date, 'date')} • ${moment(order.product.webinar_time, 'HH:mm:ss').format('HH:mm')} WIB`
                            : `${order.product.total_sub_modules} menit video • ${order.product.total_modules} modul`}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Akses
                      </p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Seumur hidup • Sertifikat
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Bahasa
                      </p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Indonesia
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Mentor
                      </p>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        Ahmad Fauzi Ismail
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Buyer Card */}
          <div
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                Data Pembeli
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Nama Pembeli
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {order.user.name}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Email Pembeli
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {order.user.email}
                </p>
              </div>

              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Metode Pembayaran
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {order.payment.payment_type}
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Referensi Pembayaran
                </p>
                <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                  {order.payment.payment_type === 'Virtual Account' ? order.payment.va_number : '—'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Order Info quick panel */}
        <div className="space-y-6">
          <div
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h3 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
              Ringkasan Order
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Nomor Order</span>
                <span className="font-semibold text-slate-900 dark:text-white">{order.code}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Tanggal</span>
                <span className="font-semibold text-slate-900 dark:text-white">{indonesianDateFormat(order.date, 'datetime')} WIB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Status</span>
                <StatusBadge status={order.status}/>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Kategori</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                    {order.product.category.name}
                  </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Tipe</span>
                <span className="font-semibold text-slate-900 dark:text-white">{order.product.type.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Level</span>
                <span className="font-semibold text-slate-900 dark:text-white">{order.product.level}</span>
              </div>
            </div>

            <div className="my-4 h-px bg-slate-100 dark:bg-slate-700"/>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Harga</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                    {currency(parseInt(order.product.price))}
                  </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 dark:text-slate-400">Diskon</span>
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                    {order.discount_amount ? `- ${currency(order.discount_amount)}` : '—'}
                  </span>
              </div>
              <div className="my-4 h-px bg-slate-100 dark:bg-slate-700"/>
              <div className="-mt-4 flex items-center justify-between pt-3 text-base">
                <span className="font-semibold text-slate-700 dark:text-slate-200">Total</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {currency(total)}
                  </span>
              </div>
            </div>
          </div>

          {/* Small helper card */}
          <div
            className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
              Catatan
            </h4>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {noteText}
            </p>
          </div>
        </div>
      </section>
    </>
  )
}