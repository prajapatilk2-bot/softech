import { getActiveProducts, getActiveServices, getSiteSettings } from "@/lib/data";
import { whatsappDigits } from "@/lib/utils";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Products } from "@/components/sections/Products";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { WhatsAppFloat } from "@/components/sections/WhatsAppFloat";

// ISR: the page is statically rendered and refreshed at most every 60s
// (the admin panel also calls revalidatePath after each save).
export const revalidate = 60;

export default async function HomePage() {
  const [settings, services, products] = await Promise.all([
    getSiteSettings(),
    getActiveServices(),
    getActiveProducts(),
  ]);
  const whatsapp = whatsappDigits(settings.whatsapp);

  return (
    <>
      <Header companyName={settings.company_name ?? ""} logoUrl={settings.logo_url} />
      <main>
        <Hero s={settings} />
        <Services services={services} />
        <Products products={products} />
        <About s={settings} />
        <Contact whatsapp={whatsapp} email={settings.email} phone={settings.phone} address={settings.address} />
      </main>
      <Footer s={settings} services={services} />
      {whatsapp && <WhatsAppFloat number={whatsapp} />}
    </>
  );
}
