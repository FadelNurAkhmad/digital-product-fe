"use client";
import { useState } from "react";

export default function ExpertVideo({ ytId = "dJYkswPkL18" }: { ytId?: string }) {
  const [play, setPlay] = useState(false);

  return (
    <div className="relative w-full">
      <figure className="relative w-full aspect-video overflow-hidden rounded-2xl shadow-lg">
        {play ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1`}
            title="YouTube video player"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <>
            <img
              src={`https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`}
              alt="Thumbnail"
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
            />
            <button
              onClick={() => setPlay(true)}
              className="absolute inset-0 m-auto flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full bg-white/90 text-primary shadow-xl hover:bg-white focus:outline-none focus:ring-4 focus:ring-primary/30"
              aria-label="Putar video"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 md:w-12 md:h-12" fill="currentColor" viewBox="0 0 24 24" style={{ marginLeft: 4 }}>
                <path d="M5 3v18l15-9-15-9z" />
              </svg>
            </button>
          </>
        )}
      </figure>
    </div>
  );
}
