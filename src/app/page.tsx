import Header from "@/components/frontend/layout/Header";
import Link from "next/link";
import Footer from "@/components/frontend/layout/Footer";
import CountUp from "@/components/frontend/other/CountUp";
import HomeSection from "@/components/frontend/home/Home";
import {Suspense} from "react";

const stats = [
  { v: 12000, l: "Pengguna", suffix: "" },
  { v: 450, l: "Konten" },
  { v: 4.8, l: "Rating", suffix: "/5" },
];

export default function Home() {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>

      {/* HERO */}
      <section className="relative overflow-hidden mt-14">
        {/* background gradient & bubbles */}
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/10 via-accent/10 to-white dark:from-primary/20 dark:via-blue-900/20 dark:to-gray-950" />
        <div className="pointer-events-none absolute -top-24 -left-24 w-[42rem] h-[42rem] rounded-full bg-primary/15 blur-3xl -z-10" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 w-[48rem] h-[48rem] rounded-full bg-accent/20 blur-3xl -z-10" />

        <div className="max-w-screen-xl mx-auto px-4 py-10 md:py-16">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            {/* left */}
            <div>
              <div className="relative">
                <input
                  className="w-full md:w-[420px] pl-11 pr-4 py-3 rounded-2xl border border-gray-300/80 dark:border-gray-700 bg-white/80 dark:bg-gray-900/70 backdrop-blur"
                  placeholder="Cari skill yang ingin kamu kuasai"
                />
                <span className="absolute left-3.5 top-3.5 text-gray-400">
                  🔎
                </span>
              </div>

              <h1 className="mt-5 text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Belajar Praktis.{" "}
                <span className="text-primary">Hasil Nyata.</span>
              </h1>
              <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-xl">
                Belajar skill baru dari para ahli industri, mulai dari pemula
                sampai mahir dengan waktu yang fleksibel sesuai jadwal kamu.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/products?type=course"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-primary text-white shadow-glow hover:bg-primaryDark"
                >
                  Jelajahi E-Course
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border-2 border-gray-400 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  Daftar Gratis
                </Link>
              </div>

              {/* stats */}
              <div className="mt-7 grid grid-cols-3 max-w-xl gap-3">
                {stats.map((s) => (
                  <div
                    key={s.l}
                    className="rounded-2xl bg-white/80 dark:bg-gray-900/70 border border-gray-200/70 dark:border-gray-800 p-4 text-center"
                  >
                    <div className="text-2xl font-bold">
                      <CountUp value={s.v} />
                      {s.suffix}
                    </div>
                    <div className="text-xs text-gray-500">{s.l}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                {["🎓 E-Course", "📘 E-Book", "🎤 Webinar"].map((t) => (
                  <span
                    key={t}
                    className="px-3 py-1.5 rounded-full border bg-white/80 dark:bg-gray-900/50"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* right */}
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=80"
                alt="Hero Visual"
                className="w-full rounded-[28px] aspect-[16/10] object-cover shadow-xl"
              />
              <div className="absolute -bottom-6 left-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-xl px-5 py-4 flex items-start gap-3">
                <button className="w-10 h-10 grid place-items-center rounded-full bg-primary text-white shadow-glow">
                  ▶
                </button>
                <div>
                  <div className="font-semibold">Preview</div>
                  <div className="text-sm text-gray-500">
                    Tonton cuplikan 2 menit
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <HomeSection/>

      {/* Footer */}
      <Footer />
    </>
  );
}
