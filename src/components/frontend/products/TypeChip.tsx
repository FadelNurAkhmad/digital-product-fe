"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";

const typeMap = {
  course: {
    label: "🎓 E-Course",
    href: "/products?type=course",
    cls: "bg-primary text-white shadow-glow",
  },
  ebook: {
    label: "📘 E-Book",
    href: "/products?type=ebook",
    cls: "bg-accent text-white shadow-glow",
  },
  webinar: {
    label: "🎤 Webinar",
    href: "/products?type=webinar",
    cls: "bg-grape text-white shadow-glow",
  },
} as const;

export default function TypeChip({ initialType }: { initialType?: keyof typeof typeMap }) {
  const sp = useSearchParams();
  const raw = (initialType ?? sp.get("type") ?? "course").toLowerCase() as keyof typeof typeMap;
  const type = raw in typeMap ? raw : "course";
  const t = typeMap[type];

  return (
    <Link
      href={t.href}
      className={`inline-flex items-center px-4 py-2 rounded-full text-sm ${t.cls}`}
    >
      {t.label}
    </Link>
  );
}
