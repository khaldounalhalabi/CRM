import { supabase } from "./supabase";
export function requireSupabase() {
  if (!supabase)
    throw new Error("Configure the Supabase URL and publishable key.");
  return supabase;
}
