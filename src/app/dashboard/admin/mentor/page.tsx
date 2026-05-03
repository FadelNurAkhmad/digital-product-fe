import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import Link from "next/link";
import Pagination from "@/components/frontend/other/Pagination";

export default function Page() {
  return (
    <div style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }} className="h-full dark:bg-slate-900 theme-transition">
      <Sidebar/>
      <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
        <Header title="Mentor" description="Daftar mentor yang mengajar"/>

        <section
          className="sales pt-10 grid grid-cols-1 md:grid-cols-2 gap-7 pb-10"
        >
          <div className="md:col-span-2 flex flex-col gap-y-3">
            <div
              className="bg-white dark:bg-slate-900 border border-[#DCDEDD] dark:border-slate-700 rounded-[20px] mb-6 p-5">
              <div className="overflow-x-auto">
                {/* Header + Button */}
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                    Daftar Mentor
                  </h3>
                </div>

                <table className="w-full table-fixed">
                  <colgroup>
                    <col className="w-[4%]"/>
                    <col className="w-auto"/>
                    <col className="w-auto"/>
                    <col className="w-auto"/>
                    <col className="w-auto"/>
                    <col className="w-[10%]"/>
                  </colgroup>

                  <thead className="bg-slate-50 dark:bg-slate-800/70">
                  <tr className="text-left text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <th className="py-2 px-2">No</th>
                    <th className="py-2">Nama</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">No Handphone</th>
                    <th className="py-2">Jumlah Produk</th>
                    <th className="py-2">Aksi</th>
                  </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                  <tr className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">1</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                      Agung Pratama Hidayat
                    </td>
                    <td className="py-3 text-sm text-slate-900 dark:text-slate-100">
                      agungpratama@gmail.com
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      081234567890
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      5 Produk
                    </td>
                    <td className="py-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                      <div className="inline-flex gap-2">
                        <Link
                          href="/dashboard/admin/mentor/detail/1"
                          className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                        >
                          <i className="fa fa-eye"/> Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                  <tr className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">2</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                      Kurniawan Budi Santoso
                    </td>
                    <td className="py-3 text-sm text-slate-900 dark:text-slate-100">
                      kurniawan@gmail.com
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      085678901234
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      10 Produk
                    </td>
                    <td className="py-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                      <div className="inline-flex gap-2">
                        <Link
                          href="/dashboard/admin/mentor/detail/1"
                          className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                        >
                          <i className="fa fa-eye"/> Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                  <tr className="align-middle hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">3</td>
                    <td className="py-3 text-slate-700 dark:text-slate-300 px-2 text-sm">
                     Bagas Jaya Pratama
                    </td>
                    <td className="py-3 text-sm text-slate-900 dark:text-slate-100">
                      bagas@gmail.com
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      088901234567
                    </td>
                    <td className="py-3 text-sm text-slate-600 dark:text-slate-300">
                      15 Produk
                    </td>
                    <td className="py-3 text-sm font-bold text-slate-600 dark:text-slate-300">
                      <div className="inline-flex gap-2">
                        <Link
                          href="/dashboard/admin/mentor/detail/1"
                          className="px-3 py-1.5 text-xs rounded-full bg-primary text-white cursor-pointer hover:opacity-90"
                        >
                          <i className="fa fa-eye"/> Detail
                        </Link>
                      </div>
                    </td>
                  </tr>
                  </tbody>
                </table>
              </div>
              <div className="-mt-7">
                <Pagination/>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}