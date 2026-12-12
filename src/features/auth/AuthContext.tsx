import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, type LoginData } from "@/features/auth/api";
import { AuthContext } from "@/features/auth/auth-context";
import { tokenStorage } from "@/lib/storage";
import type { User } from "@/types/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.getAccess()));

  const refreshUser = useCallback(async () => {
    if (!tokenStorage.getAccess()) { setUser(null); return; }
    const profile = await authApi.me();
    setUser(profile);
  }, []);

  const clearSession = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    if (tokenStorage.getAccess()) {
      authApi.me().then(setUser).catch(clearSession).finally(() => setLoading(false));
    }
    window.addEventListener("auth:expired", clearSession);
    return () => window.removeEventListener("auth:expired", clearSession);
  }, [clearSession]);

  const login = useCallback(async (data: LoginData) => {
    const tokens = await authApi.login(data);
    tokenStorage.save(tokens);
    try { await refreshUser(); } catch (error) { clearSession(); throw error; }
  }, [clearSession, refreshUser]);

  const logout = useCallback(async () => {
    const refreshToken = tokenStorage.getRefresh();
    clearSession();
    if (refreshToken) await authApi.logout(refreshToken).catch(() => undefined);
  }, [clearSession]);

  const value = useMemo(() => ({ user, loading, login, logout, refreshUser }), [user, loading, login, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
