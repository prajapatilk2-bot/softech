import { MessageCircle } from "lucide-react";
import { WhatsAppLink } from "./WhatsAppLink";

export function WhatsAppFloat({ number }: { number: string }) {
  return (
    <WhatsAppLink
      number={number}
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition-transform hover:scale-105 sm:bottom-6 sm:right-6"
    >
      <span className="absolute inset-0 -z-10 animate-pulse-ring rounded-full bg-[#25D366]" aria-hidden />
      <MessageCircle className="size-7" fill="currentColor" strokeWidth={1.5} />
    </WhatsAppLink>
  );
}
