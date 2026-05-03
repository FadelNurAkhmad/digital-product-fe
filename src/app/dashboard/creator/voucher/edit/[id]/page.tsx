"use client";

import Sidebar from "@/components/backend/layout/Sidebar";
import Header from "@/components/backend/layout/Header";
import VoucherForm, { Option } from "@/components/backend/voucher/VoucherForm";
import AccessGuard from "@/context/AccessGuard";
import {useEffect, useMemo, useRef, useState} from "react";
import apiConfig from "@/config/api";
import axios from "axios";
import {useParams} from "next/navigation";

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

export default function VoucherPage() {
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const MODE: 'create' | 'edit' = 'edit';
  const [voucher, setVoucher] = useState(null)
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

    const fetchVouchers = async () => {
      try {
        const response = await axios.get(`${apiCfg.api.baseUrl}/api/v1/product-vouchers/${uuid}`, {
          headers: { ...authHeaders },
        });
        const data = await response.data?.data;
        const voucherOptions: any = {
          id: data.id,
          uuid: data.uuid,
          title: data.title,
          code: data.code,
          percentage: data.percentage,
          end_date: data.end_date,
          is_active: data.is_active,
          products: data.product_voucher_details.map((pd: any) => pd.product.id)
        };
        setVoucher(voucherOptions);
      } catch (error) {
        console.error("Error fetching voucher:", error);
      }
    }
    fetchProducts();
    fetchVouchers();
  }, [authHeaders, apiCfg])

  return (
    <AccessGuard roles={["creator"]} redirectTo={"/dashboard/sign-in"}>
      <div
        style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar />
        <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title="Voucher"
            description="Kelola voucher dan penawaran"
          />

          <div className="max-w-5xl mx-auto px-4 py-6" />

          <div className="mb-5 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {MODE === 'edit' ? 'Edit Voucher' : 'Buat Voucher'}
            </h1>
          </div>

          <VoucherForm
            mode={MODE}
            products={products}
            initial={MODE === 'edit' ? voucher as any : undefined}
          />
        </main>
      </div>
    </AccessGuard>
  );
}
