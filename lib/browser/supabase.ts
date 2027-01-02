import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

/**
 * The shared database client, made on first use so the site still builds without the settings.
 * The key is public: what a visitor may read or write is decided by the row level security
 * policies in the database, never by this code.
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  // Next.js only fills these in when they are written out in full.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase settings are missing. Copy .env.example to .env.local.");
  client = createClient(url, key);
  return client;
}
