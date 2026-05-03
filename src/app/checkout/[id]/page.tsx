"use client";

import { useRouter, useSearchParams, useParams } from "next/navigation";
import React, {Suspense, useContext, useEffect, useMemo, useState} from "react";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import axios from "axios";
import apiConfig from "@/config/api";
import {toast} from "react-toastify";
import {AuthContext} from "@/context/AuthProvider";

type PayMethod = "bank_transfer" | "minimarket" | "credit_card" | "ewallet";

function PayRow({
                  checked,
                  onChange,
                  children,
                }: {
  checked: boolean;
  onChange: () => void;
  children: React.ReactNode;
}) {
  return (
    <label
      className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-all"
    >
      <input
        className="peer accent-primary"
        type="radio"
        checked={checked}
        onChange={onChange}
      />
      <span className="flex-1">{children}</span>
      <span className="opacity-0 peer-checked:opacity-100 text-primary text-xs font-semibold">
        Dipilih
      </span>
    </label>
  );
}

function Content() {
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const sp = useSearchParams();
  const params = useParams();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);
  const [item, setItem] = useState<any | null>(null);
  const [method, setMethod] = useState<PayMethod | null>(null);
  const [agree, setAgree] = useState(false);
  const [promoInput, setPromoInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingVoucher, setLoadingVoucher] = useState<boolean>(false);
  const [appliedVoucher, setAppliedVoucher] = useState<{
    code: string;
    percent?: number;
    amount: number;
  } | null>(null);

  const [msg, setMsg] = useState<{
    text: string;
    tone: "ok" | "warn" | "err";
  } | null>(null);

  useEffect(() => {
    if (!productId) return;

    let cancelled = false;
    (async () => {
      try {
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/products/detail/${productId}`,
          { headers: { "x-api-key": apiConfig.api.xApiKey ?? "" } }
        );

        if (cancelled) return;
        const data: any = res?.data?.data ?? null;
        setItem(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat data");
        setItem(null);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [productId]);

  const applyVoucher = async () => {
    const code = (promoInput || "").trim().toUpperCase();
    if (!code) {
      setMsg({ text: "Masukkan kode promo terlebih dahulu.", tone: "warn" });
      return;
    }
    if (!productId) {
      setMsg({ text: "Product ID tidak ditemukan untuk validasi voucher.", tone: "err" });
      return;
    }

    try {
      setLoadingVoucher(true);
      const res = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/product-vouchers/validation`,
        {
          code: code,
          product_id: productId,
        },
        {
          headers: {
            "x-api-key": apiConfig.api.xApiKey ?? "",
          },
        }
      );

      const data = res?.data ?? {};
      if (data?.code === 400 || data?.code === 404) {
        setMsg({ text: data?.message ?? "Voucher tidak valid", tone: "err" });
        setAppliedVoucher(null);
        setLoadingVoucher(false);
        return;
      }

      const payload = data?.data ?? data;
      if (!payload) {
        setMsg({ text: "Respons voucher tidak berisi data valid.", tone: "err" });
        setAppliedVoucher(null);
        setLoadingVoucher(false);
        return;
      }

      let discountPrice = 0;
      let percentValue: any;
      if (typeof payload.discount_price === "number") {
        percentValue = payload.percentage;
        discountPrice = Math.round(payload.discount_price);
      } else {
        setMsg({ text: "Detail diskon tidak ditemukan pada respon voucher.", tone: "err" });
        setAppliedVoucher(null);
        setLoadingVoucher(false);
        return;
      }

      if (discountPrice > subtotal) discountPrice = subtotal;
      setAppliedVoucher({
        code,
        percent: percentValue,
        amount: discountPrice,
      });
      setMsg({ text: "Kode berhasil diterapkan 🎉", tone: "ok" });
      setLoadingVoucher(false);
    } catch (error: any) {
      setLoadingVoucher(false);
      const errMsg =
        error?.response?.data?.message ??
        error?.message ??
        "Gagal memvalidasi voucher.";
      setMsg({ text: errMsg, tone: "err" });
      setAppliedVoucher(null);
    }
  };

  const removeVoucher = () => {
    setAppliedVoucher(null);
    setPromoInput("");
    setMsg(null);
  };

  const adminFee = 15000;
  const subtotal = item?.price ? Math.round(item.price) : 0;
  const discountedSubtotal = appliedVoucher ? appliedVoucher.amount : subtotal;
  const percentDiscount = appliedVoucher && appliedVoucher.percent ? appliedVoucher.percent / 100 : 0;
  const totalDiscount = appliedVoucher ? subtotal * percentDiscount : 0;
  const totalPrice = discountedSubtotal;
  const canPay = useMemo(() => Boolean(method && agree), [method, agree]);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    if (user === null) {
      toast.error("Silakan login terlebih dahulu untuk melanjutkan.");
      setLoading(false);
      return;
    }

    if (!method) {
      toast.error("Silakan pilih metode pembayaran terlebih dahulu.");
      setLoading(false);
      return;
    }

    if (!agree) {
      toast.error("Silakan centang persetujuan S&K dan Privasi terlebih dahulu.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/orders`,
        {
          payment_method: method,
          product_id: productId,
          user_id: user.uuid,
          total_amount: totalPrice,
          use_voucher: !!appliedVoucher,
        },
        {
          headers: {...authHeaders}
        }
      );

      const data = res?.data?.data ?? {};
      if (res.data.code === 201 || res.data.code === 200) {
        window.location.href = `${data.redirect_url}`;
      }
    } catch (error: any) {
      toast.error("Terjadi kesalahan saat melakukan checkout.");
    } finally {
      setLoading(false);
    }
  };

  if (!item) {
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
      <Header initialType={initialType} />
      <main className="mt-16">
        <section className="py-8 px-4 max-w-screen-xl mx-auto mb-16">
          <h1 className="text-2xl font-bold">Checkout</h1>

          <form onSubmit={handleSubmit}>
            <div className="mt-6 grid lg:grid-cols-3 gap-8">
              {/* Kolom kiri */}
              <div className="lg:col-span-2 rounded-2xl border border-gray-200 dark:border-gray-800 p-6">
                <h2 className="font-semibold mb-4">Metode Pembayaran</h2>

                <div className="space-y-3">
                  <PayRow
                    checked={method === "bank_transfer"}
                    onChange={() => setMethod("bank_transfer")}
                  >
                    Virtual Account
                  </PayRow>

                  <PayRow
                    checked={method === "minimarket"}
                    onChange={() => setMethod("minimarket")}
                  >
                    Alfamart / Indomaret
                  </PayRow>

                  <PayRow
                    checked={method === "ewallet"}
                    onChange={() => setMethod("ewallet")}
                  >
                    QRIS ShopeePay
                  </PayRow>

                  <PayRow
                    checked={method === "credit_card"}
                    onChange={() => setMethod("credit_card")}
                  >
                    Kartu Kredit
                  </PayRow>
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm">
                  <input
                    id="agree"
                    type="checkbox"
                    className="rounded border-gray-300 dark:border-gray-700"
                    checked={agree}
                    onChange={(e) => setAgree(e.target.checked)}
                  />
                  <label htmlFor="agree">
                    Saya setuju dengan S&amp;K dan Privasi.
                  </label>
                </div>
              </div>

              {/* Ringkasan */}
              <aside className="rounded-2xl border border-gray-200 dark:border-gray-800 p-6 h-fit">
                <h2 className="font-semibold mb-4">Ringkasan</h2>

                <div className="flex gap-3">
                  <img
                    src={`${item?.image ?? "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=200&q=80"}`}
                    alt="Public Speaking Course"
                    style={{ width: "128px", height: "90px" }}
                    className="rounded-lg border border-gray-200 dark:border-gray-800 object-cover"
                  />
                  <div>
                    <div className="font-semibold">
                      {item?.name ?? "Public Speaking for Beginners"}
                    </div>
                    <div className="text-xs text-gray-500">
                      {item.type} • {item.category}
                    </div>
                  </div>
                </div>

                <div className="my-4 border-t border-gray-200 dark:border-gray-800" />

                {/* Voucher input (menggunakan API validation) */}
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-3">
                    {appliedVoucher ? (
                      <span className="inline-flex items-center gap-2 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-semibold">
                        {appliedVoucher.percent ? `Diskon ${appliedVoucher.percent}% • ${appliedVoucher.code}` : `Diskon • ${appliedVoucher.code}`}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-semibold">
                        Punya kode promo?
                      </span>
                    )}
                    {appliedVoucher && (
                      <button
                        type="button"
                        onClick={removeVoucher}
                        className="text-xs cursor-pointer text-white rounded-full px-2 py-0.5 ml-1 bg-error/80 hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <input
                      type="text"
                      placeholder="CONTOH: MARKET10"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      className="flex-1 rounded-xl border border-gray-300 dark:border-gray-700 px-4 py-2 bg-white/70 dark:bg-gray-900/70 focus:outline-none"
                      style={{ textTransform: "uppercase" }}
                    />
                    <button
                      type="button"
                      onClick={applyVoucher}
                      disabled={loadingVoucher}
                      className="cursor-pointer px-4 py-2 rounded-xl bg-primary text-white disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loadingVoucher ? "Loading..." : "Terapkan"}
                    </button>
                  </div>

                  {msg && (
                    <div
                      className={
                        "mt-2 text-xs " +
                        (msg.tone === "ok"
                          ? "text-success"
                          : msg.tone === "warn"
                            ? "text-warning"
                            : "text-red-500")
                      }
                    >
                      {msg.text}
                      {msg.tone !== "ok" && (
                        <button
                          onClick={() => setMsg(null)}
                          className="text-xs cursor-pointer text-white rounded-full px-2 py-0.5 ml-1 bg-error/80 hover:underline"
                        >
                          Tutup
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex justify-between">
                  <span>Harga</span>
                  <span>
                    Rp{subtotal.toLocaleString("id-ID")}
                  </span>
                </div>

                {appliedVoucher && (
                  <div className="flex justify-between text-emerald-600 font-semibold mt-1">
                    <span>Diskon {appliedVoucher.percent ? `(${appliedVoucher.percent}%)` : ""}</span>
                    <span className="text-emerald-600">Rp{totalDiscount.toLocaleString("id-ID")}</span>
                  </div>
                )}
                <div className="flex justify-between mt-1 border-b-2 border-gray-200 dark:border-gray-800 pb-2">
                  <span>Free Biaya Admin</span>
                  <span className="line-through text-emerald-600">Rp{adminFee.toLocaleString("id-ID")}</span>
                </div>
                <div className="flex justify-between font-semibold mt-2">
                  <span>Total</span>
                  <span>Rp{totalPrice.toLocaleString("id-ID")}</span>
                </div>

                <button
                  type="submit"
                  disabled={!canPay || loading}
                  className="cursor-pointer mt-4 w-full inline-flex justify-center px-5 py-3 rounded-xl bg-primary text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Loading..." : "Konfirmasi & Bayar"}
                </button>
              </aside>
            </div>
          </form>
        </section>
      </main>

      <Footer />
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
