import { indonesianDateFormat } from "@/helper/helper";
import moment from "moment";

type WebinarItem = {
  id: number;
  product: {
    name: string;
    webinar_time: string;
    webinar_date: string;
  };
};

type ActivityItem = {
  id: number;
  activity: string;
  created_at: string;
  type: {
    code: string;
    name: string;
  };
};

export type DashboardProps = {
  e_course: number;
  e_book: number;
  webinar: number;
  order: number;
  done: number;
  in_progress: number;
  progress: number;
  up_coming_webinar: WebinarItem[];
  activity_history: ActivityItem[];
};

function StatCard({
  tone,
  icon,
  label,
  value,
}: {
  tone: "grape" | "primary" | "accent" | "success";
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  const toneMap = {
    grape: {
      grad: "from-grape/15 via-grape/5",
      chip: "bg-grape/20 text-grape dark:bg-grape/25 dark:text-grape/70",
      label: "text-grape/80 dark:text-grape/70",
    },
    primary: {
      grad: "from-primary/15 via-primary/5",
      chip: "bg-primary/20 text-primary dark:bg-primary/25 dark:text-primary/70",
      label: "text-primary/90 dark:text-primary/70",
    },
    accent: {
      grad: "from-accent/15 via-accent/5",
      chip: "bg-accent/20 text-accent dark:bg-accent/25 dark:text-accent/70",
      label: "text-accent/90 dark:text-accent/70",
    },
    success: {
      grad: "from-success/15 via-success/5",
      chip: "bg-success/20 text-success dark:bg-success/25 dark:text-success/70",
      label: "text-success/90 dark:text-success/70",
    },
  } as const;
  const t = toneMap[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-5">
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${t.grad} to-transparent dark:from-${tone}/25 dark:via-${tone}/10 dark:to-transparent`}
      />
      <div className="relative flex items-center justify-between">
        <div
          className={`inline-flex items-center justify-center w-10 h-10 rounded-xl ${t.chip}`}
        >
          {icon}
        </div>
        <span className={`text-xs ${t.label} font-medium`}>{label}</span>
      </div>
      <div className="relative mt-3 text-3xl font-semibold">{value}</div>
    </div>
  );
}

export default function MyLearningDashboard({
  dashboard,
}: {
  dashboard: DashboardProps;
}) {
  return (
    <div id="view-dashboard" className="view">
      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          tone="grape"
          label="Total E-Course"
          value={dashboard.e_course}
          icon={
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M4 5a2 2 0 012-2h8l4 4v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm12 0H6v12h12V9h-4a2 2 0 01-2-2V5z" />
            </svg>
          }
        />
        <StatCard
          tone="primary"
          label="Total E-Book"
          value={dashboard.e_book}
          icon={
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 12l2 2 4-4 1.5 1.5L11 16l-3.5-3.5L9 12z" />
              <path
                d="M12 22A10 10 0 1122 12 10 10 0 0112 22z"
                fillOpacity=".15"
              />
            </svg>
          }
        />
        <StatCard
          tone="accent"
          label="Total Webinar"
          value={dashboard.webinar}
          icon={
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          }
        />
        <StatCard
          tone="success"
          label="Produk Dibeli"
          value={dashboard.order}
          icon={
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 3h2v2H3V3zm4 0h2v2H7V3zm4 0h2v2h-2V3zm4 0h2v2h-2V3zm4 0h2v2h-2V3zM3 7h2v2H3V7zm4 0h2v2H7V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zM3 11h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zM3 15h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zM3 19h2v2H3v-2zm4 0h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z" />
            </svg>
          }
        />
      </div>

      {/* Progress + Jadwal */}
      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        {/* Progress */}
        <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div className="font-semibold">Progress Keseluruhan</div>
            <span className="text-xs text-gray-500 dark:text-white/60">
              {dashboard.progress}% complete
            </span>
          </div>
          <div className="mt-3 w-full bg-gray-200 dark:bg-white/10 rounded-full h-3">
            <div
              className="h-3 rounded-full bg-gradient-to-r from-primary to-accent"
              style={{ width: `${dashboard.progress}%` }}
            />
          </div>

          <div className="mt-6 grid sm:grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary/70">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M4 5h16v2H4zm0 6h10v2H4zm0 6h16v2H4z" />
                </svg>
              </span>
              {dashboard.order} Course Terdaftar
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary/70">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M9 12l2 2 4-4 1.5 1.5L11 16l-3.5-3.5L9 12z" />
                </svg>
              </span>
              {dashboard.done} Selesai
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-accent/15 text-accent dark:bg-accent/20 dark:text-accent/70">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
              {dashboard.in_progress} Berjalan
            </div>
          </div>
        </div>

        {/* Jadwal berikutnya */}
        <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
          <div className="font-semibold">Jadwal Webinar Berikutnya</div>
          <ul className="mt-4 space-y-3 text-sm">
            {dashboard.up_coming_webinar.length === 0 ? (
              <li className="text-gray-500 dark:text-white/60">
                Tidak ada jadwal webinar.
              </li>
            ) : (
              dashboard.up_coming_webinar.map((webinar) => (
                <li key={webinar.id} className="flex items-start gap-3">
                  <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-accent/15 text-accent dark:bg-accent/20 dark:text-accent/70">
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <div>
                    <div className="font-medium">{webinar.product.name}</div>
                    <div className="text-gray-500 dark:text-white/60">
                      {indonesianDateFormat(
                        webinar.product.webinar_date,
                        "date",
                      )}{" "}
                      •{" "}
                      {moment(webinar.product.webinar_time, "HH:mm:ss").format(
                        "HH:mm",
                      )}{" "}
                      WIB
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
          <a
            href="#learning"
            className="mt-4 inline-flex items-center gap-2 text-xs text-accent dark:text-accent/80 hover:underline"
          >
            Lihat semua
          </a>
        </div>
      </div>

      {/* Aktivitas */}
      <div className="mt-6 rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
        <div className="font-semibold">Aktivitas Terbaru</div>
        <ul className="mt-3 space-y-2 text-sm">
          {dashboard.activity_history.length === 0 ? (
            <li className="text-gray-500 dark:text-white/60">
              Tidak ada aktivitas terbaru.
            </li>
          ) : (
            dashboard.activity_history.map((activity) => (
              <li key={activity.id} className="flex items-start gap-3">
                <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary/70">
                  {activity.type.code === "e-book" && (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M4 5a2 2 0 012-2h8l4 4v10a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm12 0H6v12h12V9h-4a2 2 0 01-2-2V5z" />
                    </svg>
                  )}
                  {activity.type.code === "e-course" && (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M9 12l2 2 4-4 1.5 1.5L11 16l-3.5-3.5L9 12z" />
                      <path
                        d="M12 22A10 10 0 1122 12 10 10 0 0112 22z"
                        fillOpacity=".15"
                      />
                    </svg>
                  )}
                  {activity.type.code === "webinar" && (
                    <svg
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </span>
                <div>
                  <div className="font-medium">{activity.activity}</div>
                  <div className="text-gray-500 dark:text-white/60">
                    {moment(activity.created_at).fromNow()}
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
