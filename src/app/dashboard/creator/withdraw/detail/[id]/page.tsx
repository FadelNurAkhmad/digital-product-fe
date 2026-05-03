'use client';

import React, {useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import Header from '@/components/backend/layout/Header';
import Sidebar from '@/components/backend/layout/Sidebar';
import {addBusinessDays, secondFormatDateID} from "@/libs/format";
import apiConfig from "@/config/api";
import axios from "axios";
import {useParams, useRouter} from "next/navigation";
import {indonesianDateFormat} from "@/helper/helper";
import AccessGuard from "@/context/AccessGuard";
import {toast} from "react-toastify";
import Swal from "sweetalert2";

type WithdrawDetail = {
  id: number,
  uuid: string;
  code: string,
  user: {
    name: string,
    bank: string,
    bank_account_name: string,
    bank_account_number: string
  },
  amount: number,
  status: number,
  date: string,
  rejection_note: any,
  // API mungkin menyimpan bukti transfer sebagai string (url) atau array; kita akan baca satu gambar saja
  transfer_proof_images?: string[];
  proof_images?: string[];
  transfer_proof?: string[] | string;
};

export default function WithdrawDetailPage() {
  const router = useRouter();
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WithdrawDetail>({
    id: 1,
    uuid: "fe82ccc4-2535-4496-bf3b-e906e682b671",
    code: "WD-071025-0001",
    user: {
      name: "Sultan Muhammad Alfatih",
      bank: "BCA",
      bank_account_name: "Sultan Muhammad Alfatih",
      bank_account_number: "1283739489"
    },
    amount: 1000000,
    status: 100,
    date: "2025-10-06T17:00:00.000Z",
    rejection_note: null
  });

  // NEW: state single proof image (string or null)
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [openImageModal, setOpenImageModal] = useState(false);

  const currency = (n: number) =>
    n.toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    });

  const canResubmit = data.status === 300;
  const resubmitLabel = data.status === 300 ? 'Ajukan Ulang' : 'Sudah ditransfer';

  const tokenLocal = typeof window !== 'undefined' ? localStorage.getItem('authToken') ?? '' : '';
  const headers = {
    Authorization: tokenLocal ? `Bearer ${tokenLocal}` : '',
    'x-api-key': apiConfig?.api?.xApiKey ?? '',
  };
  const fetchData = async () => {
    try {
      const res = await axios.get(
        `${apiConfig.api.baseUrl}/api/v1/withdraws/${uuid}`,
        {
          headers,
        }
      );

      const d = res?.data?.data;
      if (d) {
        setData(d);
        setProofImage(d.proof_image);
      } else {
        setData({} as WithdrawDetail);
        setProofImage(null);
      }
    } catch (err: any) {
      console.error('fetchData error', err);
      setData({} as WithdrawDetail);
      setProofImage(null);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uuid]);

  async function handleResubmit() {
    setLoading(true);
    if (!canResubmit) {
      setLoading(false);
      return;
    }

    const confirm = await Swal.fire({
      title: 'Ajukan Ulang Penarikan?',
      text: 'Apakah Anda yakin ingin mengajukan ulang penarikan dana ini?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, ajukan ulang',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await axios.patch(
        `${apiConfig.api.baseUrl}/api/v1/withdraws/resubmission/${uuid}`,
        {
          status: 100,
        },
        { headers }
      );

      setLoading(false);
      toast.success("Berhasil mengajukan ulang penarikan dana.");
      router.push('/dashboard/creator/withdraw');
    } catch (err: any) {
      setLoading(false);
      console.error('handleResubmit error', err);
      const message = err?.response?.data?.message || err?.message || 'Gagal mengajukan ulang penarikan dana.';
      toast.error(message);
    }
  }

  const today = useMemo(() => new Date(), []);
  const minDate = useMemo(() => addBusinessDays(today, 1), [today, 1]);
  const maxDate = useMemo(() => addBusinessDays(today, 3), [today, 3]);

  const rangeLabel =
    secondFormatDateID(minDate) === secondFormatDateID(maxDate)
      ? secondFormatDateID(minDate)
      : `${secondFormatDateID(minDate)} – ${secondFormatDateID(maxDate)}`;

  const statusBadge = (status: number) => {
    if (status === 200) {
      return (
        <span
          className="rounded-full bg-success/20 px-2.5 py-0.5 text-xs font-semibold text-success dark:bg-success/20 dark:text-success-300">
          Sudah ditransfer
        </span>
      );
    }
    if (status === 100) {
      return (
        <span
          className="rounded-full bg-amber/20 px-2.5 py-0.5 text-xs font-semibold text-amber dark:bg-amber-400/20 dark:text-amber-300">
          Sedang diproses
        </span>
      );
    }
    return (
      <span
        className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:bg-rose-400/20 dark:text-rose-300">
        Gagal ditransfer
      </span>
    );
  };

  // helper untuk buka modal preview gambar
  const openPreview = (src: string) => {
    setSelectedImage(src);
    setOpenImageModal(true);
  };

  const closePreview = () => {
    setSelectedImage(null);
    setOpenImageModal(false);
  };

  return (
    <AccessGuard roles={["creator"]} redirectTo={"/dashboard/sign-in"}>
      <div
        style={{ fontFamily: 'Poppins, ui-sans-serif, system-ui' }}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar />
        <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title="Detail Pengajuan Tarik Dana"
            description="Ringkasan pengajuan dan status penarikan"
          />

          {/* Breadcrumb */}
          <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/dashboard/creator" className="hover:underline">
              Dashboard
            </Link>
            <span className="mx-2">/</span>
            <Link href="/dashboard/creator/withdraw" className="hover:underline">
              Penarikan Dana
            </Link>
            <span className="mx-2">/</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
            Detail Pengajuan Tarik Dana
          </span>
          </div>

          {/* Content */}
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left - Main detail */}
            <div className="lg:col-span-2 space-y-6">
              {/* Summary Card */}
              <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                      Pengajuan: {indonesianDateFormat(data.date, 'date')}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                      Mentor: <span className="font-semibold">{data.user.name}</span>
                    </p>
                  </div>
                  {statusBadge(data.status)}
                </div>

                {/* Bank Info */}
                <div className="mt-5">
                  <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Akun Bank
                  </h4>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400">Nama Bank</div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {data.user.bank}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400">Nama Akun</div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {data.user.bank_account_name}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                      <div className="text-slate-500 dark:text-slate-400">No. Rekening</div>
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {data.user.bank_account_number}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ringkasan Nominal (tanpa biaya) */}
                <div className="mt-6">
                  <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Ringkasan Pengajuan
                  </h4>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {/* Nominal Diajukan */}
                    <div
                      className="rounded-2xl border border-slate-200 bg-gradient-to-b from-indigo-50 to-white p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Nomor Pengajuan
                      </div>
                      <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        {data.code}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Nomor tiket penarikan dana
                      </div>
                    </div>


                    {/* Status Pencairan */}
                    <div
                      className="rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-50 to-white p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Estimasi Pencairan
                      </div>

                      {/* Estimasi Cair */}
                      <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        1–5 Hari Kerja
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Perkiraan cair: <span className="font-semibold">{rangeLabel}</span>
                      </div>
                    </div>


                    {/* Tanggal Pengajuan */}
                    <div
                      className="rounded-2xl border border-slate-200 bg-gradient-to-b from-emerald-50 to-white p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Nominal Diajukan
                      </div>
                      <div className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-300">
                        {currency(data.amount)}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Tanpa ada biaya lainnya lagi
                      </div>
                    </div>
                  </div>
                </div>

                {/* Failure reason (readonly) */}
                {data.status === 300 && (
                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-semibold text-rose-600 dark:text-rose-300">
                      Alasan Gagal Transfer
                    </label>
                    <textarea
                      value={data.rejection_note.note || ''}
                      readOnly
                      rows={4}
                      className="w-full rounded-2xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-sm text-rose-800 outline-none dark:border-rose-900/40 dark:bg-rose-900/10 dark:text-rose-200"
                    />
                  </div>
                )}

                {/* NEW: Section Bukti Transfer (single image) */}
                <div className="mt-6">
                  <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Bukti Transfer</h4>

                  { !proofImage ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white/50 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40">
                      Belum ada bukti transfer yang diunggah.
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      {/* Thumbnail */}
                      <button
                        onClick={() => openPreview(proofImage)}
                        className="group relative overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-lg transition-shadow duration-200 flex-shrink-0"
                        aria-label="Lihat bukti transfer"
                      >
                        <div className="w-[220px] h-[130px] overflow-hidden rounded-2xl">
                          <img
                            src={proofImage}
                            alt="Bukti transfer"
                            className="object-cover w-full h-full transform group-hover:scale-105 transition-transform duration-300"
                            loading="lazy"
                          />
                        </div>
                      </button>

                      {/* Info & Actions */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs text-slate-500 dark:text-slate-400">Bukti Transfer</div>
                            <div className="mt-1 text-sm font-medium text-slate-800 dark:text-white truncate">
                              {data.code}
                            </div>
                            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                              Unggah oleh pengguna saat mengonfirmasi pembayaran.
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <a
                              href={proofImage}
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                            >
                              <i className="fa fa-download" /> Unduh
                            </a>

                            <button
                              onClick={() => openPreview(proofImage)}
                              className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-2 text-xs text-white hover:opacity-90"
                            >
                              Lihat
                            </button>
                          </div>
                        </div>

                        <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          Pastikan bukti transfer sesuai: periksa nama rekening, jumlah, dan tanggal.
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                {/* END NEW SECTION */}
              </div>
            </div>

            {/* Right - Actions */}
            <div className="space-y-6">
              <div
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">
                  Aksi Pengajuan
                </h3>

                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Status Saat Ini</span>
                    {statusBadge(data.status)}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Diajukan</span>
                    <span className="font-extrabold text-emerald-600 dark:text-emerald-300">
                    {currency(data.amount)}
                  </span>
                  </div>
                </div>

                <button
                  onClick={handleResubmit}
                  disabled={!canResubmit || loading}
                  className={`mt-4 w-full rounded-full px-4 py-2 text-sm font-semibold text-white transition ${
                    canResubmit
                      ? 'cursor-pointer bg-primary hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60 hover:opacity-90'
                      : 'cursor-not-allowed bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <i className="fa fa-refresh mr-1"/>
                  {loading ? 'Memproses...' : resubmitLabel}
                </button>

                <Link
                  href="/dashboard/creator/withdraw"
                  className="mt-3 block w-full rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                >
                  Kembali ke Daftar Pengajuan
                </Link>
              </div>

              <div
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Catatan</h4>
                <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                  <li>Penarikan diproses 1–3 hari kerja.</li>
                  <li>Pastikan data bank sesuai KTP untuk mempercepat verifikasi.</li>
                  <li>Jika pengajuan ulang, perbarui rekening bila diperlukan.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* IMAGE PREVIEW MODAL */}
          {openImageModal && selectedImage && (
            <div
              className="fixed inset-0 z-[100] flex items-center justify-center p-4"
              role="dialog"
              aria-modal="true"
              aria-label="Pratinjau gambar bukti transfer"
            >
              <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={closePreview}
              />
              <div className="relative z-10 max-w-3xl w-full mx-auto">
                <div className="rounded-2xl bg-white dark:bg-slate-900 p-4 shadow-2xl">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Bukti Transfer</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{data.code}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={selectedImage}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <i className="fa fa-download" /> Unduh
                      </a>
                      <button
                        onClick={closePreview}
                        className="inline-flex items-center gap-2 rounded-full bg-primary px-3 py-2 text-xs text-white hover:opacity-90"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="max-h-[70vh] overflow-auto rounded-xl bg-slate-50 dark:bg-slate-800 p-3 flex items-center justify-center">
                      <img src={selectedImage} alt="Bukti transfer" className="object-contain max-h-[65vh] w-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* END MODAL */}
        </main>
      </div>
    </AccessGuard>
  );
}
