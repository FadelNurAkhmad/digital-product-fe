import React from "react";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 py-12">
      <div className="max-w-screen-xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 text-sm text-center md:text-left justify-items-center md:justify-items-start">
          <div>
            <div className="flex items-center justify-center md:justify-start gap-2 font-bold text-lg">
              <span className="w-10 h-10 text-sm rounded-full grid place-items-center bg-primary/10 text-primary">
                KDA
              </span>
              KelasDigital
            </div>
            <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-xs">
              Belajar fleksibel melalui Course, E-Book, dan Webinar.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Perusahaan</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>
                <a href="#" className="hover:text-primary">
                  Tentang Kami
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  Kontak
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  Blog
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Kebijakan</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>
                <a href="#" className="hover:text-primary">
                  Syarat Layanan
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  Kebijakan Privasi
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  Kebijakan Refund
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Ikuti Kami</h4>
            <ul className="space-y-2 text-gray-600 dark:text-gray-400">
              <li>
                <a href="#" className="hover:text-primary">
                  Instagram
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  YouTube
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-primary">
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 text-center text-xs text-gray-500 dark:text-gray-400">
          © 2025 MarketEdu. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
