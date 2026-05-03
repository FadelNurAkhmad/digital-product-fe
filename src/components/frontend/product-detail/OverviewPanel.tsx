export default function OverviewPanel({
  description,
  learn_points,
  audience,
                                      }: {
  description: string;
  learn_points: string[];
  audience: string[];
}) {
  console.log('audience: ', learn_points);
  return (
    <section data-panel="overview">
      <h3 className="font-semibold text-lg">Deskripsi Produk</h3>
      <p className="mt-2 text-gray-700 dark:text-gray-300">
        {description}
      </p>
      <ul className="mt-3 list-disc pl-5 text-gray-700 dark:text-gray-300">
        <li>Metode step-by-step + latihan singkat.</li>
        <li>Contoh naskah & outline siap pakai.</li>
        <li>Cocok untuk pemula tanpa background public speaking.</li>
      </ul>

      <div className="h-4" />
      <h3 className="font-semibold text-lg">Apa yang akan kamu pelajari</h3>
      <div className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.isArray(learn_points) && learn_points.map((item, i) => (
          <div
            key={i}
            className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4 bg-white dark:bg-gray-900"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary grid place-items-center text-xl">
                📘
              </div>
              <p className="font-medium text-gray-900 dark:text-gray-100">{item}</p>
            </div>
            {/* <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{desc}</p> */}
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 bg-gradient-to-r from-primary/5 to-accent/5">
        <h4 className="font-semibold">Untuk siapa kelas ini cocok?</h4>
        <ul className="mt-2 grid sm:grid-cols-2 gap-2 text-sm text-gray-700 dark:text-gray-300">
          {Array.isArray(audience) && audience.map((aud, i) => (
            <li key={i}>• {aud}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
