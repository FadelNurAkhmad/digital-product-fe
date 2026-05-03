'use client';

import {useRouter, useSearchParams} from 'next/navigation';
import {useEffect, useState} from 'react';
import axios from 'axios';
import apiConfig from '@/config/api';
import {toast} from 'react-toastify';

type FormState = {
  name: string;
  code: string;
  description: string;
};

type Errors = Partial<Record<keyof FormState, string>>;

export default function TypeForm({id: idProp}: { id?: string | number }) {
  const router = useRouter();
  const sp = useSearchParams();

  const idFromQuery = sp.get('id') ?? undefined;
  const id = String(idProp ?? idFromQuery ?? ''); // "" berarti create
  const isEdit = Boolean(id);

  const [form, setForm] = useState<FormState>({
    name: '',
    code: '',
    description: '',
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [prefetching, setPrefetching] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const {name, value} = e.target;
    setForm((f) => ({...f, [name]: value}));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!form.name.trim()) e.name = 'Nama tipe wajib diisi.';
    return e;
  };

  const token =
    typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "";

  const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
  if (token) headers.Authorization = `Bearer ${token}`;

  // Prefill saat edit
  useEffect(() => {
    if (!isEdit) return;

    const fetchById = async () => {
      try {
        setPrefetching(true);
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/types/${id}`,
          {headers}
        );
        const data = res.data?.data;
        setForm({
          code: data?.code ?? '',
          name: data?.name ?? '',
          description: data?.description ?? '',
        });
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Gagal memuat tipe.');
      } finally {
        setPrefetching(false);
      }
    };

    fetchById();
  }, [id, isEdit]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const eMap = validate();
    setErrors(eMap);
    if (Object.keys(eMap).length) return;

    try {
      setLoading(true);
      if (isEdit) {
        await axios.put(
          `${apiConfig.api.baseUrl}/api/v1/types/${id}`,
          {name: form.name.trim(), code: form.code.trim(), description: form.description.trim()},
          {headers}
        );
        toast.success('Tipe berhasil diperbarui ✅');
      } else {
        await axios.post(
          `${apiConfig.api.baseUrl}/api/v1/types`,
          {name: form.name.trim(), code: form.code.trim(), description: form.description.trim()},
          {headers}
        );
        toast.success('Tipe berhasil ditambahkan ✅');
      }
      router.push('/dashboard/admin/type');
    } catch (error: any) {
      const msg = error?.response?.data?.message || 'Terjadi kesalahan.';
      toast.error(msg);
      if (error?.response?.data?.data) {
        const fieldErrors: Errors = {};
        error.response.data.data.forEach((err: any) => {
          if (err.field === 'name' || err.field === 'description') {
            fieldErrors[err.field as keyof FormState] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg">
      <div
        className="rounded-2xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              {isEdit ? 'Edit Tipe' : 'Tambah Tipe'}
            </h3>
            {prefetching && <span className="text-xs text-slate-500">Memuat…</span>}
          </div>

          {/* Nama */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Code <span className="text-rose-500">*</span>
            </label>
            <input
              name="code"
              type="text"
              placeholder="e-course"
              value={form.code}
              onChange={handleChange}
              disabled={prefetching || loading}
              className="w-full rounded-full text-sm border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-600/40 disabled:opacity-60"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          {/* Nama */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Nama Tipe <span className="text-rose-500">*</span>
            </label>
            <input
              name="name"
              type="text"
              placeholder="cth: E-Course"
              value={form.name}
              onChange={handleChange}
              disabled={prefetching || loading}
              className="w-full rounded-full text-sm border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-600/40 disabled:opacity-60"
            />
            {errors.name && <p className="mt-1 text-xs text-rose-500">{errors.name}</p>}
          </div>

          {/* Deskripsi */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Deskripsi
            </label>
            <textarea
              name="description"
              rows={4}
              placeholder="Jelaskan tipe produk (opsional)…"
              value={form.description}
              onChange={handleChange}
              disabled={prefetching || loading}
              className="w-full text-sm rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-600/40 disabled:opacity-60"
            />
          </div>

          {/* Tombol */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={loading || prefetching}
              className="
                w-full text-center cursor-pointer rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white
                shadow-sm hover:bg-blue-700 dark:hover:bg-blue-600
                disabled:cursor-not-allowed disabled:bg-primary/60
              "
            >
              <i className="fa fa-save"/> {isEdit ? 'Perbarui' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
