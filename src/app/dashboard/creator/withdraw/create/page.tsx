'use client';

import React, {useContext, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import Header from '@/components/backend/layout/Header';
import Sidebar from '@/components/backend/layout/Sidebar';
import Swal from 'sweetalert2';
import {addBusinessDays, formatDateID} from "@/libs/format";
import apiConfig from "@/config/api";
import axios from "axios";
import {AuthContext} from "@/context/AuthProvider";
import {toast} from "react-toastify";
import {useRouter} from "next/navigation";
import AccessGuard from "@/context/AccessGuard";

const currency = (n: number) =>
  n.toLocaleString('id-ID', {style: 'currency', currency: 'IDR', maximumFractionDigits: 0});

export default function WithdrawCreatePage() {
  const router = useRouter();
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const [bankName, setBankName] = useState('BCA');
  const [accountName, setAccountName] = useState('Agung Pratama Hidayat');
  const [accountNumber, setAccountNumber] = useState('1234567890');
  const [balance, setBalance] = useState<number>(0);
  const [amount, setAmount] = useState<number>(0);
  const [amountDisplay, setAmountDisplay] = useState<string>('');
  const [agreeBank, setAgreeBank] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const todayLabel = useMemo(() => {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  }, []);

  const maxWithdraw = balance
  const canSubmit =
    amount > 0 &&
    !!bankName.trim() &&
    !!accountName.trim() &&
    !!accountNumber.trim() &&
    agreeBank;

  function formatNumberWithDots(value: number) {
    return new Intl.NumberFormat('id-ID').format(value);
  }

  function onAmountChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^\d]/g, '');
    const numericValue = Number(raw || 0);
    setAmount(numericValue);
    setAmountDisplay(raw ? formatNumberWithDots(numericValue) : '');

    if (numericValue > maxWithdraw) {
      Swal.fire({
        icon: 'warning',
        title: 'Nominal melebihi saldo',
        text: 'Saldo tidak cukup.',
        timer: 1800,
        showConfirmButton: false,
      });
    }
  }

  function setMaxWithdraw() {
    setAmount(maxWithdraw);
    setAmountDisplay(formatNumberWithDots(maxWithdraw))
  }

  const tokenLocal = typeof window !== 'undefined' ? localStorage.getItem('authToken') ?? '' : '';
  const headers = {
    Authorization: tokenLocal ? `Bearer ${tokenLocal}` : '',
    'x-api-key': apiConfig?.api?.xApiKey ?? '',
  };
  const fetchData = async (signal?: AbortSignal) => {
    if (!user?.uuid) return;

    try {
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/withdraws/author/${user.uuid}`,
        {
          headers,
          signal,
        }
      );

      const d = res?.data?.data;
      if (d) {
        setBankName(d.bank ?? '');
        setAccountName(d.bank_account_name ?? '');
        setAccountNumber(d.bank_account_number ?? '');
        setBalance(Number(d.balance ?? 0));
      } else {
        setBalance(0);
        setBankName('');
        setAccountName('');
        setAccountNumber('');
      }
    } catch (err: any) {
      if (axios.isCancel?.(err) || err?.name === 'CanceledError') {
        console.log('fetchData cancelled');
      } else {
        console.error('fetchData error', err);
        setBalance(0);
        setBankName('');
        setAccountName('');
        setAccountNumber('');
      }
    }
  };

  useEffect(() => {
    if (!user?.uuid) return;

    const controller = new AbortController();
    fetchData(controller.signal);

    return () => {
      controller.abort();
    };
  }, [user?.uuid]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    if (!canSubmit) return;

    if (amount > maxWithdraw) {
      Swal.fire({
        icon: 'warning',
        title: 'Nominal melebihi saldo',
        text: 'Saldo tidak cukup.',
        timer: 1800,
        showConfirmButton: false,
      });
      setLoading(false);
      return;
    }

    const confirmResult = await Swal.fire({
      title: 'Ajukan Penarikan?',
      text: `Anda akan menarik dana sebesar ${currency(amount)} ke rekening ${bankName} - ${accountNumber}.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, ajukan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
    });

    if (!confirmResult.isConfirmed) {
      return;
    }

    setLoading(true);
    const payload = {
      total_amount: amount,
    };

    try {
      await axios.post(`${apiConfig.api.baseUrl}/api/v1/withdraws`, payload, {
        headers,
      });

      setLoading(false);
      toast.success("Berhasil mengajukan penarikan dana");
      router.push('/dashboard/creator/withdraw');
    } catch (err: any) {
      setLoading(false);
      const message = err?.response?.data?.message || err.message || 'Terjadi kesalahan';
      toast.error(`Gagal mengajukan penarikan dana: ${message}`);
    }
  }

  const today = useMemo(() => new Date(), []);
  const minDate = useMemo(() => addBusinessDays(today, 1), [today, 1]);
  const maxDate = useMemo(() => addBusinessDays(today, 3), [today, 3]);

  const rangeLabel =
    formatDateID(minDate) === formatDateID(maxDate)
      ? formatDateID(minDate)
      : `${formatDateID(minDate)} – ${formatDateID(maxDate)}`;

  return (
    <AccessGuard roles={['creator']} redirectTo={'/dashboard/sign-in'}>
      <div style={{fontFamily: 'Poppins, ui-sans-serif, system-ui'}}
           className="h-full dark:bg-slate-900 theme-transition">
        <Sidebar/>

        <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title="Ajukan Tarik Dana"
            description="Buat pengajuan penarikan saldo penghasilan Anda"
          />

          {/* Breadcrumb */}
          <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/dashboard/creator" className="hover:underline">Dashboard</Link>
            <span className="mx-2">/</span>
            <Link href="/dashboard/creator/withdraw" className="hover:underline">Penarikan Dana</Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">Ajukan Tarik Dana</span>
          </div>

          {/* Hero / Banner */}
          <div
            className="relative mb-6 overflow-hidden rounded-2xl border border-slate-100 bg-gradient-to-r from-blue-500 to-indigo-600 p-[1px] dark:border-slate-700">
            <div className="rounded-2xl bg-white p-6 dark:bg-slate-900">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div>
                  <div
                    className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-violet-700 ring-1 ring-white/60 backdrop-blur dark:bg-slate-800/40 dark:text-violet-300 dark:ring-slate-700">
                    <div className="-ms-3">
                      <span className="fa fa-wallet"/>
                      <span className="ms-1">Penarikan Dana</span>
                    </div>
                  </div>
                  <h1 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                    Ajukan penarikan dana dengan cepat & aman
                  </h1>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Perkiraan cair: <span className="font-semibold">{rangeLabel}</span>
                  </p>
                </div>
                <div
                  className="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 px-5 py-3 text-right text-white shadow-sm">
                  <div className="text-sm"><i className="fa fa-clock"></i> Estimasi Pencairan</div>
                  <div className="text-lg font-bold">1–5 Hari Kerja</div>
                  <div className="mt-1 text-[11px] opacity-80">✅ Transfer otomatis ke rekening terdaftar</div>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit}>
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Left - Form utama */}
              <div className="lg:col-span-2 space-y-6">
                {/* Step 1 - Periode & nominal */}
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">1. Periode & Nominal</h3>
                    <div className="mb-4 flex items-center justify-between">
                  <span
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      Dana Tersedia: {currency(balance)}
                    </span>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tanggal</label>
                      {/* === input text readonly berisi tanggal hari ini === */}
                      <input
                        type="text"
                        value={todayLabel}
                        readOnly
                        className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Nominal Penarikan
                        <span className="ml-1 text-[10px] font-normal text-slate-400">(sesuaikan kebutuhan Anda)</span>
                      </label>
                      <div className="mt-1 flex items-center gap-2">
                        <input
                          inputMode="numeric"
                          value={amountDisplay}
                          onChange={onAmountChange}
                          placeholder="Masukkan nominal"
                          className="w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-violet-200 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <button
                          type="button"
                          onClick={setMaxWithdraw}
                          className="rounded-full border border-violet-200 px-4 py-2 text-xs font-semibold text-violet-700 hover:bg-violet-50 dark:border-violet-900/40 dark:text-violet-300 dark:hover:bg-violet-900/20"
                        >
                          Max
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
                    <div
                      className="rounded-2xl bg-gradient-to-b from-indigo-50 to-white border border-slate-200 p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Saldo Saat Ini</div>
                      <div
                        className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">{currency(balance)}</div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Saldo maksimal yang bisa anda ditarik.
                      </div>
                    </div>
                    <div
                      className="rounded-2xl bg-gradient-to-b from-cyan-50 to-white border border-slate-200 p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Nominal Diajukan</div>
                      <div className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-300">
                        {currency(amount)}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Nominal yang akan masuk ke rekening Anda.
                      </div>
                    </div>
                    <div
                      className="rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-50 to-white p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Keterangan
                      </div>

                      {/* Estimasi Cair */}
                      <div className="mt-1 text-lg font-bold text-emerald-600 dark:text-emerald-300">
                        Tanpa biaya admin
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Dana akan ditransfer otomatis ke rekening terdaftar.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Step 2 - Rekening */}
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h3 className="mb-4 text-lg font-semibold text-slate-800 dark:text-slate-100">2. Data Rekening</h3>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama Bank</label>
                      <input
                        readOnly
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        placeholder="BCA / BRI / BNI / Mandiri / dll."
                        className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama Akun</label>
                      <input
                        readOnly
                        value={accountName}
                        onChange={(e) => setAccountName(e.target.value)}
                        placeholder="Nama sesuai buku tabungan"
                        className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">No. Rekening</label>
                      <input
                        readOnly
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        inputMode="numeric"
                        placeholder="Contoh: 1234567890"
                        className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <label
                    className="mt-4 flex items-start gap-3 rounded-full border border-slate-200 p-3 text-sm dark:border-slate-700">
                    <input
                      type="checkbox"
                      checked={agreeBank}
                      onChange={(e) => setAgreeBank(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-400"
                    />
                    <span className="text-slate-600 dark:text-slate-300">
                    Saya menyatakan data rekening <b>benar</b> dan bersedia menanggung konsekuensi apabila terjadi kesalahan data.
                  </span>
                  </label>
                </div>
              </div>

              {/* Right - Ringkasan & Aksi */}
              <div className="space-y-6">
                {/* Ringkasan elegan */}
                <div
                  className="overflow-hidden rounded-2xl border border-slate-100 bg-white p-0 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white">
                    <div className="text-xs opacity-90">Ringkasan Pengajuan</div>
                    <div className="mt-1 text-2xl font-extrabold">{currency(amount)}</div>
                    <div className="text-xs opacity-90">✅ Dana diterima penuh (100%)</div>
                  </div>
                  <div className="p-5">
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Tanggal</span>
                        {/* === Tanggal hari ini === */}
                        <span className="font-semibold text-slate-900 dark:text-white">
                        {todayLabel}
                      </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Saldo</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{currency(maxWithdraw)}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Diajukan</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{currency(amount)}</span>
                      </div>
                      {/* (Baris biaya dihapus karena tidak ada potongan) */}
                      <div className="my-2 h-px bg-slate-100 dark:bg-slate-700"/>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Rekening</span>
                        <span className="text-right font-semibold text-slate-900 dark:text-white">
                        {bankName} • {accountNumber}
                          <br/>
                        <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{accountName}</span>
                      </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={!canSubmit || loading}
                      className={`mt-5 w-full rounded-full px-4 py-2 text-sm font-semibold text-white transition ${
                        canSubmit
                          ? 'cursor-pointer bg-primary hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60 hover:opacity-90'
                          : 'cursor-not-allowed bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <i className="fa fa-paper-plane mr-2"/>
                      {loading ? 'Loading...' : 'Ajukan Penarikan'}
                    </button>

                    <Link
                      href="/dashboard/creator/withdraw"
                      className="mt-3 block w-full rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                    >
                      Kembali
                    </Link>
                  </div>
                </div>

                {/* Tips */}
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Tips Penarikan Aman</h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                    <li>Pastikan nama akun & nomor rekening sesuai buku tabungan.</li>
                    <li>Nominal penarikan tidak melebihi saldo periode yang dipilih.</li>
                    <li>Proses biasanya 1–3 hari kerja, bisa lebih cepat di jam operasional.</li>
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
