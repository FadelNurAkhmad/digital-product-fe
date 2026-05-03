'use client';

import React, {useEffect, useState} from 'react';
import Link from 'next/link';
import Sidebar from '@/components/backend/layout/Sidebar';
import Header from '@/components/backend/layout/Header';
import CurriculumPanel from "@/components/backend/product/CurriculumPanel";
import Swal from "sweetalert2";
import axios from "axios";
import {useParams, useRouter} from "next/navigation";
import apiConfig from "@/config/api";
import {PRODUCT_TYPE} from "@/constants/productType";
import {toast} from "react-toastify";
import {Loader2} from "lucide-react";

type ProductType = 'E-Course' | 'E-Book' | 'Webinar';
type Status = 'Disetujui' | 'Perlu ditinjau' | 'Ditolak';

export default function ProductDetailPage() {
  const router = useRouter();
  const params = useParams();
  const productUUID = Array.isArray(params.id) ? params.id[0] : params.id;

  const [loading, setLoading] = useState(true);
  const [loadingApprove, setLoadingApprove] = useState(false);
  const [loadingReject, setLoadingReject] = useState(false);
  const [data, setData] = useState<any>(null);
  const [adminNote, setAdminNote] = useState<string>('');

  // === Fetch Data dari API ===
  useEffect(() => {
    async function fetchProduct() {
      const url = `${apiConfig.api.baseUrl}/api/v1/products/${productUUID}`
      try {
        setLoading(true);
        const res = await axios.get(
          url,
          {
            headers: {
              "x-api-key": apiConfig.api.xApiKey ?? "",
              Authorization: `Bearer ${localStorage.getItem("authToken") ?? ""}`,
            },
          }
        );

        const p = res.data?.data;
        if (!p) return;

        // === Mapping API response ke format UI ===
        const typeMap: Record<string, ProductType> = {
          "e-course": "E-Course",
          "e-book": "E-Book",
          "webinar": "Webinar",
        };

        const mapped = {
          id: p.id,
          uuid: p.uuid,
          code: p.code,
          name: p.name,
          cover: p.image ? p.image : "https://via.placeholder.com/300",
          category: p.category?.name ?? "-",
          productType: typeMap[p.type?.code] ?? "E-Course",
          creatorName: p.author?.name ?? "-",
          status:
            p.status === 200
              ? ("Disetujui" as Status)
              : p.status === 100
                ? ("Perlu ditinjau" as Status)
                : ("Ditolak" as Status),
          level: p.level,
          price: p.price,
          shortDesc: p.description,
          learnPoints: p.product_learn_points?.map((lp: any) => lp.name) ?? [],
          audience: p.product_audiences?.map((a: any) => a.name) ?? [],

          // khusus type
          pages: p.ebook_page_count ?? 0,
          webinarMinutes: p.webinar_duration ?? 0,
          webinarDate: p.webinar_date ?? null,
          webinarTime: p.webinar_time ?? null,

          // Kurikulum e-course
          curriculum:
            p.product_e_course_materials?.map((sec: any) => ({
              title: sec.title,
              meta: `${sec.product_e_course_sub_materials?.length ?? 0} Video`,
              items:
                sec.product_e_course_sub_materials?.map((sm: any) => ({
                  title: sm.title,
                  kind: "Video" as const,
                  duration: sm.duration,
                  video_url: sm.video_url,
                  locked: false,
                })) ?? [],
            })) ?? [],
        };

        setData(mapped);
      } catch (err) {
        console.error("❌ Error fetch product:", err);
      } finally {
        setLoading(false);
      }
    }
    if (productUUID) fetchProduct();
  }, [productUUID]);

  const currency = (n: number) =>
    n.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 space-y-3 animate-fade-in">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 dark:text-slate-300 animate-pulse">
          Sedang memuat data produk...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center text-rose-500">
        Gagal memuat data produk.
      </div>
    );
  }

  const statusChip =
    data.status === 'Disetujui'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
      : data.status === 'Perlu ditinjau'
        ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
        : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300';

  const isReview = data.status === 'Perlu ditinjau';
  const disabledCls = isReview ? '' : 'opacity-50 cursor-not-allowed';

  async function handleApproval(
    status: number,
    successMessage: string,
    setLoading: (loading: boolean) => void,
    requireNote: boolean = false
  ) {
    if (requireNote && !adminNote.trim()) {
      await Swal.fire({
        icon: 'warning',
        title: 'Catatan wajib diisi',
        text: 'Harap isi catatan alasan penolakan terlebih dahulu.',
        confirmButtonColor: '#F59E0B',
      });
      return;
    }

    const { isConfirmed } = await Swal.fire({
      title: status === 200 ? 'Setujui Produk?' : 'Tolak Produk?',
      text: status === 200
        ? 'Apakah Anda yakin ingin menyetujui produk ini?'
        : 'Apakah Anda yakin ingin menolak produk ini?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, Lanjutkan',
      cancelButtonText: 'Batal',
      confirmButtonColor: status === 200 ? '#10B981' : '#EF4444',
      cancelButtonColor: '#6B7280'
    });

    if (!isConfirmed) return;

    try {
      setLoading(true);
      const token = localStorage.getItem("authToken") ?? "";
      const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const payload = { status, note: adminNote };
      const url = `${apiConfig.api.baseUrl}/api/v1/products/approval/${productUUID}`;

      await axios.patch(url, payload, { headers });

      toast.success(successMessage);
      router.push("/dashboard/admin/product");
    } catch (err: any) {
      console.error("❌ Error approval:", err);
      alert(err?.response?.data?.message ?? "Terjadi kesalahan saat approval produk");
    } finally {
      setLoading(false);
    }
  }
  return (
    <div
      style={{ fontFamily: 'Poppins, ui-sans-serif, system-ui' }}
      className="h-full dark:bg-slate-900 theme-transition"
    >
      <Sidebar />

      <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
        <Header
          title="Detail Produk"
          description="Ringkasan informasi produk digital"
        />

        {/* Breadcrumb */}
        <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/dashboard/admin" className="hover:underline">Dashboard</Link>
          <span className="mx-2">/</span>
          <Link href="/dashboard/admin/product" className="hover:underline">Produk</Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">Detail Produk</span>
        </div>

        {/* Grid 2 kolom */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Kiri (konten utama) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hero Card */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col gap-5 md:flex-row">
                {/* Cover */}
                <div className="w-full md:w-[320px] shrink-0">
                  <div className="overflow-hidden rounded-xl ring-1 ring-slate-100 dark:ring-slate-700">
                    <img
                      src={data.cover}
                      alt={data.name}
                      className="h-56 w-full object-cover md:h-[238px]"
                    />
                  </div>
                </div>

                {/* Info kanan dari cover */}
                <div className="flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
                      {data.category}
                    </span>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                      {data.productType}
                    </span>
                    <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                      {data.level}
                    </span>
                  </div>

                  <h1 className="text-xl mt-3 md:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {data.name}
                  </h1>

                  <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    <span className="font-medium text-slate-700 dark:text-slate-200">Pembuat: </span>
                    {data.creatorName}
                  </div>

                  {/* Info singkat di bawah cover */}
                  <div className="mt-3">
                    <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Cocok untuk
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {data.audience.map((a: string, i: number) => (
                        <span
                          key={i}
                          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Deskripsi</h4>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{data.shortDesc}</p>
              </div>

              <div className="mt-5">
                <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">Apa yang dipelajari</h4>
                <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                  {data.learnPoints.map((p: string, i: number) => <li key={i}>{p}</li>)}
                </ul>
              </div>
            </div>

            {/* Kurikulum */}
            {data.productType.toLowerCase() === PRODUCT_TYPE.COURSE.toLowerCase() && (
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Kurikulum</h3>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="hidden sm:inline">Klik bagian untuk buka/tutup</span>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <CurriculumPanel curriculums={data.curriculum} />
                </div>
              </div>
            )}
          </div>

          {/* Kanan */}
          <div className="space-y-6">
            {/* Ringkasan harga */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">Ringkasan</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Kode</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{data.code}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Kategori</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{data.category}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Tipe</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{data.productType}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Status</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusChip}`}>{data.status}</span>
                </div>
                <div className="my-3 h-px bg-slate-100 dark:bg-slate-700"/>
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 dark:text-slate-200 font-semibold">Harga</span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-white">{currency(data.price)}</span>
                </div>
              </div>

              {/* Catatan */}
              <div className="mt-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Catatan (wajib diisi saat menolak)
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={3}
                  placeholder="Tuliskan alasan penolakan di sini..."
                  className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-200 dark:border-slate-700 dark:bg-slate-900"
                />
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => handleApproval(200, "Produk berhasil disetujui.", setLoadingApprove)}
                  disabled={!isReview || loadingApprove}
                  className={`${isReview ? 'cursor-pointer': ''} flex-1 rounded-full px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60 bg-primary ${disabledCls}`}
                >
                  <i className="fa fa-check mr-2"/> {loadingApprove ? "Loading..." : "Setujui"}
                </button>
                <button
                  onClick={() => handleApproval(300, "Produk berhasil ditolak.", setLoadingReject, true)}
                  disabled={!isReview || loadingReject}
                  className={`${isReview ? 'cursor-pointer': ''} flex-1 rounded-full px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-600/60 dark:hover:bg-rose-500 ${disabledCls}`}
                >
                  <i className="fa fa-times mr-2"/> {loadingReject ? "Loading..." : "Tolak"}
                </button>
              </div>
            </div>

            {/* Catatan produk */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Catatan Produk</h4>
              <ul className="list-disc pl-5 text-sm text-slate-600 dark:text-slate-300 space-y-1">
                <li>Pastikan materi selalu up-to-date dan bebas pelanggaran hak cipta.</li>
                <li>Untuk E-Course, sertakan file pendukung (template/worksheet) bila ada.</li>
                <li>Gunakan thumbnail yang jelas serta ringkas (maks 120 karakter) untuk setiap video.</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
