'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/backend/layout/Sidebar';
import Header from '@/components/backend/layout/Header';

export default function MemberDetailPage() {
  // Dummy data – nanti bisa diganti fetch berdasarkan ID
  const member = useMemo(
    () => ({
      id: 'mb-001',
      name: 'Agung Pratama Hidayat',
      email: 'agungpratama@gmail.com',
      phone: '081234567890',
      address: 'Jl. Melati No. 10, Jakarta Selatan, DKI Jakarta 12130',
      jobTitle: 'Content Creator',
      dob: '20 Mei 1998',
      photo:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop',
    }),
    []
  );

  return (
    <div
      style={{ fontFamily: 'Poppins, ui-sans-serif, system-ui' }}
      className="h-full dark:bg-slate-900 theme-transition"
    >
      <Sidebar />

      <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
        <Header
          title="Detail Member"
          description="Profil lengkap member"

        />

        {/* Breadcrumb */}
        <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
          <Link href="/dashboard/admin" className="hover:underline">
            Dashboard
          </Link>
          <span className="mx-2">/</span>
          <Link href="/dashboard/admin/member" className="hover:underline">
            Pengguna
          </Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Detail Pengguna
          </span>
        </div>

        <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* LEFT: Profil & Foto */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-col items-center text-center">
                <div className="h-28 w-28 overflow-hidden rounded-full ring-2 ring-slate-200 dark:ring-slate-700">
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h1 className="mt-4 text-lg font-extrabold text-slate-900 dark:text-white">
                  {member.name}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">{member.jobTitle}</p>
              </div>

              <div className="mt-5 grid gap-3 text-sm">
                <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-primary">
                    <a href={`mailto:${member.email}`}>{member.email}</a>
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    No Handphone
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {member.phone}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-3 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Tanggal Lahir
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {member.dob}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Detail lengkap */}
          <div className="lg:col-span-2 space-y-6">
            {/* Data Lengkap */}
            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-4 text-base font-semibold text-slate-800 dark:text-slate-100">
                Informasi Lengkap
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Nama
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {member.name}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Pekerjaan
                  </p>
                  <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                    {member.jobTitle}
                  </p>
                </div>
                <div className="md:col-span-2 rounded-xl border border-slate-100 p-4 dark:border-slate-700">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Alamat
                  </p>
                  <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">
                    {member.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
