"use client";

import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation"; // ✅ App Router
import React, { useContext, useEffect, useState } from "react";
import ThemeToggle from "../other/ThemeToggle";
import { AuthContext } from "@/context/AuthProvider";
import { role } from "@/constants/role";

type AnchorClick = React.MouseEventHandler<HTMLAnchorElement>;

function NavLink({
  href,
  children,
  active,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  active: boolean;
  onClick?: AnchorClick;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`px-3 py-2 rounded-md text-sm transition ${
        active
          ? "text-primary font-semibold"
          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
      }`}
    >
      {children}
    </Link>
  );
}

export default function Header({ initialType }: { initialType?: string }) {
  const router = useRouter();
  const { user, logout } = useContext(AuthContext) as any;
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);
  if (!isMounted) return null;

  const type = (initialType ?? searchParams.get("type") ?? undefined) as
    | "course"
    | "ebook"
    | "webinar"
    | undefined;

  const isHome = pathname === "/" || pathname === "/home";
  const isDashboard = pathname === "/my-learning";
  const isCourse =
    (pathname === "/products" && type === "course") ||
    pathname.startsWith("/product-edit/course");
  const isEbook =
    (pathname === "/products" && type === "ebook") ||
    pathname.startsWith("/product-edit/ebook");
  const isWebinar =
    (pathname === "/products" && type === "webinar") ||
    pathname.startsWith("/product-edit/webinar");
  const isLogin = pathname.startsWith("/sign-in");

  // ✅ tipekan sebagai MouseEventHandler<HTMLAnchorElement>
  const handleLogout: AnchorClick = (e) => {
    e.preventDefault();
    logout();
    router.push("/"); // push dari App Router -> void, tidak perlu await
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-gray-200/70 dark:border-gray-800/70 bg-white/70 dark:bg-gray-950/70 backdrop-blur">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold">
            <span className="w-10 h-10 text-sm rounded-full grid place-items-center bg-primary/10 text-primary">
              KDA
            </span>
            KelasDigital
          </Link>

          <nav className="hidden md:flex items-center gap-1 mr-6">
            <NavLink href="/" active={isHome}>
              Beranda
            </NavLink>
            <NavLink href="/products?type=course" active={isCourse}>
              E-course
            </NavLink>
            <NavLink href="/products?type=ebook" active={isEbook}>
              E-book
            </NavLink>
            <NavLink href="/products?type=webinar" active={isWebinar}>
              Webinar
            </NavLink>

            {user && user.role === role.User ? (
              <>
                <NavLink
                  href="/my-learning"
                  active={isDashboard}
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </NavLink>
                <NavLink href="" active={false} onClick={handleLogout}>
                  Logout
                </NavLink>
              </>
            ) : (
              <NavLink
                href="/sign-in"
                active={isLogin}
                onClick={() => setOpen(false)}
              >
                Login
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setOpen((v) => !v)}
              className="md:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Toggle menu"
            >
              ☰
            </button>
          </div>
        </div>

        {/* mobile nav */}
        {open && (
          <div className="md:hidden pb-3 text-sm flex flex-col space-y-1">
            <NavLink href="/" active={isHome} onClick={() => setOpen(false)}>
              Beranda
            </NavLink>
            <NavLink
              href="/products?type=course"
              active={isCourse}
              onClick={() => setOpen(false)}
            >
              E-course
            </NavLink>
            <NavLink
              href="/products?type=ebook"
              active={isEbook}
              onClick={() => setOpen(false)}
            >
              E-book
            </NavLink>
            <NavLink
              href="/products?type=webinar"
              active={isWebinar}
              onClick={() => setOpen(false)}
            >
              Webinar
            </NavLink>

            {user ? (
              <>
                <NavLink
                  href="/my-learning"
                  active={isDashboard}
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </NavLink>
                <NavLink href="" active={false} onClick={handleLogout}>
                  Logout
                </NavLink>
              </>
            ) : (
              <NavLink
                href="/sign-in"
                active={isLogin}
                onClick={() => setOpen(false)}
              >
                Login
              </NavLink>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
