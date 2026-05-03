"use client";

import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import CourseSidebar from "@/components/frontend/course/CourseSidebar";
import CourseVideoPlayer from "@/components/frontend/course/CourseVideoPlayer";
import CourseLessonPanel from "@/components/frontend/course/CourseLessonPanel";
import Link from "next/link";
import React, {Suspense, useContext, useEffect, useMemo, useState} from "react";
import {useParams, useRouter, useSearchParams} from "next/navigation";
import axios from "axios";
import apiConfig from "@/config/api";
import type {CourseSection, LessonItem} from "@/types/course-sections";
import AccessGuard from "@/context/AccessGuard";
import {AuthContext, TOKEN_KEY, TS_KEY, USER_KEY} from "@/context/AuthProvider";
import {role} from "@/constants/role";

function Content() {
  const sp = useSearchParams();
  const params = useParams();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);

  const router = useRouter();
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const loadingLogin = ctx?.loading;

  useEffect(() => {
    if (!loadingLogin && !user && user?.role !== role.User) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TS_KEY);
      router.push("/sign-in");
    }
  }, [user, router]);

  const [sections, setSections] = useState<CourseSection[]>([]);
  const [productName, setProductName] = useState<string>("");
  const [totalMaterial, setTotalMaterial] = useState<number>(0);
  const [totalDuration, setTotalDuration] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  // === Fetch data dari API ===
  useEffect(() => {
    if (!productId) return;

    const fetchData = async () => {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("authToken") ?? ""
          : "";

      const headers: any = {"x-api-key": apiConfig.api.xApiKey ?? ""};
      if (token) headers.Authorization = `Bearer ${token}`;

      try {
        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/user-products/material/${productId}`,
          {headers}
        );

        const apiData = res.data?.data ?? [];
        setProductName(apiData.product_name || "");
        setTotalMaterial(apiData.total_material || 0);
        setTotalDuration(apiData.total_duration || 0);
        const mapped: CourseSection[] = apiData.sections.map((section: any) => ({
          title: section.title,
          meta: `${section.total_sub_material} materi • ${section.total_duration} menit`,
          open: false,
          items: section.sub_materials.map((sub: any): LessonItem => ({
            title: sub.title,
            yt: sub.video_url,
            duration: `${sub.duration} menit`,
            uuid: sub.uuid,
            isDone: sub.is_done,
          })),
        }));

        setSections(mapped);
      } catch (err) {
        console.error("Gagal memuat data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productId]);

  // flatten semua items
  const items = useMemo(() => sections.flatMap((s) => s.items), [sections]);

  // currentIndex adalah nomor global (0 = item pertama)
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const current = items[currentIndex];

  // === Navigasi antar materi ===
  // sekarang menerima (item, index)
  const onSelect = (it: LessonItem, idx: number) => {
    if (typeof idx === "number" && idx >= 0) {
      setCurrentIndex(idx);
    } else {
      const found = items.findIndex((x) => x.yt === it.yt);
      if (found >= 0) setCurrentIndex(found);
    }
  };

  const allDone = items.every((i) => (i as any).isDone);
  const thisDone = (current as any)?.isDone ?? false;

  const statusLabel = useMemo(() => {
    if (allDone) return "Semua materi selesai 🎉";
    return thisDone ? "Ditandai selesai" : "";
  }, [allDone, thisDone]);

  const canComplete = Boolean(current) && !allDone && !thisDone;

  if (loading) {
    return (
      <>
        <Header initialType={initialType}/>
        <div className="flex items-center justify-center h-screen w-full">
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-primary animate-spin mb-4"/>
            <p className="text-gray-600 dark:text-gray-300 font-medium">
              Memuat data...
            </p>
          </div>
        </div>
      </>
    );
  }

  const goNextLesson = () => {
    // tandai current sebagai done di state sections
    setSections((prevSections) =>
      prevSections.map((sec) => ({
        ...sec,
        items: sec.items.map((it) =>
          it.uuid === current?.uuid ? {...it, isDone: true} : it
        ),
      }))
    );

    // total item sekarang (recompute dari sections variable saat ini)
    const totalItems = sections.reduce((sum, s) => sum + (s.items?.length ?? 0), 0);

    setCurrentIndex((prev) => {
      const next = prev + 1;
      if (next < totalItems) {
        return next;
      } else {
        console.log("🎉 Semua materi selesai");
        return prev;
      }
    });
  };


  return (
    <>
      <AccessGuard roles={["user"]} redirectTo={"/sign-in"}>
        <Header initialType={initialType}/>
        <main className="mt-18">
          <section className="py-6 px-4">
            <div className="max-w-screen-xl mx-auto">
              <Link
                href="/my-learning"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 text-sm"
              >
                ← Kembali ke Pembelajaran
              </Link>

              <div className="mt-4 grid lg:grid-cols-[320px_1fr] gap-6 items-start">
                <section className="order-1 lg:order-2">
                  <CourseVideoPlayer yt={current?.yt}/>
                  <CourseLessonPanel
                    item={current}
                    isDone={thisDone}
                    status={statusLabel}
                    canComplete={canComplete}
                    uuid={current?.uuid ?? ""}
                    productId={productId as string}
                    onNext={goNextLesson}
                  />
                </section>

                <CourseSidebar
                  sections={sections}
                  currentIndex={currentIndex}
                  completed={new Set(items.filter((i) => (i as any).isDone).map((i) => i.yt))}
                  onSelect={onSelect}
                />
              </div>
            </div>
          </section>
        </main>
        <Footer/>
      </AccessGuard>
    </>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content/>
    </Suspense>
  );
}
