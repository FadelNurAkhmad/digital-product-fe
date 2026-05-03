"use client";

import React, {
  Suspense,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import clsx from "clsx";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import Sidebar from "@/components/frontend/my-learning/MyLearningSidebar";
import DashboardView from "@/components/frontend/my-learning/MyLearningDashboard";
import ProfileView from "@/components/frontend/my-learning/MyLearningProfile";
import LearningView from "@/components/frontend/my-learning/MyLearning";
import { MyTransactionHistory as TransactionView } from "@/components/frontend/my-learning/MyTransactionView";
import { useRouter, useSearchParams } from "next/navigation";
import AccessGuard from "@/context/AccessGuard";
import apiConfig from "@/config/api";
import axios from "axios";
import { toast } from "react-toastify";
import {
  AuthContext,
  TOKEN_KEY,
  TS_KEY,
  USER_KEY,
} from "@/context/AuthProvider";
import { role } from "@/constants/role";

type RouteKey = "dashboard" | "profile" | "learning" | "transactions";
const ALLOWED: RouteKey[] = [
  "dashboard",
  "profile",
  "learning",
  "transactions",
];

function Content() {
  const router = useRouter();
  const sp = useSearchParams();
  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);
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

  // SSR-safe default (server dan render-klien pertama sama)
  const [route, setRoute] = useState<RouteKey>("dashboard");

  // Sinkronkan dengan hash setelah mount (menghindari hydration mismatch)
  useEffect(() => {
    const readHash = () => {
      const raw = window.location.hash.replace("#", "") as RouteKey;
      setRoute(ALLOWED.includes(raw) ? raw : "dashboard");
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  // untuk judul halaman (bisa juga pakai useMemo agar tidak perlu hitung ulang setiap render, tapi gak masalah juga kalau dihitung ulang karena ringan)
  const title = useMemo(() => {
    switch (route) {
      case "dashboard":
        return "Dashboard";
      case "profile":
        return "My Profile";
      case "learning":
        return "Pembelajaran Saya";
      case "transactions":
        return "Riwayat Transaksi";
    }
  }, [route]);

  // Toggle sidebar untuk mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Navigasi via sidebar — cukup ganti hash; state akan mengikuti dari efek di atas
  const handleNavigate = (r: RouteKey) => {
    if (typeof window !== "undefined") {
      window.location.hash = r;
      if (window.innerWidth < 768) setSidebarOpen(false);
    }
  };

  const [dashboard, setDashboard] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [rows, setRows] = useState<any>([]);
  const [page, setPage] = useState<number>(1);
  const [limit, setLimit] = useState<number>(3);
  const [totalPage, setTotalPage] = useState<number>(1);
  const [totalData, setTotalData] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const tokenLocal =
    typeof window !== "undefined"
      ? (localStorage.getItem("authToken") ?? "")
      : "";
  const headers = {
    Authorization: tokenLocal ? `Bearer ${tokenLocal}` : "",
    "x-api-key": apiConfig?.api?.xApiKey ?? "",
  };

  const fetchTransactionData = async (p = page, l = limit) => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/orders/by-user`,
        {
          params: { page: p, limit: l },
          headers,
        },
      );

      const d = res?.data?.data;
      if (d) {
        setRows(d.rows ?? []);
        setPage(d.page ?? p);
        setLimit(d.limit ?? l);
        setTotalPage(d.total_page ?? 1);
        setTotalData(d.total_data ?? 0);
      } else {
        setRows([]);
        setTotalPage(1);
        setTotalData(0);
      }
    } catch (err: any) {
      toast.error(err.response.data.message || "Gagal memuat data transaksi");
      console.error("fetchTransactionData error", err);
      setRows([]);
      setTotalPage(1);
      setTotalData(0);
    } finally {
      setLoading(false);
    }
  };

  // const fetchProductData = async () => {
  //   try {
  //     const res = await axios.get(
  //       `${apiConfig.api.baseUrl}/api/v1/user-products`,
  //       { headers },
  //     );

  //     const data = res?.data?.data;
  //     setProducts(data);
  //   } catch (error: any) {
  //     toast.error(error.response.data.message || "Gagal memuat data produk");
  //     console.error(error);
  //   }
  // };

  // 2. Perbaiki fungsi fetchProductData
  const fetchProductData = async () => {
    try {
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/user-products`,
        { headers },
      );

      // Pastikan kita mengambil array-nya.
      // Berdasarkan screenshot, datanya ada di res.data.data
      const data = res?.data?.data || [];
      setProducts(data);
      // console.log("Products Loaded:", data); // Cek di console apakah array muncul
    } catch (error: any) {
      console.error("fetchProductData error", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/dashboards/member-statistic`,
        { headers },
      );

      const data = res?.data?.data;
      setDashboard(data);
    } catch (error: any) {
      toast.error(error.response.data.message || "Gagal memuat data statistik");
      console.error(error);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    fetchProductData();
  }, []);

  useEffect(() => {
    fetchTransactionData(page, limit);
  }, [page, limit]); // Hanya fetch ulang transaksi jika page/limit berubah

  if (!dashboard) {
    return (
      <>
        <Header initialType={initialType} />
        <div className="flex items-center justify-center h-screen w-full">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-primary animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300 font-medium">
              Memuat data...
            </p>
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <AccessGuard roles={["user"]} redirectTo={"/sign-in"}>
        <Header initialType={initialType} />
        <main className="mt-16">
          <section className="py-8 px-4 max-w-screen-xl mx-auto">
            <div className="flex items-center justify-between">
              {/* suppressHydrationWarning agar teks tidak dianggap mismatch saat route berubah setelah mount */}
              <h1 className="text-2xl font-bold" suppressHydrationWarning>
                {title}
              </h1>

              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="md:hidden inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
                aria-expanded={sidebarOpen}
                aria-controls="sidebar"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M3.75 6.75h16.5M3.75 12h10.5M3.75 17.25h16.5"
                  />
                </svg>
                Menu
              </button>
            </div>

            <div className="mt-6 grid md:grid-cols-12 gap-6">
              {/* Sidebar */}
              <aside
                id="sidebar"
                className={clsx(
                  "md:col-span-4 lg:col-span-3",
                  // default: hidden di mobile, block di md ke atas
                  // kalau sidebarOpen true di mobile → tampil (block)
                  sidebarOpen ? "block" : "hidden md:block",
                )}
              >
                <Sidebar active={route} onNavigate={handleNavigate} />
                <div className="hidden md:block lg:sticky lg:top-24" />
              </aside>

              {/* Content */}
              <section className="md:col-span-8 lg:col-span-9">
                {route === "dashboard" && (
                  <DashboardView dashboard={dashboard} />
                )}
                {route === "profile" && <ProfileView />}
                {route === "learning" && (
                  <LearningView productItems={products} />
                )}
                {route === "transactions" && (
                  <TransactionView
                    page={page}
                    limit={limit}
                    totalPage={totalPage}
                    totalData={totalData}
                    rows={rows}
                    setPage={setPage}
                  />
                )}
              </section>
            </div>
          </section>
        </main>
        <Footer />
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
