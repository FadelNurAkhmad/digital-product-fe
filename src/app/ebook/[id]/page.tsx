'use client';
import PdfViewer from "@/components/frontend/pdf-viewer/PdfViewer";
import {useParams, useRouter} from "next/navigation";
import React, {useEffect, useState, useRef, useContext} from "react";
import apiConfig from "@/config/api";
import axios from "axios";
import AccessGuard from "@/context/AccessGuard";
import {AuthContext, TOKEN_KEY, TS_KEY, USER_KEY} from "@/context/AuthProvider";
import {role} from "@/constants/role";

export default function Page() {
  const params = useParams();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const [ebookLink, setEbookLink] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);
  const fetchedRef = useRef(false);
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

  useEffect(() => {
    if (fetchedRef.current) return; // ✅ hanya sekali
    fetchedRef.current = true;

    (async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("authToken") ?? ""
            : "";
        const headers: any = { "x-api-key": apiConfig.api.xApiKey ?? "" };
        if (token) headers.Authorization = `Bearer ${token}`;

        const res = await axios.get(
          `${apiConfig.api.baseUrl}/api/v1/user-products/ebook-link/${productId}`,
          { headers }
        );

        const data = res?.data?.data;
        setEbookLink(data.ebook_link || null);
        setDone(data.is_done || false);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    })();
  }, [productId]);


  // ✅ tampilkan loader dulu saat URL belum siap
  if (loading || !ebookLink) {
    return (
      <div className="flex items-center justify-center h-screen w-full">
        <div className="flex flex-col items-center">
          <div className="h-16 w-16 rounded-full border-4 border-gray-200 border-t-primary animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-300 font-medium">
            Membuka ebook...
          </p>
        </div>
      </div>
    );
  }

  return (
    <AccessGuard roles={["user"]} redirectTo={"/sign-in"}>
      <PdfViewer pdfUrl={ebookLink} productId={productId as string} isDone={done} />
    </AccessGuard>
  );
}
