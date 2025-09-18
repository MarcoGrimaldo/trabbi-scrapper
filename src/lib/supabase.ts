import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceKey =
  process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE;

if (!url) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL / SUPABASE_URL");
if (!serviceKey) throw new Error("Missing SUPABASE_SERVICE_KEY / SERVICE_ROLE");

export const supa = createClient(url, serviceKey, {
  auth: { persistSession: false },
  global: { headers: { "X-Client-Info": "trabbi-scraper" } },
});
