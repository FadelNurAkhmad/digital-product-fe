"use client";

import React, { useContext, useState } from "react";
import Link from "next/link";
import { Poppins } from "next/font/google";
import ThemeToggle from "@/components/frontend/other/ThemeToggle";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/context/AuthProvider";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import { message } from "@/constants/message";
import { role } from "@/constants/role";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export default function Page() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext)!;

  const handleSubmit = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setIsLoading(true);
    await axios
      .post(
        `${apiConfig.api.baseUrl}/api/v1/auth/login`,
        {
          email,
          password,
        },
        {
          headers: {
            "x-api-key": apiConfig.api.xApiKey,
          },
        },
      )
      .then((response: any) => {
        setIsLoading(false);
        // const { access_token, data } = response.data;

        // if (data.role === role.User) {
        //   toast.error(message.general.UNAUTHORIZED);
        //   return;
        // }
        // login({ token: access_token, user: data });
        // toast.success(message.general.LOGIN_SUCCESS);
        const authData = response.data.data; // Ini adalah objek { access_token, user }
        const accessToken = authData.access_token;
        const userData = authData.user;

        // Pastikan pengecekan role sesuai kebutuhan
        if (userData.role !== role.Admin && userData.role !== role.Creator) {
          toast.error(message.general.UNAUTHORIZED);
          return;
        }

        login({ token: accessToken, user: userData });
        toast.success(message.general.LOGIN_SUCCESS);
        router.push(`/dashboard/${userData.role}`);
      })
      .catch((error: any) => {
        setIsLoading(false);
        toast.error(error.response.data.message);
        const newErrors: any = {};
        if (error.response.data.data != undefined) {
          error.response.data.data.forEach((err: any) => {
            newErrors[err.field] = err.message;
          });
        }
      });
  };

  return (
    <main
      className={`${poppins.className} min-h-screen flex items-center justify-center p-6 bg-[#f5f5f5] dark:bg-slate-900`}
    >
      {/* Toggle Dark/Light */}
      <div className="fixed right-6 top-6 inline-flex items-center gap-2">
        <ThemeToggle />
      </div>

      {/* Card Login (centered) */}
      <div className="w-full max-w-md bg-white p-10 rounded-2xl shadow-sm dark:bg-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            // handle submit here
          }}
        >
          <div className="flex flex-col gap-y-7">
            <h3 className="text-3xl md:text-xl xl:text-3xl text-indigo-950 dark:text-white font-bold leading-relaxed text-center">
              Login ke <span className="text-primary">Dashboard</span>
            </h3>

            <div>
              <p className="font-semibold text-indigo-950 dark:text-slate-100 text-base mb-2">
                Email
              </p>
              <input
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                required
                placeholder="Masukkan email"
                className="text-sm w-full py-2.5 rounded-full pl-5 pr-10 border border-gray-300 text-indigo-950 dark:text-slate-100 font-semibold outline-none focus:ring-2 focus:ring-violet-200 dark:border-slate-700 dark:bg-slate-900"
              />
              {/* <p className="text-sm text-red-600 mt-1">Oops! email address is not available.</p> */}
            </div>

            <div className="justify-end flex flex-col">
              <p className="font-semibold text-indigo-950 dark:text-slate-100 text-base mb-2">
                Password
              </p>

              {/* Wrapper relatif agar ikon bisa absolute di dalam input */}
              <div className="relative">
                <input
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="Masukkan password"
                  className="text-sm w-full py-2.5 rounded-full pl-5 pr-12 border border-gray-300 text-indigo-950 dark:text-slate-100 font-semibold outline-none focus:ring-2 focus:ring-violet-200 dark:border-slate-700 dark:bg-slate-900"
                />

                {/* Tombol ikon mata di kanan & center vertikal */}
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center justify-center"
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  aria-pressed={showPassword}
                  onMouseDown={(e) => e.preventDefault()}
                  title={showPassword ? "Sembunyikan" : "Tampilkan"}
                >
                  {showPassword ? (
                    // Eye Off
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M3 3l18 18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                      <path
                        d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42M9.88 5.09A10.94 10.94 0 0112 5c5 0 9.27 3.11 10.5 7.5a11.76 11.76 0 01-2.22 3.95M6.06 6.06A11.78 11.78 0 001.5 12.5 11.94 11.94 0 006.6 17.4"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : (
                    // Eye
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden
                    >
                      <path
                        d="M1 12S5 5 12 5s11 7 11 7-4 7-11 7S1 12 1 12z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="3"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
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
              <div>
                <span className="text-sm">Belum punya akun?</span>{" "}
                <Link
                  href="/dashboard/sign-up"
                  className="text-sm text-blue-700 font-semibold dark:text-blue-400 text-right mt-1"
                >
                  Daftar di sini
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
