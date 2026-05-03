// pdftoolbar
"use client";

import {useEffect, useRef, useState} from "react";
import ThemeToggle from "@/components/frontend/other/ThemeToggle";
import Link from "next/link";
import {router} from "next/client";
import {useRouter} from "next/navigation";
import apiConfig from "@/config/api";
import axios from "axios";
import {toast} from "react-toastify";

export default function PdfToolbar({
                                     totalPages,
                                     currentPage,
                                     onGoto,
                                     scale,
                                     onScale,
                                     onZoomIn,
                                     onZoomOut,
                                     onToggleNight,
                                     onFullscreen,
                                     onToggleTheme, // disediakan untuk konsistensi dengan caller
                                     productId,
                                     isDone
                                   }: {
  totalPages: number;
  currentPage: number;
  onGoto: (page: number) => void;
  scale: number;
  onScale: (s: number) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onToggleNight: (enabled: boolean) => void;
  onFullscreen: () => void;
  onToggleTheme: () => void;
  productId: string;
  isDone: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [pageStr, setPageStr] = useState<string>(String(currentPage));
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!editing) setPageStr(String(currentPage || 1));
  }, [currentPage, editing]);

  const commit = () => {
    const n = parseInt(pageStr || "", 10);
    if (Number.isFinite(n)) {
      const clamped = Math.min(Math.max(1, n), Math.max(1, totalPages || 1));
      onGoto(clamped);
      setPageStr(String(clamped));
    } else {
      setPageStr(String(currentPage || 1));
    }
  };

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const stopWheel = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", stopWheel, {passive: false});
    return () => el.removeEventListener("wheel", stopWheel);
  }, []);

  const [loading, setLoading] = useState(false);
  const handleComplete = async () => {
    setLoading(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken") ?? ""
          : "";

      const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/user-activities/complete`,
        {
          product_id: productId,
        },
        {headers}
      );

      if (res && res.status >= 200 && res.status < 300) {
        toast.success("Berhasil menandai selesai.");
        router.push('/my-learning#learning');
      } else {
        toast.error("Gagal menandai selesai. Silakan coba lagi.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal menandai selesai. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {/* tombol kembali */}
      <Link
        href="/my-learning"
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
          <path d="M10.828 12l4.95-4.95-1.414-1.414L8 12l6.364 6.364 1.414-1.414z"/>
        </svg>
        <span className="hidden sm:inline text-sm">Kembali</span>
      </Link>

      {/* theme toggle */}
      <div
        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5">
        <ThemeToggle/>
      </div>

      <div className="w-px self-stretch bg-gray-200 dark:bg-white/10"/>

      {/* zoom controls */}
      <button
        onClick={onZoomOut}
        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5"
      >
        −
      </button>

      <select
        id="zoomSelect"
        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-gray-950 text-sm"
        value={String(scale)}
        onChange={(e) => onScale(parseFloat(e.target.value))}
      >
        <option value="0.5">50%</option>
        <option value="0.75">75%</option>
        <option value="1">100%</option>
        <option value="1.25">125%</option>
        <option value="1.5">150%</option>
        <option value="2">200%</option>
      </select>

      <button
        onClick={onZoomIn}
        className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5"
      >
        +
      </button>

      <div className="w-px self-stretch bg-gray-200 dark:bg-white/10"/>

      {/* halaman */}
      <label className="text-sm text-gray-600 dark:text-white/70 hidden xs:inline">Halaman</label>

      <input
        ref={inputRef}
        inputMode="numeric"
        pattern="[0-9]*"
        value={pageStr}
        onFocus={() => {
          setEditing(true);
          requestAnimationFrame(() => inputRef.current?.select());
        }}
        onBlur={() => {
          setEditing(false);
          commit();
        }}
        onChange={(e) => {
          const v = e.target.value.replace(/[^\d]/g, "");
          setPageStr(v);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "Escape") {
            setEditing(false);
            setPageStr(String(currentPage || 1));
            (e.target as HTMLInputElement).blur();
          }
          if (e.key === "ArrowUp") setPageStr(String(Math.min((+pageStr || 1) + 1, totalPages || 1)));
          if (e.key === "ArrowDown") setPageStr(String(Math.max((+pageStr || 1) - 1, 1)));
        }}
        className="w-16 px-2 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-gray-950"
        aria-label="Nomor halaman"
      />

      <span className="text-sm text-gray-600 dark:text-white/70">
        / <span id="pageCount">{totalPages || 0}</span>
      </span>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <button
          onClick={onFullscreen}
          className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5"
          title="Fullscreen"
        >
          ⛶
        </button>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="rounded border-gray-300 dark:border-white/20"
            onChange={(e) => onToggleNight(e.target.checked)}
          />
          Night Read
        </label>
        <button
          onClick={handleComplete}
          disabled={loading || isDone}
          className="cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-300/10 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9"/>
            <path d="M8.5 12.5l2.5 2.5 4.5-5"/>
          </svg>
          <span className="hidden sm:inline text-sm">
            {loading ? "Memproses..." : "Selesai Baca"}
          </span>
        </button>
      </div>

      {/* gaya panah select */}
      <style jsx global>{`
          #zoomSelect {
              appearance: none;
              -webkit-appearance: none;
              -moz-appearance: none;
              background-repeat: no-repeat;
              background-position: right 0.6rem center;
              background-size: 1rem;
              padding-right: 2rem;
              background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='white' stroke-width='2'><path stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/></svg>");
          }

          :root:not(.dark) #zoomSelect {
              background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='black' stroke-width='2'><path stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/></svg>");
          }
      `}</style>
    </>
  );
}
