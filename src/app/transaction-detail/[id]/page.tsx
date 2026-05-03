'use client'
import ProductCard from "@/components/frontend/transaction-detail/ProductCard";
import StatusPanel from "@/components/frontend/transaction-detail/StatusPanel";
import PaymentBreakdown from "@/components/frontend/transaction-detail/PaymentBreakdown";
import { PaymentMobileCard, PaymentTable } from "@/components/frontend/transaction-detail/PaymentTable";
import HelpSidebar from "@/components/frontend/transaction-detail/HelpSidebar";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import Link from "next/link";
import React, {Suspense, useContext, useEffect, useMemo, useState} from "react";
import {useParams, useRouter, useSearchParams} from "next/navigation";
import apiConfig from "@/config/api";
import axios from "axios";
import {
  convertPaymentType,
  indonesianDateFormat
} from "@/helper/helper";
import {Loader2} from "lucide-react";
import AccessGuard from "@/context/AccessGuard";
import {AuthContext, TOKEN_KEY, TS_KEY, USER_KEY} from "@/context/AuthProvider";
import {role} from "@/constants/role";

function Content() {
  const sp = useSearchParams();
  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const [order, setOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const loadingLogin = ctx?.loading;

  useEffect(() => {
    if (!loadingLogin && !user && user?.role !== role.User) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TS_KEY);
      router.push("/sign-in");
    }
  }, [user, router]);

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
          setOrder(null);
        } else {
          setOrder(data);
        }
      } catch (err) {
        console.error("Failed fetching order:", err);
        setOrder(null);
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
    <>
      <AccessGuard roles={["user"]} redirectTo={"/sign-in"}>
        <Header initialType={initialType} />

        <main>
          <section className="py-8 px-4 max-w-screen-xl mx-auto mt-16">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h1 className="text-2xl font-bold">Detail Riwayat Pembelian</h1>
                <p className="text-sm text-gray-500 dark:text-white/60">Ringkasan dan status pesanan Anda.</p>
              </div>
              <Link
                href="/my-learning#transactions"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-sm"
              >
                ← Kembali ke Riwayat
              </Link>
            </div>

            {/* GRID: Ringkasan + Status */}
            <div className="mt-6 grid lg:grid-cols-3 gap-6">
              {/* Ringkasan + Kartu Produk */}
              <div className="lg:col-span-2 rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
                <ProductCard trx={order} />

                {/* Ringkasan Order */}
                <div className="mt-6 grid sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
                    <div className="text-gray-500 dark:text-white/60 text-sm">Order ID</div>
                    <div className="mt-1 text-base font-semibold break-all">{order.code}</div>
                  </div>
                  <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
                    <div className="text-gray-500 dark:text-white/60 text-sm">Tanggal</div>
                    <div className="mt-1 text-base font-semibold">{indonesianDateFormat(order.date, 'datetime')} WIB</div>
                  </div>
                </div>

                <div className="mt-4 grid sm:grid-cols-3 gap-4 text-sm">
                  <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
                    <div className="text-gray-500 dark:text-white/60">Tipe</div>
                    <div className="mt-1 font-semibold">{order.product.type.name}</div>
                  </div>
                  <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
                    <div className="text-gray-500 dark:text-white/60">Metode</div>
                    <div className="mt-1 font-semibold">{(order.payment.payment_type === "bank_transfer") ? `${convertPaymentType(order.payment.payment_type)} (${order.payment.bank.toUpperCase()})` : convertPaymentType(order.payment.payment_type)}</div>
                  </div>
                  <div className="rounded-xl bg-gray-50 dark:bg-white/5 p-4">
                    <div className="text-gray-500 dark:text-white/60">Nomor Virtual Account</div>
                    <div className="mt-1 font-semibold">{(order.payment.payment_type === "bank_transfer") ? order.payment.va_number : "-"}</div>
                  </div>
                </div>
              </div>

              {/* PANEL STATUS */}
              <StatusPanel trx={
                {
                  status: order.status,
                  orderId: order.code,
                  expiresAt: indonesianDateFormat(order.payment.expired_at, 'datetime'),
                  type: order.product.type.name,
                  date: indonesianDateFormat(order.date, 'datetime'),
                }} />
            </div>

            {/* RINCIAN & BANTUAN */}
            <div className="mt-6 grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
                <PaymentBreakdown price={order.product.price} code={order.voucher_code} discount={order.discount_amount} />
                <PaymentTable row={order} />
                <PaymentMobileCard row={order} />
              </div>

              <HelpSidebar/>
            </div>
          </section>
        </main>

        <Footer/>
      </AccessGuard>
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
