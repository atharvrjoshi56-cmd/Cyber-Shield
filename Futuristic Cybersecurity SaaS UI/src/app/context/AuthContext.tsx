import React, { createContext, useContext, useState, useEffect } from "react";

export type Plan = "Free" | "Pro" | "Enterprise";

interface User {
  email: string;
  name: string;
  plan: Plan;
  trialExpires?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, name: string) => void;
  logout: () => void;
  upgradePlan: (plan: Plan) => void;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("cybershield_auth");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const login = (email: string, name: string) => {
    const newUser: User = { email, name, plan: "Free" };
    setUser(newUser);
    localStorage.setItem("cybershield_auth", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("cybershield_auth");
  };

  const upgradePlan = (plan: Plan) => {
    if (user) {
      const updatedUser = { 
        ...user, 
        plan, 
        trialExpires: plan !== "Free" ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() : undefined 
      };
      setUser(updatedUser);
      localStorage.setItem("cybershield_auth", JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, upgradePlan, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
