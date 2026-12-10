
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <div
      id="top"
      className="min-h-screen bg-[#f4f0e8] text-[#171714]"
    >
      <Navbar />

      <AppRoutes />

      <Footer />
    </div>
  );
}

export default App;
