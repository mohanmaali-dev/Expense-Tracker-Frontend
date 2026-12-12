import { api } from "@/lib/apiClient";
import type { TokenPair, User } from "@/types/api";

export type RegisterData = { full_name: string; email: string; password: string };
export type LoginData = { email: string; password: string };

export const authApi = {
  register: (data: RegisterData) => api.post<{ message: string; user: User }>("/auth/register", data).then((r) => r.data),
  verifyEmail: (data: { email: string; otp: string }) => api.post<User>("/auth/verify-email", data).then((r) => r.data),
  resendOtp: (email: string) => api.post<{ message: string }>("/auth/resend-otp", { email }).then((r) => r.data),
  login: (data: LoginData) => api.post<TokenPair>("/auth/login", data).then((r) => r.data),
  logout: (refreshToken: string) => api.post("/auth/logout", { refresh_token: refreshToken }),
  me: () => api.get<User>("/users/me").then((r) => r.data),
};
