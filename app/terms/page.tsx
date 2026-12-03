import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>These are placeholder terms. Replace them with text reviewed by your legal advisor before launch.</p>
      <section><h2>Use of this website</h2><p>By accessing this website you agree to use it lawfully and not to interfere with its operation or security.</p></section>
      <section><h2>Products &amp; services</h2><p>Descriptions and prices shown on this website are for information only and do not constitute a binding offer. Engagements are governed by a separate written agreement.</p></section>
      <section><h2>Intellectual property</h2><p>All content on this website, including text, graphics and logos, is the property of the company and may not be reused without permission.</p></section>
      <section><h2>Limitation of liability</h2><p>This website is provided &ldquo;as is&rdquo; without warranties of any kind, to the fullest extent permitted by law.</p></section>
    </LegalPage>
  );
}
