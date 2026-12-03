import { getActiveHeroSlides, getActiveProducts, getActiveSocialLinks, getActiveServices, getSiteSettings, getNavPages, getActiveTestimonials, getActiveTeamMembers, getActiveFaqs } from "@/lib/data";
import { whatsappDigits } from "@/lib/utils";
import { Header } from "@/components/sections/Header";
import { HeroSlider } from "@/components/sections/HeroSlider";
import { Services } from "@/components/sections/Services";
import { Products } from "@/components/sections/Products";
import { About } from "@/components/sections/About";
import { Testimonials } from "@/components/sections/Testimonials";
import { Team } from "@/components/sections/Team";
import { FaqSection } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { WhatsAppFloat } from "@/components/sections/WhatsAppFloat";

// ISR: the page is statically rendered and refreshed at most every 60s
// (the admin panel also calls revalidatePath after each save).
export const revalidate = 60;

export default async function HomePage() {
  const [settings, services, products, heroSlides, socialLinks, navPages, testimonials, teamMembers, faqs] = await Promise.all([
    getSiteSettings(),
    getActiveServices(),
    getActiveProducts(),
    getActiveHeroSlides(),
    getActiveSocialLinks(),
    getNavPages(),
    getActiveTestimonials(),
    getActiveTeamMembers(),
    getActiveFaqs(),
  ]);
  const whatsapp = whatsappDigits(settings.whatsapp);

  return (
    <>
      <Header companyName={settings.company_name ?? ""} logoUrl={settings.logo_url} navPages={navPages} />
      <main>
        <HeroSlider s={settings} slides={heroSlides} />
        <Services services={services} />
        <Products products={products} />
        <About s={settings} />
        <Testimonials testimonials={testimonials} />
        <Team members={teamMembers} />
        <FaqSection faqs={faqs} />
        <Contact whatsapp={whatsapp} email={settings.email} phone={settings.phone} address={settings.address} />
      </main>
      <Footer s={settings} services={services} socialLinks={socialLinks} footerPages={navPages} />
      {whatsapp && <WhatsAppFloat number={whatsapp} />}
    </>
  );
}
