export default function PreviewModal({
                                       open,
                                       url,
                                       onClose,
                                     }: {
  open: boolean;
  url: string | null;
  onClose: () => void;
}) {
  if (!open) return null;
  const src = `https://www.youtube.com/embed/${url}`

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div className="max-w-4xl mx-auto h-full flex items-center justify-center">
        <div className="relative w-full">
          <button
            onClick={onClose}
            className="absolute -top-10 right-0 text-white/80 hover:text-white text-2xl"
            aria-label="Tutup"
          >
            ✕
          </button>
          <div className="aspect-video rounded-2xl overflow-hidden ring-1 ring-white/10 bg-black">
            <iframe
              key={src}
              className="w-full h-full"
              src={src}
              title="Preview Video"
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </div>
  );
}
