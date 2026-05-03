'use client';

import Link from "next/link";
import {useContext, useEffect, useMemo, useState} from "react";
import {AuthContext} from "@/context/AuthProvider";
import apiConfig from "@/config/api";
import axios from "axios";

const toRupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');
export default ({
                  onOpenPreview,
                  category,
                  isDiscount = true,
                  normalPrice,
                  discountPrice,
                  percentage,
                  linkPreview,
                  uuid,
                  voucherCode
                }: {
  onOpenPreview: (url: string) => void;
  category: string;
  isDiscount?: boolean;
  linkPreview?: string;
  uuid: string;
  normalPrice: number;
  discountPrice: number;
  percentage: number;
  voucherCode?: string;
}) => {
  isDiscount = isDiscount ?? true;
  const price = isDiscount ? discountPrice : normalPrice;
  const [isPurchased, setIsPurchased] = useState(false);
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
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

  useEffect(() => {
    (async () => {
      if (!user) return;
      try {
        const res = await axios.get(`${apiConfig.api.baseUrl}/api/v1/products/user/${user.uuid}/product/${uuid}`, {
          headers: {...authHeaders},
        });
        setIsPurchased(!!res?.data?.data.is_purchased);
      } catch (error) {
        console.error(error);
      }
    })();
  }, [authHeaders, user, uuid]);
  return (
    <aside className="lg:sticky lg:top-24 self-start">
      <div
        className="rounded-3xl border border-gray-200 dark:border-gray-800 p-6 bg-white/80 dark:bg-gray-900/80 backdrop-blur shadow-glow">
        <div className="flex items-center gap-2">
          {isDiscount && (
            <span className="px-2 py-0.5 text-xs rounded-md bg-amber text-white">
              Diskon {percentage}%
            </span>
          )}
          <span className="text-xs px-2 py-0.5 rounded-md bg-primary/10 text-primary">
            Terbatas
          </span>
        </div>

        <div className="mt-3">
          {isDiscount && (
            <div className="text-sm line-through text-gray-400">{toRupiah(normalPrice)}</div>
          )}
          <div className="text-3xl font-extrabold tracking-tight">{toRupiah(price)}</div>
        </div>

        {isPurchased ? (
          <Link
            href={`/my-learning`}
            className="mt-6 inline-flex w-full justify-center items-center gap-2 px-5 py-3 rounded-2xl bg-primary text-white shadow-glow hover:opacity-95 transition"
          >
            <i className="fa-solid fa-graduation-cap"></i> Lanjut Belajar
          </Link>
        ) : (
          <Link
            href={`/checkout/${uuid}`}
            className="mt-6 inline-flex w-full justify-center items-center gap-2 px-5 py-3 rounded-2xl bg-primary text-white shadow-glow hover:opacity-95 transition"
          >
            <i className="fa-solid fa-cart-shopping"></i> Beli Sekarang
          </Link>
        )}

        {category === 'course' && (
          <button
            style={{cursor: 'pointer'}}
            onClick={() => onOpenPreview(linkPreview as string)}
            className="border-gray-200 mt-2 inline-flex w-full justify-center items-center gap-2 px-5 py-3 rounded-2xl border"
            aria-controls="previewModal"
          >
            ▶ Lihat Preview
          </button>
        )}

        <ul className="mt-5 space-y-2 text-sm">
          <li className="flex items-start gap-2"><span className="text-primary">✔</span> Akses seumur hidup</li>
          <li className="flex items-start gap-2"><span className="text-primary">✔</span> Komunitas diskusi</li>
          <li className="flex items-start gap-2"><span className="text-primary">✔</span> Banyak bonus spesial</li>
        </ul>

        <div className="mt-5 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 text-xs text-gray-600 dark:text-gray-400">
          {voucherCode ? (
            <>
              Pakai kode voucher ini <b>{voucherCode}</b> untuk dapat diskon.
            </>
            ) : (
            <>
              <b>Garansi 30 hari</b> uang kembali 100% jika tidak puas.
            </>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><i
            className="fa-solid fa-bookmark"></i> Simpan
          </button>
          <button className="cursor-pointer px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"><i
            className="fa-solid fa-share"></i> Bagikan
          </button>
        </div>
      </div>
    </aside>
  );
}
