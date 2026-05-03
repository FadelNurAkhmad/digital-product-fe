'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import MediaHero from '@/components/frontend/product-detail/MediaHero';
import Tabs, { TabKey } from '@/components/frontend/other/Tabs';
import OverviewPanel from '@/components/frontend/product-detail/OverviewPanel';
import CurriculumPanel from "@/components/frontend/product-detail/CurriculumPanel";
import InstructorPanel from '@/components/frontend/product-detail/InstructorPanel';
import PriceSidebar from '@/components/frontend/product-detail/PriceSidebar';
import PreviewModal from '@/components/frontend/product-detail/PreviewModal';
import MobileCTA from "@/components/frontend/product-detail/MobileCTA";
import ReviewPanel from "@/components/frontend/product-detail/ReviewPanel";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import { useParams, useSearchParams } from "next/navigation";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import { capitalizeFirstWord } from "@/helper/helper";

function Content() {
  const params = useParams();
  const uuid = Array.isArray(params?.id) ? params?.id[0] : params?.id;
  const type = Array.isArray(params?.type) ? params.type[0] : params.type;
  const sp = useSearchParams();
  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);

  const [tab, setTab] = useState<TabKey>('overview');
  const [preview, setPreview] = useState<{ open: boolean; url: string | null }>({
    open: false,
    url: null,
  });

  const openPreview = (url: string) => setPreview({ open: true, url });
  const closePreview = () => setPreview({ open: false, url: null });

  const [item, setItem] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!uuid) return;

    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/products/detail/${uuid}`,
          { headers: { "x-api-key": apiConfig.api.xApiKey ?? "" } }
        );

        if (cancelled) return;
        const data: any = res?.data?.data ?? null;
        setItem(data);
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Gagal memuat data");
        setItem(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [uuid]);

  const convertType = (type?: string): string => {
    if (!type) return "";
    let typeCode = "";
    switch (type.toLowerCase()) {
      case "e-book":
        typeCode = "ebook";
        break;
      case "webinar":
        typeCode = "webinar";
        break;
      case "e-course":
        typeCode = "course";
        break;
      default:
        typeCode = type.toLowerCase();
        break;
    }
    return typeCode;
  };

  // safe getters
  const itemName = item?.name ?? "";
  const itemRatingAverage = item?.rating_average ?? 0;
  const itemRatingsLength = Array.isArray(item?.rating) ? item.rating.length : (item?.rating ?? 0);
  const itemLevel = item?.level ?? "";
  const itemTypeLabel = item?.type ?? "";
  const itemCategoryLabel = item?.category ?? "";
  const mediaCategory = convertType(itemTypeLabel);

  if (loading && !item) {
    return (
      <>
        <Header initialType={initialType} />
        <div className="flex items-center justify-center h-screen w-full">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-primary animate-spin mb-4" />
            <p className="text-gray-600 dark:text-gray-300 font-medium">
              Memuat data produk...
            </p>
          </div>
        </div>
      </>
    );
  }

  if (!item && !loading) {
    return (
      <>
        <Header initialType={initialType} />
        <div className="flex flex-col items-center justify-center h-screen w-full text-center px-4">
          <div className="max-w-md">
            <h3 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-2">
              Produk tidak ditemukan
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Maaf, produk yang kamu cari tidak tersedia atau sudah dihapus.
            </p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  console.log(type)
  return (
    <>
      <Header initialType={initialType} />

      <section className="relative mb-16 mt-16">
        {/* background gradient blob */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden h-screen">
          <div className="absolute -top-36 -left-24 w-[40rem] h-[40rem] rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute -bottom-40 -right-32 w-[48rem] h-[48rem] rounded-full bg-accent/10 blur-3xl" />
        </div>

        <div className="max-w-screen-xl mx-auto px-4 pt-10">
          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Kiri */}
            <div className="lg:col-span-2">
              <MediaHero
                category={mediaCategory}
                onOpenPreview={openPreview}
                imageUrl={item?.image ?? undefined}
                linkPreview={item?.link_preview ?? undefined}
              />

              {/* Title + meta */}
              <div className="mt-6">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                  {itemName || "Tidak ada judul"}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                  <span className="inline-flex items-center gap-1">
                    ⭐ <b className="text-gray-900 dark:text-gray-100">{itemRatingAverage}</b> ({itemRatingsLength} ulasan)
                  </span>
                  <span>•</span>
                  <span>{capitalizeFirstWord(itemLevel)}</span>
                  <span>•</span>
                  <span>{itemTypeLabel} • {itemCategoryLabel}</span>
                  <span>•</span>
                  <span>Bahasa Indonesia</span>
                </div>
              </div>

              {/* Pills */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900">🎥 Video HD</span>
                <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900">💬 Komunitas</span>
                <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900">📜 Sertifikat</span>
                <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-900">♻️ Akses Selamanya</span>
              </div>

              {/* Tabs */}
              <div className="mt-8">
                <Tabs current={tab} category={type as any} onChange={setTab} />
                <div className="mt-5 space-y-8">
                  {tab === 'overview' && <OverviewPanel description={item?.description} audience={item.audience} learn_points={item.learn_points} />}
                  {type === 'course' && tab === 'curriculum' && <CurriculumPanel curriculum={item.curriculum} onOpenPreview={openPreview} />}
                  {tab === 'instructor' && <InstructorPanel author={item.author} />}
                  {tab === 'reviews' && <ReviewPanel rating={item.rating} />}
                </div>
              </div>
            </div>

            {/* Kanan: Sticky Price */}
            <PriceSidebar
              category={mediaCategory || "course"}
              linkPreview={item?.link_preview ?? undefined}
              onOpenPreview={openPreview}
              normalPrice={item?.price ?? 199000}
              discountPrice={item?.discount_price ?? 0}
              percentage={item?.percentage_discount ?? 0}
              isDiscount={item?.is_discount}
              voucherCode={item?.voucher_code ?? undefined}
              uuid={uuid as any}
            />
          </div>
        </div>

        {/* Sticky Mobile CTA */}
        <MobileCTA price={item?.price ?? 199000} />

        {/* Modal Preview */}
        <PreviewModal open={preview.open} url={preview.url} onClose={closePreview} />
      </section>
      <Footer />
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}