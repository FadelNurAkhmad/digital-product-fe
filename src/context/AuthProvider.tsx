'use client';
import React, { createContext, useState, useEffect, ReactNode } from "react";

interface AuthContextType {
  user: any;
  setUser: React.Dispatch<any>;
  login: (payload: { token: string; user: any }) => void; // ✅
  logout: () => void;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps { children: ReactNode }

export const TOKEN_KEY = "authToken";
export const USER_KEY  = "userData";
export const TS_KEY    = "authTimestamp";

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const writeStorage = (u: any) => {
    localStorage.setItem(TOKEN_KEY, String(u.token));
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    localStorage.setItem(TS_KEY, Date.now().toString());
  };

  const login: AuthContextType["login"] = ({ token, user }) => {
    const merged = { token, ...user };
    setUser(merged);   // ✅ update context sekarang juga
    writeStorage(merged); // tetap simpan ke storage
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TS_KEY);
    localStorage.removeItem("loginType");
    setUser(null);
  };

  // init pertama kali
  useEffect(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const userData = localStorage.getItem(USER_KEY);
      const ts = localStorage.getItem(TS_KEY);

      if (token && userData) {
        const valid = !ts || (Date.now() - Number(ts) <= 86400000);
        if (valid) {
          const parsed = JSON.parse(userData);
          setUser({ token, ...parsed });
          if (!ts) localStorage.setItem(TS_KEY, Date.now().toString());
        } else {
          logout();
        }
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
