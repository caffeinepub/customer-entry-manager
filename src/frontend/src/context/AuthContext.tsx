import type React from "react";
import { createContext, useCallback, useContext, useState } from "react";

interface AuthContextValue {
  userMobile: string | null;
  setUserMobile: (mobile: string | null) => void;
  isAdmin: boolean;
  setIsAdmin: (v: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  userMobile: null,
  setUserMobile: () => {},
  isAdmin: false,
  setIsAdmin: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [userMobile, setUserMobileState] = useState<string | null>(() => {
    return sessionStorage.getItem("userMobile");
  });
  const [isAdmin, setIsAdminState] = useState<boolean>(() => {
    return sessionStorage.getItem("isAdmin") === "true";
  });

  const setUserMobile = useCallback((mobile: string | null) => {
    setUserMobileState(mobile);
    if (mobile) {
      sessionStorage.setItem("userMobile", mobile);
    } else {
      sessionStorage.removeItem("userMobile");
    }
  }, []);

  const setIsAdmin = useCallback((v: boolean) => {
    setIsAdminState(v);
    sessionStorage.setItem("isAdmin", v ? "true" : "false");
  }, []);

  const logout = useCallback(() => {
    setUserMobileState(null);
    setIsAdminState(false);
    sessionStorage.removeItem("userMobile");
    sessionStorage.removeItem("isAdmin");
  }, []);

  return (
    <AuthContext.Provider
      value={{ userMobile, setUserMobile, isAdmin, setIsAdmin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
