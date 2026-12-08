
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Hero from "./components/sections/Hero";
import TrustStrip from "./components/sections/TrustStrip";
import FeaturedBikes from "./components/sections/FeaturedBikes";
import HowItWorks from "./components/sections/HowItWorks";
import FinalCTA from "./components/sections/FinalCTA";
import Testimonials from "./components/sections/Testimonials";
function App() {
  return (
    <div
      id="top"
      className="min-h-screen overflow-hidden bg-ivory text-charcoal"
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
