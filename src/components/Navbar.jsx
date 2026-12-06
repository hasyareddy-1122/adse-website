import OptimizedImage from "./OptimizedImage.jsx";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { isLoggedIn, logout, getStoredUser } from "../lib/api.js";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/best-practices", label: "Best Practices" },
  { to: "/placements", label: "Placements" },
  { to: "/caads", label: "CAADS" },
  { to: "/mentor-mentee", label: "Mentor-Mentee" },
  { to: "/newsletter", label: "Newsletter" },
  { to: "/service-learning", label: "Service Learning" },
  { to: "/contact", label: "Contact Us" },
];

const ADMIN_ROLES = new Set(["SUPER_ADMIN", "ADMIN"]);

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const user = getStoredUser();
  const isAdminSession = isLoggedIn() && user && ADMIN_ROLES.has(user.role);

  const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function handleLogoutClick(e) {
    e.preventDefault();
    logout();
    setMenuOpen(false);
    window.location.href = "/";
  }

  return (
    <header className="navbar">
      <style>{`
        .navbar-clean-inner {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
          padding: 0 24px;
          gap: 14px;
        }
        .navbar-clean-menu {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: nowrap;
        }
        .navbar-clean-menu a {
          color: #ffffff !important;
          font-size: 0.85rem;
          font-weight: 500;
          white-space: nowrap;
          text-decoration: none;
          padding: 6px 3px;
          border-bottom: 2px solid transparent;
          transition: opacity 0.2s ease, border-color 0.2s ease;
        }
        .navbar-clean-menu a:hover {
          color: #ffffff !important;
          opacity: 0.85;
        }
        .navbar-clean-menu a.active {
          color: #ffffff !important;
          border-bottom-color: #ffffff;
        }
        .navbar-admin-group {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-left: 6px;
          flex-shrink: 0;
        }
        .navbar-admin-group a.account-link {
          background: #0b3b75;
          color: #ffffff !important;
          padding: 6px 14px;
          border-radius: 999px;
          font-size: 0.84rem;
          font-weight: 600;
          border-bottom: none;
        }
        .navbar-admin-group a.account-logout {
          color: #cbd5e1 !important;
          font-size: 0.84rem;
          padding: 6px 8px;
          border-bottom: none;
        }
        .navbar-admin-group a.account-logout:hover {
          color: #ffffff !important;
        }
        @media (max-width: 1200px) {
          .navbar-clean-menu {
            display: none !important;
          }
          .navbar-clean-inner .hamburger {
            display: flex !important;
          }
        }
      `}</style>

      <div className="navbar-inner navbar-clean-inner">
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          style={{ flexShrink: 0, display: "flex", alignItems: "center" }}>
          <OptimizedImage
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/c6cfcd55332049a9408582f69ed157d9eecf76f0?width=304"
            alt="CHRIST University Logo"
            className="navbar-logo"
            priority
          />
        </Link>

        <nav className="navbar-clean-menu" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={linkClass}
              end={item.to === "/"}>
              {item.label}
            </NavLink>
          ))}

          {isAdminSession && (
            <div className="navbar-admin-group">
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `account-link${isActive ? " active" : ""}`
                }>
                Dashboard
              </NavLink>
              <a
                href="/"
                className="account-logout"
                onClick={handleLogoutClick}
                title={`Signed in as ${user.email}`}>
                Logout
              </a>
            </div>
          )}
        </nav>

        <button
          type="button"
          className={`hamburger${menuOpen ? " open active" : ""}`}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          onClick={() => setMenuOpen((o) => !o)}>
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      <nav
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        className={`mobile-menu${menuOpen ? " open active" : ""}`}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={linkClass}
            end={item.to === "/"}
            onClick={() => setMenuOpen(false)}>
            {item.label}
          </NavLink>
        ))}

        {isAdminSession && (
          <>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `account-link${isActive ? " active" : ""}`
              }
              onClick={() => setMenuOpen(false)}>
              Dashboard
            </NavLink>

            <a href="/" className="account-logout" onClick={handleLogoutClick}>
              Logout
            </a>
          </>
        )}
      </nav>
    </header>
  );
}
