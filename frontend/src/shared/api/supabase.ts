import { createClient } from "@supabase/supabase-js";
import type { Database } from "@database/types";
import { environment } from "@/shared/config/environment";
export const supabase = environment
  ? createClient<Database, "freelance_crm">(environment.url, environment.key, {
      db: { schema: "freelance_crm" },
      auth: { flowType: "pkce", detectSessionInUrl: true },
    })
  : null;
