'use client';

import Link from 'next/link';
import React, {useContext, useEffect, useMemo, useState} from 'react';
import Sidebar from '@/components/backend/layout/Sidebar';
import Header from '@/components/backend/layout/Header';
import {PRODUCT_TYPE} from '@/constants/productType';
import {useParams} from "next/navigation";
import apiConfig from "@/config/api";
import axios from "axios";
import {Loader2} from "lucide-react";
import {
  capitalizeFirstWord,
  convertOrderStatusToLabel,
  convertPaymentType,
  indonesianDateFormat
} from "@/helper/helper";
import OrderDetail from "@/components/backend/order/OrderDetail";
import {AuthContext} from "@/context/AuthProvider";
import AccessGuard from "@/context/AccessGuard";

export default function Page() {
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const emptyOrder: any = {
    id: 1,
    user: {
      name: "",
      email: ""
    },
    product: {
      name: "",
      category: {
        name: ""
      },
      type: {
        name: ""
      },
      level: "",
      image: "",
      ebook_page_count: 0,
      webinar_date: "",
      webinar_time: "",
      webinar_duration: "",
      total_sub_modules: 0,
      total_modules: 0
    },
    payment: {
      payment_type: "",
      va_number: "",
      bank: ""
    },
    uuid: "",
    code: "",
    date: "",
    status: 0,
    amount: 0,
    discount_amount: 0
  }

  useEffect(() => {
    async function load() {
      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "";

        const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/orders/${uuid}`,
          {headers}
        );

        const data = res?.data?.data ?? res?.data;
        if (!data) {
          setOrder(emptyOrder);
        } else {
          const mapped = {
            id: data.id,
            user: {
              name: data.user?.name ?? "",
              email: data.user?.email ?? ""
            },
            product: {
              name: data.product?.name ?? "",
              image: data.product?.image ?? "",
              ebook_page_count: data.product?.ebook_page_count ?? 0,
              webinar_date: data.product?.webinar_date ?? "",
              webinar_time: data.product?.webinar_time ?? "",
              webinar_duration: data.product?.webinar_duration ?? "",
              total_sub_modules: data.product?.total_sub_module_duration ?? 0,
              total_modules: data.product?.total_modules ?? 0,
              price: data.product?.price ?? "",
              category: {
                name: data.product?.category?.name ?? ""
              },
              type: {
                name: data.product?.type?.name ?? ""
              },
              level: capitalizeFirstWord(data.product?.level) ?? ""
            },
            payment: {
              payment_type: convertPaymentType(data.payment?.payment_type) ?? "",
              va_number: data.payment?.va_number ?? "Belum tersedia",
              bank: data.payment?.bank ?? ""
            },
            uuid: data.uuid ?? "",
            code: data.code ?? "",
            date: data.date ?? "",
            status: convertOrderStatusToLabel(data.status),
            amount: data.amount ?? 0,
            discount_amount: data.discount_amount ?? 0,
          };
          setOrder(mapped);
        }
      } catch (err) {
        console.error("Failed fetching order:", err);
        setOrder(emptyOrder);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [uuid]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 space-y-3 animate-fade-in">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600"/>
        <p className="text-sm text-slate-600 dark:text-slate-300 animate-pulse">
          Sedang memuat data...
        </p>
      </div>
    );
  }

  return (
    <AccessGuard roles={["creator"] } redirectTo={"/dashboard/sign-in"}>
      <div
        style={{fontFamily: 'Poppins, ui-sans-serif, system-ui'}}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar/>

        <main className="ml-[272px] min-h-screen px-6 pb-8 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title="Detail Order"
            description="Ringkasan transaksi dan informasi pembelian"
          />

          <OrderDetail order={order} role={user.role}/>
        </main>
      </div>
    </AccessGuard>
  );
}
