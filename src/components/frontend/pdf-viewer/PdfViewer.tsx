// pdfviewer (dengan loading)
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import PdfToolbar from "./PdfToolbar";

// Hindari import saat SSR
let pdfjsLib: any = null;

export default function PdfViewer({ pdfUrl, productId, isDone }: { pdfUrl: string, productId: string, isDone: boolean }) {
  // ===== STATE =====
  const [doc, setDoc] = useState<any>(null);
  const [scale, setScale] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [keepFitOnResize, setKeepFitOnResize] = useState<boolean>(false);

  // loading & error state
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [progress, setProgress] = useState<number>(0); // 0..1
  const [error, setError] = useState<string | null>(null);

  // ===== Tambahan: progress unduhan & kontrol overlay render =====
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<number>(0); // 0..1
  // skip overlay render sekali setelah selesai unduh (load pertama)
  const [skipRenderOverlayOnce, setSkipRenderOverlayOnce] = useState<boolean>(false);

  const canvasesRef = useRef<HTMLCanvasElement[]>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);

  // flag hidup untuk mencegah akses DOM setelah unmount
  const alive = useRef(true);
  useEffect(() => {
    return () => {
      alive.current = false;
    };
  }, []);

  // ===== Init PDF.js via dynamic import =====
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setError(null);
    setProgress(0);

    (async () => {
      try {
        if (!pdfjsLib) {
          // gunakan build legacy agar kompatibel dengan canvas render manual
          // @ts-ignore
          const mod = await import("pdfjs-dist/legacy/build/pdf");
          pdfjsLib = mod as any;
          // worker berada di /public (salin file pdf.worker.min.mjs ke public)
          pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        }
        if (!mounted || !alive.current) return;

        // ===== Tambahan: deteksi apakah URL ini sudah diunduh pada session ini
        const ssKey = `pdf-downloaded:${pdfUrl}`;
        const alreadyDownloadedThisSession = typeof window !== "undefined" && sessionStorage.getItem(ssKey) === "1";

        if (!alreadyDownloadedThisSession) {
          // ---- MODE: UNDuh DENGAN STREAM + PROGRESS ----
          setIsDownloading(true);
          setDownloadProgress(0);

          // lakukan fetch streaming
          const controller = new AbortController();
          const signal = controller.signal;

          try {
            const res = await fetch(pdfUrl, { signal, credentials: "omit", cache: "reload" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const contentLength = Number(res.headers.get("Content-Length") || 0);

            const reader = res.body?.getReader();
            if (!reader) throw new Error("Stream tidak tersedia.");

            const chunks: any = [];
            let received = 0;

            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) {
                chunks.push(value);
                received += value.byteLength;
                if (contentLength > 0) setDownloadProgress(received / contentLength);
              }
            }

            if (!alive.current || !mounted) return;

            // gabungkan chunk → ArrayBuffer
            const blob = new Blob(chunks, { type: "application/pdf" });
            const buffer = await blob.arrayBuffer();

            // parsing dokumen dari data buffer
            const pdf = await pdfjsLib.getDocument({ data: buffer, withCredentials: false }).promise;
            if (!alive.current || !mounted) return;

            // tandai sudah diunduh pada session ini
            try {
              sessionStorage.setItem(ssKey, "1");
            } catch {}

            // set doc & akhiri overlay unduhan
            setDoc(pdf);
            setIsDownloading(false);

            // agar langsung render tanpa overlay render (sekali ini saja)
            setSkipRenderOverlayOnce(true);
            setIsLoading(false); // pastikan overlay render tidak tampil saat masuk renderAll() pertama kali
          } catch (e: any) {
            if (!mounted || !alive.current) return;
            setIsDownloading(false);
            const msg =
              typeof e?.message === "string" ? e.message : "Gagal mengunduh dokumen.";
            const looksLikeCors =
              /Failed to fetch|NetworkError|CORS|Access-Control-Allow-Origin/i.test(
                msg
              );
            setError(
              looksLikeCors
                ? "Gagal memuat PDF karena kebijakan CORS. Layani file dari domain yang sama atau aktifkan CORS di sumber file."
                : msg
            );
            setIsLoading(false);
          }
        } else {
          // ---- MODE: LANGSUNG DARI URL (CACHE/FAST PATH) → overlay render seperti biasa ----
          // Tambahkan opsi untuk mencegah kirim cookie (umum untuk static hosting)
          const loadingTask = pdfjsLib.getDocument({
            url: pdfUrl,
            withCredentials: false,
          });

          const pdf = await loadingTask.promise;
          if (!mounted || !alive.current) return;

          setDoc(pdf);
          // isLoading tetap true; overlay render akan terlihat seperti sebelumnya
        }
      } catch (e: any) {
        if (!mounted || !alive.current) return;
        const msg =
          typeof e?.message === "string" ? e.message : "Gagal memuat dokumen.";
        // Deteksi umum error CORS agar pesannya membantu
        const looksLikeCors =
          /Failed to fetch|NetworkError|CORS|Access-Control-Allow-Origin/i.test(
            msg
          );
        setError(
          looksLikeCors
            ? "Gagal memuat PDF karena kebijakan CORS. Layani file dari domain yang sama atau aktifkan CORS di sumber file."
            : msg
        );
        setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [pdfUrl]);

  // Mobile auto-fit seperti versi HTML
  useEffect(() => {
    if (!doc || !viewerRef.current) return;
    (async () => {
      try {
        if (window.innerWidth < 640) {
          setKeepFitOnResize(true);
          const fit = await getFitScale();
          if (alive.current) setScale(fit);
        } else {
          setScale(1);
        }
      } catch {
        /* ignore */
      }
    })();
  }, [doc]);

  async function getFitScale() {
    if (!doc) return 1;
    const first = await doc.getPage(1);
    const v1 = first.getViewport({ scale: 1 });
    const containerW = (viewerRef.current?.clientWidth ?? 0) - 16; // padding kecil
    if (containerW <= 0) return 1;
    return Math.max(0.3, containerW / v1.width);
  }

  async function renderPage(num: number) {
    if (!alive.current || !doc) return;

    const page = await doc.getPage(num);
    if (!alive.current) return;

    const viewport = page.getViewport({ scale });

    let canvas = canvasesRef.current[num - 1];
    if (!canvas) {
      const container = viewerRef.current;
      if (!container || !alive.current) return;

      canvas = document.createElement("canvas");
      canvas.className =
        "page-canvas transition-opacity duration-300 opacity-0";
      canvasesRef.current[num - 1] = canvas;

      const before = container.children[num - 1] || null;
      before
        ? container.insertBefore(canvas, before)
        : container.appendChild(canvas);
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx || !alive.current) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    await page.render({ canvasContext: ctx, viewport }).promise;

    // Fade-in tiap halaman setelah selesai dirender
    requestAnimationFrame(() => {
      canvas.classList.remove("opacity-0");
      canvas.classList.add("opacity-100");
    });
  }

  async function renderAll() {
    const container = viewerRef.current;
    if (!doc || !container || !alive.current) return;

    // ===== Modifikasi: tampilkan overlay render hanya jika tidak sedang skip sekali (setelah unduhan)
    const shouldShowOverlay = !skipRenderOverlayOnce;
    if (shouldShowOverlay) {
      setIsLoading(true);
      setProgress(0);
    }

    container.innerHTML = "";
    canvasesRef.current = [];

    for (let i = 1; i <= doc.numPages; i++) {
      if (!alive.current || !viewerRef.current) break;
      // eslint-disable-next-line no-await-in-loop
      await renderPage(i);
      // update progress berdasarkan jumlah halaman
      if (shouldShowOverlay) setProgress(i / doc.numPages);
    }

    if (alive.current) {
      requestAnimationFrame(() => alive.current && scrollToPage(currentPage));
      if (shouldShowOverlay) setIsLoading(false);
      // setelah sekali di-skip, kembalikan perilaku normal untuk interaksi berikutnya
      if (skipRenderOverlayOnce) setSkipRenderOverlayOnce(false);
    }
  }

  useEffect(() => {
    if (!doc) return;
    renderAll().catch((e) => {
      setError(
        typeof e?.message === "string" ? e.message : "Gagal merender dokumen."
      );
      setIsLoading(false);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, scale]);

  const onZoom = (v: number) => {
    setKeepFitOnResize(false);
    setScale((s) => Math.min(3, Math.max(0.3, v)));
  };

  // ctrl + wheel zoom
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setKeepFitOnResize(false);
      setScale((s) => (e.deltaY > 0 ? s / 1.1 : s * 1.1));
    };
    el.addEventListener("wheel", handler, { passive: false });
    return () => el.removeEventListener("wheel", handler);
  }, []);

  const scrollToPage = (num: number) => {
    const c = canvasesRef.current[num - 1];
    if (c && alive.current) c.scrollIntoView({ block: "start" });
  };

  // sync halaman saat scroll
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    let t: number | null = null;
    const onScroll = () => {
      if (t) cancelAnimationFrame(t);
      t = requestAnimationFrame(() => {
        let closest = { idx: 1, top: Infinity };
        canvasesRef.current.forEach((c, i) => {
          const top = Math.abs(c.getBoundingClientRect().top);
          if (top < closest.top) closest = { idx: i + 1, top };
        });
        setCurrentPage((p) => (p !== closest.idx ? closest.idx : p));
      });
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  // auto-fit on resize jika mode aktif
  useEffect(() => {
    if (!doc) return;
    let t: number | null = null;
    const onResize = () => {
      if (t) cancelAnimationFrame(t);
      t = requestAnimationFrame(async () => {
        if (keepFitOnResize) {
          const fit = await getFitScale();
          if (alive.current) setScale(fit);
        }
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [doc, keepFitOnResize]);

  const total = doc?.numPages || 0;

  const toolbar = useMemo(
    () => (
      <PdfToolbar
        isDone={isDone}
        productId={productId}
        totalPages={total}
        currentPage={currentPage}
        onGoto={(n) => {
          const clamped = Math.min(total || 1, Math.max(1, n));
          setCurrentPage(clamped);
          scrollToPage(clamped);
        }}
        scale={scale}
        onScale={(s) => onZoom(s)}
        onZoomIn={() => onZoom(scale * 1.15)}
        onZoomOut={() => onZoom(scale / 1.15)}
        onToggleNight={(v) =>
          viewerRef.current?.classList.toggle("night-read", v)
        }
        onFullscreen={() => {
          const wrap = wrapRef.current;
          if (!wrap) return;
          if (!document.fullscreenElement)
            wrap.requestFullscreen().catch(() => {});
          else document.exitFullscreen().catch(() => {});
        }}
        onToggleTheme={() => {
          const html = document.documentElement;
          html.classList.toggle("dark");
          localStorage.theme = html.classList.contains("dark")
            ? "dark"
            : "light";
        }}
      />
    ),
    [total, currentPage, scale]
  );

  return (
    <div className="w-full bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      {/* Toolbar */}
      <header className="h-14 fixed inset-x-0 top-0 z-50 border-b border-gray-200 dark:border-white/10 bg-white/90 dark:bg-gray-900/90 backdrop-blur">
        <div className="max-w-screen-xl mx-auto h-14 px-2 sm:px-3 flex items-center gap-2 toolbar">
          {toolbar}
        </div>
      </header>

      {/* Spacer */}
      <div className="h-14" />

      {/* Viewer */}
      <main ref={wrapRef} className="relative h-[calc(100vh-3.5rem)]">
        {/* ===== Overlay Unduhan (fase 1) ===== */}
        {isDownloading && !error && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-white/70 dark:bg-black/40 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full border-4 border-gray-300 dark:border-white/20 border-t-transparent animate-spin" />
            <div className="text-sm opacity-80">
              Mengunduh dokumen… {Math.round(downloadProgress * 100)}%
            </div>
            <div className="w-56 h-1.5 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
              <div
                className="h-full bg-blue-500 dark:bg-blue-400 transition-[width] duration-150"
                style={{ width: `${Math.round(downloadProgress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Loading Overlay (fase render) */}
        {isLoading && !error && !isDownloading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-white/70 dark:bg-black/40 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-full border-4 border-gray-300 dark:border-white/20 border-t-transparent animate-spin" />
            <div className="text-sm opacity-80">
              Memuat dokumen… {Math.round(progress * 100)}%
            </div>
            <div className="w-56 h-1.5 bg-gray-200 dark:bg-white/10 rounded overflow-hidden">
              <div
                className="h-full bg-blue-500 dark:bg-blue-400 transition-[width] duration-200"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="absolute inset-0 z-20 flex items-center justify-center px-4">
            <div className="max-w-lg text-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl p-4">
              <p className="font-medium mb-1">Tidak dapat memuat PDF</p>
              <p className="text-sm opacity-90">{error}</p>
              <p className="text-xs mt-2 opacity-70">
                Jika ini file dari S3, pastikan CORS di bucket mengizinkan
                origin situs ini atau layani file melalui domain yang sama.
              </p>
            </div>
          </div>
        )}

        <div
          ref={viewerRef}
          id="viewer"
          className="mx-auto px-2 sm:px-3 py-4 overflow-auto h-full"
          style={{ width: "100%", maxWidth: 1100 }}
        />
      </main>

      {/* Styling kanvas */}
      <style jsx global>{`
        html,
        body {
          height: 100%;
        }
        #viewer {
          scroll-behavior: smooth;
        }
        .page-canvas {
          display: block;
          margin: 0 auto 1rem;
          background: #fff;
          border-radius: 0.75rem;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          max-width: 100%;
          height: auto;
          opacity: 1; /* diubah saat fade-in */
        }
        html.dark .page-canvas {
          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
          background: #111827;
        }
        .night-read .page-canvas {
          filter: invert(1) hue-rotate(180deg);
        }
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
        /* spinner keyframes sudah pakai animate-spin Tailwind default,
           jika tanpa Tailwind, buat @keyframes spin sendiri */
      `}</style>
    </div>
  );
}
