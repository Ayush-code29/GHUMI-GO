
import { Navigate, Route, Routes } from "react-router-dom";

import Home from "../pages/public/Home";
import Consumer from "../pages/public/Consumer";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/consumer" element={<Consumer />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
