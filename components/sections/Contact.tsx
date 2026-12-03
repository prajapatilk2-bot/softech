"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { submitEnquiry } from "@/app/actions/enquiry";
import { trackLead } from "@/lib/analytics";
import type { EnquiryErrors } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { WhatsAppLink } from "./WhatsAppLink";

type Props = {
  whatsapp: string | null; // digits only
  email?: string | null;
  phone?: string | null;
  address?: string | null;
};

function Field({
  id, label, error, required, children,
}: { id: string; label: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>
        {label}
        {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
      </Label>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact({ whatsapp, email, phone, address }: Props) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<EnquiryErrors>({});

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await submitEnquiry(fd);
      if (res.ok) {
        form.reset();
        setDone(true);
        trackLead(); // Meta Pixel "Lead" + GA4 "generate_lead"
      } else {
        setError(res.error ?? null);
        setFieldErrors(res.fieldErrors ?? {});
      }
    });
  }

  const hasInfo = email || phone || address;

  return (
    <section id="contact" className="relative py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Contact"
          title="Let's Build Something Great"
          description="Tell us about your project and we'll get back to you within one business day."
        />

        <div className={whatsapp || hasInfo ? "grid gap-6 lg:grid-cols-5" : "mx-auto max-w-2xl"}>
          <Reveal className={whatsapp || hasInfo ? "lg:col-span-3" : undefined}>
            <div className="glass rounded-3xl p-6 sm:p-8">
              {done ? (
                <div className="flex min-h-[22rem] flex-col items-center justify-center text-center" role="status">
                  <div className="mb-5 flex size-16 items-center justify-center rounded-full bg-success/15 text-success">
                    <CheckCircle2 className="size-8" />
                  </div>
                  <h3 className="text-2xl font-semibold">Message sent!</h3>
                  <p className="mt-2 max-w-sm text-muted">Thanks for reaching out — we&apos;ll be in touch very soon.</p>
                  <Button variant="outline" className="mt-6" onClick={() => setDone(false)}>
                    Send another message
                  </Button>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="space-y-5" noValidate>
                  {/* honeypot */}
                  <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                    <label>
                      Website <input name="website" tabIndex={-1} autoComplete="off" />
                    </label>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="name" label="Name" required error={fieldErrors.name}>
                      <Input id="name" name="name" required maxLength={200} autoComplete="name" placeholder="Jane Doe"
                        aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? "name-error" : undefined} />
                    </Field>
                    <Field id="email" label="Email" required error={fieldErrors.email}>
                      <Input id="email" name="email" type="email" required maxLength={320} autoComplete="email" placeholder="jane@company.com"
                        aria-invalid={!!fieldErrors.email} aria-describedby={fieldErrors.email ? "email-error" : undefined} />
                    </Field>
                    <Field id="phone" label="Phone" error={fieldErrors.phone}>
                      <Input id="phone" name="phone" type="tel" maxLength={50} autoComplete="tel" placeholder="+1 555 000 0000"
                        aria-invalid={!!fieldErrors.phone} aria-describedby={fieldErrors.phone ? "phone-error" : undefined} />
                    </Field>
                    <Field id="subject" label="Subject" error={fieldErrors.subject}>
                      <Input id="subject" name="subject" maxLength={200} placeholder="Project enquiry"
                        aria-invalid={!!fieldErrors.subject} aria-describedby={fieldErrors.subject ? "subject-error" : undefined} />
                    </Field>
                  </div>
                  <Field id="message" label="Message" required error={fieldErrors.message}>
                    <Textarea id="message" name="message" required maxLength={5000} rows={5} placeholder="Tell us about your project…"
                      aria-invalid={!!fieldErrors.message} aria-describedby={fieldErrors.message ? "message-error" : undefined} />
                  </Field>

                  {error && (
                    <p role="alert" className="rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
                      {error}
                    </p>
                  )}

                  <Button type="submit" size="lg" className="w-full" disabled={pending}>
                    {pending ? (<><Loader2 className="animate-spin" /> Sending…</>) : (<>Send Message <Send /></>)}
                  </Button>
                </form>
              )}
            </div>
          </Reveal>

          {(whatsapp || hasInfo) && (
          <Reveal delay={0.1} className="space-y-6 lg:col-span-2">
            {whatsapp && (
              <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-8">
                <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[#25D366]/20 blur-3xl" aria-hidden />
                <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-[#25D366] text-white">
                  <MessageCircle className="size-6" fill="currentColor" strokeWidth={1.5} />
                </div>
                <h3 className="text-xl font-semibold">Prefer to chat?</h3>
                <p className="mt-2 text-muted">Message us on WhatsApp for a quick answer.</p>
                <Button asChild className="mt-5 w-full bg-[#25D366] bg-none text-white shadow-[#25D366]/25 hover:shadow-[#25D366]/40">
                  <WhatsAppLink number={whatsapp}>Chat on WhatsApp</WhatsAppLink>
                </Button>
              </div>
            )}

            {hasInfo && (
              <div className="glass space-y-4 rounded-3xl p-6 sm:p-8">
                <h3 className="text-lg font-semibold">Contact details</h3>
                <ul className="space-y-3 text-sm text-muted">
                  {email && (
                    <li className="flex items-start gap-3">
                      <Mail className="mt-0.5 size-4 shrink-0 text-accent" />
                      <a href={`mailto:${email}`} className="break-all hover:text-foreground">{email}</a>
                    </li>
                  )}
                  {phone && (
                    <li className="flex items-start gap-3">
                      <Phone className="mt-0.5 size-4 shrink-0 text-accent" />
                      <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="hover:text-foreground">{phone}</a>
                    </li>
                  )}
                  {address && (
                    <li className="flex items-start gap-3">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-accent" />
                      <span>{address}</span>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
