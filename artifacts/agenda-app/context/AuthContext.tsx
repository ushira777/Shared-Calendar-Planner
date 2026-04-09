import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  avatar: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<AuthUser>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_KEY = "agenda_auth_user";
const ACCOUNTS_KEY = "agenda_accounts";

function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

type StoredAccount = AuthUser & { password: string };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const raw = await AsyncStorage.getItem(AUTH_KEY);
      if (raw) setUser(JSON.parse(raw) as AuthUser);
    } catch {}
    setIsLoading(false);
  }

  async function getAccounts(): Promise<StoredAccount[]> {
    try {
      const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
      return raw ? (JSON.parse(raw) as StoredAccount[]) : [];
    } catch {
      return [];
    }
  }

  async function saveAccounts(accounts: StoredAccount[]) {
    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  }

  async function login(email: string, password: string) {
    const accounts = await getAccounts();
    const found = accounts.find(
      (a) => a.email.toLowerCase() === email.toLowerCase() && a.password === password
    );
    if (!found) {
      return { success: false, error: "Email ou senha incorretos" };
    }
    const { password: _, ...authUser } = found;
    setUser(authUser);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    return { success: true };
  }

  async function register(name: string, email: string, password: string) {
    const accounts = await getAccounts();
    const exists = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return { success: false, error: "Este email já está cadastrado" };
    }
    const newUser: StoredAccount = {
      id: generateId(),
      name,
      email,
      avatar: name.charAt(0).toUpperCase(),
      password,
    };
    await saveAccounts([...accounts, newUser]);
    const { password: _, ...authUser } = newUser;
    setUser(authUser);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(authUser));
    return { success: true };
  }

  async function logout() {
    setUser(null);
    await AsyncStorage.removeItem(AUTH_KEY);
  }

  async function updateProfile(updates: Partial<AuthUser>) {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    await AsyncStorage.setItem(AUTH_KEY, JSON.stringify(updated));
    const accounts = await getAccounts();
    const updatedAccounts = accounts.map((a) =>
      a.id === user.id ? { ...a, ...updates } : a
    );
    await saveAccounts(updatedAccounts);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
