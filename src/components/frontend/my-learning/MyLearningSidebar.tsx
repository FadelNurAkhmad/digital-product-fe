'use client';
import {useContext, useEffect, useMemo, useState} from "react";
import {AuthContext} from "@/context/AuthProvider";

type RouteKey = "dashboard" | "profile" | "learning" | "transactions";

export const BG_COLORS = [
  "f44336", // A
  "e91e63", // B
  "9c27b0", // C
  "673ab7", // D
  "3f51b5", // E
  "2196f3", // F
  "03a9f4", // G
  "00bcd4", // H
  "009688", // I
  "4caf50", // J
  "8bc34a", // K
  "cddc39", // L
  "ffeb3b", // M
  "ffc107", // N
  "ff9800", // O
  "ff5722", // P
  "795548", // Q
  "607d8b", // R
  "2dd4bf", // S
  "22c55e", // T
  "14b8a6", // U
  "0ea5e9", // V
  "6366f1", // W
  "a855f7", // X
  "d946ef", // Y
  "ec4899", // Z
];

export default ({
                  active,
                  onNavigate,
                }: {
  active: RouteKey;
  onNavigate: (r: RouteKey) => void;
}) => {
  const { user, loading } = useContext(AuthContext) as any;

  const [displayUser, setDisplayUser] = useState<{
    name?: string;
    email?: string;
    photo?: string;
  }>({});

  // warna random berubah setiap kali nama berubah (simple & ringan)
  const uiAvatarBg = useMemo(() => {
    if (!displayUser?.name || displayUser.name.length === 0) {
      const randomIdx = Math.floor(Math.random() * BG_COLORS.length);
      return BG_COLORS[randomIdx];
    }

    const firstChar = displayUser.name.charAt(0).toUpperCase();
    const charCode = firstChar.charCodeAt(0);
    const idx = charCode >= 65 && charCode <= 90 ? charCode - 65 : Math.floor(Math.random() * BG_COLORS.length);

    return BG_COLORS[idx];
  }, [displayUser.name]);

  // rakit URL ui-avatars (fallback saat tidak ada photo)
  const avatarUrl = useMemo(() => {
    const name = displayUser.name || 'User';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${uiAvatarBg}&color=ffffff`;
  }, [displayUser.name, uiAvatarBg]);

  useEffect(() => {
    if (!loading && user) {
      setDisplayUser({
        name: user?.name,
        email: user?.email,
        photo: user?.photo,
      });
    }
  }, [loading, user]);

  if (loading) {
    // skeleton loader saat auth masih loading
    return (
      <div className="-ml-6 -mr-6 flex items-center justify-between bg-white dark:bg-slate-900 px-6 py-5">
        <div className="h-6 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <img
          src={displayUser.photo ? displayUser.photo : avatarUrl}
          alt="Foto Profil"
          className="w-14 h-14 rounded-full ring-2 ring-primary/20 object-cover"
        />
        <div>
          <div className="font-semibold leading-tight">{displayUser.name}</div>
          <div className="text-xs text-gray-500 dark:text-white/60">
            {displayUser.email}
          </div>
        </div>
      </div>

      <div className="my-5 h-px bg-gray-200 dark:bg-white/10"/>

      <nav id="sideMenu" className="grid">
        <button
          onClick={() => onNavigate("dashboard")}
          data-route="dashboard"
          className={
            "cursor-pointer dark:text-slate-300 menu-item group flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-gray-100 dark:hover:bg-white/5 " +
            (active === "dashboard" ? "bg-primary/10 text-primary ring-1 ring-primary/20" : "")
          }
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 group-hover:text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3l9 7-1.5 2L18 10.5V20h-5v-5H11v5H6v-9.5L4.5 12 3 10l9-7z"/>
          </svg>
          Dashboard
        </button>

        <button
          onClick={() => onNavigate("profile")}
          data-route="profile"
          className={
            "cursor-pointer menu-item group flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-gray-100 dark:hover:bg-white/5 " +
            (active === "profile" ? "bg-primary/10 text-primary ring-1 ring-primary/20" : "")
          }
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 group-hover:text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM4 20a8 8 0 0116 0v1H4v-1z"/>
          </svg>
          My Profile
        </button>

        <button
          onClick={() => onNavigate("learning")}
          data-route="learning"
          className={
            "cursor-pointer dark:text-slate-300 menu-item group flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-gray-100 dark:hover:bg-white/5 " +
            (active === "learning" ? "bg-primary/10 text-primary ring-1 ring-primary/20" : "")
          }
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 5a2 2 0 012-2h10l4 4v12a2 2 0 01-2 2H5a2 2 0 01-2-2V5zm11 0H5v12h12V9h-5a2 2 0 01-2-2V5z"/>
          </svg>
          Pembelajaran Saya
        </button>

        <button
          onClick={() => onNavigate("transactions")}
          data-route="transactions"
          className={
            "cursor-pointer dark:text-slate-300 menu-item group flex items-center gap-3 px-3 py-2 rounded-xl text-sm hover:bg-gray-100 dark:hover:bg-white/5 " +
            (active === "transactions" ? "bg-primary/10 text-primary ring-1 ring-primary/20" : "")
          }
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-500 group-hover:text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 5h18v2H3V5zm0 4h18v10a2 2 0 01-2 2H5a2 2 0 01-2-2V9zm4 3h6v2H7v-2zm0 4h10v2H7v-2z"/>
          </svg>
          Riwayat Transaksi
        </button>
      </nav>

      <div className="mt-6 rounded-xl p-4 ring-1 ring-black/5 dark:ring-white/10 bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10">
        <div className="text-sm font-medium">Butuh bantuan?</div>
        <p className="text-xs text-gray-600 dark:text-white/60 mt-1">
          Tim kami siap membantu progres belajarmu.
        </p>
        <a href="#" className="inline-flex mt-3 px-3 py-1.5 rounded-lg bg-primary text-white text-xs shadow-glow">
          Hubungi CS
        </a>
      </div>
    </div>
  );
}
