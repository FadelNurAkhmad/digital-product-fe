"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import apiConfig from "@/config/api";
import { toast } from "react-toastify";
import {message} from "@/constants/message";
import { BG_COLORS } from "./MyLearningSidebar";

export default function MyLearningProfile() {
  // ===== AVATAR =====
  const [avatar, setAvatar] = useState(null);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const onPick = () => inputRef.current?.click();
  const onRemove = () => {
    setAvatar(null);
    setPhotoFile(null);
  };

  // ===== FORM FIELDS =====
  const [name, setName] = useState("Fuzna Marzuqoh");
  const [email, setEmail] = useState("fuzna@example.com");
  const [phoneCode, setPhoneCode] = useState("+62");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("UI/UX enthusiast and lifelong learner.");

  // password + meter
  const [pwd, setPwd] = useState("");
  const [confirm, setConfirm] = useState("");

  // Skor numerik (0 - 100)
  const score = useMemo(() => {
    let s = 0;
    if (pwd.length >= 8) s += 30;
    if (/[a-z]/.test(pwd)) s += 15;
    if (/[A-Z]/.test(pwd)) s += 15;
    if (/\d/.test(pwd)) s += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) s += 20;
    return Math.min(100, s);
  }, [pwd]);

  const strength = useMemo(() => {
    if (!pwd) return { label: "", width: "0%", color: "bg-gray-300 dark:bg-white/20" };
    if (score >= 75) return { label: "Kuat", width: "100%", color: "bg-green-500" };
    if (score >= 40) return { label: "Sedang", width: "50%", color: "bg-yellow-400" };
    return { label: "Lemah", width: "25%", color: "bg-red-500" };
  }, [pwd, score]);

  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // dirty + validation
  const [dirty, setDirty] = useState(false);
  const emailOk = useMemo(() => /[^\s@]+@[^\s@]+\.[^\s@]+/.test(email), [email]);
  const phoneOk = useMemo(() => !phone || phone.length >= 9, [phone]);
  const pwdOk = useMemo(() => !pwd || (score >= 50 && pwd === confirm), [pwd, confirm, score]);
  const canSave = dirty && emailOk && phoneOk && pwdOk;

  // snapshot for reset
  const snapshot = useRef({ name, email, phoneCode, phone, bio, avatar });
  useEffect(() => {
    snapshot.current = { name, email, phoneCode, phone, bio, avatar };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onReset = () => {
    setName(snapshot.current.name);
    setEmail(snapshot.current.email);
    setPhoneCode(snapshot.current.phoneCode);
    setPhone(snapshot.current.phone);
    setBio(snapshot.current.bio);
    setAvatar(snapshot.current.avatar);
    setPhotoFile(null);
    setPwd("");
    setConfirm("");
    setShowPwd(false);
    setShowConfirm(false);
    setDirty(false);
  };

  // ===== Prefill: GET /api/v1/auth/profile =====
  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : "";
    if (!token) return;

    (async () => {
      try {
        const headers: Record<string, string> = {
          Authorization: `Bearer ${token}`,
        };
        if (apiConfig?.api?.xApiKey) headers["x-api-key"] = apiConfig.api.xApiKey;

        const res = await axios.get(`${apiConfig.api.baseUrl}/api/v1/auth/profile`, { headers });
        const data = res?.data?.data || res?.data;

        // isi field tanpa menandai form sebagai "dirty"
        if (data?.name) setName(data.name);
        if (data?.email) setEmail(data.email);
        if (data?.bio) setBio(data.bio);
        if (data?.photo) setAvatar(data.photo);

        // pecah phone_number jadi kode negara + nomor
        const pn: string | undefined = data?.phone_number;
        if (pn) {
          const raw = pn.toString().trim();
          if (raw.startsWith("+")) {
            const m = raw.match(/^\+\d{1,3}/);
            const code = m ? m[0] : "+62";
            const rest = raw.replace(code, "").replace(/^0+/, "");
            setPhoneCode(code);
            setPhone(rest);
          } else {
            // fallback: anggap nomor lokal Indonesia
            setPhoneCode("+62");
            setPhone(raw.replace(/[^\d]/g, "").replace(/^0+/, ""));
          }
        }
      } catch (err: any) {
        // diamkan kalau unauthorized, tapi tampilkan error lain
        const status = err?.response?.status;
        if (status !== 401) {
          toast.error(err?.response?.data?.message || "Gagal memuat profil.");
        }
      }
    })();
  }, []);

  const uiAvatarBg = useMemo(() => {
    if (!name || name.length === 0) {
      const randomIdx = Math.floor(Math.random() * BG_COLORS.length);
      return BG_COLORS[randomIdx];
    }

    const firstChar = name.charAt(0).toUpperCase();
    const charCode = firstChar.charCodeAt(0);
    const idx = charCode >= 65 && charCode <= 90 ? charCode - 65 : Math.floor(Math.random() * BG_COLORS.length);
    return BG_COLORS[idx];
  }, [name]);

  // rakit URL ui-avatars (fallback saat tidak ada photo)
  const avatarUrl = useMemo(() => {
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${uiAvatarBg}&color=ffffff`;
  }, [name, uiAvatarBg]);

  const onDrop = (file?: File) => {
    if (!file) return;
    const okType = ["image/png", "image/jpeg"].includes(file.type);
    const okSize = file.size <= 2 * 1024 * 1024;
    if (!okType) return setAvatarError("Hanya PNG/JPG yang diperbolehkan.");
    if (!okSize) return setAvatarError("Ukuran maksimal 2MB.");
    setAvatarError(null);
    const url = URL.createObjectURL(file);
    setAvatar(url as any);
    setPhotoFile(file);
    setDirty(true);
  };

  // ===== Submit ke backend =====
  const onSave = async () => {
    if (!canSave) return;
    if (pwd && pwd !== confirm) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : "";
      const headers: Record<string, string> = {
        Authorization: token ? `Bearer ${token}` : "",
      };
      if (apiConfig?.api?.xApiKey) headers["x-api-key"] = apiConfig.api.xApiKey;

      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("email", email.trim());
      fd.append("phone_number", `${phoneCode}${phone}`.replace(/^(\+?0)/, "+"));
      fd.append("bio", bio.trim());
      if (photoFile) fd.append("photo", photoFile);
      if (pwd) {
        fd.append("password", pwd);
        fd.append("confirm_password", confirm);
      }

      const response = await axios.post(`${apiConfig.api.baseUrl}/api/v1/auth/profile/user`, fd, { headers });
      setDirty(false);

      toast.success(message.general.PROFILE_UPDATED);
      localStorage.removeItem("userData");
      const data = response?.data.data;
      localStorage.setItem("userData", JSON.stringify({
        email: data.email,
        name: data.name,
        photo: data.photo,
        role: data.role,
        uuid: data.uuid,
        phone_number: data.phone_number,
        token
      }));
      const el = document.getElementById("toast");
      if (el) {
        el.classList.remove("hidden");
        setTimeout(() => el.classList.add("hidden"), 1600);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || "Gagal memperbarui profil.";
      toast.error(msg);
    }
  };

  return (
    <div id="view-profile" className="view">
      <div className="space-y-6">
        {/* Card: Profil */}
        <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Avatar + Upload */}
            <div>
              <div className="flex items-center gap-4">
                <img
                  id="avatarPreview"
                  src={(avatar ? avatar : avatarUrl)}
                  className="w-24 h-24 rounded-full ring-2 ring-primary/20 object-cover shrink-0"
                  alt="Foto profil"
                />
                <div>
                  <div className="text-sm font-medium">Foto Profil</div>
                  <p className="text-xs text-gray-500 dark:text-white/60">PNG/JPG, maks 2MB.</p>
                </div>
              </div>

              {/* Dropzone */}
              <label
                id="avatarDropzone"
                className="mt-4 block cursor-pointer rounded-xl border border-dashed border-gray-300 dark:border-white/15 p-4 text-center hover:bg-gray-50 dark:hover:bg-white/5"
                onDragEnter={(e) => { e.preventDefault(); }}
                onDragOver={(e) => { e.preventDefault(); }}
                onDrop={(e) => {
                  e.preventDefault();
                  onDrop(e.dataTransfer.files?.[0]);
                }}
              >
                <input
                  ref={inputRef}
                  id="avatarInput"
                  type="file"
                  accept="image/png,image/jpeg"
                  className="hidden"
                  onChange={(e) => onDrop(e.target.files?.[0])}
                />
                <div className="text-sm">Klik atau seret & letakkan di sini</div>
              </label>

              <div className="mt-3 flex items-center gap-2">
                <button
                  id="changeAvatarBtn"
                  type="button"
                  onClick={onPick}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-white/10 text-sm"
                >
                  Ganti
                </button>
                <button
                  id="removeAvatarBtn"
                  type="button"
                  onClick={onRemove}
                  className="px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-white/10 text-sm"
                >
                  Hapus
                </button>
              </div>
              {avatarError && (
                <p id="avatarError" className="mt-2 text-xs text-red-500">
                  {avatarError}
                </p>
              )}
            </div>

            {/* Form Biodata */}
            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs text-gray-500 dark:text-white/60">Nama Lengkap</span>
                <input
                  id="nameInput"
                  className="mt-1 w-full rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 bg-white dark:bg-gray-950"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setDirty(true); }}
                />
              </label>

              <label className="block">
                <span className="text-xs text-gray-500 dark:text-white/60">Email</span>
                <input
                  id="emailInput"
                  type="email"
                  className="mt-1 w-full rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 bg-white dark:bg-gray-950"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setDirty(true); }}
                />
              </label>

              {/* Phone */}
              <label className="block sm:col-span-2">
                <span className="text-xs text-gray-500 dark:text-white/60">Nomor HP</span>
                <div className="flex">
                  {/* Select */}
                  <div className="relative">
                    <select
                      id="phoneCode"
                      className="appearance-none h-10 rounded-l-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-gray-950 pl-3 pr-8 text-sm"
                      value={phoneCode}
                      onChange={(e) => { setPhoneCode(e.target.value); setDirty(true); }}
                    >
                      <option value="+62">+62</option>
                      <option value="+60">+60</option>
                      <option value="+65">+65</option>
                      <option value="+1">+1</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                      <svg className="w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {/* Input */}
                  <input
                    id="phoneInput"
                    type="text"
                    className="h-10 rounded-r-lg border border-l-0 border-gray-200 dark:border-white/10 bg-white dark:bg-gray-950 px-3 text-sm w-full"
                    placeholder="81234567890"
                    value={phone}
                    onChange={(e) => { setPhone(e.target.value.replace(/[^\d]/g, "")); setDirty(true); }}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">Contoh: 81234567890 (tanpa 0 di depan)</p>
              </label>

              <label className="block sm:col-span-2">
                <span className="text-xs text-gray-500 dark:text-white/60">Bio</span>
                <textarea
                  id="bioInput"
                  className="mt-1 w-full rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 bg-white dark:bg-gray-950"
                  rows={3}
                  value={bio}
                  onChange={(e) => { setBio(e.target.value); setDirty(true); }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Card: Keamanan */}
        <div className="rounded-2xl ring-1 ring-black/5 dark:ring-white/10 bg-white/90 dark:bg-gray-900/70 p-6">
          <div className="grid md:grid-cols-2 gap-4">
            {/* Password baru */}
            <label className="block">
              <span className="text-xs text-gray-500 dark:text-white/60">Kata Sandi Baru</span>
              <div className="relative">
                <input
                  id="passwordInput"
                  type={showPwd ? "text" : "password"}
                  className="mt-1 w-full rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 pr-10 bg-white dark:bg-gray-950"
                  placeholder="••••••••"
                  value={pwd}
                  onChange={(e) => { setPwd(e.target.value); setDirty(true); }}
                />
                <button
                  type="button"
                  id="togglePwd"
                  aria-pressed={showPwd}
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPwd ? (
                    // eye-off
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.956 9.956 0 012.043-3.368M6.7 6.7A9.956 9.956 0 0112 5c4.477 0 8.268 2.943 9.542 7a9.957 9.957 0 01-4.132 5.411M6.7 6.7L3 3m3.7 3.7L21 21" />
                    </svg>
                  ) : (
                    // eye
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>

              {/* Meter */}
              <div className="mt-2 w-full bg-gray-200 dark:bg-white/10 rounded-full h-1.5" aria-hidden>
                <div
                  id="pwdMeter"
                  className={`h-1.5 rounded-full transition-all ${strength.color}`}
                  style={{ width: strength.width, opacity: pwd ? 1 : 0 }}
                  aria-label={strength.label ? `Kekuatan: ${strength.label}` : undefined}
                />
              </div>

              {pwd && (
                <div className="mt-1 text-xs text-gray-500 dark:text-white/60">
                  Kekuatan: <span className="font-medium">{strength.label}</span>
                </div>
              )}
            </label>

            {/* Konfirmasi password */}
            <label className="block">
              <span className="text-xs text-gray-500 dark:text-white/60">Konfirmasi Kata Sandi</span>
              <div className="relative">
                <input
                  id="confirmInput"
                  type={showConfirm ? "text" : "password"}
                  className="mt-1 w-full rounded-lg border border-gray-200 dark:border-white/10 px-3 py-2 pr-10 bg-white dark:bg-gray-950"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={(e) => { setConfirm(e.target.value); setDirty(true); }}
                />
                <button
                  type="button"
                  id="toggleConfirm"
                  aria-pressed={showConfirm}
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showConfirm ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.477 0-8.268-2.943-9.542-7a9.956 9.956 0 012.043-3.368M6.7 6.7A9.956 9.956 0 0112 5c4.477 0 8.268 2.943 9.542 7a9.957 9.957 0 01-4.132 5.411M6.7 6.7L3 3m3.7 3.7L21 21" />
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/0 24 24" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 06 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              <p
                id="confirmError"
                className={`mt-1 text-xs text-red-500 ${!confirm || confirm === pwd ? "hidden" : ""}`}
              >
                Konfirmasi tidak cocok.
              </p>
            </label>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              id="saveProfileBtn"
              onClick={onSave}
              disabled={!canSave}
              className="cursor-pointer inline-flex px-4 py-2 rounded-lg bg-primary text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Simpan Perubahan
            </button>
            <button
              id="resetProfileBtn"
              onClick={onReset}
              className="inline-flex px-4 py-2 rounded-lg border border-gray-200 dark:border-white/10"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      <div id="toast" className="fixed right-4 top-4 z-[60] hidden">
        <div className="rounded-xl bg-gray-900 text-white/90 dark:bg-white dark:text-gray-900 px-4 py-2 shadow-lg">
          Disimpan!
        </div>
      </div>
    </div>
  );
}
