"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import axios from "axios";
import Pagination from "@/components/frontend/other/Pagination";
import apiConfig from "@/config/api";

type Props = {
  role: string;
};

type ProductRow = {
  id: number;
  uuid: string;
  code: string;
  name: string;
  image?: string;
  category?: { id: number; name: string };
  type?: { id: number; code: string; name: string };
  author?: { id: number; uuid: string; name: string };
  status: number;
};

type ProductsResponse = {
  code: number;
  status: string;
  message: string;
  data: {
    rows: ProductRow[];
    total_data: number;
    page: number;
    limit: number;
    total_page: number;
    next_page: number | null;
    previous_page: number | null;
  };
};

export function ProductTable({ role }: Props) {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(5);
  const [totalPage, setTotalPage] = useState<number>(1);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [previousPage, setPreviousPage] = useState<number | null>(null);
  const [totalData, setTotalData] = useState<number>(0);

  const token = useMemo(
    () =>
      typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "",
    []
  );

  const authHeaders = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
      "x-api-key": apiConfig?.api?.xApiKey ?? "",
    }),
    [token]
  );

  const fetchProducts = async (p = page, l = limit) => {
    try {
      setLoading(true);
      const res = await axios.get<ProductsResponse>(
        `${apiConfig.api.baseUrl}/api/v1/products`,
        {
          params: { page: p, limit: l },
          headers: { ...authHeaders },
        }
      );

      const d = res?.data?.data;
      if (d) {
        setRows(d.rows ?? []);
        setPage(d.page ?? p);
        setLimit(d.limit ?? l);
        setTotalPage(d.total_page ?? 1);
        setNextPage(d.next_page ?? null);
        setPreviousPage(d.previous_page ?? null);
        setTotalData(d.total_data ?? 0);
      } else {
        setRows([]);
        setTotalPage(1);
        setNextPage(null);
        setPreviousPage(null);
        setTotalData(0);
      }
    } catch (err) {
      console.error("fetchProducts error", err);
      setRows([]);
      setTotalPage(1);
      setNextPage(null);
      setPreviousPage(null);
      setTotalData(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page, limit);
  }, [page, limit]);

  const onPageChange = (newPage: number) => {
    if (newPage < 1) return;
    if (newPage > totalPage) return;
    setPage(newPage);
  };

  const statusBadge = (status: number) => {
    if (status === 200) {
      return (
        <span className="rounded-full bg-success/20 px-2.5 py-0.5 text-xs font-semibold text-success dark:bg-success/20 dark:text-success-300">
          Disetujui
        </span>
      );
    }
    if (status === 100) {
      return (
        <span className="rounded-full bg-amber/20 px-2.5 py-0.5 text-xs font-semibold text-amber dark:bg-amber-400/20 dark:text-amber-300">
          Perlu ditinjau
        </span>
      );
    }
    return (
      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
        Ditolak
      </span>
    );
  };

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed">
          <colgroup><col className="w-[4%]"/><col className="w-[12%]"/><col className="w-[12%]"/><col className="w-[20%]"/><col className="w-[18%]"/><col className="w-auto"/><col className="w-auto"/><col className="w-[140px]"/></colgroup>

          <thead className="bg-slate-50 dark:bg-slate-800/70">
          <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
            <th className="py-2 px-2">No</th>
            <th className="py-2 text-center">Gambar</th>
            <th className="py-2">Kode Produk</th>
            <th className="py-2">Nama Produk</th>
            <th className="py-2">Mentor</th>
            <th className="py-2">Tipe</th>
            <th className="py-2">Status</th>
            <th className="py-2 text-center">Aksi</th>
          </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
          {loading ? (
            <tr>
              <td colSpan={8} className="py-6 text-center text-sm text-slate-500">
                Loading...
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={8} className="py-6 text-center text-sm text-slate-500">
                Tidak ada data
              </td>
            </tr>
          ) : (
            rows.map((item, idx) => (
              <tr
                key={item.uuid}
                className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                  {(page - 1) * limit + idx + 1}
                </td>

                <td className="py-3 text-center">
                  {item.image ? (
                    <div className="w-[110px] h-[70px] mx-auto overflow-hidden rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  ) : (
                    <div className="w-[110px] h-[70px] mx-auto flex items-center justify-center rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-400 text-xs">
                      No Image
                    </div>
                  )}
                </td>

                <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                  {item.code}
                </td>

                <td className="py-3 pe-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {item.name}
                </td>

                <td className="py-3 pe-2 text-sm text-slate-600 dark:text-slate-300">
                  {item.author?.name ?? "-"}
                </td>

                <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                  {item.type?.name ?? "-"}
                </td>

                <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                  {statusBadge(item.status)}
                </td>

                <td className="py-3 text-center">
                  <div className="inline-flex gap-2">
                    <Link
                      href={`/dashboard/${role}/product/${
                        role === "creator" ? "edit" : "detail"
                      }/${item.uuid}`}
                      className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                    >
                      <i className="fa fa-eye" /> Detail
                    </Link>
                  </div>
                </td>
              </tr>
            ))
          )}
          </tbody>
        </table>
      </div>

      <div className="-mt-7">
        <Pagination
          page={page}
          totalPage={totalPage}
          nextPage={nextPage}
          previousPage={previousPage}
          onPageChange={onPageChange}
        />
      </div>

      <div className="mt-4 text-sm text-slate-500">
        Total data: {totalData} • Page {page} / {totalPage}
      </div>
    </>
  );
}
