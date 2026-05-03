'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/backend/layout/Sidebar';
import Header from '@/components/backend/layout/Header';

export default function MentorDetailPage() {
  // ===== Dummy data (ganti dengan fetch by ID) =====
  const mentor = useMemo(() => ({
    id: 'mtr-001',
    name: 'Agung Pratama Hidayat',
    email: 'agungpratama@gmail.com',
    phone: '0812-3456-7890',
    address: 'Jl. Kenanga No. 12, Ciputat, Tangerang Selatan, Banten 15412',
    jobTitle: 'Digital Marketing Strategist',
    bio: `Praktisi pemasaran digital dengan pengalaman 8+ tahun di performance marketing, content strategy, 
SEO/SEM, dan growth experimentation untuk berbagai brand. Aktif mengajar dan membangun kurikulum yang 
berfokus pada praktik nyata dan studi kasus.`,
    dob: '12 Mar 1993', // tanggal lahir
    photo:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop',
    products: {
      ecourse: 12,
      ebook: 5,
      webinar: 3,
    },
    bank: {
      bankName: 'BCA',
      accountName: 'Agung Pratama Hidayat',
      accountNumber: '1234567890',
    },
  }), []);

  return (
    <div
      style={{ fontFamily: 'Poppins, ui-sans-serif, system-ui' }}
      className="h-full dark:bg-slate-900 theme-transition"
    >
      <Sidebar />

      <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
        <Header
          title="Detail Mentor"
          description="Profil mentor & ringkasan aktivitas"

        />

        {/* Breadcrumb */}
        <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/dashboard/admin" className="hover:underline">Dashboard</Link>
          <span className="mx-2">/</span>
          <Link href="/dashboard/admin/mentor" className="hover:underline">Mentor</Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">{mentor.name}</span>
        </div>

        {/* Grid */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: Profile card */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-start gap-4">
                <div className="h-24 w-24 overflow-hidden rounded-2xl ring-1 ring-slate-100 dark:ring-slate-700 shrink-0">
                  <img
                    src={mentor.photo}
                    alt={mentor.name}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0">
                  <h1 className="truncate text-lg font-extrabold text-slate-900 dark:text-white">
                    {mentor.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{mentor.jobTitle}</p>

                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <i className="fa fa-phone text-slate-400"/>
                      <span className="text-slate-700 dark:text-slate-300">{mentor.phone}</span>
                    </div>
                  </div>
                  <div className="mt-3 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <i className="fa fa-cake-candles text-slate-400"/>
                      <span className="text-slate-700 dark:text-slate-300">{mentor.dob}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bank info */}
            <div
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">Informasi Bank</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Nama Bank</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{mentor.bank.bankName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Nama Akun</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{mentor.bank.accountName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">No. Rekening</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{mentor.bank.accountNumber}</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">Ringkasan Produk</h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-100 p-4 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">E-Course</span>
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">
                      <i className="fa fa-graduation-cap" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                    {mentor.products.ecourse}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 p-4 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">E-Book</span>
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      <i className="fa fa-book" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                    {mentor.products.ebook}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-100 p-4 dark:border-slate-700">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Webinar</span>
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
                      <i className="fa fa-video" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
                    {mentor.products.webinar}
                  </p>
                </div>
              </div>
            </div>

            {/* About / Bio */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">Tentang Mentor</h3>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Kolom kiri: identitas */}
                <div className="space-y-3 text-sm">
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Nama</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">{mentor.name}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Email</p>
                    <p className="mt-1 font-semibold text-primary">
                      <a href={`mailto:${mentor.email}`}>{mentor.email}</a>
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">No HP</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">{mentor.phone}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Pekerjaan</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">{mentor.jobTitle}</p>
                  </div>
                </div>

                {/* Kolom kanan: alamat + bio */}
                <div className="space-y-3 text-sm">
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Alamat</p>
                    <p className="mt-1 font-medium text-slate-800 dark:text-slate-100">
                      {mentor.address}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                    <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Bio</p>
                    <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                      {mentor.bio}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
