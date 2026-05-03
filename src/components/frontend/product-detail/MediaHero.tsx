export default function MediaHero({
                                    onOpenPreview,
                                    category,
                                    linkPreview,
                                    imageUrl
                                  }: {
  onOpenPreview: (url: string) => void;
  category: string;
  linkPreview?: string;
  imageUrl?: string;
}) {
  return (
    <div className="relative rounded-3xl overflow-hidden ring-1 ring-black/5 dark:ring-white/10">
      <img
        className="w-full aspect-video object-cover"
        src={imageUrl}
        alt="Course cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"/>

      {category === 'course' && (
        <>
          <button
            type="button"
            onClick={() =>
              onOpenPreview(linkPreview as string)
            }
            className="absolute left-6 bottom-6 inline-flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/90 dark:bg-gray-900/90 text-gray-900 dark:text-gray-100 ring-1 ring-black/5 dark:ring-white/10 hover:-translate-y-0.5 transition"
            aria-controls="previewModal"
          >
            <span className="w-10 h-10 rounded-full grid place-items-center bg-primary text-white shadow-glow">
              ▶
            </span>
            <span className="text-left leading-tight">
              <b className="block">Preview</b>
              <span className="text-xs opacity-75">Tonton cuplikan 2 menit</span>
            </span>
          </button>
        </>
      )}

      <div className="absolute top-4 left-4 flex flex-wrap gap-2">
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber text-white shadow">
          Best Seller
        </span>
        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary text-white shadow">
          Updated
        </span>
      </div>
    </div>
  );
}
