import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

const STORAGE_KEY = "pdfsign-auth";

export function AuthProvider({ children }) {
  const [token, setToken] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      setToken(parsed.token ?? "");
      setUser(parsed.user ?? null);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      login(payload) {
        const next = {
          token: payload.token,
          user: {
            userId: payload.userId,
            name: payload.name,
            email: payload.email,
            role: payload.role,
          },
        };
        setToken(next.token);
        setUser(next.user);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      },
      logout() {
        setToken("");
        setUser(null);
        window.localStorage.removeItem(STORAGE_KEY);
      },
    }),
    [token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

