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
    bank_account_number: string,
  },
  amount: number,
  status: number,
  date: string,
  rejection_note: null
};

export default function WithdrawDetailPage() {
  const router = useRouter();
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const [data, setData] = useState<WithdrawDetail>({
    id: 1,
    uuid: "fe82ccc4-2535-4496-bf3b-e906e682b671",
    code: "WD-071025-0001",
    user: {
      name: "Sultan Muhammad Alfatih",
      bank: "BCA",
      bank_account_name: "Sultan Muhammad Alfatih",
      bank_account_number: "1283739489",
    },
    amount: 1000000,
    status: 100,
    date: "2025-10-06T17:00:00.000Z",
    rejection_note: null
  });
  const [adminNote, setAdminNote] = useState<string>('');
  const [loadingApprove, setLoadingApprove] = useState<boolean>(false);
  const [loadingReject, setLoadingReject] = useState<boolean>(false);

  // ==== Tambahan upload bukti transfer ====
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setProofFile(file);
    if (file) {
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
    } else {
      setPreviewUrl(null);
    }
  };

  const uploadProofToS3 = async (): Promise<string> => {
    if (!proofFile) throw new Error("Bukti transfer belum diunggah.");
    const tokenLocal = typeof window !== 'undefined' ? localStorage.getItem('authToken') ?? '' : '';
    const headers = {
      Authorization: tokenLocal ? `Bearer ${tokenLocal}` : '',
      'x-api-key': apiConfig?.api?.xApiKey ?? '',
    };
    try {
      const presignRes = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/withdraws/presign-upload`,
        {
          fileName: proofFile.name,
          contentType: proofFile.type,
        },
        {headers}
      );

      const {url, key} = presignRes.data?.data ?? {};
      await axios.put(url, proofFile, {headers: {'Content-Type': proofFile.type}});
      return key;
    } catch (error) {
      console.error('Upload gagal', error);
      throw new Error('Gagal mengunggah bukti transfer.');
    }
  };

  const tokenLocal = typeof window !== 'undefined' ? localStorage.getItem('authToken') ?? '' : '';
  const headers = {
    Authorization: tokenLocal ? `Bearer ${tokenLocal}` : '',
    'x-api-key': apiConfig?.api?.xApiKey ?? '',
  };
  const handleApproval = async (payload: any) => {
    await axios.patch(`${apiConfig.api.baseUrl}/api/v1/withdraws/approval/${uuid}`, payload, {
      headers
    })
  }

  async function handleApprove() {
    setLoadingApprove(true);

    if (!proofFile) {
      toast.error('Bukti transfer wajib diunggah sebelum menyetujui pengajuan.');
      setLoadingApprove(false);
      return;
    }

    const confirm = await Swal.fire({
      title: 'Setujui Pengajuan?',
      text: 'Pastikan bukti transfer telah diunggah.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, setujui',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#3b82f6',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) {
      setLoadingApprove(false);
      return;
    }

    try {
      const key = await uploadProofToS3();
      await handleApproval({
        status: 200,
        proof_image_key: key,
      });
      setLoadingApprove(false);
      toast.success("Pengajuan disetujui");
      router.push('/dashboard/admin/withdraw');
    } catch (error) {
      setLoadingApprove(false);
      console.error('handleApprove error', error);
      toast.error("Gagal menyetujui pengajuan ada error");
    }
  }

  async function handleReject() {
    setLoadingReject(true);
    if (adminNote.trim() === '') {
      toast.error('Catatan wajib diisi saat menolak pengajuan.');
      setLoadingReject(false);
      return;
    }

    // Konfirmasi sebelum menolak
    const confirm = await Swal.fire({
      title: 'Tolak Pengajuan?',
      text: 'Apakah Anda yakin ingin menolak pengajuan ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, tolak',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#9ca3af',
      reverseButtons: true,
    });

    if (!confirm.isConfirmed) {
      setLoadingReject(false);
      return;
    }
    ;

    setLoadingReject(true);
    try {
      await handleApproval({
        status: 300,
        note: adminNote.trim(),
      });
      setLoadingReject(false);
      toast.success("Pengajuan ditolak");
      router.push('/dashboard/admin/withdraw');
    } catch (error) {
      setLoadingReject(false);
      console.error('handleReject error', error);
      toast.error("Gagal menolak pengajuan ada error");
    }
  }

  const currency = (n: number) =>
    n.toLocaleString('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    });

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
      } else {
        setData({} as WithdrawDetail);
      }
    } catch (err: any) {
      console.error('fetchData error', err);
      setData({} as WithdrawDetail);
    }
  };

  useEffect(() => {
    fetchData();
  }, [uuid]);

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

  return (
    <AccessGuard roles={["admin"]} redirectTo={"dashboard/sign-in"}>
      <div
        style={{fontFamily: 'Poppins, ui-sans-serif, system-ui'}}
        className="h-full dark:bg-slate-900 theme-transition"
      >
        <Sidebar/>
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
              <div
                className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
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

                {/* Ringkasan Nominal */}
                <div className="mt-6">
                  <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Ringkasan Pengajuan
                  </h4>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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
                    <div
                      className="rounded-2xl border border-slate-200 bg-gradient-to-b from-sky-50 to-white p-4 dark:border-slate-700 dark:from-slate-800/50 dark:to-slate-900">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Estimasi Pencairan
                      </div>
                      <div className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                        1–5 Hari Kerja
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        Perkiraan cair: <span className="font-semibold">{rangeLabel}</span>
                      </div>
                    </div>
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

                {data.status === 300 && (
                  <div className="mt-6">
                    <label className="mb-2 block text-sm font-semibold text-rose-600 dark:text-rose-300">
                      Alasan Gagal Transfer
                    </label>
                    <textarea
                      value={data.rejection_note || ''}
                      readOnly
                      rows={4}
                      className="w-full rounded-2xl border border-rose-200 bg-rose-50/40 px-3 py-2 text-sm text-rose-800 outline-none dark:border-rose-900/40 dark:bg-rose-900/10 dark:text-rose-200"
                    />
                  </div>
                )}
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

                  {/* === Upload Bukti Transfer (card preview + truncated name) === */}
                  <div className="mt-4">
                    <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                      Upload Bukti Transfer
                    </label>

                    {/* Preview Card */}
                    <div className="relative mb-3 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/40">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt="Preview Bukti Transfer"
                          className="w-full h-48 object-cover rounded-2xl"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
                          Belum ada gambar
                        </div>
                      )}
                    </div>

                    {/* File Input (truncate name) */}
                    <label
                      htmlFor="proofFile"
                      className="flex items-center gap-3 rounded-full border border-slate-300 px-3 py-2 text-sm font-medium shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <input
                        id="proofFile"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                      <span className="rounded-full bg-blue-600 px-4 py-1 text-white font-semibold text-sm shrink-0">
                        Choose File
                      </span>
                      {/* container agar bisa truncate */}
                      <span className="flex-1 min-w-0 text-slate-600 dark:text-slate-300">
                        <span className="block truncate">
                          {proofFile ? proofFile.name : 'No file chosen'}
                        </span>
                      </span>
                    </label>

                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Wajib upload bukti transfer sebelum menyetujui pengajuan.
                    </p>
                  </div>

                  {/* === Catatan (wajib saat tolak) === */}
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

                  {/* Tombol TERIMA / TOLAK */}
                  {data.status === 100 ? (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={loadingApprove}
                        onClick={handleApprove}
                        className="cursor-pointer w-full rounded-full px-4 py-2 hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60 text-sm font-semibold text-white bg-primary hover:opacity-90"
                      >
                        <i className="fa fa-check mr-2"/>
                        {loadingApprove ? 'Loading...' : 'Terima'}
                      </button>
                      <button
                        type="button"
                        disabled={loadingReject}
                        onClick={handleReject}
                        className="cursor-pointer w-full rounded-full px-4 py-2 text-sm hover:bg-rose-700 dark:hover:bg-rose-600 disabled:cursor-not-allowed disabled:bg-rose-300 font-semibold text-white bg-rose-600 hover:opacity-90"
                      >
                        <i className="fa fa-times mr-2"/>
                        {loadingReject ? 'Loading...' : 'Tolak'}
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled
                        className="cursor-not-allowed w-full rounded-full px-4 py-2 text-sm font-semibold text-white bg-primary/20 hover:bg-primary/30"
                      >
                        <i className="fa fa-check mr-2"/>
                        Terima
                      </button>
                      <button
                        type="button"
                        disabled
                        className="cursor-not-allowed w-full rounded-full px-4 py-2 text-sm font-semibold text-white bg-error/20 hover:bg-error/30"
                      >
                        <i className="fa fa-times mr-2"/>
                        Tolak
                      </button>
                    </div>
                  )}
                </div>

                <Link
                  href="/dashboard/creator/withdraw"
                  className="mt-3 block w-full rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60"
                >
                  Kembali ke Daftar Pengajuan
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </AccessGuard>
  );
}
