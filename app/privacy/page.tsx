import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/LegalPage";

export const revalidate = 3600;
export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>This is a placeholder privacy policy. Replace it with text reviewed by your legal advisor before launch.</p>
      <section><h2>Information we collect</h2><p>When you submit our contact form we collect your name, email address, optional phone number, subject and message so that we can respond to your enquiry.</p></section>
      <section><h2>Cookies &amp; analytics</h2><p>With your consent we use cookies and similar technologies (such as Google Analytics, Google Tag Manager and Meta Pixel) to measure traffic and advertising performance. You can decline these on your first visit.</p></section>
      <section><h2>How we use your information</h2><p>We use the information you provide only to respond to your enquiry and to improve our services. We do not sell your personal data.</p></section>
      <section><h2>Your rights</h2><p>You may request access to, correction of, or deletion of your personal data at any time by contacting us.</p></section>
    </LegalPage>
  );
}
