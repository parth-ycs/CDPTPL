import Hero from "@/components/landing_page/hero";
import News from "@/components/landing_page/news";
import Footer from "@/components/footer";
import AboutUsSection from "@/components/landing_page/about-us";
import SbuUnitsSection from "@/components/landing_page/sbu-units";
import FeaturedCountryProjects from "@/components/landing_page/FeaturedCountryProjects";
import ResearchDevelopment from "@/components/landing_page/research-development";
import { getSBUListItems } from "@/lib/db/queries/solutions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const sbus = await getSBUListItems();

  return (
    <main>
      <Hero />
      <AboutUsSection />
      <SbuUnitsSection sbus={sbus} />
      <FeaturedCountryProjects />
      <ResearchDevelopment />
      <News />
      <Footer />
    </main>
  );
}