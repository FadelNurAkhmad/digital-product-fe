'use client';

import React, { useEffect, useState } from "react";
import axios from "axios";
import ProductForm from "@/components/backend/product/ProductForm";
import apiConfig from "@/config/api";
import {useParams} from "next/navigation";
import AccessGuard from "@/context/AccessGuard";
import { Loader2 } from "lucide-react";

export default function Page() {
  const params = useParams();
  const uuid = Array.isArray(params.id) ? params.id[0] : params.id;
  const [initialProduct, setInitialProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const emptyProduct: any = {
    id: undefined,
    uuid: "",
    code: "",
    name: "",
    cover: "",
    description: "",
    category: "",
    categoryName: "",
    productType: "",
    creatorName: "",
    status: "",
    level: "",
    price: 0,
    modules: 0,
    totalVideoHours: 0,
    pages: 0,
    webinarMinutes: 0,
    webinarDate: null,
    webinarTime: null,
    webinarMeetingLink: null,
    shortDesc: "",
    learnPoints: [],
    audience: [],
    curriculum: [],
    rejectionReason: undefined,
  };

  useEffect(() => {
    async function load() {
      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("authToken") ?? "" : "";

        const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/products/${uuid}`,
          { headers } // ✅ FIXED
        );

        const apiProduct = res?.data?.data ?? res?.data;
        if (!apiProduct) {
          setInitialProduct(emptyProduct);
        } else {
          const mapped = {
            id: apiProduct.id,
            uuid: apiProduct.uuid,
            code: apiProduct.code,
            name: apiProduct.name,
            cover: apiProduct.image ?? "",
            description: apiProduct.description ?? "",
            category: apiProduct.category?.id?.toString() ?? "",
            categoryName: apiProduct.category?.name ?? "",
            productType: apiProduct.type?.code ?? "",
            creatorName: apiProduct.author?.name ?? "",
            status: apiProduct.status,
            level: apiProduct.level ?? "",
            price: Number(apiProduct.price ?? 0),
            modules: apiProduct.product_e_course_materials?.length ?? 0,
            pages: apiProduct.ebook_page_count ?? 0,
            webinarMinutes: apiProduct.webinar_duration ?? 0,
            webinarDate: apiProduct.webinar_date ?? null,
            webinarTime: apiProduct.webinar_time ?? null,
            webinarMeetingLink: apiProduct.webinar_link ?? null,
            learnPoints: apiProduct.product_learn_points?.map((lp: any) => lp.name) ?? [],
            audience: apiProduct.product_audiences?.map((a: any) => a.name) ?? [],
            curriculum: apiProduct.product_e_course_materials?.map((m: any) => ({
              id: m.id,
              title: m.title,
              items:
                m.product_e_course_sub_materials?.map((sm: any) => ({
                  id: sm.id,
                  title: sm.title,
                  video_url: sm.video_url,
                  duration: sm.duration,
                })) ?? [],
            })) ?? [],
            rejectionReason: apiProduct.rejection_reason ?? undefined,
          };
          setInitialProduct(mapped);
        }
      } catch (err) {
        console.error("Failed fetching product for edit page:", err);
        setInitialProduct(emptyProduct);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [uuid]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-6 space-y-3 animate-fade-in">
        <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
        <p className="text-sm text-slate-600 dark:text-slate-300 animate-pulse">
          Sedang memuat data produk...
        </p>
      </div>
    );
  }

  return (
    <>
      <AccessGuard roles={["creator"] } redirectTo="/dashboard/sign-in">
        <ProductForm
          initialProduct={initialProduct ?? emptyProduct}
          mode="edit"
        />
      </AccessGuard>
    </>
  );
}