"use client";
import { useEffect, useRef } from "react";

export default function CountUp({ value }: { value: number }) {
  const elRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    let cur = 0;
    const duration = 30; // jumlah frame animasi
    const step = Math.max(value / duration, 1);

    const tick = () => {
      if (!elRef.current) return; // ✅ Cek kalau element sudah hilang

      cur += step;
      if (cur >= value) cur = value;

      elRef.current.textContent = Math.floor(cur).toLocaleString("id-ID");

      if (cur < value) {
        frameRef.current = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
      // ✅ Pastikan animasi dihentikan waktu unmount
    };
  }, [value]);

  return <span ref={elRef}>0</span>;
}