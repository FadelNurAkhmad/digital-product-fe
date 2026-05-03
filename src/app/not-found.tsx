export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0F172A] via-[#071123] to-[#051224] text-slate-100 flex items-center justify-center p-6">
    <main className="w-full max-w-5xl">
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

        {/* === SVG Ilustrasi === */}
        <div className="relative order-2 md:order-1">
          <div className="rounded-3xl bg-gradient-to-br from-white/5 to-white/3 border border-white/6 p-6 shadow-2xl backdrop-blur-sm">
            <div className="absolute -left-10 -top-10 w-44 h-44 rounded-full bg-gradient-to-tr from-[#7C3AED] to-[#06B6D4] opacity-25 blur-3xl animate-float pointer-events-none"></div>

            <div className="flex items-center justify-center py-8">
              <svg
                role="img"
                aria-labelledby="title desc"
                width="320"
                height="220"
                viewBox="0 0 640 440"
                xmlns="http://www.w3.org/2000/svg"
              >
                <title id="title">Ilustrasi 404 - Komputer dan Peta</title>
                <desc id="desc">Gambaran lucu: papan petunjuk dan layar yang menunjukkan 404</desc>
                <g fill="none" fillRule="evenodd">
                  <rect width="640" height="440" rx="24" fill="#061126" />
                  <g transform="translate(60 40)">
                    <rect width="260" height="160" rx="12" fill="#0B1220" stroke="#23313F" />
                    <rect x="18" y="20" width="224" height="40" rx="8" fill="#071B2A" />
                    <text x="26" y="52" fontFamily="Inter, Roboto, sans-serif" fontSize="22" fill="#9AD3FF">
                      404
                    </text>
                    <text x="26" y="90" fontFamily="Inter, Roboto, sans-serif" fontSize="14" fill="#A7BFD8">
                      Halaman tidak ditemukan
                    </text>

                    <g transform="translate(320 10)">
                      <rect width="220" height="200" rx="12" fill="#071B2A" stroke="#23313F" />
                      <circle cx="110" cy="80" r="36" fill="#7C3AED" opacity="0.95" />
                      <text
                        x="110"
                        y="88"
                        fontFamily="Inter, Roboto, sans-serif"
                        fontSize="20"
                        textAnchor="middle"
                        fill="white"
                      >
                        ?
                      </text>
                    </g>
                  </g>
                </g>
              </svg>
            </div>

            <p className="text-sm text-slate-300 text-center">
              Tidak menemukan apa yang Anda cari? Coba pencarian cepat atau kembali ke beranda.
            </p>
          </div>
        </div>

        {/* === Konten Teks === */}
        <div className="order-1 md:order-2 flex flex-col justify-center">
          <h1 className="text-5xl font-extrabold tracking-tight mb-3">
            Ups — Halaman tidak ditemukan
          </h1>
          <p className="text-slate-300 mb-6 max-w-prose">
            Sepertinya URL yang Anda buka sudah tidak ada atau pernah dipindahkan. Berikut beberapa pilihan untuk melanjutkan tanpa kehilangan ritme.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <a
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 bg-gradient-to-r from-accent to-[#06B6D4] text-white shadow-lg hover:scale-[1.02] transform transition focus:outline-none focus:ring-4 focus:ring-accent/40"
            >
              🏠 Kembali ke Beranda
            </a>

            <a
              href="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 border border-white/10 text-slate-100 hover:bg-white/3 transition focus:outline-none focus:ring-4 focus:ring-white/20"
            >
              ✉️ Hubungi Kami
            </a>
          </div>

          <hr className="my-6 border-white/6" />

          <div className="text-xs text-slate-500">
            <p>
              Jika Anda yakin ini kesalahan, laporkan{" "}
              <a href="/report" className="underline underline-offset-2">
                di sini
              </a>{" "}
              — tim kami akan menindaklanjuti.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-12 text-center text-slate-400 text-sm">
        <p>
          Halaman dibuat dengan fokus pada kecepatan, aksesibilitas, dan pengalaman pengguna. (Tip:
          gunakan server-side 404 handler agar SEO tetap aman.)
        </p>
      </footer>
    </main>
    </div>
  );
}
