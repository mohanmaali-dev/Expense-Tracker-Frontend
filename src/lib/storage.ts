import type { TokenPair } from "@/types/api";

const ACCESS_TOKEN = "expense_access_token";
const REFRESH_TOKEN = "expense_refresh_token";

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS_TOKEN),
  getRefresh: () => localStorage.getItem(REFRESH_TOKEN),
  save: (tokens: TokenPair) => {
    localStorage.setItem(ACCESS_TOKEN, tokens.access_token);
    localStorage.setItem(REFRESH_TOKEN, tokens.refresh_token);
  },
  clear: () => {
    localStorage.removeItem(ACCESS_TOKEN);
    localStorage.removeItem(REFRESH_TOKEN);
  },
};
