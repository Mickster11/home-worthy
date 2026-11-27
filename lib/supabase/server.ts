import { createClient } from '@supabase/supabase-js';

/**
 * Server-side Supabase client, scoped to the anon key. Admin auth (phase 6)
 * is where a service-role client gets introduced, with its own, narrower
 * use — never import SUPABASE_SERVICE_ROLE_KEY from here.
 */
export function createSupabaseServerClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
