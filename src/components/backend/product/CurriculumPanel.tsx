'use client';

import { useState } from 'react';
import PreviewModal from "@/components/frontend/product-detail/PreviewModal";

type CurriculumItem = {
  title: string;
  meta: string;
  video_url?: string;
};

type SectionProps = {
  id: string;
  title: string;
  meta: string;
  items: CurriculumItem[];
  onOpenPreview: (url: string) => void;
  openId: string | null;
  setOpenId: (id: string | null) => void;
};

function Section({ id, title, meta, items, onOpenPreview, openId, setOpenId }: SectionProps) {
  const expanded = openId === id;

  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id}
        onClick={() => setOpenId(expanded ? null : id)}
        className="accordion-toggle w-full flex items-center justify-between gap-2 p-4 bg-gray-50/60 dark:bg-gray-900/60"
      >
        <div className="text-left font-semibold">
          <p>{title}</p>
          <div className="text-xs text-gray-500">{meta}</div>
        </div>
        <span className="cursor-pointer text-primary text-xl leading-none select-none">
          {expanded ? '−' : '+'}
        </span>
      </button>

      <ol
        id={id}
        className={
          expanded
            ? 'divide-y divide-gray-200/70 dark:divide-gray-800/70'
            : 'hidden divide-y divide-gray-200/70 dark:divide-gray-800/70'
        }
      >
        {items.map((it, idx) => (
          <li key={idx} className="flex items-center justify-between gap-2 p-4">
            <div>
              <p className="font-semibold">{idx + 1}. {it.title}</p>
              <div className="text-xs text-gray-500">{it.meta}</div>
            </div>

            <button
              type="button"
              onClick={() => {
                console.log("ite", it)
                if (it.video_url) {
                  onOpenPreview(it.video_url);
                } else {
                  alert("Preview belum tersedia untuk materi ini");
                }
              }}
              className="cursor-pointer text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-500"
            >
              <i className="fa-solid fa-eye"></i>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function CurriculumPanel({ curriculums = [] }: { curriculums: any }) {
  console.log("curriculums", curriculums)
  const [openId, setOpenId] = useState<string | null>(null);

  const [preview, setPreview] = useState<{ open: boolean; url: string | null }>({
    open: false,
    url: null,
  });

  const handleOpenPreview = (url: string) => {
    setPreview({ open: true, url });
  };

  const handleClosePreview = () => {
    setPreview({ open: false, url: null });
  };

  return (
    <>
      <section>
        <div className="mt-3 space-y-3" id="accordion">
          {curriculums.length > 0 ? (
            curriculums.map((curriculum: any, index: any) => (
              <Section
                key={curriculum.id ?? `sec-${index + 1}`}
                id={curriculum.id ?? `sec-${index + 1}`}
                title={curriculum.title}
                meta={curriculum.meta}
                items={curriculum.items}
                onOpenPreview={handleOpenPreview}
                openId={openId}
                setOpenId={setOpenId}
              />
            ))
          ) : (
            <p className="text-sm text-gray-500">Curriculum belum ditambahkan.</p>
          )}
        </div>
      </section>

      <PreviewModal open={preview.open} url={preview.url} onClose={handleClosePreview} />
    </>
  );
}
