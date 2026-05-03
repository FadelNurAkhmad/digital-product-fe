"use client";

import {useEffect, useMemo, useState} from "react";
import Link from "next/link";
import axios from "axios";
import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import Chip from "./Chip";
import apiConfig from "@/config/api";
import {
  ProductType,
  cryptoRandomId,
  parseDurationToSeconds,
} from "./ProductTypes";
import moment from "moment";
import {capitalizeFirstWord, convertStatusNumberToString} from "@/helper/helper";
import {PRODUCT_TYPE} from "@/constants/productType";
import {toast} from "react-toastify";
import {useRouter} from "next/navigation";
import AccessGuard from "@/context/AccessGuard";

export default function ProductForm({
                                      initialProduct,
                                      mode, // 'create' | 'edit'
                                    }: {
  initialProduct: any;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const [product, setProduct] = useState<any>(initialProduct);
  const [loading, setLoading] = useState(false);
  const [loadingMeta, setLoadingMeta] = useState<boolean>(false);
  const [categories, setCategories] = useState<Array<{ id: number; name: string }>>([]);
  const [types, setTypes] = useState<Array<{ id: number; code: string; name: string }>>([]);
  const [error, setError] = useState<string | null>(null);
  const token = useMemo(
    () =>
      typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "",
    []
  );

  const authHeaders = useMemo(
    () => ({
      Authorization: token ? `Bearer ${token}` : "",
      "x-api-key": apiConfig?.api?.xApiKey ?? "",
    }),
    [token]
  );

  // Helper untuk extend properti yang mungkin belum ada di type Product
  function updateAny(key: string, value: any) {
    setProduct((prev: any) => ({...prev, [key]: value}));
  }

  const currency = (n: number) =>
    n.toLocaleString("id-ID", {style: "currency", currency: "IDR", maximumFractionDigits: 0});

  // Helpers
  function update<K extends keyof any>(key: K, value: any[K]) {
    setProduct((prev: any) => ({...prev, [key]: value}));
  }

  // === Kurikulum handlers ===
  function addSection() {
    setProduct((prev: any) => ({
      ...prev,
      curriculum: [...prev.curriculum, {id: cryptoRandomId(), title: "Materi Baru", items: []}],
    }));
  }

  function removeSection(secId: string) {
    setProduct((prev: any) => ({...prev, curriculum: prev.curriculum.filter((s: any) => s.id !== secId)}));
  }

  function updateSectionTitle(secId: string, title: string) {
    setProduct((prev: any) => ({
      ...prev,
      curriculum: prev.curriculum.map((s: any) => (s.id === secId ? {...s, title} : s))
    }));
  }

  function addSub(secId: string) {
    setProduct((prev: any) => ({
      ...prev,
      curriculum: prev.curriculum.map((s: any) =>
        s.id === secId
          ? {
            ...s,
            items: [...s.items, {title: "Sub Materi Baru", url: "", duration: "00:00"}],
          }
          : s
      ),
    }));
  }

  function removeSub(secId: string, index: number) {
    setProduct((prev: any) => ({
      ...prev,
      curriculum: prev.curriculum.map((s: any) => (s.id === secId ? {
        ...s,
        items: s.items.filter((_: any, i: any) => i !== index)
      } : s)),
    }));
  }

  function updateSub(secId: string, index: number, field: "title" | "video_url" | "duration", value: string) {
    setProduct((prev: any) => ({
      ...prev,
      curriculum: prev.curriculum.map((s: any) =>
        s.id === secId ? {
          ...s,
          items: s.items.map((it: any, i: any) => (i === index ? {...it, [field]: value} : it))
        } : s
      ),
    }));
  }

  function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png"];
    if (!validTypes.includes(file.type)) {
      alert("Hanya file JPG, JPEG, dan PNG yang diperbolehkan.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    update("cover", objectUrl);
    update("coverFile", file);
  }

  function handlePdfUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["application/pdf"];
    if (!validTypes.includes(file.type)) {
      alert("Hanya file PDF yang diperbolehkan.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    update("fileUrl", objectUrl);
    update("ebookFile", file);
  }


  // ====== HITUNG OTOMATIS (KHUSUS E-COURSE) ======
  const computedModules = useMemo(() => product.curriculum.length, [product.curriculum]);
  const computedTotalVideoMinutes = useMemo(() => {
    const totalSeconds = product.curriculum.reduce((acc: number, sec: any) => {
      const secTotal = sec.items.reduce((a: number, it: any) => a + parseDurationToSeconds(it.duration), 0);
      return acc + secTotal;
    }, 0);

    return Math.round(totalSeconds / 60);
  }, [product.curriculum]);


  useEffect(() => {
    let mounted = true;
    async function loadMeta() {
      try {
        setLoadingMeta(true);
        const [catRes, typeRes] = await Promise.all([
          axios.get(`${apiConfig.api.baseUrl}/api/v1/categories`, {headers: {...authHeaders}}),
          axios.get(`${apiConfig.api.baseUrl}/api/v1/types`, {headers: {...authHeaders}}),
        ]);
        const catsData = catRes?.data?.data ?? catRes?.data ?? [];
        const typesData = typeRes?.data?.data ?? typeRes?.data ?? [];

        if (!mounted) return;

        setCategories(
          Array.isArray(catsData)
            ? catsData.map((c: any) => ({id: c.id, name: c.name}))
            : []
        );
        setTypes(
          Array.isArray(typesData)
            ? typesData.map((t: any) => ({id: t.id, code: t.code, name: t.name}))
            : []
        );
      } catch (err) {
        console.error("loadMeta error", err);
        setError("Gagal memuat kategori/tipe");
      } finally {
        if (mounted) setLoadingMeta(false);
      }
    }

    loadMeta();
    return () => {
      mounted = false;
    };
  }, []);

  const convertCategoryIdToName = (id: string) => {
    const category = categories.find(c => c.id === +id);
    return category ? category.name : "";
  }

  const handleSubmit = async (product: any, mode: "create" | "edit") => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken") ?? "";
      const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
      if (token) headers.Authorization = `Bearer ${token}`;

      let imageKey: string | null = null;
      if (product.coverFile) {
        const presignRes = await axios.post(
          `${apiConfig.api.baseUrl}/api/v1/products/presign-upload`,
          {
            fileName: product.coverFile.name,
            contentType: product.coverFile.type,
          },
          {headers}
        );

        const {url, key} = presignRes.data?.data ?? {};

        if (!url || !key) throw new Error("Presigned URL tidak valid");

        await fetch(url, {
          method: "PUT",
          headers: {
            "Content-Type": product.coverFile.type,
          },
          body: product.coverFile,
        });
        imageKey = key;
      }

      let ebookKey: string | null = null;
      if (product.ebookFile) {
        const presignRes = await axios.post(
          `${apiConfig.api.baseUrl}/api/v1/products/presign-upload`,
          {
            fileName: product.ebookFile.name,
            contentType: product.ebookFile.type,
          },
          {headers}
        );

        const {url, key} = presignRes.data?.data ?? {};

        if (!url || !key) throw new Error("Presigned URL tidak valid");

        await fetch(url, {
          method: "PUT",
          headers: {
            "Content-Type": product.ebookFile.type,
          },
          body: product.ebookFile,
        });
        ebookKey = key;
      }

      let type_code = "";
      if (product.productType.toLowerCase() === PRODUCT_TYPE.COURSE) type_code = "e-course";
      if (product.productType.toLowerCase() === PRODUCT_TYPE.EBOOK) type_code = "e-book";
      if (product.productType.toLowerCase() === PRODUCT_TYPE.WEBINAR) type_code = "webinar";

      // === Payload dasar
      const payload: any = {
        name: product.name,
        description: product.description || product.description,
        price: Number(product.price ?? 0),
        category_id: Number(product.category),
        type_code,
        level: product.level,
        learn_points: product.learnPoints ?? [],
        audience: product.audience ?? [],
        image_key: imageKey,
      };

      if (type_code === "e-course") {
        payload.ecourse_materials =
          product.curriculum?.map((sec: any) => ({
            title: sec.title,
            ecourse_sub_materials:
              sec.items?.map((it: any) => ({
                title: it.title,
                video_url: it.video_url,
                duration: +it.duration,
              })) ?? [],
          })) ?? [];
      }

      if (type_code === "e-book") {
        payload.ebook_page_count = Number(product.pages ?? 0);
        payload.ebook_link = ebookKey
      }

      if (type_code === "webinar") {
        payload.webinar_duration = Number(product.webinarMinutes ?? 0);
        payload.webinar_date = product.webinarDate ?? null;
        payload.webinar_time = moment(product.webinarTime, "HH:mm:ss").format("HH:mm") ?? null;
        payload.webinar_link = product.webinarMeetingLink ?? "";
      }

      const url =
        mode === "edit"
          ? `${apiConfig.api.baseUrl}/api/v1/products/${product.uuid}`
          : `${apiConfig.api.baseUrl}/api/v1/products`;

      const method = mode === "edit" ? "put" : "post";
      await axios({method, url, data: payload, headers});
      setLoading(false);
      toast.success("Produk berhasil ditambahkan/diubah!");
      router.push("/dashboard/creator/product");
    } catch (err: any) {
      setLoading(false);
      console.error("❌ Error submit product:", err);
      toast.error(err?.response?.data?.message ?? "Terjadi kesalahan saat submit produk");
    }
  };

  const handleResubmission = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken") ?? "";
      const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
      if (token) headers.Authorization = `Bearer ${token}`;

      // Payload untuk resubmission
      const payload = {
        status: 100,
      };

      const uuid = initialProduct?.uuid;
      const url = `${apiConfig.api.baseUrl}/api/v1/products/resubmission/${uuid}`;
      await axios.patch(url, payload, {headers});
      setLoading(false);
      toast.success("Produk berhasil diajukan ulang!");
      router.push("/dashboard/creator/product");
    } catch (err: any) {
      setLoading(false);
      console.error("❌ Error resubmission:", err);
      alert(err?.response?.data?.message ?? "Terjadi kesalahan saat resubmission produk");
    }
  };


  // Status chip (untuk info saja)
  const statusChip =
    convertStatusNumberToString(product.status) === "Disetujui"
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
      : convertStatusNumberToString(product.status) === "Perlu ditinjau"
        ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
        : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300";

  const isRejected = convertStatusNumberToString(product.status) === "Ditolak";

  return (
    <AccessGuard roles={["creator"]} redirectTo="/dashboard/sign-in">
      <div style={{fontFamily: "Poppins, ui-sans-serif, system-ui"}} className="h-full dark:bg-slate-900 theme-transition">
        <Sidebar/>
        <main className="ml-[272px] min-h-screen px-6 pb-10 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header
            title={mode === "create" ? "Buat Produk" : "Edit Produk"}
            description="Ubah informasi produk digital dan kurikulum"
          />

          {/* Breadcrumb */}
          <div className="mt-6 mb-4 text-sm text-slate-500 dark:text-slate-400">
            <Link href="/dashboard/admin" className="hover:underline">
              Dashboard
            </Link>
            <span className="mx-2">/</span>
            <Link href="/dashboard/admin/product" className="hover:underline">
              Produk
            </Link>
            <span className="mx-2">/</span>
            <span
              className="font-semibold text-slate-700 dark:text-slate-200">{mode === "create" ? "Create" : `Edit ${product.code || ""}`}</span>
          </div>

          <form>
            <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Kiri - form utama */}
              <div className="lg:col-span-2 space-y-6">
                {/* Hero/Form Card */}
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex flex-col gap-5 md:flex-row">
                    {/* Cover */}
                    <div className="w-full md:w-[320px] shrink-0">
                      <div
                        className="overflow-hidden rounded-xl ring-1 ring-slate-100 dark:ring-slate-700">
                        {/* Preview gambar */}
                        {product.cover ? (
                          <img src={product.cover} alt={product.name || "Cover"}
                               className="h-56 w-full object-cover md:h-[238px]"/>
                        ) : (
                          <div
                            className="h-56 w-full md:h-[238px] bg-slate-100 dark:bg-slate-800 grid place-items-center text-slate-400">
                            <span className="text-xs">Belum ada gambar</span>
                          </div>
                        )}
                      </div>
                      <label
                        className="mt-3 block text-xs font-semibold text-slate-600 dark:text-slate-300">Upload
                        Gambar</label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="mt-1 block w-full rounded-full border border-slate-200 px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-white hover:file:opacity-90 focus:outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                      />
                    </div>

                    {/* Info kanan */}
                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Chip
                          className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">{convertCategoryIdToName(product.category) || "Kategori"}</Chip>
                        <Chip
                          className="bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300">{capitalizeFirstWord(product.productType) || "Tipe"}</Chip>
                        {mode === "create" ? null : <Chip
                          className={statusChip}>{convertStatusNumberToString(product.status)}</Chip>}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Nama
                            Produk</label>
                          <input
                            value={product.name}
                            placeholder="Misal: Digital Marketing Mastery"
                            onChange={(e) => update("name", e.target.value)}
                            className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Kategori</label>
                          <select
                            value={product.category ?? ""}
                            onChange={(e) => update("category", e.target.value)}
                            className="mt-1 w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="">Pilih Kategori</option>
                            {loadingMeta ? (
                              <option value="">Memuat...</option>
                            ) : (
                              categories.map((c) => (
                                <option key={c.id} value={String(c.id)}>
                                  {c.name}
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tipe</label>
                          <select
                            value={product.productType ?? ""}
                            onChange={(e) => update("productType", e.target.value as ProductType)}
                            className="mt-1 w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="">Pilih Tipe</option>
                            {loadingMeta ? (
                              <option value="">Memuat...</option>
                            ) : (
                              types.map((t) => (
                                <option key={t.id} value={t.code}>
                                  {t.name}
                                </option>
                              ))
                            )}
                          </select>
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Level</label>
                          <select
                            value={product.level}
                            onChange={(e) => update("level", e.target.value)}
                            className="mt-1 w-full rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          >
                            <option value="">Pilih Level</option>
                            <option value="beginner">Beginner</option>
                            <option value="intermediate">Intermediate</option>
                            <option value="advanced">Advanced</option>
                          </select>
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Pembuat</label>
                          <input
                            value={product.creatorName}
                            readOnly
                            placeholder={"Nama Anda"}
                            className="mt-1 w-full rounded-full border bg-gray-200 border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Deskripsi */}
                  <div className="mt-4">
                    <label
                      className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">Deskripsi</label>
                    <textarea
                      value={product.description}
                      onChange={(e) => update("description", e.target.value)}
                      rows={4}
                      className="w-full rounded-2xl border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>

                  {/* Apa yang dipelajari */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Apa
                        yang dipelajari</h4>
                      <button
                        type="button"
                        onClick={() => update("learnPoints", [...product.learnPoints, "Point baru"])}
                        className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                      >
                        + Tambah Poin
                      </button>
                    </div>
                    <div className="space-y-2">
                      {product.learnPoints.map((p: any, i: any) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            value={p}
                            onChange={(e) => {
                              const copy = [...product.learnPoints];
                              copy[i] = e.target.value;
                              update("learnPoints", copy);
                            }}
                            className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                "learnPoints",
                                product.learnPoints.filter((_: any, idx: any) => idx !== i)
                              )
                            }
                            className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-200"
                            title="Hapus"
                          >
                            <i className="fa fa-trash"/>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cocok untuk */}
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Cocok
                        untuk</h4>
                      <button
                        type="button"
                        onClick={() => update("audience", [...product.audience, "Target baru"])}
                        className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
                      >
                        + Tambah Target
                      </button>
                    </div>
                    <div className="space-y-2">
                      {product.audience.map((a: any, i: any) => (
                        <div key={i} className="flex items-center gap-2">
                          <input
                            value={a}
                            onChange={(e) => {
                              const copy = [...product.audience];
                              copy[i] = e.target.value;
                              update("audience", copy);
                            }}
                            className="flex-1 rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              update(
                                "audience",
                                product.audience.filter((_: any, idx: any) => idx !== i)
                              )
                            }
                            className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-200"
                            title="Hapus"
                          >
                            <i className="fa fa-trash"/>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Kurikulum (khusus E-Course) */}
                {product.productType.toLowerCase() === PRODUCT_TYPE.COURSE && (
                  <div
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">Kurikulum</h3>
                      <button type="button" onClick={addSection}
                              className="rounded-full bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-90">
                        + Tambah Materi
                      </button>
                    </div>

                    <div className="space-y-4">
                      {product.curriculum.map((sec: any) => (
                        <div key={sec.id}
                             className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700">
                          <div
                            className="flex items-center gap-2 bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
                            <input
                              value={sec.title}
                              onChange={(e) => updateSectionTitle(sec.id, e.target.value)}
                              className="flex-1 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                              placeholder="Nama Materi (Section)"
                            />
                            <button type="button" onClick={() => addSub(sec.id)}
                                    className="rounded-xl bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300">
                              + Sub Materi
                            </button>
                            <button type="button" onClick={() => removeSection(sec.id)}
                                    className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-200"
                                    title="Hapus Materi">
                              <i className="fa fa-trash"/>
                            </button>
                          </div>

                          <div className="divide-y divide-slate-200 dark:divide-slate-700">
                            {sec.items.map((it: any, i: any) => (
                              <div key={i} className="grid gap-3 p-4 md:grid-cols-12">
                                <div className="md:col-span-4">
                                  <label
                                    className="text-xs font-semibold text-slate-600 dark:text-slate-300">Judul
                                    Sub Materi</label>
                                  <input value={it.title}
                                         onChange={(e) => updateSub(sec.id, i, "title", e.target.value)}
                                         className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                                </div>
                                <div className="md:col-span-6">
                                  <label
                                    className="text-xs font-semibold text-slate-600 dark:text-slate-300">Code
                                    Video Youtube</label>
                                  <input
                                    value={it.video_url || ""}
                                    onChange={(e) => updateSub(sec.id, i, "video_url", e.target.value)}
                                    className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                                    placeholder="Cth: VaoV1PrYft4"
                                  />
                                  <p className="text-xs ps-2 pt-1 text-rose-600">Note: ambil dari kode video youtube di url browser</p>
                                </div>
                                <div className="md:col-span-2">
                                  <label
                                    className="text-xs font-semibold text-slate-600 dark:text-slate-300">Durasi
                                    (menit)</label>
                                  <input type="number" value={it.duration}
                                         onChange={(e) => updateSub(sec.id, i, "duration", e.target.value)}
                                         className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                                         placeholder="Cth: 7"/>
                                </div>
                                <div className="md:col-span-12 flex justify-end">
                                  <button type="button"
                                          onClick={() => removeSub(sec.id, i)}
                                          className="grid h-9 w-9 place-items-center rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-900/30 dark:text-rose-200"
                                          title="Hapus Sub Materi">
                                    <i className="fa fa-trash"/>
                                  </button>
                                </div>
                              </div>
                            ))}
                            {sec.items.length === 0 && <div
                              className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400">Belum
                              ada sub materi. Klik <b>+ Sub Materi</b> untuk menambahkan.
                            </div>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Field khusus tipe */}
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">Detail
                    Tipe Produk</h3>

                  {product.productType.toLowerCase() === PRODUCT_TYPE.COURSE && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Jumlah Modul
                          <span
                            className="ml-1 text-[10px] font-normal text-slate-400">(otomatis dari total materi)</span>
                        </label>
                        <input type="number" value={computedModules} readOnly
                               className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800/50"/>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Total Durasi Video
                          <span
                            className="ml-1 text-[10px] font-normal text-slate-400">(otomatis dari total durasi)</span>
                        </label>
                        <input type="number" value={computedTotalVideoMinutes} readOnly
                               className="mt-1 w-full rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-800/50"/>
                      </div>
                    </div>
                  )}

                  {product.productType.toLowerCase() === PRODUCT_TYPE.EBOOK && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Input Jumlah Halaman */}
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          Jumlah Halaman
                        </label>
                        <input
                          type="number"
                          value={product.pages ?? 0}
                          onChange={(e) => update("pages", Number(e.target.value))}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>

                      {/* Input File E-Book */}
                      <div>
                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                          File E-Book (PDF)
                        </label>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handlePdfUpload}
                          className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-primary file:px-4 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-primary/80 dark:border-slate-700 dark:bg-slate-900"
                        />
                      </div>
                    </div>
                  )}

                  {product.productType.toLowerCase() === PRODUCT_TYPE.WEBINAR && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {/* Kolom Kiri */}
                      <div className="space-y-4">
                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Durasi
                            (menit)</label>
                          <input type="number" value={product.webinarMinutes ?? 0}
                                 onChange={(e) => update("webinarMinutes", Number(e.target.value))}
                                 className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Tanggal</label>
                          <input type="date" value={product.webinarDate ?? ""}
                                 min={new Date().toISOString().split("T")[0]}
                                 onChange={(e) => update("webinarDate", e.target.value)}
                                 className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                        </div>
                      </div>

                      {/* Kolom Kanan */}
                      <div className="space-y-4">
                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Jam</label>
                          <input type="time" value={product.webinarTime ?? ""}
                                 onChange={(e) => update("webinarTime", e.target.value)}
                                 className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                        </div>

                        <div>
                          <label
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300">Link
                            Meeting</label>
                          <input type="url" placeholder="Link Zoom/Google"
                                 value={(product as any).webinarMeetingLink ?? ""}
                                 onChange={(e) => updateAny("webinarMeetingLink", e.target.value)}
                                 className="mt-1 w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Kanan - ringkasan & simpan */}
              <div className="space-y-6">
                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h3 className="mb-3 text-base font-semibold text-slate-800 dark:text-slate-100">Ringkasan</h3>

                  <div className="space-y-3 text-sm">
                    {mode === "create" ? null : (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Kode</span>
                        <span
                          className="font-semibold text-slate-900 dark:text-white">{product.code}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Kategori</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                      {
                        // tampilkan nama kategori berdasarkan id jika ada di list categories
                        categories.find((c) => String(c.id) === String(product.category))?.name ?? product.category ?? "-"
                      }
                    </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 dark:text-slate-400">Tipe</span>
                      <span
                        className="font-semibold text-slate-900 dark:text-white">{capitalizeFirstWord(product.productType)}</span>
                    </div>
                    {mode === "create" ? null : (
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 dark:text-slate-400">Status</span>
                        <Chip
                          className={statusChip}>{convertStatusNumberToString(product.status)}</Chip>
                      </div>
                    )}

                    {/* Quick preview untuk webinar link jika ada */}
                    {product.productType === "Webinar" && (product as any).webinarMeetingLink && (
                      <div className="rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/50">
                        <div
                          className="mb-1 font-semibold text-slate-700 dark:text-slate-200">Tautan
                          Meeting
                        </div>
                        <a href={(product as any).webinarMeetingLink} target="_blank"
                           rel="noreferrer"
                           className="truncate text-sky-600 hover:underline dark:text-sky-400">
                          {(product as any).webinarMeetingLink}
                        </a>
                      </div>
                    )}

                    <div className="my-3 h-px bg-slate-100 dark:bg-slate-700"/>

                    {/* Harga & Diskon */}
                    <div>
                      <label
                        className="text-xs font-semibold text-slate-600 dark:text-slate-300">Harga</label>
                      <div className="mt-1 flex items-center gap-2">
                        <input type="number" value={product.price}
                               onChange={(e) => update("price", Number(e.target.value))}
                               className="w-full rounded-full border border-slate-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/30 dark:border-slate-700 dark:bg-slate-900"/>
                        <span
                          className="min-w-[96px] text-right text-xs text-slate-500 dark:text-slate-400">{currency(product.price)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    {convertStatusNumberToString(product.status) !== "Ditolak" ? (
                      <button disabled={loading} onClick={() => handleSubmit(product, mode)} type="button"
                              className="flex-1 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60">
                        <i className="fa fa-save mr-1"/>
                        {loading ? "Loading..." : "Simpan"}
                      </button>
                    ) : (
                      <button disabled={loading} onClick={handleResubmission} type="submit"
                              className="flex-1 cursor-pointer rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white hover:opacity-90 hover:bg-blue-700 dark:hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-primary/60">
                        <i className="fa fa-refresh mr-1"/>
                        {loading ? "Loading..." : "Ajukan Ulang"}
                      </button>
                    )}
                    <Link href="/dashboard/admin/product"
                          className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800/60">
                      Batal
                    </Link>
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  <h4 className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">Tips
                    Konten</h4>
                  <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                    <li>Pastikan materi jelas, ringkas, dan up-to-date.</li>
                    <li>Gunakan judul sub materi yang spesifik dan deskriptif.</li>
                    <li>Durasi video ideal 5–12 menit per sub materi agar mudah dicerna.</li>
                  </ul>
                </div>

                {/* Section alasan penolakan (muncul jika status Ditolak) */}
                {isRejected && (
                  <div
                    className="rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-sm dark:border-rose-900/40 dark:bg-rose-900/20">
                    <div
                      className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                      <div className="flex items-center gap-2 mb-2">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-white text-xs">
                        <i className="fa fa-info"/>
                      </span>
                        <h3 className="text-base font-semibold text-rose-700 dark:text-rose-200">Alasan
                          Penolakan</h3>
                      </div>
                      <textarea rows={4} readOnly value={(product as any).rejectionReason ?? ""}
                                placeholder="Alasan penolakan akan ditampilkan di halaman produk agar creator dapat memperbaiki."
                                className="w-full text-slate-500 dark:text-slate-300 rounded-2xl border border-rose-300 bg-slate-100 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-rose-300/60 dark:border-rose-800 dark:bg-rose-950/30"/>
                      <p className="mt-2 text-[11px] text-rose-700/80 dark:text-rose-200/70">Hanya
                        ditampilkan saat status produk <b>Ditolak</b> agar creator dapat memperbaiki
                        lebih cepat.</p>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </form>

          {error && (
            <div className="mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-700">
              {error}
            </div>
          )}
        </main>
      </div>
    </AccessGuard>
  );
}
