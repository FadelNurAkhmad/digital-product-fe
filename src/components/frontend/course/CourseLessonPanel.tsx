import {LessonItem} from "@/types/course-sections";
import axios from "axios";
import apiConfig from "@/config/api";
import { useState } from "react";
import { toast } from "react-toastify";

export default function CourseLessonPanel({
                                            item,
                                            isDone,
                                            canComplete,
                                            status,
                                            uuid,
                                            productId,
                                            onNext,
                                          }: {
  item: LessonItem;
  isDone: boolean;
  canComplete?: boolean;
  status?: string;
  uuid: string;
  productId: string;
  onNext?: () => void; //
}) {
  const disabled = isDone || !canComplete;

  const [loading, setLoading] = useState(false);
  const handleClick = async () => {
    if (disabled) return;
    setLoading(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken") ?? ""
          : "";

      const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/user-activities/complete`,
        {
          ecourse_sub_material_id: uuid,
          product_id: productId,
        },
        { headers }
      );

      // Panggil onNext bila response sukses (2xx)
      if (res && res.status >= 200 && res.status < 300) {
        onNext?.();
        toast.success("Berhasil menandai selesai.");
      } else {
        toast.error("Gagal menandai selesai. Silakan coba lagi.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal menandai selesai. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 max-w-4xl">
      <h1 className="text-2xl font-bold">Pelajaran: {item.title}</h1>
      <p className="mt-1 text-gray-600 dark:text-gray-400">{item.desc || ""}</p>

      <div className="mt-4">
        <button
          onClick={handleClick}
          disabled={disabled || loading}
          aria-disabled={disabled}
          className="cursor-pointer inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-white hover:opacity-95 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading
            ? "⏳ Memproses..."
            : isDone
              ? "✓ Ditandai selesai"
              : "✓ Tandai selesai & lanjut ▶"}
        </button>
        <span className="ml-3 text-sm text-gray-500">{status}</span>
      </div>
    </div>
  );
}
