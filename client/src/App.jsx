
import { useLocation } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import AppRoutes from "./routes/AppRoutes";

function App() {
  const { pathname } = useLocation();

  const isAuthPage = ["/login", "/register"].includes(pathname);

  const isAdminRoute =
    pathname === "/admin_route" ||
    pathname.startsWith("/admin_route/");

  const showPublicLayout = !isAdminRoute;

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
