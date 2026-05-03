'use client';

import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import Link from "next/link";
import {useEffect, useMemo, useRef, useState} from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import AccessGuard from "@/context/AccessGuard";

// ====== (opsional) tipe data agar enak dipakai ======
type Voucher = {
  id: number;
  uuid: string;
  title: string;
  code: string;
  percentage: number;
  end_date: string;     // ISO date
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type VouchersResponse = {
  code: number;
  status: string;
  message: string;
  data: Voucher[];
};

const useAuthToken = () => {
  return useMemo(
    () =>
      typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "",
    []
  );
};

const useApiConfig = () => {
  return useMemo(() => ({
    api: {
      baseUrl: apiConfig.api.baseUrl || "",
      xApiKey: apiConfig.api.xApiKey || "",
    },
  }), []);
};

export default function Page() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const token = useAuthToken();
  const apiCfg = useApiConfig();

  const authHeaders = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
      "x-api-key": apiCfg?.api?.xApiKey ?? "",
    }),
    [token, apiCfg]
  );

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await axios.get<VouchersResponse>(
          `${apiCfg.api.baseUrl}/api/v1/product-vouchers`,
          {
            headers: {...authHeaders},
          }
        );

        const d = res?.data?.data ?? [];
        setVouchers(d);
      } catch (e: any) {
        if (e?.name === "CanceledError" || e?.code === "ERR_CANCELED") return;
        setError(e?.response?.data?.message || e?.message || "Gagal memuat data");
      } finally {
        setLoading(false);
      }
    })();
  }, [token, authHeaders, apiCfg]);

  return (
    <AccessGuard roles={["creator"]} redirectTo="/dashboard/sign-in">
      <div style={{fontFamily: "Poppins, ui-sans-serif, system-ui"}}
           className="h-full dark:bg-slate-800 theme-transition">
        <Sidebar/>
        <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header title="Voucher" description="Daftar voucher produk digital"/>

          <section
            className="sales pt-10 grid grid-cols-1 md:grid-cols-2 gap-7 pb-10"
          >
            <div className="md:col-span-2 flex flex-col gap-y-3">
              <div
                className="bg-white dark:bg-slate-900 border border-[#DCDEDD] dark:border-slate-700 rounded-[20px] mb-6 p-5">
                <div className="overflow-x-auto">
                  {/* Header + Button */}
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                      Daftar Voucher
                    </h3>

                    <Link
                      href="/dashboard/creator/voucher/create"
                      className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                    >
                      <i className="fa fa-plus"></i> Tambah
                    </Link>
                  </div>

                  <table className="w-full table-fixed">
                    <colgroup>
                      {[
                        "w-[64px]",
                        "w-[24%]",
                        "w-[18%]",
                        "w-[14%]",
                        "w-[14%]",
                        "w-[14%]",
                        "w-[140px]",
                      ].map((cls, i) => (
                        <col key={i} className={cls}/>
                      ))}
                    </colgroup>

                    <thead className="bg-slate-50 dark:bg-slate-800/70">
                    <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-2">No</th>
                      <th className="py-2">Nama Voucher</th>
                      <th className="py-2">Kode Voucher</th>
                      <th className="py-2">Persentase</th>
                      <th className="py-2">Tanggal Berakhir</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-center">Aksi</th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                    {/* ====== STATE: loading / error / empty ====== */}
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">
                          Memuat data...
                        </td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td colSpan={7} className="py-6 text-center text-sm text-rose-600">
                          {error}
                        </td>
                      </tr>
                    ) : vouchers.length === 0 ? (
                      <tr className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                        <td colSpan={7} className="py-6 text-center text-sm text-slate-600 dark:text-slate-300">
                          Belum ada data voucher.
                        </td>
                      </tr>
                    ) : (
                      vouchers.map((v, idx) => (
                        <tr key={v.id} className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                          <td className="text-sm py-3 text-slate-700 dark:text-slate-300 px-2">{idx + 1}</td>
                          <td className="py-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {v.title}
                          </td>
                          <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                            {v.code}
                          </td>
                          <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                            {typeof v.percentage === "number" ? `${v.percentage}%` : v.percentage}
                          </td>
                          <td className="py-3 text-sm text-slate-700 dark:text-slate-300">
                            {v.end_date}
                          </td>
                          <td className="py-3">
                            {v.is_active ? (
                              <span
                                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                                Aktif
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-rose-100 text-rose-700 dark:bg-rose-800 dark:text-rose-300">
                                Tidak Aktif
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-center">
                            <div className="inline-flex gap-2">
                              <Link
                                href={`/dashboard/creator/voucher/edit/${v.uuid}`}
                                className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                              >
                                <i className="fa fa-pencil"/> Edit
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </AccessGuard>
  );
}
