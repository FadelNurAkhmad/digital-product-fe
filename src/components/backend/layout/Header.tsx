'use client';
import ThemeToggle from "@/components/frontend/other/ThemeToggle";
import {useContext, useEffect} from "react";
import {AuthContext} from "@/context/AuthProvider";
import {useRouter} from "next/navigation";

type HeaderProps = {
  title?: string;
  description?: string;
}

export default function Header({title, description}: HeaderProps) {
  const router = useRouter();
  const ctx = useContext(AuthContext);
  const user = ctx?.user;
  const loading = ctx?.loading;

  useEffect(() => {
    if (!loading && !user) {
      router.push("/dashboard/sign-in");
    }
  }, [user, loading, router]);

  if (loading || !user) return null;

  return (
    <div
      className="-ml-6 -mr-6 flex items-center justify-between bg-white dark:bg-slate-900 p-5 rounded-none border-b border-slate-100 dark:border-slate-800">
      <div className="flex flex-col">
        <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{title}</h3>
        <small className="text-slate-500 dark:text-slate-400">{description}</small>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle/>

        <div className="mr-1 text-right">
          <h6 className="text-base font-semibold text-slate-800 dark:text-slate-100">
            {user?.name}
          </h6>
          <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>
        <div className="h-12 w-12 overflow-hidden rounded-full ring-2 ring-white dark:ring-slate-800">
          <img
            src={user?.photo ?? "https://randomuser.me/api/portraits/men/49.jpg"}
            alt="User Photo"
            className="h-full w-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
