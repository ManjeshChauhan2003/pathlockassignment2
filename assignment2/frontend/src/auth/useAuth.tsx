import { createContext, useContext, useEffect, useMemo, useState } from 'react';

type AuthContextType = {
  token: string | null;
  setToken: (t: string | null) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [tokenState, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    const t = localStorage.getItem('token');
    if (t) setTokenState(t);
  }, []);

  const value = useMemo(
    () => ({
      token: tokenState,
      setToken: (t: string | null) => {
        if (t) localStorage.setItem('token', t);
        else localStorage.removeItem('token');
        setTokenState(t);
      },
      logout: () => {
        localStorage.removeItem('token');
        setTokenState(null);
      },
    }),
    [tokenState]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

