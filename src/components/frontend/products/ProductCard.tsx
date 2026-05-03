import Link from "next/link";

type Product = {
  id: number;
  title: string;
  category: string;
  type: "course" | "ebook" | "webinar";
  slug: string;
  image: string;
  price: string;
  oldPrice?: string;
  author: string;
  rating?: number;
  tag?: "Popular" | "New" | "Webinar";
};

const tagClass: Record<NonNullable<Product["tag"]>, string> = {
  Popular: "bg-primary text-white",
  New: "bg-accent text-white",
  Webinar: "bg-grape text-white",
};

export default function ProductCard({ p }: { p: Product }) {
  return (
    <Link
      href={`/product-detail/${p.type}/${p.id}`}
      className="card-item group relative rounded-3xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 card-hover"
    >
      {p.tag && (
        <span
          className={`absolute top-3 left-3 z-10 inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium shadow ${tagClass[p.tag]}`}
        >
          {p.tag}
        </span>
      )}

      <img
        src={p.image}
        alt={p.title}
        className="card-img w-full aspect-video object-cover block"
      />

      <div className="p-4">
        <div className="text-[12px] text-gray-500 dark:text-gray-300">
          {p.category}
        </div>

        <h3 className="mt-1 font-semibold group-hover:underline">
          {p.title}
        </h3>

        <div className="mt-2 font-bold flex items-center gap-2">
          {p.oldPrice && (
            <span className="text-gray-400 line-through">{p.oldPrice}</span>
          )}
          <span>{p.price}</span>
        </div>

        <div className="mt-2 flex items-center justify-between text-sm text-gray-600 dark:text-gray-300 mt-8">
          <span className="truncate pr-2">{p.author}</span>
          {p.rating != null && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <svg
                className="w-4 h-4 text-amber-400"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.967 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.88 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="tabular-nums">({p.rating})</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}