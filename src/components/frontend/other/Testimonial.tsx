"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";

const items = [
  {
    name: "Harry Friyadi",
    role: "Head Fund Settlement",
    avatar:
      "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=256&auto=format&fit=crop",
    quote:
      "Training-nya membuka wawasan dan memberi bekal presentasi yang rapi serta mudah dipraktikkan.",
  },
  {
    name: "Ardam Rafif Trisilo",
    role: "Learning Facilitator",
    avatar:
      "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=256&auto=format&fit=crop",
    quote:
      "Materi jelas, menyenangkan, dan aplikatif. Saya jadi lebih percaya diri menyusun modul pelatihan.",
  },
  {
    name: "Susilo Darmadji",
    role: "People Development",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=256&auto=format&fit=crop",
    quote:
      "Materinya relevan dengan pekerjaan. Update rutin dan sertifikatnya membantu kebutuhan perusahaan.",
  },
  {
    name: "Rina Andini",
    role: "HR Manager",
    avatar:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=256&auto=format&fit=crop",
    quote:
      "Instruktur komunikatif dan selalu kasih contoh nyata. Sangat membantu pekerjaan saya.",
  },
  {
    name: "Budi Santoso",
    role: "Junior Developer",
    avatar:
      "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=256&auto=format&fit=crop",
    quote:
      "Belajar jadi lebih seru, materi mudah diikuti meski untuk pemula. Highly recommended!",
  },
  {
    name: "Siti Rahmawati",
    role: "Project Officer",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=256&auto=format&fit=crop",
    quote:
      "Platform ini membantu saya belajar fleksibel sesuai waktu. Bisa kapan saja tanpa hambatan.",
  },
];

export default function Testimonial() {
  return (
    <div className="swiper mySwiper">
      <Swiper
        modules={[Autoplay]}
        slidesPerView={3}
        spaceBetween={24}
        loop
        autoplay={{ delay: 3000, disableOnInteraction: false }}
        breakpoints={{
          0: { slidesPerView: 1 },
          768: { slidesPerView: 2 },
          1024: { slidesPerView: 3 },
        }}
        // penting: buat semua slide stretch sama tinggi
        className="[&_.swiper-wrapper]:items-stretch"
      >
        {items.map((t, i) => (
          // pastikan slide mengikuti tinggi konten penuh
          <SwiperSlide key={i} className="!h-auto">
            {/* pembungkus + kartu h-full agar ikut direntangkan */}
            <article className="h-full flex flex-col rounded-[28px] border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-6 shadow-sm">
              <div className="flex items-center gap-1 text-amber-400 text-lg">
                {"★★★★★".split("").map((_, k) => (
                  <span key={k}>★</span>
                ))}
              </div>

              {/* flex-1: isi kutipan mengisi ruang tengah, dorong footer ke bawah */}
              <blockquote className="mt-4 text-gray-700 dark:text-gray-300 leading-relaxed flex-1">
                “{t.quote}”
              </blockquote>

              {/* footer selalu di bawah */}
              <div className="mt-6 flex items-center gap-3">
                <img
                  className="w-11 h-11 rounded-full object-cover"
                  src={t.avatar}
                  alt={`Foto ${t.name}`}
                />
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white">
                    {t.name}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {t.role}
                  </div>
                </div>
              </div>
            </article>
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}