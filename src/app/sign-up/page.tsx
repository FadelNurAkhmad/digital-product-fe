"use client";

import Link from "next/link";
import React, { Suspense, useMemo, useState } from "react";
import Header from "@/components/frontend/layout/Header";
import Footer from "@/components/frontend/layout/Footer";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import { message } from "@/constants/message";

function Content() {
  const sp = useSearchParams();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Password dan Konfirmasi Password tidak sama");
      return;
    }

    setIsLoading(true);
    try {
      await axios.post(`${apiConfig.api.baseUrl}/api/v1/auth/register/user`, {
        name,
        phone_number: phoneNumber,
        email,
        password,
      }, {
        headers: {
          'x-api-key': apiConfig.api.xApiKey
        }
      });

      toast.success(message.general.REGISTER_SUCCESS);
      setTimeout(() => {
        router.push("/sign-in");
      }, 2000);
    } catch (error: any) {
      console.log(apiConfig.api.baseUrl);
      toast.error(error.response?.data?.message || "Terjadi kesalahan");
      if (error.response?.data?.data) {
        const newErrors: Record<string, string> = {};
        error.response.data.data.forEach((err: any) => {
          newErrors[err.field] = err.message;
        });
        console.log("Field errors:", newErrors);
      }
    } finally {
      setIsLoading(false);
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

      <main className="scroll-smooth mt-8">
        <section className="py-16 max-w-md mx-auto px-4">
          <h1 className="text-2xl text-center font-bold">Daftar Member</h1>

          <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
            <div>
              <label className="block font-semibold text-sm mb-1">Nama</label>
              <input
                onChange={(e) => setName(e.target.value)}
                className="w-full text-sm rounded-full border py-3 p-2 bg-transparent"
                placeholder="Nama Lengkap"
              />
            </div>
            <div>
              <label className="block font-semibold text-sm mb-1">Email</label>
              <input
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-sm rounded-full border py-3 p-2 bg-transparent"
                placeholder="email@contoh.com"
                type="email"
              />
            </div>
            <div>
              <label className="block font-semibold text-sm mb-1">No. Hp</label>
              <input
                onChange={(e) => setPhoneNumber(e.target.value)}
                type="tel"
                className="w-full text-sm rounded-full border py-3 p-2 bg-transparent"
                placeholder="081xxxxxxxxx"
              />
            </div>
            <div>
              <label className="block font-semibold text-sm mb-1">Password</label>
              <input
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                className="w-full text-sm rounded-full border py-3 p-2 bg-transparent"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block font-semibold text-sm mb-1">
                Konfirmasi Password
              </label>
              <input
                onChange={(e) => setConfirmPassword(e.target.value)}
                type="password"
                className="w-full text-sm rounded-full border py-3 p-2 bg-transparent"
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
                ">
              {isLoading ? 'Loading…' : 'Daftar'}
            </button>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Sudah punya akun?{" "}
              <Link
                className="text-primary dark:text-gray-300 hover:underline"
                href="/sign-in"
              >
                Login
              </Link>
            </p>
          </form>
        </section>
      </main>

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
