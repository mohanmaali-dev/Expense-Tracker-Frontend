import axios from "axios";

export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) return "Something went wrong. Please try again.";

  const detail = error.response?.data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg.replace(/^Value error, /, "");
  if (error.code === "ECONNABORTED") return "The request took too long. Please try again.";
  if (!error.response) return "Cannot connect to the server. Check that the backend is running.";
  return "The request could not be completed. Please try again.";
}
