"use client";

export default function CourseVideoPlayer({ yt }: { yt: string }) {
  // key makes iframe reload when id changes
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden bg-black max-w-4xl">
      <div className="aspect-video">
        <iframe
          key={yt}
          className="w-full h-full"
          src={`https://www.youtube.com/embed/${yt}`}
          title="Video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    </div>
  );
}
