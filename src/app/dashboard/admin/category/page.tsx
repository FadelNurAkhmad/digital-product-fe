'use client';

import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import Link from "next/link";
import { useEffect, useState } from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import AccessGuard from "@/context/AccessGuard";

type Category = {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export default function Page() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/categories`,
          { headers: { "x-api-key": apiConfig.api.xApiKey } }
        );
        const data: Category[] = res?.data?.data ?? [];
        if (!cancelled) setItems(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat kategori");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, []);

  return (
    <>
      <AccessGuard roles={['admin']} redirectTo="/dashboard/sign-in">
        <div style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }} className="h-full dark:bg-slate-800 theme-transition">
          <Sidebar />
          <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
            <Header title="Kategori" description="Kategori produk digital" />

            <section className="sales pt-10 grid grid-cols-1 md:grid-cols-2 gap-7 pb-10">
              <div className="md:col-span-2 flex flex-col gap-y-3">
                <div className="bg-white dark:bg-slate-900 border border-[#DCDEDD] dark:border-slate-700 rounded-[20px] mb-6 p-5">
                  <div className="overflow-x-auto">
                    {/* Header + Button */}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                        Daftar Kategori
                      </h3>

                      <Link
                        href="/dashboard/admin/category/create"
                        className="cursor-pointer inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                      >
                        <i className="fa fa-plus"></i> Tambah
                      </Link>
                    </div>

                    <table className="w-full table-fixed">
                      <colgroup>
                        <col className="w-[64px]" />
                        <col className="w-[28%]" />
                        <col className="w-auto" />
                        <col className="w-[140px]" />
                      </colgroup>

                      <thead className="bg-slate-50 dark:bg-slate-800/70">
                      <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        <th className="py-2 px-2">No</th>
                        <th className="py-2">Nama</th>
                        <th className="py-2">Deskripsi</th>
                        <th className="py-2 text-center">Aksi</th>
                      </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                      {loading ? (
                        // Loading rows
                        Array.from({ length: 3 }).map((_, i) => (
                          <tr key={`skeleton-${i}`} className="align-middle">
                            <td className="py-3 px-2">
                              <div className="h-3 w-6 bg-slate-200 dark:bg-slate-700 rounded" />
                            </td>
                            <td className="py-3">
                              <div className="h-3 w-40 bg-slate-200 dark:bg-slate-700 rounded" />
                            </td>
                            <td className="py-3">
                              <div className="h-3 w-72 bg-slate-200 dark:bg-slate-700 rounded" />
                            </td>
                            <td className="py-3 text-center">
                              <div className="h-7 w-16 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto" />
                            </td>
                          </tr>
                        ))
                      ) : items.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada kategori.
                          </td>
                        </tr>
                      ) : (
                        items.map((it, idx) => (
                          <tr key={it.id} className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                            <td className="text-sm py-3 text-slate-700 dark:text-slate-300 px-2">
                              {idx + 1}
                            </td>
                            <td className="py-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {it.name}
                            </td>
                            <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                              {it.description ?? "-"}
                            </td>
                            <td className="py-3 text-center">
                              <div className="inline-flex gap-2">
                                <Link
                                  href={`/dashboard/admin/category/edit/${it.id}`}
                                  className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                                >
                                  <i className="fa fa-pencil" /> Edit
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
    </>
  );
}
