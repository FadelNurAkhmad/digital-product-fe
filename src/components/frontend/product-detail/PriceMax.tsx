"use client";

import { useEffect, useMemo, useState } from "react";

type PriceMaxProps = {
  min?: number;
  max?: number;
  step?: number;
  /** nilai awal dari parent (mis. dari URL) */
  defaultValue?: number;
  /** dipanggil (debounced) saat user mengubah nilai */
  onChange?: (value: number) => void;
};

const fmtIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export default function PriceMax({
                                   min = 0,
                                   max = 1_000_000,
                                   step = 10_000,
                                   defaultValue = 0,
                                   onChange,
                                 }: PriceMaxProps) {
  const [value, setValue] = useState<number>(defaultValue);

  // debounce agar tidak spam render/filter
  useEffect(() => {
    const t = setTimeout(() => onChange?.(value), 200);
    return () => clearTimeout(t);
  }, [value, onChange]);

  // persen posisi thumb — kalau mau dipakai untuk tooltip posisi dinamis
  const percent = useMemo(
    () => ((value - min) / (max - min)) * 100,
    [value, min, max]
  );

  return (
    <div>
      {/* Header + badge nilai saat ini */}
      <div className="mb-2 flex items-center justify-between">
        <div className="font-medium">Harga</div>
        <div className="text-xs px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200">
          Harga maks: {fmtIDR(value)}
        </div>
      </div>

      {/* Slider */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        aria-label="Harga maksimal"
        className="w-full accent-primary"
      />

      {/* Label batas kiri/kanan tetap */}
      <div className="mt-1 flex justify-between text-xs text-gray-500 dark:text-gray-300">
        <span>Gratis</span>
        <span>{fmtIDR(max)}+</span>
      </div>

      {/* (Opsional) garis progress tipis di bawah slider */}
      <div className="relative mt-2 h-1 rounded-full bg-gray-200 dark:bg-gray-700">
        <div
          className="absolute left-0 top-0 h-1 rounded-full bg-primary"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
