/**
 * Navbar Component
 * 
 * Persistent navigation bar with brand logo, navigation links, and logout.
 * Uses glassmorphism (backdrop-filter blur) for a modern look.
 * 
 * LOGGING: Logs navigation actions and logout clicks.
 */

import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Log } from "../services/logService";

interface NavbarProps {
  isAuthenticated: boolean;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (path: string, label: string) => {
    // Log navigation action
    Log(
      "frontend",
      "info",
      "component",
      `Navbar: user navigated to "${label}" (${path})`
    );
    navigate(path);
  };

  const handleLogout = () => {
    // Log logout button click
    Log(
      "frontend",
      "info",
      "component",
      "Navbar: logout button clicked by user"
    );
    onLogout();
    navigate("/");
  };

  return (
    <nav className="navbar" id="main-navbar">
      <div
        className="navbar__brand"
        onClick={() => handleNavClick("/", "Home")}
        style={{ cursor: "pointer" }}
      >
        <span className="navbar__brand-icon">🔔</span>
        NotifyApp
      </div>
      <ul className="navbar__links">
        <li>
          <a
            className={`navbar__link ${
              location.pathname === "/" ? "navbar__link--active" : ""
            }`}
            onClick={() => handleNavClick("/", "Register")}
            id="nav-register"
          >
            Register
          </a>
        </li>
        <li>
          <a
            className={`navbar__link ${
              location.pathname === "/login" ? "navbar__link--active" : ""
            }`}
            onClick={() => handleNavClick("/login", "Login")}
            id="nav-login"
          >
            Login
          </a>
        </li>
        {isAuthenticated && (
          <li>
            <a
              className={`navbar__link ${
                location.pathname === "/dashboard"
                  ? "navbar__link--active"
                  : ""
              }`}
              onClick={() => handleNavClick("/dashboard", "Dashboard")}
              id="nav-dashboard"
            >
              Dashboard
            </a>
          </li>
        )}
        {isAuthenticated && (
          <li>
            <button
              className="navbar__logout"
              onClick={handleLogout}
              id="nav-logout-btn"
            >
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
};

export default Navbar;
