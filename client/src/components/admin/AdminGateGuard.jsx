
import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { getAdminGateStatus } from "../../services/adminGateApi";

export default function AdminGateGuard() {
  const location = useLocation();

  const [state, setState] = useState("checking");

  useEffect(() => {
    let active = true;

    setState("checking");

    getAdminGateStatus()
      .then((result) => {
        if (active) {
          setState(result?.unlocked ? "unlocked" : "locked");
        }
      })
      .catch(() => {
        if (active) {
          setState("locked");
        }
      });

    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (state === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#202522]">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/20 border-t-[#f29f32]" />
      </div>
    );
  }

  if (state === "locked") {
    return (
      <Navigate
        to="/admin_route"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
