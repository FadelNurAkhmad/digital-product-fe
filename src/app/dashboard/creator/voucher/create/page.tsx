"use client";

import Sidebar from "@/components/backend/layout/Sidebar";
import Header from "@/components/backend/layout/Header";
import VoucherForm, { Option } from "@/components/backend/voucher/VoucherForm";
import {useEffect, useMemo, useRef, useState} from "react";
import axios from "axios";
import apiConfig from "@/config/api";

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

export default function VoucherCreate() {
  const [products, setProducts] = useState<Option[]>([])
  const fetchedRef = useRef(false);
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
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchProducts = async () => {
      try {
        const response = await axios.get(`${apiCfg.api.baseUrl}/api/v1/products/all`, {
          headers: { ...authHeaders },
        });
        const data = await response.data?.data;
        const productOptions: Option[] = [];
        console.log(data)
        data.map((item: any) => {
          return productOptions.push({
            id: item.id,
            uuid: item.uuid,
            name: item.name,
            type: item.type.name
          });
        });
        setProducts(productOptions);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    }
    fetchProducts();
  }, [authHeaders, apiCfg])

  return (
    <div
      style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }}
      className="h-full dark:bg-slate-900 theme-transition"
    >
      <Sidebar />
      <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
        <Header
          title="Voucher"
          description="Tambah voucher baru untuk produk digital"

        />

        <div className="max-w-5xl mx-auto px-4 py-6" />

        <div className="mb-5 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Tambah Voucher
          </h1>
        </div>

        {/* Panggil VoucherForm dengan mode 'create' */}
        <VoucherForm mode="create" products={products} />
      </main>
    </div>
  );
}
