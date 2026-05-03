import type { Metadata } from "next";
import "./globals.css";
import React from "react";
import type { Viewport } from "next";
import { Provider } from "@/components/other/Provider";
import { AuthProvider } from "@/context/AuthProvider";
import { Bounce, ToastContainer } from "react-toastify";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "MarketEdu — Belajar Praktis. Hasil Nyata.",
  description: "Belajar fleksibel dari para ahli.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className="bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100"
        suppressHydrationWarning
      >
        <Provider>
          <AuthProvider>{children}</AuthProvider>
        </Provider>
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
          transition={Bounce}
        />
      </body>
    </html>
  );
}
