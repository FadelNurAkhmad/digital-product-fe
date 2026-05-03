'use client';

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import TypeChip from "@/components/frontend/products/TypeChip";
import ProductFilterSidebar from "@/components/frontend/products/ProductFilterSidebar";
import ProductGrid from "@/components/frontend/products/ProductGrid";
import Header from "@/components/frontend/layout/Header";

function Content() {
  const sp = useSearchParams();
  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);

  const [filters, setFilters] = useState({
    category: "",
    price: 0,
    level: "",
    rating: 0,
    query: "",
    type_code: initialType || "",
  });
  const [searchTerm, setSearchTerm] = useState<string>(filters.query ?? "");
  useEffect(() => {
    setFilters((prev: any) => ({
      ...prev,
      type_code: initialType ?? "",
    }));
  }, [initialType]);

  const commitSearch = () => {
    setFilters((prev: any) => ({
      ...prev,
      query: searchTerm?.trim() ?? "",
    }));
  };

  const onSearchKeyUp = (e: React.KeyboardEvent<HTMLInputElement>) => {
    commitSearch();
  };

  return (
    <>
      <Header initialType={initialType} />

      {/* Hero Section */}
      <section className="relative overflow-hidden mt-16">
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-accent/10 to-white dark:from-primary/20 dark:via-blue-900/20 dark:to-gray-950"
        />
        <div className="max-w-screen-xl mx-auto px-4 pt-12 pb-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Semua Produk
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Jelajahi produk digital yang kamu butuhkan untuk tingkatkan skill
            </p>

            {/* Search Input */}
            <div className="relative w-full max-w-xl mx-auto mt-6">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyUp={onSearchKeyUp}
                placeholder="Cari produk digital"
                className="w-full pl-11 pr-3 py-3 rounded-2xl border border-gray-300/80 dark:border-gray-700 bg-white/70 dark:bg-gray-900/70 backdrop-blur"
              />
              <span className="absolute left-4 top-3.5 text-gray-400">🔎</span>
            </div>

            {/* Type Chips */}
            <div className="mt-4 flex justify-center">
              <TypeChip />
            </div>
          </div>
        </div>
      </section>

      {/* Grid + Sidebar */}
      <section className="pb-14 px-4 mt-8">
        <div className="max-w-screen-xl mx-auto grid grid-cols-1 md:[grid-template-columns:280px_1fr] gap-8">
          {/* Sidebar Filter */}
          <ProductFilterSidebar filters={filters} setFilters={setFilters} />

          {/* Product Grid */}
          <section>
            <ProductGrid filters={filters} />
          </section>
        </div>
      </section>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}
