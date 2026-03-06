// src/utils/creditsService.js
import { supabase } from "../lib/supabaseClient";

export async function fetchMyProfile() {
  const { data: authRes, error: authErr } = await supabase.auth.getUser();
  if (authErr) throw authErr;

  const user = authRes?.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("user_id,email,full_name,credits_balance,is_admin,role")
    .eq("user_id", user.id)
    .single();

  if (error) throw error;
  return data;
}

export async function fetchMyCredits() {
  const p = await fetchMyProfile();
  return p?.credits_balance ?? 0;
}

export async function redeemCredits(code) {
  const cleaned = String(code || "")
    .trim()
    .toUpperCase();
  const { data, error } = await supabase.rpc("redeem_code", {
    p_code: cleaned,
  });
  if (error) {
    console.log("Functions error object:", error);

    // Try to read the response body Supabase got back (usually JSON)
    let status =
      error?.context?.response?.status ||
      error?.context?.status ||
      error?.status;

    let bodyText = "";
    try {
      if (error?.context?.response) {
        bodyText = await error.context.response.clone().text();
      }
    } catch {}

    // This is what you need to see
    console.log("Functions status:", status);
    console.log("Functions body:", bodyText);

    throw new Error(
      `Edge Function error${status ? ` (${status})` : ""}: ${bodyText || error.message}`,
    );
  }

  // rpc returns a TABLE result; Supabase returns array
  const row = Array.isArray(data) ? data[0] : data;
  return row;
}

export async function spendCredits(amount = 1) {
  const { data, error } = await supabase.rpc("spend_credits", {
    p_amount: amount,
  });
  if (error) {
    console.log("Functions error object:", error);

    // Try to read the response body Supabase got back (usually JSON)
    let status =
      error?.context?.response?.status ||
      error?.context?.status ||
      error?.status;

    let bodyText = "";
    try {
      if (error?.context?.response) {
        bodyText = await error.context.response.clone().text();
      }
    } catch {}

    // This is what you need to see
    console.log("Functions status:", status);
    console.log("Functions body:", bodyText);

    throw new Error(
      `Edge Function error${status ? ` (${status})` : ""}: ${bodyText || error.message}`,
    );
  }

  const row = Array.isArray(data) ? data[0] : data;
  return row;
}
