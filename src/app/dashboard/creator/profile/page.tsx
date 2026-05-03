'use client';

import React, {useContext, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import Header from '@/components/backend/layout/Header';
import Sidebar from '@/components/backend/layout/Sidebar';
import axios from 'axios';
import { toast } from 'react-toastify';
import apiConfig from '@/config/api';
import { message } from "@/constants/message";
import {AuthContext} from "@/context/AuthProvider";
import AccessGuard from "@/context/AccessGuard";
import {router} from "next/client";
import {useRouter} from "next/navigation";

type TabKey = 'personal' | 'bank' | 'password';
type Job = { id: string | number; name: string; description?: string | null };

export default function ProfileEditPage() {
  // ====== Tabs ======
  const [activeTab, setActiveTab] = useState<TabKey>('personal');

  // ====== Personal fields ======
  const [fullName, setFullName] = useState('Agung Pratama Hidayat');
  const [birthDate, setBirthDate] = useState('1995-09-16');
  const [job, setJob] = useState<string | number | ''>('Software Engineer');
  const [address, setAddress] = useState('Jl. Mawar No. 123, Jakarta');

  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [ktpNumber, setKtpNumber] = useState<string>('32031234567890000');
  const [email, setEmail] = useState<string>('faisal@gmail.com');
  const [phone, setPhone] = useState<string>('081234567890');
  const [bio, setBio] = useState<string>('Saya seorang kreator konten digital.');

  // ====== Bank fields ======
  const [bankName, setBankName] = useState<string>('BCA');
  const [bankAccountName, setBankAccountName] = useState<string>('Agung Pratama Hidayat');
  const [bankAccountNumber, setBankAccountNumber] = useState<string>('1234567890');

  // ====== Password fields ======
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  // ====== Loading state per tab ======
  const [loadingPersonal, setLoadingPersonal] = useState(false);
  const [loadingBank, setLoadingBank] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  // ====== Jobs (dropdown) ======
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobsLoading, setJobsLoading] = useState<boolean>(true);

  // ====== Profile loading ======
  const [profileLoading, setProfileLoading] = useState<boolean>(true);
  const router = useRouter();

  // ====== Token & Headers ======
  const token = useMemo(() => (typeof window !== 'undefined' ? localStorage.getItem('authToken') : ''), []);
  const authHeaders = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : '',
      'x-api-key': apiConfig?.api?.xApiKey ?? '',
    }),
    [token]
  );

  // ====== Fetch daftar pekerjaan ======
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setJobsLoading(true);
        const res = await axios.get(`${apiConfig.api.baseUrl}/api/v1/jobs`, {
          headers: { ...authHeaders },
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
  }, [authHeaders]);

  // ====== Fetch profile (prefill semua field) ======
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setProfileLoading(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/auth/profile`,
          { headers: { ...authHeaders } }
        );
        const d = res?.data?.data;
        if (!d) return;

        // Prefill personal
        if (!cancelled) {
          setFullName(d.name ?? '');
          setBirthDate(d.birth_date ?? ''); // server mengembalikan "YYYY-MM-DD"
          setJob(d.job_id ?? '');           // backend kirim job_id (number)
          setAddress(d.address ?? '');
          setEmail(d.email ?? '');
          setPhone(d.phone_number ?? '');
          setKtpNumber(d.identity_number ?? '');
          setBio(d.bio ?? '');
          setPhotoUrl(d.photo ?? '');

          // Prefill bank
          setBankName(d.bank ?? '');
          setBankAccountName(d.bank_account_name ?? '');
          setBankAccountNumber(d.bank_account_number ?? '');
        }
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Gagal memuat profil.');
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [authHeaders]);

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoUrl(url);
  }

  // ====== Submit handler utama: switch per tab ======
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      if (activeTab === 'personal') {
        setLoadingPersonal(true);
        const fd = new FormData();
        fd.append('name', fullName.trim());
        fd.append('birth_date', birthDate);
        if (job) fd.append('job_id', String(job));
        fd.append('address', address.trim());
        fd.append('email', email.trim());
        fd.append('phone_number', phone.trim());
        fd.append('identity_number', ktpNumber.trim());
        fd.append('bio', bio.trim());
        if (photoFile) fd.append('photo', photoFile);
        const response = await axios.post(
          `${apiConfig.api.baseUrl}/api/v1/auth/profile/creator`,
          fd,
          {
            headers: {
              ...authHeaders,
              'Content-Type': 'multipart/form-data',
            },
            transformRequest: (data) => data,
          }
        );
        toast.success(message.general.PROFILE_UPDATED);
        localStorage.removeItem("userData");
        const data = response?.data.data;
        localStorage.setItem("userData", JSON.stringify({
          email: data.email,
          name: data.name,
          photo: data.photo,
          role: data.role,
          uuid: data.uuid,
          phone_number: data.phone_number,
          token
        }));
        window.location.reload();
      }

      if (activeTab === 'bank') {
        // ---- Informasi Bank ----
        setLoadingBank(true);
        await axios.patch(
          `${apiConfig.api.baseUrl}/api/v1/auth/profile/bank-account`,
          {
            bank: bankName.trim(),
            bank_account_name: bankAccountName.trim(),
            bank_account_number: bankAccountNumber.trim(),
          },
          { headers: { ...authHeaders, 'Content-Type': 'application/json' } }
        );
        toast.success(message.general.BANK_UPDATED);
        window.location.reload();
      }

      if (activeTab === 'password') {
        if (!newPassword || !confirmPassword) {
          toast.error(message.general.NEW_PASSWORD);
          return;
        }
        if (newPassword !== confirmPassword) {
          toast.error(message.general.PASSWORD_MISMATCH);
          return;
        }

        setLoadingPassword(true);
        await axios.patch(
          `${apiConfig.api.baseUrl}/api/v1/auth/profile/password`,
          {
            password: newPassword,
            confirm_password: confirmPassword,
          },
          { headers: { ...authHeaders, 'Content-Type': 'application/json' } }
        );
        toast.success(message.general.PASSWORD_UPDATED);
        setNewPassword('');
        setConfirmPassword('');
        window.location.reload();
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Terjadi kesalahan.';
      toast.error(msg);
    } finally {
      setLoadingPersonal(false);
      setLoadingBank(false);
      setLoadingPassword(false);
    }
  }

  const isSubmitting =
    loadingPersonal || loadingBank || loadingPassword;

  return (
    <AccessGuard roles={['creator']} redirectTo="/dashboard/sign-in">
      <div
        style={{ fontFamily: 'Poppins, ui-sans-serif, system-ui' }}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar />

        <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title="Edit Profil"
            description="Perbarui informasi profil Anda"
          />

          {/* Tabs */}
          <div className="mb-4 mt-10 flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                activeTab === 'personal'
                  ? 'bg-primary text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              Informasi Pribadi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bank')}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                activeTab === 'bank'
                  ? 'bg-primary text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              Informasi Bank
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('password')}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                activeTab === 'password'
                  ? 'bg-primary text-white'
                  : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              Ubah Password
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit}>
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Left: form per tab */}
              <div className="lg:col-span-2 space-y-6">
                {/* ===== Tab: Informasi Pribadi ===== */}
                {activeTab === 'personal' && (
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
                      Informasi Dasar
                    </h3>

                    <div className="grid gap-6 sm:grid-cols-3">
                      {/* Foto Profil */}
                      <div className="sm:col-span-1">
                        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                          Foto Profil
                        </label>

                        <div className="flex flex-col items-center">
                          <div className="h-28 w-28 md:h-32 md:w-32 overflow-hidden rounded-full ring-2 ring-slate-200 dark:ring-slate-700">
                            {photoUrl ? (
                              <img
                                src={photoUrl}
                                alt="Foto Profil"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full w-full place-items-center bg-slate-100 text-[10px] text-slate-400 dark:bg-slate-800">
                                {profileLoading ? 'Memuat…' : 'Tidak ada foto'}
                              </div>
                            )}
                          </div>

                          <label className="mt-3 inline-block">
                            <span className="sr-only">Upload Foto</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePhotoUpload}
                              disabled={isSubmitting}
                              className="block w-full cursor-pointer rounded-full border border-slate-200 px-4 py-2 text-xs file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-white hover:file:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60 disabled:cursor-not-allowed"
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama Lengkap</label>
                        <input
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Nama sesuai KTP"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nomor KTP</label>
                        <input
                          inputMode="numeric"
                          value={ktpNumber}
                          onChange={(e) => setKtpNumber(e.target.value.replace(/[^\d]/g, ''))}
                          placeholder="Masukkan nomor KTP"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tanggal Lahir</label>
                        <input
                          type="date"
                          value={birthDate}
                          onChange={(e) => setBirthDate(e.target.value)}
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Pekerjaan</label>
                        <select
                          value={job}
                          onChange={(e) => setJob(e.target.value)}
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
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

                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="nama@email.com"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nomor HP</label>
                        <input
                          inputMode="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ''))}
                          placeholder="Contoh: 081234567890"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Alamat</label>
                        <textarea
                          rows={4}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Tulis alamat lengkap Anda"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Bio (Tentang)</label>
                        <textarea
                          rows={4}
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                          placeholder="Ceritakan secara singkat tentang diri Anda"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <i className="fa fa-save mr-2" />
                        {loadingPersonal ? 'Menyimpan…' : 'Simpan Perubahan'}
                      </button>
                      <Link
                        href="/dashboard/creator/profile"
                        className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                      >
                        Batal
                      </Link>
                    </div>
                  </div>
                )}

                {/* ===== Tab: Informasi Bank ===== */}
                {activeTab === 'bank' && (
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
                      Informasi Bank
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama Bank</label>
                        <input
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          placeholder="BCA / BRI / BNI / Mandiri / dll."
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama Akun Bank</label>
                        <input
                          value={bankAccountName}
                          onChange={(e) => setBankAccountName(e.target.value)}
                          placeholder="Nama sesuai buku tabungan"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nomor Rekening</label>
                        <input
                          inputMode="numeric"
                          value={bankAccountNumber}
                          onChange={(e) => setBankAccountNumber(e.target.value.replace(/[^\d]/g, ''))}
                          placeholder="Contoh: 1234567890"
                          disabled={isSubmitting || profileLoading}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <i className="fa fa-save mr-2" />
                        {loadingBank ? 'Menyimpan…' : 'Simpan Perubahan'}
                      </button>
                      <Link
                        href="/dashboard/creator/profile"
                        className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                      >
                        Batal
                      </Link>
                    </div>
                  </div>
                )}

                {/* ===== Tab: Ubah Password ===== */}
                {activeTab === 'password' && (
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">
                      Ubah Password
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password Baru</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          disabled={isSubmitting}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Konfirmasi Password</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ulangi password baru"
                          disabled={isSubmitting}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900 disabled:opacity-60"
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <i className="fa fa-save mr-2" />
                        {loadingPassword ? 'Menyimpan…' : 'Simpan Perubahan'}
                      </button>
                      <Link
                        href="/dashboard/creator/profile"
                        className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                      >
                        Batal
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Info */}
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Tips Profil</h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                    <li>Gunakan nama lengkap sesuai identitas resmi.</li>
                    <li>Pastikan tanggal lahir benar untuk verifikasi.</li>
                    <li>Tulis alamat lengkap agar memudahkan korespondensi.</li>
                  </ul>
                </div>
              </div>
            </section>
          </form>
        </main>
      </div>
    </AccessGuard>
  );
}
