
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Hero from "./components/sections/Hero";
import TrustStrip from "./components/sections/TrustStrip";
import FeaturedBikes from "./components/sections/FeaturedBikes";
import HowItWorks from "./components/sections/HowItWorks";
import Testimonials from "./components/sections/Testimonials";
import FinalCTA from "./components/sections/FinalCTA";

function App() {
  return (
    <div
      id="top"
      className="min-h-screen overflow-hidden bg-[#f5f3ee] text-[#171714]"
    >
      <Navbar />

      <main>
        <Hero />
        <TrustStrip />
        <FeaturedBikes />
        <HowItWorks />
        <Testimonials />
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;
