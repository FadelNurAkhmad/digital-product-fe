'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Poppins } from 'next/font/google';
import ThemeToggle from "@/components/frontend/other/ThemeToggle";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import axios from "axios";
import apiConfig from "@/config/api";
import { message } from "@/constants/message";

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
});

type Job = { id: string; name: string; description?: string | null };

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [jobId, setJobId] = useState<string>('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setJobsLoading(true);
        const res = await axios.get(`${apiConfig.api.baseUrl}/api/v1/jobs`, {
          headers: { 'x-api-key': apiConfig.api.xApiKey },
        });
        const items: Job[] = res.data?.data ?? res.data ?? [];
        if (!cancelled) setJobs(items);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Gagal memuat daftar pekerjaan');
      } finally {
        if (!cancelled) setJobsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement> | React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (!jobId) {
      toast.error('Silakan pilih pekerjaan');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Password dan konfirmasi password tidak sama');
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/auth/register/creator`,
        {
          name,
          phone_number: phoneNumber,
          email,
          password,
          job_id: parseInt(jobId),
        },
        { headers: { 'x-api-key': apiConfig.api.xApiKey } },
      );

      toast.success(message.general.REGISTER_SUCCESS);
      router.push('/dashboard/sign-in');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Terjadi kesalahan');
      if (error?.response?.data?.data) {
        const fieldErrors: Record<string, string> = {};
        error.response.data.data.forEach((err: any) => { fieldErrors[err.field] = err.message; });
        console.log('Field errors:', fieldErrors);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={`${poppins.className} min-h-screen flex items-center justify-center p-6 bg-[#f5f5f5] dark:bg-slate-900`}>
      {/* Toggle Dark/Light */}
      <div className="fixed right-6 top-6 inline-flex items-center gap-2">
        <ThemeToggle />
      </div>

      {/* Card (centered) */}
      <div className="w-full max-w-3xl bg-white p-8 md:p-10 rounded-2xl shadow-sm ring-1 ring-slate-100 dark:bg-slate-800 dark:ring-slate-700">
        <form onSubmit={handleSubmit}>
          <div className="flex flex-col gap-y-8">
            <div className="text-center">
              <h3 className="text-3xl md:text-2xl xl:text-3xl text-indigo-950 dark:text-white font-bold leading-relaxed">
                Daftar Jadi <span className="text-primary">Creator</span>
              </h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Lengkapi data di bawah ini untuk membuat akun.
              </p>
            </div>

            {/* 2 Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
              {/* LEFT COLUMN */}
              <div className="space-y-5">
                {/* 1. Nama Lengkap */}
                <div>
                  <label className="block font-semibold text-indigo-950 dark:text-slate-100 text-sm mb-2">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="text-sm w-full py-2.5 rounded-full pl-4 pr-4 border border-gray-300 text-gray-600 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                {/* 2. Email */}
                <div>
                  <label className="block font-semibold text-indigo-950 dark:text-slate-100 text-sm mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Masukkan email address"
                    className="text-sm w-full py-2.5 rounded-full pl-4 pr-4 border border-gray-300 text-gray-600 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                {/* 3. Nomor Handphone */}
                <div>
                  <label className="block font-semibold text-indigo-950 dark:text-slate-100 text-sm mb-2">
                    Nomor Handphone
                  </label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Masukkan nomor handphone"
                    className="text-sm w-full py-2.5 rounded-full pl-4 pr-4 border border-gray-300 text-gray-600 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
              </div>

              {/* RIGHT COLUMN */}
              <div className="space-y-5">
                {/* 4. Pekerjaan */}
                <div>
                  <label className="block font-semibold text-indigo-950 dark:text-slate-100 text-sm mb-2">
                    Pekerjaan
                  </label>
                  <select
                    required
                    value={jobId}
                    onChange={(e) => setJobId(e.target.value)}
                    className="text-sm w-full py-2.5 rounded-full pl-4 pr-10 border border-gray-300 text-gray-500 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="" disabled>
                      {jobsLoading ? 'Memuat...' : 'Pilih Pekerjaan'}
                    </option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 5. Password */}
                <div>
                  <label className="block font-semibold text-indigo-950 dark:text-slate-100 text-sm mb-2">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="text-sm w-full py-2.5 rounded-full pl-4 pr-10 border border-gray-300 text-gray-600 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? 'Sembunyikan password' : 'Tampilkan password'}
                      aria-pressed={showPw}
                      className="absolute inset-y-0 right-3 flex items-center"
                    >
                      {showPw ? (
                        // eye-off
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path
                            d="M17.94 17.94A10.94 10.94 0 0112 20C7 20 2.73 16.11 1 12c.6-1.44 1.55-2.82 2.76-4.03M9.9 4.24A10.47 10.47 0 0112 4c5 0 9.27 3.89 11 8- .44 1.06-1.07 2.06-1.85 2.94"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        // eye
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" stroke="currentColor" strokeWidth="2"
                                strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                {/* 6. Konfirmasi Password */}
                <div>
                  <label className="block font-semibold text-gray-600 dark:text-slate-100 text-sm mb-2">
                    Konfirmasi Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPw2 ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Masukkan konfirmasi password"
                      className="text-sm w-full py-2.5 rounded-full pl-4 pr-10 border border-gray-300 text-gray-600 dark:text-slate-100 font-semibold outline-none dark:border-slate-700 dark:bg-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw2((v) => !v)}
                      aria-label={showPw2 ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}
                      aria-pressed={showPw2}
                      className="absolute inset-y-0 right-3 flex items-center"
                    >
                      {showPw2 ? (
                        // eye-off
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path
                            d="M17.94 17.94A10.94 10.94 0 0112 20C7 20 2.73 16.11 1 12c.6-1.44 1.55-2.82 2.76-4.03M9.9 4.24A10.47 10.47 0 0112 4c5 0 9.27 3.89 11 8- .44 1.06-1.07 2.06-1.85 2.94"
                            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <path d="M1 1l22 22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        // eye
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" stroke="currentColor" strokeWidth="2"
                                strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA & helper */}
            <div className="flex flex-col gap-y-4">
              <button
                type="submit"
                disabled={isLoading}
                onClick={handleSubmit}
                className="
                cursor-pointer w-full text-center px-7 rounded-full text-base py-3 font-semibold
                text-white bg-primary hover:opacity-90 transition shadow-sm
                disabled:cursor-not-allowed disabled:bg-primary/60 disabled:opacity-90
                ">
                {isLoading ? 'Loading…' : 'Daftar'}
              </button>
              <div className="text-center">
                <span className="text-sm text-slate-600 dark:text-slate-300">Sudah punya akun?</span>{' '}
                <Link href="/dashboard/sign-in" className="text-sm font-semibold text-blue-700 dark:text-blue-400">
                  Login di sini
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
