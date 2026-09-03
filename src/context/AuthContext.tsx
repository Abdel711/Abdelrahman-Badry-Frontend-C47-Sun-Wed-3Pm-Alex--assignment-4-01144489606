import { createContext, useState, useEffect, ReactNode } from "react";

interface AuthContextType {
  userToken: string | null;
  setUserToken: (token: string | null) => void;
  logout: () => void;
}
export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthContextProvider({ children }: { children: ReactNode }) {
  const [userToken, setUserToken] = useState<string | null>(() => {
    return localStorage.getItem("token") || localStorage.getItem("userToken");
  });

  useEffect(() => {
    if (userToken) {
      localStorage.setItem("token", userToken);
      localStorage.setItem("userToken", userToken);
    } else {
      localStorage.removeItem("token");
      localStorage.removeItem("userToken");
    }
  }, [userToken]);

  const logout = () => {
    setUserToken(null);
  };

  return (
    <AuthContext.Provider value={{ userToken, setUserToken, logout }}>
      {children}
    </AuthContext.Provider>
  );
}