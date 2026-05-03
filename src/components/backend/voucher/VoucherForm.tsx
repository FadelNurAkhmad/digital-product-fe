'use client';

import apiConfig from "@/config/api";
import axios from "axios";
import {useRouter} from "next/navigation";
import React, {useEffect, useMemo, useRef, useState} from "react";
import {toast} from "react-toastify";

/* -------------------- Utils -------------------- */
const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");

/* -------------------- Types -------------------- */
export type Option = { id: string; uuid: string; name: string, type: string };

type VoucherFormProps = {
  mode: 'create' | 'edit';
  products: Option[];
  initial?: {
    id: number,
    uuid: string,
    title: string,
    code: string,
    percentage: number,
    end_date: string,
    is_active: boolean,
    products: number[],
  };
};

/* -------------------- Hooks -------------------- */
function useClickOutside<T extends HTMLElement>(onOutside: () => void) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onOutside]);
  return ref;
}

/* -------------------- MultiSelect (Select2-like, no lib) -------------------- */
function MultiSelect({
                       options,
                       value,
                       onChange,
                       placeholder = "Pilih produk…",
                       disabled = false,
                       error,
                     }: {
  options: Option[];
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focusIndex, setFocusIndex] = useState(0);
  const outerRef = useClickOutside<HTMLDivElement>(() => setOpen(false));
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return options.filter((o) => o.name.toLowerCase().includes(q));
  }, [options, query]);

  const toggle = (id: string) => {
    if (value.includes(id)) onChange(value.filter((v) => v !== id));
    else onChange([...value, id]);
  };

  const selectAll = () => onChange(filtered.map((o) => o.id));
  const clearAll = () => onChange([]);

  const onFieldKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
      setOpen(true);
      setTimeout(() => inputRef.current?.focus(), 0);
      e.preventDefault();
    }
  };

  const onListKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      setFocusIndex((i) => Math.min(i + 1, filtered.length - 1));
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      setFocusIndex((i) => Math.max(i - 1, 0));
      e.preventDefault();
    } else if (e.key === "Enter") {
      const target = filtered[focusIndex];
      if (target) toggle(target.id);
      e.preventDefault();
    } else if (e.key === "Escape") {
      setOpen(false);
      e.preventDefault();
    }
  };

  const chipOptions = options.filter((o) => value.includes(o.id));

  return (
    <div ref={outerRef} className="relative">
      <div
        role="button"
        tabIndex={0}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => !disabled && setOpen((v) => !v)}
        onKeyDown={onFieldKeyDown}
        className={`w-full min-h-[40px] rounded-full border px-3 py-2 text-left text-sm flex items-center gap-2 flex-wrap bg-white dark:bg-slate-900 ${
          error ? "border-rose-400" : "border-slate-200 dark:border-slate-600"
        } ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
      >
        {chipOptions.length === 0 ? (
          <span className="text-slate-400">{placeholder}</span>
        ) : (
          chipOptions.map((o) => (
            <span
              key={o.id}
              className="inline-flex items-center gap-2 rounded-full bg-slate-100 dark:bg-slate-700 px-3 py-1 text-xs text-slate-700 dark:text-slate-100"
              onClick={(e) => e.stopPropagation()}
            >
              {o.name}
              <button
                type="button"
                className="text-slate-400 hover:text-rose-500"
                aria-label={`Hapus ${o.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(value.filter((v) => v !== o.id));
                }}
              >
                ×
              </button>
            </span>
          ))
        )}
        <span className="ml-auto text-slate-400">
          <i className={`fa ${open ? "fa-chevron-up" : "fa-chevron-down"}`}/>
        </span>
      </div>

      {/* Dropdown */}
      {open && (
        <div
          className="absolute z-20 mt-2 w-full rounded-2xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 shadow-lg"
          role="listbox"
          onKeyDown={onListKeyDown}
        >
          {/* Search */}
          <div className="p-2 border-b border-slate-100 dark:border-slate-700">
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusIndex(0);
              }}
              placeholder="Cari produk…"
              className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-200 dark:focus:ring-indigo-600/40"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={selectAll}
                className="text-xs rounded-full px-2 py-1 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Pilih semua
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="text-xs rounded-full px-2 py-1 border border-slate-200 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Kosongkan
              </button>
              <span className="ml-auto text-[11px] text-slate-400">
                Enter = pilih • Esc = tutup
              </span>
            </div>
          </div>

          {/* List */}
          <div className="max-h-56 overflow-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-3 py-2 text-sm text-slate-500">Tidak ada hasil</div>
            ) : (
              filtered.map((o, idx) => {
                const active = value.includes(o.id);
                const focused = idx === focusIndex;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => toggle(o.id)}
                    onMouseEnter={() => setFocusIndex(idx)}
                    className={`w-full text-left px-3 py-2 text-sm flex items-center gap-3 ${
                      focused ? "bg-slate-50 dark:bg-slate-800/60" : ""
                    }`}
                    role="option"
                    aria-selected={active}
                  >
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                        active
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "border-slate-300 dark:border-slate-600 text-transparent"
                      }`}
                    >
                      ✓
                    </span>
                    <span className="truncate">
                      {o.name} - ({o.type})
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <p className="mt-1 text-xs text-rose-500">{error}</p>}
    </div>
  );
}

/* -------------------- Voucher Form -------------------- */
export default function VoucherForm(props: VoucherFormProps) {
  const {mode, products: productOptions, initial} = props;
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    code: "",
    products: [] as string[],
    percentage: undefined as number | undefined,
    isActive: true,
    endDate: "",
  });

  useEffect(() => {
    if (mode === "edit" && initial) {
      setForm({
        name: initial.title ?? "Diskon Akhir Tahun",
        code: initial.code ?? "DISKON2025",
        products: initial.products as any,
        percentage: initial.percentage ?? 20,
        isActive: initial.is_active ?? true,
        endDate: initial.end_date?.slice(0, 10) ?? "",
      });
    }
  }, [mode, initial]);

  console.log("form", form);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const {name, value, type} = e.target as HTMLInputElement;
    if (type === "number") {
      setForm((f) => ({...f, [name]: value === "" ? undefined : Number(value)}));
    } else {
      setForm((f) => ({...f, [name]: value}));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem("authToken") ?? "";
      const headers = {
        "x-api-key": apiConfig.api.xApiKey ?? "",
        ...(token && {Authorization: `Bearer ${token}`}),
      };

      const payload = {
        title: form.name,
        code: form.code,
        percentage: form.percentage,
        end_date: form.endDate,
        is_active: form.isActive,
        products: form.products.map((id) => Number(id)),
      };

      const url =
        mode === "edit" && initial
          ? `${apiConfig.api.baseUrl}/api/v1/product-vouchers/${initial.uuid}`
          : `${apiConfig.api.baseUrl}/api/v1/product-vouchers`;

      const method = mode === "edit" ? "put" : "post";
      await axios({method, url, data: payload, headers});
      setLoading(false);
      toast.success(
        mode === "edit" ? "Voucher berhasil diperbarui!" : "Voucher berhasil dibuat!"
      );

      router.push("/dashboard/creator/voucher");
    } catch (err: any) {
      setLoading(false);
      console.error("❌ Error submit voucher:", err);
      toast.error(err?.response?.data?.message ?? "Gagal menyimpan voucher");
    }
  };

  return (
    <div className="max-w-lg">
      <div
        className="rounded-2xl border border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 p-6 shadow-sm">
        <form className="space-y-6">
          {/* Nama */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Nama Voucher <span className="text-rose-500">*</span>
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              type="text"
              placeholder="cth: Diskon Akhir Tahun"
              className={`w-full rounded-full text-sm border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 text-slate-800 dark:text-slate-100`}
            />
          </div>

          {/* Kode */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Kode Voucher <span className="text-rose-500">*</span>
            </label>
            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              type="text"
              style={{ textTransform: 'uppercase' }}
              maxLength={15}
              placeholder="cth: DISKON2025"
              className={`w-full rounded-full text-sm border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2`}
            />
          </div>

          {/* Produk */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Produk <span className="text-rose-500">*</span>
            </label>
            <MultiSelect
              options={productOptions}
              value={form.products}
              onChange={(v) => setForm((f) => ({...f, products: v}))}
              placeholder="Pilih produk yang ingin diberi voucher…"
            />
          </div>

          {/* Persentase Diskon */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Persentase Diskon
            </label>
            <div className="relative">
              <input
                name="percentage"
                type="number"
                min={1}
                max={100}
                value={form.percentage ?? ""}
                onChange={handleChange}
                placeholder="cth: 20"
                className={`w-full rounded-full text-sm pr-12 border border-slate-200 dark:border-slate-600 px-3 py-2`}
              />
              <span className="absolute inset-y-0 right-4 grid place-items-center text-slate-400 text-sm">%</span>
            </div>
          </div>

          {/* Tanggal Berakhir */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Tanggal Berakhir <span className="text-rose-500">*</span>
            </label>
            <input
              name="endDate"
              type="date"
              min={new Date().toISOString().split("T")[0]}
              value={form.endDate}
              onChange={handleChange}
              className="w-full rounded-full text-sm border border-slate-200 dark:border-slate-600 px-3 py-2"
            />
          </div>

          {/* Status Aktif */}
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Status
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={form.isActive}
              onClick={() => setForm((f) => ({...f, isActive: !f.isActive}))}
              className={`cursor-pointer inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold transition-colors
                ${form.isActive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-rose-100 text-rose-600"}`}
            >
              <span
                className={`mr-2 inline-block h-4 w-7 rounded-full ${
                  form.isActive ? "bg-emerald-500" : "bg-rose-400"
                }`}
              />
              {form.isActive ? "Aktif" : "Tidak Aktif"}
            </button>
          </div>

          {/* Tombol */}
          <div className="flex justify-end">
            <button
              disabled={loading}
              onClick={handleSubmit}
              type="submit"
              className="cursor-pointer w-full rounded-full bg-primary hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60 px-5 py-2 text-sm font-semibold text-white"
            >
              <i className="fa fa-save"/> {loading ? "Loading..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
