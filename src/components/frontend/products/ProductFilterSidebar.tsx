"use client";
import React, {useEffect, useState} from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import {toast} from "react-toastify";

interface Props {
  filters: {
    category: string;
    price: number;
    level: string;
    rating: number;
  };
  setFilters: React.Dispatch<React.SetStateAction<any>>;
}

export default function ProductFilterSidebar({ filters, setFilters }: Props) {
  const [items, setItems] = useState<any>([]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/categories`,
          { headers: { "x-api-key": apiConfig.api.xApiKey } }
        );
        const data: any = res?.data?.data ?? [];
        if (!cancelled) setItems(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat kategori");
      }
    })();

    return () => { cancelled = true; };
  }, []);

  return (
    <aside className="md:sticky md:top-24 h-max">
      <div className="rounded-3xl border border-gray-200 dark:border-gray-800 p-5 bg-white/80 dark:bg-gray-900/80 backdrop-blur">
        <h3 className="font-semibold mb-4">Filter</h3>
        <div className="space-y-6 text-sm">

          {/* Kategori */}
          <div>
            <div className="font-medium mb-2">Kategori</div>
            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent p-2 pr-12 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev: any) => ({ ...prev, category: e.target.value }))
                }
              >
                <option>Semua</option>
                {items.map((item: any) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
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

          {/* Harga */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <div className="font-medium">Harga</div>
              <div
                className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
              >
                Harga maks:{" "}
                {new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  maximumFractionDigits: 0,
                }).format(filters.price)}
              </div>
            </div>
            <input
              type="range"
              min="0"
              max="1000000"
              value={filters.price}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  price: Number(e.target.value),
                }))
              }
              className="w-full accent-primary"
            />
            <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-300">
              <span>Gratis</span>
              <span>Rp1jt+</span>
            </div>
          </div>

          {/* Level */}
          <div>
            <div className="font-medium mb-2">Level</div>
            <div className="relative">
              <select
                className="w-full appearance-none rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent p-2 pr-12 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/40"
                value={filters.level}
                onChange={(e) =>
                  setFilters((prev: any) => ({ ...prev, level: e.target.value }))
                }
              >
                <option value="">Semua</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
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

          {/* Rating */}
          <div>
            <div className="font-medium mb-2">Rating</div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((r) => (
                <label key={r} className="cursor-pointer">
                  <input
                    type="radio"
                    name="rating"
                    className="hidden peer"
                    checked={filters.rating === r}
                    onChange={() =>
                      setFilters((prev: any) => ({ ...prev, rating: r }))
                    }
                  />
                  <div className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 peer-checked:bg-primary peer-checked:text-white">
                    <span className="text-amber-400">★</span>
                    <span className="text-sm">{r}.0</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

        </div>
      </div>
    </aside>
  );
}