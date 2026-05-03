"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductCard from "./ProductCard";
import Pagination from "@/components/frontend/other/Pagination";
import apiConfig from "@/config/api";

interface Props {
  filters: {
    category: string;
    price: number;
    level: string;
    rating: number;
    type_code?: string;
    query?: string;
  };
}

export default function ProductGrid({ filters }: Props) {
  const [products, setProducts] = useState<any[]>([]);
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(4);
  const [totalPage, setTotalPage] = useState<number>(1);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [previousPage, setPreviousPage] = useState<number | null>(null);
  const [totalData, setTotalData] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [column, setColumn] = useState<string>("latest");

  const mapTypeToShort = (rawType: string | undefined) => {
    if (!rawType) return "course";
    const t = rawType.toLowerCase();
    if (t.includes("ebook") || t.includes("e-book")) return "ebook";
    if (t.includes("webinar")) return "webinar";
    if (t.includes("course") || t.includes("e-course")) return "course";
    return "course";
  };

  const fetchProducts = async (pageNumber: number) => {
    try {
      setLoading(true);
      let typeCode;
      switch (filters.type_code) {
        case "ebook":
          typeCode = "e-book";
          break;
        case "webinar":
          typeCode = "webinar";
          break;
        case "course":
          typeCode = "e-course";
          break;
        default:
          typeCode = undefined;
          break;
      }

      const cleanCategory =
        filters.category && filters.category.toLowerCase() !== "semua"
          ? filters.category
          : undefined;

      const cleanLevel =
        filters.level && filters.level.toLowerCase() !== "semua"
          ? filters.level
          : undefined;

      const cleanPrice = filters.price > 0 ? filters.price : undefined;
      const cleanRating = filters.rating > 0 ? filters.rating : undefined;
      let columnParam: string | undefined = undefined;
      let sortParam: "ASC" | "DESC" | undefined = undefined;

      switch (column) {
        case "latest":
          columnParam = "created_at";
          sortParam = "DESC";
          break;
        case "best_seller":
          columnParam = "amount_sold";
          sortParam = "DESC";
          break;
        case "price_low":
          columnParam = "price";
          sortParam = "ASC";
          break;
        case "price_high":
          columnParam = "price";
          sortParam = "DESC";
          break;
        default:
          columnParam = "id";
          sortParam = "DESC";
          break;
      }

      // Request API
      const res = await axios.get(`${apiConfig.api.baseUrl}/api/v1/products/lists`, {
        params: {
          page: pageNumber,
          limit,
          category: cleanCategory,
          price: cleanPrice,
          level: cleanLevel,
          rating: cleanRating,
          type_code: typeCode,
          column: columnParam,
          sort: sortParam,
          query: filters.query ? filters.query.trim() : undefined,
        },
        headers: { "x-api-key": apiConfig.api.xApiKey ?? "" },
      });

      const respData = res?.data ?? {};
      const rows = respData?.data?.rows ?? [];

      const mapped = rows.map((item: any, idx: number) => {
        const shortType = mapTypeToShort(item.type);
        const categoryLabel = `${
          shortType === "ebook"
            ? "E-Book"
            : shortType === "webinar"
              ? "Webinar"
              : "E-Course"
        } • ${item.category ?? ""}`;
        const priceNumber = Number(item.price ?? 0);
        const discountNumber = Number(item.discount_price ?? 0);

        return {
          id: item.uuid ?? idx,
          title: item.name ?? "No title",
          category: categoryLabel,
          tag: shortType === "webinar" ? "Webinar" : item.tag ?? undefined,
          type: shortType,
          image: item.image ?? "",
          price: discountNumber > 0 ? `Rp${(discountNumber).toLocaleString("id-ID")}` : priceNumber > 0 ? `Rp${(priceNumber).toLocaleString("id-ID")}` : "Gratis",
          oldPrice: discountNumber > 0 ? (priceNumber > 0 ? `Rp${(priceNumber).toLocaleString("id-ID")}` : "Gratis") : undefined,
          author: item.author ?? "",
          rating: item.rating ?? 0,
        };
      });

      const meta = respData?.data ?? {};
      setProducts(mapped);
      setTotalData(meta?.total_data ?? mapped.length);
      setTotalPage(meta?.total_page ?? 1);
      setNextPage(meta?.next_page ?? null);
      setPreviousPage(meta?.previous_page ?? null);
      setPage(meta?.page ?? pageNumber);
    } catch (err) {
      console.error("Fetch products error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(page);
  }, [page, filters, column]);

  const onPageChange = (newPage: number) => {
    if (newPage < 1) return;
    if (newPage > totalPage) return;
    setPage(newPage);
  };

  return (
    <>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
      <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300">
        Menampilkan {products.length} hasil
      </span>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="sort" className="text-sm text-gray-600 dark:text-gray-400">
            Urutkan
          </label>
          <div className="relative">
            <select
              onChange={(e) => {
                setColumn(e.target.value);
                // saat user ubah sort, biasanya reset ke halaman 1
                setPage(1);
              }}
              value={column}
              className="w-full appearance-none rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent p-2 pr-12 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="latest">Terbaru</option>
              <option value="best_seller">Terlaris</option>
              <option value="price_low">Harga Termurah</option>
              <option value="price_high">Harga Termahal</option>
            </select>

            <svg
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-gray-400"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5.23 7.21a.75.75 0 011.06.02L10 10.17l3.71-2.94a.75.75 0 01.94 1.17l-4.24 3.36a.75.75 0 01-.94 0L5.21 8.4a.75.75 0 01.02-1.19z" />
            </svg>
          </div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {loading ? (
          Array.from({ length: limit }).map((_, idx) => (
            <div key={`skeleton-${idx}`} className="h-56 bg-gray-100 dark:bg-gray-800 rounded-lg animate-pulse" />
          ))
        ) : products.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-600 dark:text-gray-400">
            <h3>Data tidak ditemukan</h3>
          </div>
        ) : (
          products.map((p: any) => <ProductCard key={p.id} p={p} />)
        )}
      </div>
      {products.length > 0 && (
        <Pagination
          page={page}
          totalPage={totalPage}
          nextPage={nextPage}
          previousPage={previousPage}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}
