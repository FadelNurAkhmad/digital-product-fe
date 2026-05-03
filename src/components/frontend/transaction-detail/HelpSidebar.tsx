export default function HelpSidebar() {
  return (
    <aside className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
      <div className="font-semibold">Bantuan & Kebijakan</div>
      <ul className="mt-3 space-y-2 text-sm text-gray-600 dark:text-white/70">
        <li id="policyAccess">"Akses seumur hidup ke materi."</li>
        <li>Refund mengikuti kebijakan MarketEdu (syarat & ketentuan berlaku).</li>
        <li>Butuh bantuan? Sertakan Order ID saat menghubungi CS.</li>
      </ul>
      <div className="flex flex-wrap gap-2">
        <a href="#"
           className="text-sm inline-flex items-center gap-2 mt-5 px-5 py-2 rounded-lg bg-primary text-white shadow-glow hover:bg-primaryDark">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M20.52 3.48A11.82 11.82 0 0 0 12 0C5.37 0 0 5.37 0 12c0 2.11.55 4.16 1.6 5.98L0 24l6.21-1.62A11.88 11.88 0 0 0 12 24c6.63 0 12-5.37 12-12 0-3.19-1.24-6.19-3.48-8.52zM12 22a9.88 9.88 0 0 1-5.05-1.39l-.36-.21-3.69.96.99-3.6-.23-.37A9.86 9.86 0 0 1 2 12c0-5.52 4.48-10 10-10 2.67 0 5.18 1.04 7.07 2.93C20.96 6.82 22 9.33 22 12c0 5.52-4.48 10-10 10zm5.27-7.48c-.29-.15-1.71-.84-1.98-.94s-.46-.15-.66.15c-.2.29-.76.94-.93 1.13-.17.2-.34.22-.63.07-.29-.15-1.22-.45-2.32-1.44-.86-.77-1.44-1.72-1.61-2.01-.17-.29-.02-.45.13-.6.14-.14.29-.34.44-.51.15-.17.2-.29.29-.48.1-.2.05-.37-.02-.52-.07-.15-.66-1.59-.91-2.18-.24-.58-.49-.5-.66-.51-.17-.01-.37-.01-.57-.01s-.52.07-.8.37c-.29.29-1.05 1.03-1.05 2.51s1.08 2.91 1.23 3.11c.15.2 2.13 3.25 5.16 4.55.72.31 1.28.49 1.71.62.72.23 1.37.2 1.89.12.58-.09 1.71-.7 1.95-1.38.24-.68.24-1.27.17-1.38-.07-.12-.27-.19-.56-.34z"/>
          </svg>
          Hubungi CS
        </a>
      </div>
    </aside>
  );
}
