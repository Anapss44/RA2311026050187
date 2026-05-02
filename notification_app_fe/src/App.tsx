/**
 * App Component — Root Application with Routing
 * 
 * Sets up React Router with three routes:
 * - / → RegisterPage (registration form)
 * - /login → LoginPage (authentication trigger)
 * - /dashboard → DashboardPage (protected, requires auth)
 * 
 * LOGGING: Logs app mount/unmount lifecycle.
 */

import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Log } from "./services/logService";
import { useAuth } from "./hooks/useAuth";

import Navbar from "./components/Navbar";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";

const App: React.FC = () => {
  const {
    isAuthenticated,
    isLoading,
    error,
    credentials,
    register,
    authenticate,
    logout,
    clearError,
  } = useAuth();

  // Log app lifecycle
  useEffect(() => {
    Log(
      "frontend",
      "info",
      "page",
      "App root component mounted — application initialized successfully"
    );

    return () => {
      Log(
        "frontend",
        "info",
        "page",
        "App root component unmounted — application shutting down"
      );
    };
  }, []);

  return (
    <BrowserRouter>
      <Navbar isAuthenticated={isAuthenticated} onLogout={logout} />
      <Routes>
        {/* Registration Page — always accessible */}
        <Route
          path="/"
          element={
            <RegisterPage
              onRegister={register}
              isLoading={isLoading}
              error={error}
              clearError={clearError}
            />
          }
        />

        {/* Login Page — always accessible */}
        <Route
          path="/login"
          element={
            <LoginPage
              credentials={credentials}
              onAuthenticate={authenticate}
              isAuthenticated={isAuthenticated}
              isLoading={isLoading}
              error={error}
              clearError={clearError}
            />
          }
        />

        {/* Dashboard — protected route, redirects to login if not authenticated */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <DashboardPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
