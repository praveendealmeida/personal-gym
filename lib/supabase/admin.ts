import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client. Bypasses Row Level Security entirely —
 * NEVER import this into client components and never return its results
 * without first checking the requesting client's own session/access
 * window. Used exclusively for the client portal (/dashboard/*), whose
 * users authenticate outside of Supabase Auth via a signed session cookie
 * verified in middleware and in each server action.
 */
export function createAdminSupabaseClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}
