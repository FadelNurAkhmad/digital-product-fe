"use client";

import { useEffect, useRef, useState } from "react";
import type { CourseSection, LessonItem } from "@/types/course-sections";
import clsx from "clsx";

export default ({
                  sections,
                  currentIndex,
                  completed,
                  onSelect,
                }: {
  sections: CourseSection[];
  currentIndex?: number;
  completed: Set<string>;
  onSelect: (item: LessonItem, index: number) => void;
}) => {
  const [open, setOpen] = useState<boolean[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // flag untuk menandai bahwa inisialisasi awal sudah pernah dilakukan
  const initializedRef = useRef(false);

  // Sync open state ketika sections berubah — tapi jangan reset activeIndex
  useEffect(() => {
    if (!sections || sections.length === 0) {
      setOpen([]);
      return;
    }

    // selalu buka semua accordion seperti permintaanmu
    setOpen(sections.map(() => true));

    // hanya lakukan auto-select sekali pada initial load
    if (!initializedRef.current) {
      const first = sections[0]?.items?.[0];
      if (first) {
        setActiveIndex(0);
        // panggil onSelect agar parent juga tahu index 0 terpilih
        onSelect(first, 0);
      }
      initializedRef.current = true;
    }
    // jika sudah inisialisasi, jangan auto-reset activeIndex lagi
  }, [sections, onSelect]);

  // sinkronisasi activeIndex jika parent merubah currentIndex
  useEffect(() => {
    if (typeof currentIndex === "number") {
      setActiveIndex(currentIndex);
    }
  }, [currentIndex]);

  const toggleSection = (si: number) =>
    setOpen((prev) => {
      const next = [...prev];
      const willOpen = !prev[si];

      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        for (let i = 0; i < next.length; i++) next[i] = false;
      }

      next[si] = willOpen;
      return next;
    });

  const calcGlobalIndex = (sectionIndex: number, itemIndex: number) => {
    let idx = 0;
    for (let i = 0; i < sectionIndex; i++) {
      idx += sections[i]?.items?.length ?? 0;
    }
    return idx + itemIndex;
  };

  return (
    <aside className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 lg:sticky lg:top-20 max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
      <div className="p-4 border-b border-gray-200 dark:border-gray-800">
        <div className="font-semibold text-lg">Public Speaking untuk Pemula</div>
        <div className="text-xs text-gray-500">12 Pelajaran • 120 menit</div>
      </div>

      <div className="p-3 space-y-3">
        {sections.map((sec, si) => (
          <div
            key={`${sec.title}-${si}`}
            className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden"
          >
            <button
              type="button"
              className="w-full flex items-center justify-between gap-2 px-4 py-3 bg-gray-50 bg-opacity-70 dark:bg-gray-900 dark:bg-opacity-60"
              aria-expanded={Boolean(open[si])}
              onClick={() => toggleSection(si)}
            >
              <div className="text-left">
                <div className="font-bold">Bagian {si + 1} - {sec.title}</div>
                <div className="text-xs text-gray-500">{sec.meta}</div>
              </div>
              <span className="text-primary text-xl leading-none">
                {open[si] ? "−" : "+"}
              </span>
            </button>

            <ol className={clsx("p-3 space-y-2 bg-white dark:bg-gray-900", !open[si] && "hidden")}>
              {sec.items.map((it, ii) => {
                const globalIndex = calcGlobalIndex(si, ii);
                const isDone = completed.has(it.yt);
                const isActive = activeIndex === globalIndex;

                return (
                  <li key={`${it.yt}-${ii}`}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveIndex(globalIndex);
                        onSelect(it, globalIndex);
                      }}
                      className={clsx(
                        "cursor-pointer group w-full text-left relative flex items-center justify-between gap-3 rounded-2xl px-4 py-3",
                        "border border-gray-200 border-opacity-70 dark:border-gray-800 dark:border-opacity-70",
                        "hover:bg-gray-50 dark:hover:bg-gray-800",
                        isDone && "bg-[rgba(22,163,74,0.05)]",
                        isActive && "ring-1 ring-primary"
                      )}
                      aria-current={isActive ? "true" : undefined}
                    >
                      <div className="flex items-center gap-3">
                        {isDone && (
                          <span className="flex-none shrink-0 grid place-items-center w-6 aspect-square rounded-full bg-success text-white">
                            <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden="true" fill="currentColor">
                              <path d="M9.5 16.2l-3.7-3.7-1.1 1.1 4.8 4.8 10-10-1.1-1.1z" />
                            </svg>
                          </span>
                        )}
                        <div>
                          <div className="font-semibold">{ii + 1}. {it.title}</div>
                          <div className="text-xs text-gray-500">Video • {it.duration}</div>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-medium px-3 py-1 rounded-full bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {it.duration}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        ))}
      </div>
    </aside>
  );
}
