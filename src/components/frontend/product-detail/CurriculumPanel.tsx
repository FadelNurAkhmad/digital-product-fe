'use client';

import { useState } from 'react';

export default function CurriculumPanel({
                                          onOpenPreview,
  curriculum
                                        }: {
  onOpenPreview: (url: string) => void;
  curriculum: object[];
}) {
  const [openId, setOpenId] = useState<'sec-1' | 'sec-2' | 'sec-3'>('sec-1');

  const Section = ({
                     id,
                     title,
                     meta,
                     items,
                   }: {
    id: string;
    title: string;
    meta: string;
    items: Array<
      { title: string; meta: string; previewUrl?: string } | { title: string; meta: string; locked: true }
    >;
  }) => {
    const expanded = openId === id;
    return (
      <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setOpenId(expanded ? ('' as any) : id)}
          className="accordion-toggle w-full flex items-center justify-between gap-2 p-4 bg-gray-50/60 dark:bg-gray-900/60"
        >
          <div className="text-left">
            <b>{title}</b>
            <div className="text-xs text-gray-500">{meta}</div>
          </div>
          <span className="text-primary text-xl leading-none select-none">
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
          {items.map((it, idx) => {
            const isPreview = 'previewUrl' in it && !!(it as any).previewUrl;
            const isLocked = 'locked' in it;
            return (
              <li key={idx} className="flex items-center justify-between gap-2 p-4">
                <div>
                  <b>{it.title}</b>
                  <div className="text-xs text-gray-500">{it.meta}</div>
                </div>
                {isPreview ? (
                  <button
                    type="button"
                    onClick={() => onOpenPreview((it as any).previewUrl)}
                    className="cursor-pointer text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-900"
                  >
                    <i className="fa-solid fa-eye"></i>
                  </button>
                ) : isLocked ? (
                  <span className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-900">
                    <i className="fa-solid fa-lock"></i>
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </div>
    );
  };

  return (
    <section data-panel="curriculum">
      <h3 className="font-semibold text-lg">Kurikulum</h3>
      <div className="mt-3 space-y-3" id="accordion">
        {curriculum.map((it: any, idx: number) => (
          <Section
            key={idx}
            id={`sec-${idx + 1}`}
            title={`Bagian ${idx + 1} — ${it.title}`}
            meta={`${it.total_sub_material} • ${it.total_duration}`}
            items={it.sub_materials.map((sub: any, i: number) => ({
              title: sub.title,
              meta: `Video • ${sub.duration}`,
              previewUrl: i === 0 ? sub.video_url : undefined,
              locked: i !== 0,
            }))}
          />
        ))}
      </div>
    </section>
  );
}
