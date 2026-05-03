"use client";

import Link from "next/link";
import React, { Suspense, useContext, useMemo, useState } from "react";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import apiConfig from "@/config/api";
import { message } from "@/constants/message";
import { toast } from "react-toastify";
import { AuthContext } from "@/context/AuthProvider";
import { role } from "@/constants/role";

function Content() {
  const sp = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext)!;

  // const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
  //   e.preventDefault();
  //   setIsLoading(true);
  //   await axios.post(`${apiConfig.api.baseUrl}/api/v1/auth/login`, {
  //     email,
  //     password,
  //   }, {
  //     headers: {
  //       'x-api-key': apiConfig.api.xApiKey
  //     }
  //   }).then((response: any) => {
  //     setIsLoading(false);
  //     const {access_token, data} = response.data;
  //     if (data.role !== role.User) {
  //       toast.error(message.general.UNAUTHORIZED);
  //       return
  //     }
  //     login({ token: access_token, user: data });
  //     toast.success(message.general.LOGIN_SUCCESS);
  //     router.push('/');
  //   }).catch((error: any) => {
  //     console.log(apiConfig.api.baseUrl);
  //     setIsLoading(false);
  //     toast.error(error.response.data.message);
  //     const newErrors: any = {};
  //     if (error.response.data.data != undefined) {
  //       error.response.data.data.forEach((err: any) => {
  //         newErrors[err.field] = err.message;
  //       });
  //     }
  //   });
  // }

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(
        `${apiConfig.api.baseUrl}/api/v1/auth/login`,
        {
          email,
          password,
        },
        {
          headers: { "x-api-key": apiConfig.api.xApiKey },
        },
      );

      setIsLoading(false);

      // SESUAIKAN DENGAN STRUKTUR JSON BACKEND ANDA
      const authData = response.data.data; // Ini adalah objek { access_token, user }
      const accessToken = authData.access_token;
      const userData = authData.user;

      // Pastikan pengecekan role sesuai kebutuhan
      if (userData.role !== role.User && userData.role !== role.Creator) {
        toast.error(message.general.UNAUTHORIZED);
        return;
      }

      login({ token: accessToken, user: userData });
      toast.success(message.general.LOGIN_SUCCESS);
      router.push("/");
    } catch (error: any) {
      setIsLoading(false);
      const errorMsg = error.response?.data?.message || "Terjadi kesalahan";
      toast.error(errorMsg);
    }
  };

  const initialType = useMemo(() => {
    const v = sp.get("type");
    return v && v.trim() ? v : undefined;
  }, [sp]);

  return (
    <div>
      {/* Header */}
      <Header initialType={initialType} />
      {/* Main */}
      <main className="scroll-smooth mt-8">
        <section className="py-16 max-w-md mx-auto px-4">
          <h1 className="text-2xl text-center font-bold">Masuk</h1>

          <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="block font-semibold text-sm mb-1">Email</label>
              <input
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm py-3 rounded-full border p-2 bg-transparent"
                placeholder="email@contoh.com"
                type="email"
              />
            </div>
            <div>
              <label className="block font-semibold text-sm mb-1">
                Password
              </label>
              <input
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                className="w-full text-sm py-3 rounded-full border p-2 bg-transparent"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              onClick={handleSubmit}
              className="
                cursor-pointer w-full text-center px-7 rounded-full text-base py-3 font-semibold
                text-white bg-primary hover:opacity-90 transition shadow-sm
                disabled:cursor-not-allowed disabled:bg-primary/60 disabled:opacity-90
                "
            >
              {isLoading ? "Loading…" : "Masuk"}
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Belum punya akun?{" "}
              <Link
                className="text-primary dark:text-gray-300 hover:underline"
                href="/sign-up"
              >
                Daftar disini
              </Link>
            </p>
          </form>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <Content />
    </Suspense>
  );
}
