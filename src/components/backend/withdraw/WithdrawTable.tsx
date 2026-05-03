'use client';

import Link from "next/link";
import Pagination from "@/components/frontend/other/Pagination";
import React, {useEffect, useMemo, useState} from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import {indonesianDateFormat} from "@/helper/helper";

type Props = {
  role: string;
}
export default function WithdrawTable({role}: Props) {
  const [rows, setRows] = useState<any>([]);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(10);
  const [totalPage, setTotalPage] = useState<number>(1);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [previousPage, setPreviousPage] = useState<number | null>(null);
  const [totalData, setTotalData] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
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
  const fetchData = async (p = page, l = limit) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/withdraws`,
        {
          params: {page: p, limit: l},
          headers: {...authHeaders},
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
      console.error("fetchData error", err);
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
    fetchData(page, limit);
  }, [page, limit]);

  const onPageChange = (newPage: number) => {
    if (newPage < 1) return;
    if (newPage > totalPage) return;
    setPage(newPage);
  };

  const statusBadge = (status: number) => {
    if (status === 200) {
      return (
        <span
          className="rounded-full bg-success/20 px-2.5 py-0.5 text-xs font-semibold text-success dark:bg-success/20 dark:text-success-300">
          Disetujui
        </span>
      );
    }
    if (status === 100) {
      return (
        <span
          className="rounded-full bg-amber/20 px-2.5 py-0.5 text-xs font-semibold text-amber dark:bg-amber-400/20 dark:text-amber-300">
          Sedang diproses
        </span>
      );
    }
    return (
      <span
        className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
        Ditolak
      </span>
    );
  };

  const currency = (n: number) =>
    n.toLocaleString("id-ID", {style: "currency", currency: "IDR", maximumFractionDigits: 0});

  return (
    <>
      <table className="w-full table-fixed">
        <colgroup>
          <col className="w-[4%]"/>
          <col className="w-auto"/>
          <col className="w-auto"/>
          <col className="w-auto"/>
          <col className="w-auto"/>
          <col className="w-[10%]"/>
        </colgroup>

        <thead className="bg-slate-50 dark:bg-slate-800/70">
        <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
          <th className="py-2 px-2">No</th>
          <th className="py-2">Kode</th>
          <th className="py-2">Tanggal</th>
          <th className="py-2">Total Penarikan</th>
          <th className="py-2">Status Penarikan</th>
          <th className="py-2">Aksi</th>
        </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
        {loading ? (
          <tr>
            <td colSpan={7} className="py-6 text-center text-sm text-slate-500">
              Loading...
            </td>
          </tr>
        ) : rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-6 text-center text-sm text-slate-500">
                Tidak ada data
              </td>
            </tr>
          ) : (
          rows.map((item: any, idx: any) => (
            <tr key={item.uuid} className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                {(page - 1) * limit + idx + 1}
              </td>
              <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                {item.code}
              </td>
              <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                {indonesianDateFormat(item.date, 'date')}
              </td>
              <td className="py-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                {currency(item.amount)}
              </td>
              <td className="pl-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                {statusBadge(item.status)}
              </td>
              <td className="py-3 text-center">
                <div className="inline-flex gap-2">
                  <Link
                    href={`/dashboard/${role}/withdraw/detail/${item.uuid}`}
                    className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                  >
                    <i className="fa fa-eye"/> Detail
                  </Link>
                </div>
              </td>
            </tr>
          ))
        )}
        </tbody>
      </table>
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
  )
}