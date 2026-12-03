"use server";

import { createPublicClient, isSupabaseConfigured } from "@/lib/supabase/public";
import { createServiceClient } from "@/lib/supabase/admin";
import { validateEnquiry, type EnquiryErrors } from "@/lib/validation";

export type EnquiryResult =
  | { ok: true }
  | { ok: false; error?: string; fieldErrors?: EnquiryErrors };

export async function submitEnquiry(formData: FormData): Promise<EnquiryResult> {
  // Honeypot: real users never fill this hidden field. Pretend success to bots.
  if (formData.get("website")) return { ok: true };

  const { data, errors } = validateEnquiry(Object.fromEntries(formData.entries()));
  if (!data) return { ok: false, fieldErrors: errors };

  if (!isSupabaseConfigured) return { ok: false, error: "The contact form isn't configured yet." };

  const service = createServiceClient();

  // Rate limit: same email within the last minute. (A DB trigger enforces this too,
  // so it also holds for direct REST calls with the anon key.)
  if (service) {
    const since = new Date(Date.now() - 60_000).toISOString();
    const { data: recent } = await service
      .from("enquiries")
      .select("id")
      .eq("email", data.email)
      .gte("created_at", since)
      .limit(1);
    if (recent?.length) {
      return { ok: false, error: "You've just sent a message. Please wait a minute before sending another." };
    }
  }

  // Prefer the least-privileged client: the public INSERT policy is enough.
  const client = createPublicClient();
  const { error } = await client.from("enquiries").insert({
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    subject: data.subject || null,
    message: data.message,
    status: "new",
  });

  if (error) {
    if (error.message.includes("rate_limited")) {
      return { ok: false, error: "You've just sent a message. Please wait a minute before sending another." };
    }
    console.error("[enquiry] insert failed:", error.message);
    return { ok: false, error: "Something went wrong. Please try again or contact us directly." };
  }
  return { ok: true };
}
