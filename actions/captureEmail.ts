"use server";

// actions/captureEmail.ts (netpaytool.com)
// Posts to EMAIL_CAPTURE_ENDPOINT when set. Falls back to Supabase when
// those keys exist. If neither is configured, returns a safe no-op.

import { createClient } from "@supabase/supabase-js";
import {
  EMAIL_CAPTURE_SITE,
  isValidEmail,
  normalizeCapturePath,
  type EmailCapturePayload,
} from "@/lib/email-capture";

function getClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function captureEmail(
  emailOrPayload: string | EmailCapturePayload,
  path = "/",
): Promise<{ ok: boolean; error?: string; noop?: boolean }> {
  const payload: EmailCapturePayload =
    typeof emailOrPayload === "string"
      ? { email: emailOrPayload, site: EMAIL_CAPTURE_SITE, path }
      : emailOrPayload;

  const email = payload.email.trim().toLowerCase();
  const site = payload.site || EMAIL_CAPTURE_SITE;
  const pagePath = normalizeCapturePath(payload.path);

  if (!isValidEmail(email)) return { ok: false, error: "Invalid email" };

  const endpoint = process.env.EMAIL_CAPTURE_ENDPOINT;
  if (endpoint) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, site, path: pagePath }),
      });
      if (!response.ok) {
        return { ok: false, error: "Could not save. Try again." };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: "Could not save. Try again." };
    }
  }

  const supabase = getClient();
  if (!supabase) return { ok: true, noop: true };

  const { error } = await supabase.from("email_captures").insert({
    email,
    calculator_type: "take_home_pay",
    source: "netpaytool.com",
    site,
    path: pagePath,
  });

  if (error) {
    if (error.code === "23505") return { ok: true };
    console.error("[email:netpaytool]", error.message);
    return { ok: false, error: "Could not save. Try again." };
  }

  return { ok: true };
}
