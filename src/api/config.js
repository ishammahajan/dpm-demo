export const OPENROUTER_API_URL =
  "https://openrouter.ai/api/v1/chat/completions";
export const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_KEY ?? "";
export const MODEL = "google/gemini-3.1-flash-lite-preview";
export const OPENROUTER_REASONING = {
  effort: "none",
  exclude: true,
};
export const AI_LOGGING_ENABLED =
  (import.meta.env.VITE_AI_LOGGING ?? "true").toLowerCase() === "true";
