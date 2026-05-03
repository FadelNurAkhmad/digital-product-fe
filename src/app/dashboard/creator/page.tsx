"use client";

import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import CountUp from "@/components/frontend/other/CountUp";
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import { indonesianDateFormat, truncateText } from "@/helper/helper";
import AccessGuard from "@/context/AccessGuard";

type Statistic = {
  product: number;
  order: number;
  member: number;
  e_course: number;
  e_book: number;
  webinar: number;
};

export default function Page() {
  const [statistic, setStatistic] = useState<Statistic>({
    product: 0,
    order: 0,
    member: 0,
    e_course: 0,
    e_book: 0,
    webinar: 0,
  });
  const [latestProducts, setLatestProducts] = useState<any[]>([]);
  const [latestOrders, setLatestOrders] = useState<any[]>([]);
  const [revenuePerType, setRevenuePerType] = useState<any>(null);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [totalWithdraw, setTotalWithdraw] = useState<number>(0);
  const [remainingBalance, setRemainingBalance] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const token = useMemo(
    () =>
      typeof window !== "undefined"
        ? localStorage.getItem("authToken") ?? ""
        : "",
    []
  );

  const authHeaders = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
      "x-api-key": apiConfig?.api?.xApiKey ?? "",
    }),
    [token]
  );

  function formatNumberWithDots(value: number) {
    return new Intl.NumberFormat("id-ID").format(value);
  }

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/dashboards/statistic`,
          { headers: authHeaders }
        );

        const data = res?.data?.data ?? res?.data;
        setStatistic({
          product: data?.product,
          order: data?.order,
          member: data?.member,
          e_course: data?.e_course,
          e_book: data?.e_book,
          webinar: data?.webinar,
        });
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat statistik");
      } finally {
        setLoading(false);
      }

      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/dashboards/revenue`,
          { headers: authHeaders }
        );

        const data = res?.data?.data ?? res?.data;
        setTotalRevenue(data.revenue);
        setRemainingBalance(data.remaining_balance);
        setTotalWithdraw(data.withdraw);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat revenue");
      } finally {
        setLoading(false);
      }

      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/dashboards/revenue-per-type`,
          { headers: authHeaders }
        );

        const data = res?.data?.data ?? res?.data;
        setRevenuePerType(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat revenue");
      } finally {
        setLoading(false);
      }

      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/dashboards/latest-order`,
          { headers: authHeaders }
        );

        const data = res?.data?.data ?? res?.data;
        setLatestOrders(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat revenue");
      } finally {
        setLoading(false);
      }

      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/dashboards/latest-product`,
          { headers: authHeaders }
        );

        const data = res?.data?.data ?? res?.data;
        setLatestProducts(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat revenue");
      } finally {
        setLoading(false);
      }
    })();
  }, [authHeaders]);

  const statusBadge = (status: number, isProduct?: boolean) => {
    let className = "";
    let statusText = "";
    switch (status) {
      case 200:
        className =
          "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300";
        statusText = isProduct ? "Disetujui" : "Sukses";
        break;
      case 300:
        className =
          "rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300";
        statusText = isProduct ? "Ditolak" : "Gagal";
        break;
      default:
        className =
          "rounded-full bg-warning/20 px-2.5 py-0.5 text-xs font-semibold text-warning dark:bg-amber-400/20 dark:text-amber-300";
        statusText = isProduct ? "Perlu ditinjau" : "Pending";
    }
    return <span className={className}>{statusText}</span>;
  };

  return (
    <AccessGuard roles={["creator"]} redirectTo={"/dashboard/sign-in"}>
      <div
        style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar />
        <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header title="Dashboard" description="Penjualan produk digital" />

          <div className="mb-3 mt-6">
            <h5 className="mb-1 text-lg font-bold text-slate-800 dark:text-slate-100">
              Statistik
            </h5>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-8">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300">
                      <i className="fa fa-cube"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Produk
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="100"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.product as number} />
                    </p>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
                      +10
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                      <i className="fa fa-users"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Member
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="15000"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.member as number} />
                    </p>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
                      +4
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 dark:bg-cyan-900/40 dark:text-cyan-300">
                      <i className="fa fa-cart-shopping"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Total Order
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="239"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.order as number} />
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300">
                      +11
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300">
                      <i className="fa fa-laptop"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      E-Course Terjual
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="250"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.e_course as number} />
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300">
                      +25
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-300">
                      <i className="fa fa-book"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Ebook Terjual
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="100"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.e_book as number} />
                    </p>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
                      +8
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-rose-900/30 dark:text-rose-300">
                      <i className="fa fa-video"></i>
                    </div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Webinar Terjual
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <p
                      data-countup="50"
                      className="text-3xl font-bold text-slate-900 dark:text-white"
                    >
                      <CountUp value={statistic?.webinar as number} />
                    </p>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-400/20 dark:text-emerald-300">
                      +5
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="mb-2 text-lg font-bold text-slate-800 dark:text-slate-100">
                  Produk Terbaru
                </h5>
              </div>

              <div className="-mt-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                <table className="w-full table-auto">
                  <colgroup>
                    <col className="w-[55%]" />
                    <col className="w-[25%]" />
                    <col className="w-[20%]" />
                  </colgroup>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {loading ? (
                      Array.from({ length: 3 }).map((_, i) => (
                        <tr key={`skeleton-${i}`} className="align-middle">
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-4">
                              <div className="h-14 w-14 rounded-xl bg-slate-200 dark:bg-slate-700" />
                              <div className="min-w-0">
                                <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                                <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                              </div>
                            </div>
                          </td>
                          <td className="text-left whitespace-nowrap">
                            <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
                          </td>
                          <td className="pl-4 text-right">
                            <div className="h-7 w-16 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto" />
                          </td>
                        </tr>
                      ))
                    ) : latestProducts && latestProducts.length > 0 ? (
                      // Data rows
                      latestProducts.map((product: any, index: number) => (
                        <tr
                          key={product?.id ?? index}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        >
                          <td className="py-3 pr-3">
                            <div className="flex items-center gap-4">
                              <img
                                className="h-14 w-14 rounded-xl object-cover"
                                src={
                                  product.image ??
                                  "https://images.unsplash.com/photo-1516387938699-a93567ec168e?q=80&w=800&auto=format&fit=crop"
                                }
                                alt={product.name ?? "thumb"}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-slate-800 dark:text-slate-100 font-semibold">
                                  {truncateText(product.name, 30) ??
                                    "Nama Produk"}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {product.category?.name ?? "Kategori"}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="text-left whitespace-nowrap">
                            <p className="ps-8 text-sm font-semibold text-slate-700 dark:text-slate-200">
                              {truncateText(product.author?.name, 20) ??
                                "Nama Author"}
                            </p>
                          </td>
                          <td className="pl-4 text-right">
                            {statusBadge
                              ? statusBadge(product.status, true)
                              : null}
                          </td>
                        </tr>
                      ))
                    ) : (
                      // Empty state
                      <tr>
                        <td
                          colSpan={3}
                          className="py-6 text-center text-sm text-slate-500 dark:text-slate-400"
                        >
                          Belum ada produk terbaru.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-6">
              {/* RevenueCard.tsx (potongan pengganti blok <div> Anda) */}
              <article
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600 p-6 md:p-7 text-white shadow-xl ring-1 ring-white/10"
                aria-label="Kartu ringkasan pendapatan"
              >
                {/* dekorasi lembut */}
                <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-white/10 blur-2xl" />

                {/* header */}
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/20">
                    <i className="fa fa-layer-group" aria-hidden="true" />
                  </span>
                  <p className="text-base font-medium text-white/90">
                    Pendapatan
                  </p>
                </div>

                {/* angka utama */}
                <div className="mt-1 text-4xl font-extrabold tracking-tight leading-tight">
                  Rp <CountUp value={totalRevenue ?? 0} />
                </div>

                {/* pemisah halus */}
                <div className="my-5 h-px bg-white/15" />

                {/* detail saldo */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col justify-center rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/10">
                    <div className="flex items-center gap-2 text-sm opacity-90">
                      <i className="fa fa-wallet" aria-hidden="true" />
                      <span>
                        Sisa{" "}
                        <span className="font-medium text-white/90">Saldo</span>
                      </span>
                    </div>
                    <p className="mt-1 text-base font-semibold tabular-nums">
                      Rp {formatNumberWithDots(remainingBalance)}
                    </p>
                  </div>

                  <div className="flex flex-col justify-center rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/10">
                    <div className="flex items-center gap-2 text-sm opacity-90">
                      <i className="fa fa-check-circle" aria-hidden="true" />
                      <span>
                        Sudah{" "}
                        <span className="font-medium text-white/90">Cair</span>
                      </span>
                    </div>
                    <p className="mt-1 text-base font-semibold tabular-nums">
                      Rp {formatNumberWithDots(totalWithdraw)}
                    </p>
                  </div>
                </div>
              </article>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                <h4 className="mb-4 text-slate-800 dark:text-slate-100 text-base font-semibold">
                  Transaksi Terbaru
                </h4>

                <div className="space-y-4">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={`order-skel-${i}`}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-700" />
                          <div>
                            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-700 rounded mb-1" />
                            <div className="h-3 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
                          </div>
                        </div>

                        <div className="h-7 w-16 bg-slate-200 dark:bg-slate-700 rounded-full" />
                      </div>
                    ))
                  ) : latestOrders && latestOrders.length > 0 ? (
                    latestOrders.map((order: any) => (
                      <div
                        key={
                          order?.id ??
                          `${order?.user?.id ?? "idx"}-${Math.random()}`
                        }
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600 object-cover"
                            src={
                              order.user?.photo ??
                              "https://images.unsplash.com/photo-1542831371-29b0f74f9713?q=80&w=800&auto=format&fit=crop"
                            }
                            alt={order.user?.name ?? "thumb"}
                          />
                          <div>
                            <p className="text-slate-800 dark:text-slate-100 text-sm font-semibold">
                              {order.user?.name ?? "Nama Pengguna"}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {indonesianDateFormat(order.date, "date") ?? "-"}
                            </p>
                          </div>
                        </div>

                        {statusBadge ? statusBadge(order.status) : null}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Belum ada transaksi terbaru.
                    </p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-800 dark:border-slate-700 dark:shadow-none">
                <h4 className="mb-4 text-slate-800 dark:text-slate-100 text-base font-semibold">
                  Pendapatan Produk
                </h4>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                        <i className="fa fa-laptop"></i>
                      </span>
                      <div>
                        <p className="text-slate-800 dark:text-slate-100 font-semibold">
                          E-course
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Rp{" "}
                          {formatNumberWithDots(
                            revenuePerType?.e_course?.revenue ?? 0
                          )}{" "}
                          • {revenuePerType?.e_course?.sales ?? 0} Terjual
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300">
                        <i className="fa fa-book"></i>
                      </span>
                      <div>
                        <p className="text-slate-800 dark:text-slate-100 font-semibold">
                          E-book
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Rp{" "}
                          {formatNumberWithDots(
                            revenuePerType?.e_book?.revenue ?? 0
                          )}{" "}
                          • {revenuePerType?.e_book?.sales ?? 0} Terjual
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300">
                        <i className="fa fa-video"></i>
                      </span>
                      <div>
                        <p className="text-slate-800 dark:text-slate-100 font-semibold">
                          Webinar
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Rp{" "}
                          {formatNumberWithDots(
                            revenuePerType?.webinar?.revenue ?? 0
                          )}{" "}
                          • {revenuePerType?.webinar?.sales ?? 0} Terjual
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </AccessGuard>
  );
}
