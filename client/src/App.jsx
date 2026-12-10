
import { useLocation } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const location = useLocation();

  const isAuthPage = [
    "/login",
    "/register"
  ].includes(location.pathname);

  return (
    <div
      id="top"
      className="min-h-screen overflow-hidden bg-[#f5f3ee] text-[#171714]"
    >
      <Navbar />

      <main>
        <AppRoutes />
      </main>

      {!isAuthPage && <Footer />}
    </div>
  );
}

export default App;
