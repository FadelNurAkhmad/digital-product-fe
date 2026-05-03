// src/context/AccessGuard.tsx
'use client';

import { useRouter } from 'next/navigation';
import { useContext, useEffect, useMemo, useRef } from 'react';
import { AuthContext } from './AuthProvider';
import { toast } from 'react-toastify';
import { message } from '@/constants/message';

const TOKEN_KEY = "authToken";
const USER_KEY  = "userData";
const TS_KEY    = "authTimestamp";

type Props = {
  /** Kosongkan [] kalau hanya butuh login. Isi ['admin'] / ['admin','creator'] untuk role. */
  roles?: string[];
  redirectTo?: string;       // default halaman login
  children?: React.ReactNode;
  silentOnNoLogin?: boolean; // kalau true, gak munculin toast waktu belum login
};

export default function AccessGuard({
                                      roles = [],
                                      redirectTo = '/dashboard/sign-in',
                                      silentOnNoLogin = false,
                                      children,
                                    }: Props) {
  const router = useRouter();
  const auth = useContext(AuthContext);
  const redirectedRef = useRef(false);

  // bikin roles stabil biar dependency effect gak berisik
  const roleSet = useMemo(() => new Set(roles), [roles]);

  const isLoggedIn = Boolean(auth?.user);
  const roleOk = isLoggedIn
    ? (roleSet.size === 0 || roleSet.has(auth!.user.role))
    : false;

  useEffect(() => {
    if (!auth) return;
    if (auth.loading || redirectedRef.current) return;

    // belum login
    if (!isLoggedIn) {
      redirectedRef.current = true;
      router.replace(redirectTo);
      return;
    }

    console.log(roleOk)
    // sudah login tapi role tidak sesuai
    if (!roleOk) {
      redirectedRef.current = true;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(TS_KEY);
      localStorage.removeItem("loginType");
      toast.error(message.general.UNAUTHORIZED || 'Kamu tidak punya akses.');
      auth.logout?.();
      router.replace(redirectTo);
    }
  }, [auth?.loading, isLoggedIn, roleOk, router, redirectTo, silentOnNoLogin]);

  // Tahan render sampai auth siap & lolos
  if (auth?.loading) return null;
  if (!isLoggedIn || !roleOk) return null;

  return <>{children}</>;
}
