import { isPublishableKey } from "./isPublishableKey";

function readEnvironment() {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as
    string | undefined;
  if (!url || !key || !isPublishableKey(key)) return null;
  try {
    const parsed = new URL(url);
    const valid = import.meta.env.DEV
      ? parsed.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(parsed.hostname) &&
        Boolean(parsed.port)
      : parsed.protocol === "https:" &&
        parsed.hostname.endsWith(".supabase.co");
    return valid ? { url, key } : null;
  } catch {
    return null;
  }
}
export const environment = readEnvironment();
