"use client";

import React from "react";

type Props = {
  page: number;
  totalPage: number;
  nextPage: number | null;
  previousPage: number | null;
  onPageChange: (page: number) => void;
};

export default function Pagination({ page, totalPage, nextPage, previousPage, onPageChange }: Props) {
  const visiblePages = (() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;

    if (end > totalPage) {
      end = totalPage;
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  })();

  return (
    <nav className="mt-10 flex items-center justify-center gap-2 text-sm">
      {/* First Page */}
      <button
        className="cursor-pointer px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => onPageChange(1)}
        disabled={page === 1}
      >
        &laquo;
      </button>

      {/* Prev */}
      <button
        className={`cursor-pointer px-3 py-2 disabled:bg-slate-300 rounded-lg border border-gray-200 dark:border-gray-800 ${
          page === 1 ? "bg-primary text-white" : ""
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        onClick={() => previousPage && onPageChange(previousPage)}
        disabled={page === 1 || previousPage === null}
      >
        Prev
      </button>

      {/* Numbered Pages */}
      {visiblePages.map((p) => (
        <button
          key={p}
          className={`cursor-pointer px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 ${
            p === page ? "bg-primary text-white" : ""
          }`}
          onClick={() => onPageChange(p)}
        >
          {p}
        </button>
      ))}

      {/* Next */}
      <button
        className={`cursor-pointer px-3 py-2 rounded-lg border disabled:bg-slate-300  border-gray-200 dark:border-gray-800 ${
          page === totalPage ? "bg-primary text-white" : ""
        } disabled:opacity-50 disabled:cursor-not-allowed`}
        onClick={() => nextPage && onPageChange(nextPage)}
        disabled={page === totalPage || nextPage === null}
      >
        Next
      </button>

      {/* Last Page */}
      <button
        className="cursor-pointer px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => onPageChange(totalPage)}
        disabled={page === totalPage}
      >
        &raquo;
      </button>
    </nav>
  );
}
