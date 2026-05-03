const toRupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');

export default function MobileCTA({ price }: { price: number }) {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
      <div className="mx-4 mb-4 rounded-2xl p-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur border border-gray-200 dark:border-gray-800 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs text-gray-500">Harga</div>
            <div className="text-xl font-bold">{toRupiah(price)}</div>
          </div>
          <a
            href="/checkout"
            className="inline-flex px-5 py-3 rounded-xl bg-primary text-white shadow-glow"
          >
            Beli
          </a>
        </div>
      </div>
    </div>
  );
}
