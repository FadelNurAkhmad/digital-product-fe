import { useEffect, useMemo, useRef, useState } from "react";
import apiConfig from "@/config/api";
import axios from "axios";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

type CardProps = {
  image: string;
  title: string;
  meta: string;
  subMeta?: string;
  progress?: number;
  ctaHref: string;
  ctaLabel: string;
  bordered?: boolean;
  countdownUntil?: string | Date;
  durationMinutes?: number;
  canRate?: boolean;
  isHaveRating?: boolean;
  onRate?: (value: number, feedback?: string) => void;
  isWebinar?: boolean;
  isDone?: boolean;
  watched?: boolean;
  onMarkWatched?: () => void;
  productId: string;
};

function Star({ filled, onHover, onClick, label }: any) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`text-2xl transition-transform hover:scale-110 focus:scale-110 ${
        filled ? "text-amber-500" : "text-gray-300"
      }`}
      onMouseEnter={onHover}
      onFocus={onHover}
      onClick={onClick}
    >
      ★
    </button>
  );
}

function RatingModal({
  open,
  title,
  onClose,
  onSubmit,
  productId,
  defaultValue = 0,
}: any) {
  const [value, setValue] = useState(defaultValue);
  const [hover, setHover] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const firstFocusableRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setValue(defaultValue || 0);
      setHover(0);
      setFeedback("");
      setTimeout(() => firstFocusableRef.current?.focus(), 0);
    }
  }, [open, defaultValue]);

  useEffect(() => {
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !loading) onClose();
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, [open, loading, onClose]);

  if (!open) return null;

  const shown = hover || value;

  const handleSubmit = async () => {
    if (!value) return;
    try {
      setLoading(true);
      const token =
        typeof window !== "undefined"
          ? (localStorage.getItem("authToken") ?? "")
          : "";
      const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
      try {
        if (token) headers.Authorization = `Bearer ${token}`;
        const res = await axios.post(
          `${apiConfig.api.baseUrl}/api/v1/user-products/rating`,
          {
            product_id: productId,
            rating: value,
            review: feedback || null,
          },
          {
            headers,
          },
        );
        if (res.status === 200 || res.status === 201) {
          await onSubmit(value, feedback);
          toast.success("Terima kasih atas ratingnya!");
          window.location.href = window.location.pathname + "#learning";
          window.location.reload();
        }
      } catch (error) {
        console.error(error);
      }
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Beri rating untuk ${title}`}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={() => !loading && onClose()}
      />
      <div
        className="relative mx-4 w-full max-w-md rounded-2xl bg-white dark:bg-gray-900 shadow-2xl ring-1 ring-black/10 dark:ring-white/10 p-6"
        tabIndex={-1}
        ref={firstFocusableRef}
      >
        <div className="flex items-start gap-3">
          <div className="text-2xl">⭐</div>
          <div className="min-w-0">
            <h4 className="font-semibold text-lg">Kasih Rating</h4>
            <p className="text-sm text-gray-500 dark:text-white/60 truncate">
              {title}
            </p>
          </div>
        </div>

        <div
          className="mt-4 flex items-center gap-1"
          aria-label="Pilih jumlah bintang"
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <Star
              key={i}
              filled={i <= (hover || value)}
              onHover={() => setHover(i)}
              onClick={() => setValue(i)}
              label={`${i} bintang`}
            />
          ))}
        </div>
        <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
          {shown ? `${shown}/5` : "Pilih rating"}
        </div>

        <div className="mt-4">
          <label className="text-sm font-medium">Masukan (opsional)</label>
          <textarea
            className="mt-1 w-full rounded-xl border border-gray-200 dark:border-white/10 bg-white/90 dark:bg-gray-900/50 p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            rows={4}
            placeholder="Ceritakan pengalamanmu belajar…"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
          />
        </div>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
            onClick={onClose}
            disabled={loading}
          >
            Batal
          </button>
          <button
            type="button"
            className={`cursor-pointer disabled:cursor-not-allowed px-4 py-2 text-sm rounded-lg text-white ${
              value
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-300 cursor-not-allowed"
            }`}
            onClick={handleSubmit}
            disabled={!value || loading}
          >
            {loading ? "Menyimpan…" : "Kirim Rating"}
          </button>
        </div>
      </div>
    </div>
  );
}

function MyLearningCard(props: CardProps) {
  const {
    image,
    title,
    meta,
    subMeta,
    progress,
    ctaHref,
    ctaLabel,
    bordered = false,
    countdownUntil,
    durationMinutes = 120,
    canRate = true,
    isHaveRating = false,
    onRate,
    isWebinar,
    isDone,
    watched,
    onMarkWatched,
    productId,
  } = props;

  const target = useMemo(
    () => (countdownUntil ? new Date(countdownUntil) : null),
    [countdownUntil],
  );
  const endTime = useMemo(
    () =>
      target ? new Date(target.getTime() + durationMinutes * 60000) : null,
    [target, durationMinutes],
  );
  const [left, setLeft] = useState<number | null>(
    target ? target.getTime() - Date.now() : null,
  );

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => setLeft(target.getTime() - Date.now()), 1000);
    return () => clearInterval(id);
  }, [target]);

  const now = Date.now();
  const hasStarted = target ? now >= target.getTime() : false;
  const hasEnded = endTime ? now >= endTime.getTime() : false;
  const countdownText = useMemo(() => {
    if (!target) return null;
    if (hasEnded) return "Sudah berakhir";
    if (hasStarted) return "Sedang berlangsung";
    if (left && left > 0) {
      const d = Math.floor(left / 86400000);
      const h = Math.floor((left % 86400000) / 3600000);
      const m = Math.floor((left % 3600000) / 60000);
      const s = Math.floor((left % 60000) / 1000);
      return `Mulai dalam: ${d}h ${h}j ${m}m ${s}dtk`;
    }
    return null;
  }, [left, target, hasStarted, hasEnded]);

  const showCountdown = Boolean(target);
  const joinDisabled =
    !bordered && (hasEnded || (left !== null && left > 10 * 60 * 1000));
  const finalLabel = hasEnded ? "Telah Selesai" : ctaLabel;
  const countdownColor =
    (!hasStarted && left !== null && left <= 3600000) || hasEnded
      ? "text-amber-600"
      : "text-gray-500 dark:text-white/60";

  const [openRating, setOpenRating] = useState(false);
  const [isMarked, setIsMarked] = useState(Boolean(watched));

  const submitRating = async (value: number, feedback?: string) => {
    onRate?.(value, feedback);
  };
  const markWatched = async () => {
    setIsMarked(true);
    onMarkWatched?.();
  };

  const handleComplete = async () => {
    if (isMarked) return;
    markWatched();
    try {
      const token =
        typeof window !== "undefined"
          ? (localStorage.getItem("authToken") ?? "")
          : "";
      const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/user-activities/complete`,
        { product_id: productId },
        { headers },
      );
      if (res.status === 200 || res.status === 201) {
        toast.success("Berhasil menandai selesai.");
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      } else {
        console.warn("Unexpected response while marking complete:", res.status);
      }
    } catch (error) {
      console.error("Error marking complete:", error);
      setIsMarked(false);
    }
  };

  const webinarMode =
    typeof isWebinar === "boolean" ? isWebinar : Boolean(countdownUntil);

  return (
    <article className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 overflow-hidden flex flex-col h-full shadow-lg hover:shadow-xl transition-shadow">
      <img
        src={image}
        alt=""
        className="block w-full aspect-[16/9] object-cover"
      />
      <div className="p-4 flex flex-col grow">
        <h3 className="font-semibold">{title}</h3>

        <div className="mt-2 text-xs text-gray-500 dark:text-white/60">
          {meta}
        </div>
        {subMeta && (
          <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
            {subMeta}
          </div>
        )}

        {showCountdown && countdownText && (
          <div className={`mt-1 text-xs font-semibold ${countdownColor}`}>
            {countdownText}
          </div>
        )}

        {typeof progress === "number" && (
          <div className="mt-2 w-full bg-gray-200 dark:bg-white/10 rounded-full h-2">
            <div
              className="bg-primary h-2 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}

        {/* BAGIAN AKSI */}
        <div className="mt-auto pt-3 flex flex-wrap gap-2">
          {/* Tombol utama */}
          <a
            href={ctaHref}
            target={isWebinar ? "_blank" : "_self"}
            className={
              bordered
                ? "inline-flex px-4 py-2 text-sm rounded-lg bg-primary text-white hover:bg-blue-800"
                : joinDisabled
                  ? "inline-flex px-4 py-2 text-sm rounded-lg bg-gray-200 text-gray-600 cursor-not-allowed"
                  : "inline-flex px-4 py-2 text-sm rounded-lg bg-primary text-white hover:bg-blue-800"
            }
            onClick={(e) => joinDisabled && e.preventDefault()}
            aria-disabled={joinDisabled}
          >
            {finalLabel}
          </a>

          {/* Kasih Rating di samping tombol utama */}
          {canRate && !webinarMode && (
            <button
              type="button"
              disabled={isHaveRating}
              className="cursor-pointer disabled:cursor-not-allowed disabled:bg-gray-100 dark:bg-gray-400/30 dark:text-gray-300 inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
              onClick={() => setOpenRating(true)}
            >
              <span className="text-amber-500">★</span>{" "}
              {isHaveRating ? "Sudah Dinilai" : "Kasih Rating"}
            </button>
          )}

          {/* Tandai selesai di samping tombol “Telah Selesai” */}
          {webinarMode && hasEnded && (
            <button
              type="button"
              disabled={isDone}
              className={`cursor-pointer inline-flex items-center gap-2 px-3 py-2 text-sm rounded-lg ${
                isDone
                  ? "bg-gray-100 disabled:cursor-not-allowed disabled:bg-gray-100 dark:bg-gray-400/30 dark:text-gray-300 cursor-default"
                  : "border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
              }`}
              onClick={handleComplete}
              aria-disabled={isDone}
            >
              {isDone ? (
                <>
                  <span className="text-emerald-600 dark:text-emerald-300">
                    ✔
                  </span>
                  Ditandai
                </>
              ) : (
                <>
                  <span className="text-blue-600">✓</span>
                  Tandai Selesai
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <RatingModal
        open={openRating}
        title={title}
        onClose={() => setOpenRating(false)}
        defaultValue={0}
        onSubmit={submitRating}
        productId={productId}
      />
    </article>
  );
}

type ProductItem = {
  uuid: string;
  name: string;
  image: string;
  author_name: string;
  webinar_date: string | null;
  webinar_time: string | null;
  webinar_link: string | null;
  ebook_page_count: number;
  e_course_progress: number;
  type: "e-course" | "e-book" | "webinar";
  is_have_rating: boolean;
  is_done: boolean;
};

export default function LearningView({
  productItems,
}: {
  productItems: ProductItem[];
}) {
  return (
    <div id="view-learning" className="view">
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {productItems.length === 0 ? (
          <div className="md:col-span-2 xl:col-span-3 text-center text-gray-500 dark:text-white/60">
            Belum ada materi pembelajaran. Yuk, mulai belajar!
          </div>
        ) : (
          productItems.map((item) => {
            if (item.type === "e-course") {
              return (
                <MyLearningCard
                  key={item.uuid}
                  image={item.image}
                  title={item.name}
                  meta={`Course • Progress ${Math.round(item.e_course_progress)}%`}
                  progress={Math.round(item.e_course_progress)}
                  ctaHref={`course/${item.uuid}`}
                  ctaLabel="Lanjut Belajar"
                  canRate
                  isHaveRating={item.is_have_rating}
                  productId={item.uuid}
                />
              );
            } else if (item.type === "e-book") {
              return (
                <MyLearningCard
                  key={item.uuid}
                  image={item.image}
                  title={item.name}
                  meta={`E-Book • ${item.ebook_page_count} halaman`}
                  subMeta={`Penulis: ${item.author_name} • PDF`}
                  ctaHref={`ebook/${item.uuid}`}
                  ctaLabel="Mulai Baca"
                  bordered
                  canRate
                  isHaveRating={item.is_have_rating}
                  productId={item.uuid}
                />
              );
            } else if (item.type === "webinar") {
              const datetime =
                item.webinar_date && item.webinar_time
                  ? new Date(`${item.webinar_date}T${item.webinar_time}+07:00`)
                  : null;
              return (
                <MyLearningCard
                  key={item.uuid}
                  image={item.image}
                  title={item.name}
                  meta={
                    datetime
                      ? `Webinar • ${datetime.toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })} • ${datetime.toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}`
                      : "Webinar"
                  }
                  ctaHref={item.webinar_link as string}
                  ctaLabel="Masuk Webinar"
                  countdownUntil={datetime ? datetime.toISOString() : undefined}
                  durationMinutes={120}
                  canRate={false}
                  isWebinar
                  isDone={item.is_done}
                  watched={false}
                  productId={item.uuid}
                />
              );
            }
            return null;
          })
        )}
      </div>
    </div>
  );
}
