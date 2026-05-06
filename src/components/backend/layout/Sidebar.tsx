"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/AuthProvider";
import { role } from "@/constants/role";

export default function Sidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout, loading } = useContext(AuthContext) as any;

  // ⬇️ kunci: pastikan baru render setelah komponen mounted di client
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  type AnchorClick = React.MouseEventHandler<HTMLAnchorElement>;
  const handleLogout: AnchorClick = (e) => {
    e.preventDefault();
    logout();
    router.push("/dashboard/sign-in");
  };

  // hindari default role saat belum siap
  const ROLE =
    mounted && !loading
      ? (user?.role as "admin" | "creator" | undefined)
      : undefined;

  const ADMIN_BASE = "/dashboard/admin";
  const CREATOR_BASE = "/dashboard/creator";
  const basePath =
    ROLE === "admin"
      ? ADMIN_BASE
      : ROLE === "creator"
        ? CREATOR_BASE
        : undefined;
  const p = (sub: string) => (basePath ? `${basePath}${sub}` : "");

  const isDashboard = basePath ? pathname === p("") : false;
  const isCategory = basePath ? pathname?.startsWith(p("/category")) : false;
  const isType = basePath ? pathname?.startsWith(p("/type")) : false;
  const isOrder = basePath ? pathname?.startsWith(p("/order")) : false;
  const isProfile = basePath ? pathname?.startsWith(p("/profile")) : false;
  const isProduct = basePath ? pathname?.startsWith(p("/product")) : false;
  const isWithdraw = basePath ? pathname?.startsWith(p("/withdraw")) : false;
  const isVoucher = basePath ? pathname?.startsWith(p("/voucher")) : false;

  const baseLink =
    "group flex items-center gap-3 rounded-xl px-5 py-3.5 transition";
  const active = "bg-primary text-white shadow-sm";
  const inactive =
    "text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-slate-800";

  const NavItem = (
    href: string,
    label: string,
    icon: string,
    activeCond: boolean,
    onClick?: AnchorClick,
  ) => (
    <Link
      href={href}
      onClick={onClick}
      className={`${baseLink} ${activeCond ? active : inactive}`}
    >
      <i className={`${icon} text-xl`} />
      <span className="text-[15px] font-semibold leading-none">{label}</span>
    </Link>
  );

  // ⛔️ sebelum mounted / masih loading / belum ada ROLE → render shell yang sama di server & client
  if (!mounted || loading || !ROLE) {
    return (
      <aside className="fixed left-0 top-0 h-screen w-[272px] bg-white dark:bg-slate-900 shadow-card dark:shadow-none" />
    );
  }

  return (
    <aside className="fixed left-0 top-0 h-screen w-[272px] bg-white dark:bg-slate-900 shadow-card dark:shadow-none">
      <div className="h-full overflow-y-auto p-6">
        <div className="mb-7 flex items-center gap-2">
          <i className="bi bi-lightning-charge-fill text-primary dark:text-primary text-2xl" />
          <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            KelasDigital
          </h4>
        </div>

        <p className="mb-5 pl-1 text-sm font-medium text-slate-400 dark:text-slate-500">
          Main Menu
        </p>

        <nav className="flex flex-col gap-2.5">
          {ROLE === role.Admin ? (
            <>
              {NavItem(
                "/dashboard/admin",
                "Dashboard",
                "bi bi-grid",
                isDashboard,
              )}
              {NavItem(
                "/dashboard/admin/category",
                "Kategori Produk",
                "bi bi-briefcase",
                isCategory,
              )}
              {NavItem(
                "/dashboard/admin/type",
                "Tipe Produk",
                "bi bi-book",
                isType,
              )}
              {NavItem(
                "/dashboard/admin/order",
                "Order Masuk",
                "bi bi-cart",
                isOrder,
              )}
              {NavItem(
                "/dashboard/admin/withdraw",
                "Penarikan Dana",
                "bi bi-wallet",
                isWithdraw,
              )}
              {NavItem(
                "/dashboard/admin/product",
                "Produk",
                "bi bi-list",
                isProduct,
              )}
              {NavItem(
                "#",
                "Logout",
                "bi bi-box-arrow-right",
                false,
                handleLogout,
              )}
            </>
          ) : (
            <>
              {NavItem(
                "/dashboard/creator",
                "Dashboard",
                "bi bi-grid",
                isDashboard,
              )}
              {NavItem(
                "/dashboard/creator/order",
                "Order Masuk",
                "bi bi-cart",
                isOrder,
              )}
              {NavItem(
                "/dashboard/creator/withdraw",
                "Penarikan Dana",
                "bi bi-wallet",
                isWithdraw,
              )}
              {NavItem(
                "/dashboard/creator/product",
                "Produk",
                "bi bi-list",
                isProduct,
              )}
              {NavItem(
                "/dashboard/creator/voucher",
                "Voucher Diskon",
                "bi bi-ticket",
                isVoucher,
              )}
              {NavItem(
                "/dashboard/creator/profile",
                "Profil Saya",
                "bi bi-person",
                isProfile,
              )}
              {NavItem(
                "#",
                "Logout",
                "bi bi-box-arrow-right",
                false,
                handleLogout,
              )}
            </>
          )}
        </nav>
      </div>
    </aside>
  );
}
