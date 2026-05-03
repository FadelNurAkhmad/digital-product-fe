export default function ReviewPanel({rating}: {rating: any[]}) {
  return (
    <section data-panel="reviews">
      <h3 className="font-semibold text-lg">Ulasan Peserta</h3>
      <div className="mt-3 grid sm:grid-cols-2 gap-4">
        {rating.length === 0 ? (
          <div className="text-center text-gray-600 dark:text-gray-400 py-6">
            Belum ada ulasan.
          </div>
        ) : (
          rating.map((review, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4"
            >
              <div className="flex items-center justify-between">
                <b>{review.user}</b>
                <span className="text-amber">
          {'★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)}
        </span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {review.review == null
                  ? 'Tidak memberikan ulasan pada produk ini'
                  : review.review}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
