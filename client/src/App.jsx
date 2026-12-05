import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";

import Hero from "./components/sections/Hero";
import FeaturedBikes from "./components/sections/FeaturedBikes";
import HowItWorks from "./components/sections/HowItWorks";
import WhyGhumiGo from "./components/sections/WhyGhumiGo";
import TrustSection from "./components/sections/TrustSection";
import FinalCTA from "./components/sections/FinalCTA";

function App() {
  return (
    <div className="min-h-screen overflow-hidden bg-ivory text-charcoal">
      <Navbar />

      <main>
        <Hero />
        <FeaturedBikes />
        <HowItWorks />
        <WhyGhumiGo />
        <TrustSection />
        <FinalCTA />
      </main>

      <Footer />
    </div>
  );
}

export default App;