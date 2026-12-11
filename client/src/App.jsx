
import { useLocation } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const location = useLocation();

  const isAuthPage = [
    "/login",
    "/register",
  ].includes(location.pathname);

  const isAdminPage =
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  const showPublicLayout = !isAdminPage;

  return (
    <div
      id="top"
      className="min-h-screen bg-[#f5f3ee] text-[#171714]"
    >
      {showPublicLayout && <Navbar />}

      <AppRoutes />

      {showPublicLayout && !isAuthPage && <Footer />}
    </div>
  );
}

export default App;
