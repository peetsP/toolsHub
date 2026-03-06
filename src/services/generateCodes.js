// src/services/generateCodes.js
import { supabase } from "../lib/supabaseClient";

export async function generateCodes({
  count = 10,
  prefix = "TH",
  credits = 10,
  expiresInDays = 30,
}) {
  const { data, error } = await supabase.rpc("generate_codes", {
    p_prefix: prefix,
    p_credits: Number(credits),
    p_expires_in_days: Number(expiresInDays),
    p_count: Number(count),
  });

  if (error) return { ok: false, message: error.message };
  return { ok: true, codes: data || [] };
}
