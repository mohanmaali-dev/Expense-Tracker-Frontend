import { createContext } from "react";
import type { LoginData } from "@/features/auth/api";
import type { User } from "@/types/api";

export type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

export const AuthContext = createContext<AuthValue | null>(null);
