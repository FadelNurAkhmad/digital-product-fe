import Header from "@/components/backend/layout/Header";
import Sidebar from "@/components/backend/layout/Sidebar";
import WithdrawTable from "@/components/backend/withdraw/WithdrawTable";
import AccessGuard from "@/context/AccessGuard";

export default function Page() {
  return (
    <AccessGuard roles={["admin"]} redirectTo={"/dashboard/sign-in"}>
      <div style={{ fontFamily: "Poppins, ui-sans-serif, system-ui" }} className="h-full dark:bg-slate-900 theme-transition">
        <Sidebar/>
        <main className="ml-[272px] min-h-screen px-6 pb-6 pt-0 bg-slate-50 dark:bg-slate-900">
          <Header title="Penarikan Dana" description="Pengajuan penarikan dana"/>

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
                      Daftar Pengajuan Penarikan Dana
                    </h3>
                  </div>

                  <WithdrawTable role="admin"/>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </AccessGuard>
  );
}
