
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import API_BASE_URL from "../api";

function ProtectedRoute() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    let active = true;

    const verifyUser = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (active) setIsAuthenticated(false);
        return;
      }

      try {
        const response = await fetch(
         `${API_BASE_URL}/api/auth/me`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          if (active) setIsAuthenticated(false);
          return;
        }

        const data = await response.json();

        localStorage.setItem("user", JSON.stringify(data.user));

        if (active) setIsAuthenticated(true);

      } catch (error) {
        console.error("Authentication error:", error);

        if (active) setIsAuthenticated(false);
      }
    };

    verifyUser();

    return () => {
      active = false;
    };
  }, []);

  if (isAuthenticated === null) {
    return <p>Checking your login...</p>;
  }

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />;
}

export default ProtectedRoute;
