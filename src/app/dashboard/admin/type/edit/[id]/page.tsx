"use client";

import Sidebar from "@/components/backend/layout/Sidebar";
import Header from "@/components/backend/layout/Header";
import CategoryForm from "@/components/backend/category/CategoryForm";
import TypeForm from "@/components/backend/type/TypeForm";
import AccessGuard from "@/context/AccessGuard";
import {useParams} from "next/navigation";

export default function CategoryCreate() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  return (
    <>
      <AccessGuard roles={["admin"]} redirectTo={"/dashboard/sign-in"}>
        <div style={{fontFamily: "Poppins, ui-sans-serif, system-ui"}}
             className="h-full dark:bg-slate-900 theme-transition">
          <Sidebar/>
          <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
            <Header title="Tipe" description="Tipe produk digital"/>
            <div className="max-w-5xl mx-auto px-4 py-6"></div>

            <div className="mb-5 flex items-center justify-between">
              <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                Edit Tipe Produk
              </h1>
            </div>
            <TypeForm id={id}/>
          </main>
        </div>
      </AccessGuard>
    </>
  );
}
