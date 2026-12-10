
import Hero from "../../components/sections/Hero";
import TrustStrip from "../../components/sections/TrustStrip";
import FeaturedBikes from "../../components/sections/FeaturedBikes";
import HowItWorks from "../../components/sections/HowItWorks";
import Testimonials from "../../components/sections/Testimonials";
import FinalCTA from "../../components/sections/FinalCTA";

export default function Home() {
  return (
    <main>
      <Hero />
      <TrustStrip />
      <FeaturedBikes />
      <HowItWorks />
      <Testimonials />
      <FinalCTA />
    </main>
  );
}
