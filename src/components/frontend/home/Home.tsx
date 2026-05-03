"use client";

import Link from "next/link";
import {capitalizeFirstWord, formatNumberWithDots, indonesianDateFormat} from "@/helper/helper";
import Testimonials from "@/components/frontend/other/Testimonial";
import ExpertVideo from "@/components/frontend/other/ExpertVideo";
import {useEffect, useState} from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import moment from "moment/moment";
import {toast} from "react-toastify";

type ProductType = {
  uuid?: string;
  href: string;
  img: string;
  level?: string;
  title: string;
  price: number;
  crossed: number;
  creator: string;
  badge?: string;
  category?: string;
  time?: string;
  rating?: number;
};

export default function HomeSection() {
  const [eCourse, setECourse] = useState<ProductType[]>([]);
  const [eBook, setEBook] = useState<ProductType[]>([]);
  const [webinar, setWebinar] = useState<ProductType[]>([]);
  const [loading, setLoading] = useState(true);
  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [courseRes, ebookRes, webinarRes] = await Promise.all([
        axios.get(`${apiConfig.api.baseUrl}/api/v1/products/by-type`, {
          headers: { "x-api-key": apiConfig?.api?.xApiKey ?? "" },
          params: { code: "e-course", limit: 4 },
        }),
        axios.get(`${apiConfig.api.baseUrl}/api/v1/products/by-type`, {
          headers: { "x-api-key": apiConfig?.api?.xApiKey ?? "" },
          params: { code: "e-book", limit: 4 },
        }),
        axios.get(`${apiConfig.api.baseUrl}/api/v1/products/by-type`, {
          headers: { "x-api-key": apiConfig?.api?.xApiKey ?? "" },
          params: { code: "webinar", limit: 3 },
        }),
      ]);

      // --- eCourse ---
      const eCourseData = courseRes?.data?.data ?? [];
      const mappedECourse = eCourseData.map((item: any) => ({
        href: `/product-detail/course/${item.uuid}`,
        img: item?.image,
        level: capitalizeFirstWord(item?.level) + " • " + item?.category,
        title: item?.name,
        price: item?.discount_price != 0 ? item?.discount_price : item?.price,
        crossed: item?.discount_price != 0 ? item?.price : 0,
        creator: item?.author,
        badge: "Popular",
        rating: item?.rating,
      }));

      // --- eBook ---
      const eBookData = ebookRes?.data?.data ?? [];
      const mappedEBook = eBookData.map((item: any) => ({
        href: `/product-detail/ebook/${item.uuid}`,
        img: item?.image,
        level: capitalizeFirstWord(item?.level) + " • " + item?.category,
        title: item?.name,
        price: item?.discount_price != 0 ? item?.discount_price : item?.price,
        crossed: item?.discount_price != 0 ? item?.price : 0,
        creator: item?.author,
        badge: "Popular",
        rating: item?.rating,
      }));

      // --- Webinar ---
      const webinarData = webinarRes?.data?.data ?? [];
      const mappedWebinar = webinarData.map((item: any) => ({
        href: `/product-detail/webinar/${item.uuid}`,
        img: item?.image,
        time:
          indonesianDateFormat(item.webinar_date, "date") +
          " • " +
          moment(item.webinar_time, "HH:mm:ss").format("HH:mm") +
          " WIB",
        title: item?.name,
        price: item?.discount_price != 0 ? item?.discount_price : item?.price,
        crossed: item?.discount_price != 0 ? item?.price : 0,
        creator: item?.author,
      }));

      // Set semua state sekaligus
      setECourse(mappedECourse);
      setEBook(mappedEBook);
      setWebinar(mappedWebinar);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ?? err?.message ?? "Terjadi kesalahan";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  return (
    <>
      {/* SECTION: E-Course Pilihan */}
      <section className="max-w-screen-xl mx-auto px-4 pt-4 mt-5">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold flex items-center justify-center gap-2">
            🎓 E-Course Pilihan
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Pilihan kursus online terbaik yang bisa membantu meningkatkan skill
            kamu.
          </p>
        </div>

        <div className="mt-6 mb-4 flex justify-end">
          <Link
            href="/products?type=course"
            className="text-primary hover:text-primaryDark text-sm font-medium"
          >
            Lihat semua →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            // Skeleton loading state
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`skeleton-${i}`}
                className="relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 animate-pulse"
              >
                <div className="w-full aspect-video bg-slate-200 dark:bg-slate-700" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : eCourse && eCourse.length > 0 ? (
            eCourse.map((c: any, i: any) => (
              <Link
                key={i}
                href={c.href}
                className="group relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 card-hover"
              >
                <img
                  className="w-full aspect-video object-cover"
                  src={c.img}
                  alt={c.title}
                />
                <div className="p-4">
                  <div className="text-[12px] text-gray-500 dark:text-gray-300">
                    {c.level}
                  </div>
                  <h3 className="mt-1 font-semibold group-hover:underline">
                    {c.title}
                  </h3>
                  <div className="mt-2 font-bold flex items-center gap-2">
                    {c.crossed != 0 && (
                      <span className="text-gray-400 line-through">
                        Rp {formatNumberWithDots(c.crossed)}
                      </span>
                    )}
                    <span>Rp {formatNumberWithDots(c.price)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300 mt-8">
                    <span className="truncate pr-2">{c.creator}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <svg
                        className="w-4 h-4 text-amber-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.967 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.88 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="tabular-nums">({c.rating})</span>
                    </span>
                  </div>
                </div>
                {c.badge && (i === 1 || i === 3) && (
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-success text-white">
                    {c.badge}
                  </span>
                )}
              </Link>
            ))
          ) : (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-6">
              Belum ada course yang tersedia.
            </p>
          )}
        </div>
      </section>

      {/* SECTION: E-Book */}
      <section className="max-w-screen-xl mx-auto px-4 pt-10">
        <div className="text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold flex items-center justify-center gap-2">
            📘 E-Book Rekomendasi
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            E-book pilihan yang bisa menjadi referensi belajar praktis dan
            mendalam.
          </p>
        </div>

        <div className="mt-6 mb-4 flex justify-end">
          <Link
            href="/products?type=ebook"
            className="text-primary hover:text-primaryDark text-sm font-medium"
          >
            Lihat semua →
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            // Skeleton loading state
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`ebook-skeleton-${i}`}
                className="relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 animate-pulse"
              >
                <div className="w-full aspect-video bg-slate-200 dark:bg-slate-700" />
                <div className="p-4 space-y-3">
                  <div className="h-3 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded" />
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                    <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                  </div>
                </div>
              </div>
            ))
          ) : eBook && eBook.length > 0 ? (
            eBook.map((b, i) => (
              <Link
                key={i}
                href={b.href}
                className="group relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 card-hover"
              >
                <img
                  className="w-full aspect-video object-cover"
                  src={b.img}
                  alt={b.title}
                />
                <div className="p-4">
                  <div className="text-[12px] text-gray-500 dark:text-gray-300">
                    {b.level}
                  </div>
                  <h3 className="mt-1 font-semibold group-hover:underline">
                    {b.title}
                  </h3>
                  <div className="mt-2 font-bold flex items-center gap-2">
                    {b.crossed != 0 && (
                      <span className="text-gray-400 line-through">
                        Rp {formatNumberWithDots(b.crossed)}
                      </span>
                    )}
                    <span>Rp {formatNumberWithDots(b.price)}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300 mt-8">
                    <span className="truncate pr-2">{b.creator}</span>
                    <span className="inline-flex items-center gap-1 whitespace-nowrap">
                      <svg
                        className="w-4 h-4 text-amber-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.967 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.88 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="tabular-nums">({b.rating})</span>
                    </span>
                  </div>
                </div>
                {b.badge && (i === 1 || i === 3) && (
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-success text-white">
                    {b.badge}
                  </span>
                )}
              </Link>
            ))
          ) : (
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-6">
              Belum ada eBook yang tersedia.
            </p>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden mt-10">
        {/* latar lembut */}
        <div className="absolute inset-0 -z-20 bg-gradient-to-br from-primary/10 via-accent/10 to-white dark:from-primary/15 dark:via-blue-900/20 dark:to-gray-950" />
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 -left-24 w-[42rem] h-[42rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 w-[46rem] h-[46rem] rounded-full bg-accent/20 blur-3xl" />
        </div>

        <div className="max-w-screen-xl mx-auto px-4 py-14">
          {/* >>> Perhatikan kelas grid di sini <<< */}
          <div className="grid lg:grid-cols-[1.1fr_1.9fr] gap-10 items-start">
            {/* Kiri: judul & CTA */}
            <div>
              <h2 className="text-[34px] md:text-5xl font-extrabold leading-tight text-gray-900 dark:text-white">
                Webinar Yang Akan
                <br />
                Datang
              </h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-md">
                Bergabunglah dalam webinar mendatang untuk mendapatkan wawasan
                terbaru dari para ahli.
              </p>
              <a
                href="/products?type=webinar"
                className="mt-8 inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-primary text-white hover:bg-primaryDark shadow-glow"
              >
                Lihat Semua <span>→</span>
              </a>
            </div>

            {/* Kanan: grid 3 kartu */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {loading ? (
                // Skeleton loading state
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={`webinar-skeleton-${i}`}
                    className="relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 animate-pulse"
                  >
                    <div className="absolute top-3 left-3 z-10 h-5 w-12 bg-slate-200 dark:bg-slate-700 rounded-full" />
                    <div className="w-full aspect-video bg-slate-200 dark:bg-slate-700" />
                    <div className="p-4 space-y-3">
                      <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                      <div className="h-4 w-3/4 bg-slate-200 dark:bg-slate-700 rounded" />
                      <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                      <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded mt-4" />
                    </div>
                  </div>
                ))
              ) : webinar && webinar.length > 0 ? (
                webinar.map((w, i) => (
                  <a
                    key={i}
                    href={w.href}
                    className="group rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 card-hover relative"
                  >
                    <span className="absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-grape text-white">
                      Live
                    </span>
                    <img
                      className="w-full aspect-video object-cover"
                      src={w.img}
                      alt=""
                    />
                    <div className="p-4">
                      <div className="text-[12px] text-gray-500 dark:text-gray-300">
                        {w.time}
                      </div>
                      <h3 className="mt-1 font-semibold group-hover:underline">
                        {w.title}
                      </h3>
                      <div className="mt-2 font-bold flex items-center gap-2">
                        {w.crossed != 0 && (
                          <span className="text-gray-400 line-through">
                        Rp {formatNumberWithDots(w.crossed)}
                      </span>
                        )}
                        <span>Rp {formatNumberWithDots(w.price)}</span>
                      </div>
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-300 mt-8">
                        {w.creator}
                      </div>
                    </div>
                  </a>
                ))
              ) : (
                <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-6">
                  Belum ada webinar yang tersedia.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: Testimoni + Expert Video */}
      <section className="relative overflow-hidden">
        <div className="max-w-screen-xl mx-auto px-4 py-14">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-extrabold">
              Testimoni Pengguna
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Mereka yang telah belajar di MarketEdu berbagi pengalaman.
            </p>
          </div>
          <Testimonials />
        </div>
      </section>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-20 -left-24 w-[42rem] h-[42rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-32 -right-24 w-[46rem] h-[46rem] rounded-full bg-accent/20 blur-3xl" />
        </div>

        <div className="max-w-screen-xl mx-auto px-4 py-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-extrabold">
              Rekomendasi Para Ahli
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Pendapat para ahli tentang MarketEdu.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <ExpertVideo ytId="dJYkswPkL18" />
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-primary/10 text-primary dark:bg-primary/20 dark:text-blue-300">
                CEO & Founder di MarketEdu
              </span>
              <h3 className="mt-4 text-3xl md:text-4xl font-extrabold">
                Nessie Judge
              </h3>
              <p className="mt-4 text-gray-700 dark:text-gray-300 leading-relaxed">
                Perkembangan dunia bisnis yang sangat cepat membuat karyawan dan
                SDM harus siap beradaptasi secara terus-menerus. Dibutuhkan
                fasilitas pembelajaran yang terus happy dan produktif, bisa
                diakses kapan saja, dan nyaman untuk dinikmati. MarketEdu
                membantu menjawab kondisi seperti ini melalui kurasi konten yang
                relevan, mentor berpengalaman, serta kemudahan akses lintas
                perangkat.
              </p>
              <ul className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-gray-300">
                {[
                  "Kurasi mentor & materi berkualitas",
                  "Akses fleksibel (web & mobile)",
                  "Update rutin & sertifikat",
                  "Cocok untuk skilling & reskilling",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <span className="text-primary">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-screen-xl mx-auto px-4 pt-14 pb-16">
        <div className="grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Butuh bantuan? Hubungi kami di whatsapp atau cek jawaban cepat
              berikut.
            </p>
            <a
              href="https://wa.me/6281234567890"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center gap-2 mt-5 px-5 py-3 rounded-2xl bg-primary text-white shadow-glow hover:bg-primaryDark"
            >
              {/* ikon wa */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M20.52 3.48A11.82 11.82 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.16 1.6 5.98L0 24l6.21-1.62A11.88 11.88 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.19-1.24-6.19-3.48-8.52zM12 22a9.88 9.88 0 0 1-5.05-1.39l-.36-.21-3.69.96.99-3.6-.23-.37A9.86 9.86 0 0 1 2 12c0-5.52 4.48-10 10-10 2.67 0 5.18 1.04 7.07 2.93C20.96 6.82 22 9.33 22 12c0 5.52-4.48 10-10 10zm5.27-7.48c-.29-.15-1.71-.84-1.98-.94s-.46-.15-.66.15c-.2.29-.76.94-.93 1.13-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.32-1.44-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.13-.6.14-.14.29-.34.44-.51.15-.17.2-.29.29-.48.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.91-2.18-.24-.58-.49-.5-.66-.51-.17-.01-.37-.01-.57-.01s-.52.07-.8.37c-.29.29-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.13 3.25 5.16 4.55.72.31 1.28.49 1.71.62.72.23 1.37.2 1.89.12.58-.09 1.71-.7 1.95-1.38.24-.68.24-1.27.17-1.38-.07-.12-.27-.19-.56-.34z" />
              </svg>
              Hubungi Kami
            </a>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Bagaimana cara akses materi setelah membeli?",
                a: "Setelah pembayaran tercatat, materi muncul di menu My Learning. Klik untuk menonton atau mengunduh.",
              },
              {
                q: "Metode pembayaran apa saja yang didukung?",
                a: "Virtual Account, QRIS, dan e-wallet populer. Semua instan & otomatis.",
              },
              {
                q: "Apakah ada garansi?",
                a: "Ada garansi 7 hari untuk kendala akses—kami bantu sampai beres.",
              },
            ].map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4"
              >
                <summary className="font-semibold cursor-pointer flex items-center justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 rounded-xl">
                  <span>{f.q}</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 text-gray-400 transition-transform duration-300 group-open:rotate-180"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </summary>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}