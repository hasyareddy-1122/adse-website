import OptimizedImage from "./OptimizedImage.jsx";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { isLoggedIn, logout, getStoredUser } from "../lib/api.js";

const PRIMARY_NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/placements", label: "Placements" },
  { to: "/caads", label: "CAADS" },
  { to: "/mentor-mentee", label: "Mentor-Mentee" },
  { to: "/newsletter", label: "Newsletter" },
  { to: "/service-learning", label: "Service Learning" },
];

const RIGHT_NAV_ITEM = { to: "/contact", label: "Contact Us" };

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
      <div
        className="navbar-inner"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}>
        <Link to="/" onClick={() => setMenuOpen(false)}>
          <OptimizedImage
            src="https://cdn.builder.io/api/v1/image/assets/TEMP/c6cfcd55332049a9408582f69ed157d9eecf76f0?width=304"
            alt="CHRIST University Logo"
            className="navbar-logo"
            priority
          />
        </Link>

        <div
          className="navbar-center"
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginLeft: "20px",
          }}>
          <div
            className="navbar-links"
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
            <nav
              className="nav-menu"
              aria-label="Primary navigation"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "18px",
                flexWrap: "wrap",
              }}>
              {PRIMARY_NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={linkClass}
                  end={item.to === "/"}>
                  {item.label}
                </NavLink>
              ))}
              {isAdminSession && (
                <>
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
                </>
              )}
            </nav>

            {/* Contact Us shifted to the complete right */}
            <div
              className="nav-right-action"
              style={{ marginLeft: "auto", paddingLeft: "16px" }}>
              <NavLink
                to={RIGHT_NAV_ITEM.to}
                className={linkClass}
                style={{ fontWeight: 600, whiteSpace: "nowrap" }}>
                {RIGHT_NAV_ITEM.label}
              </NavLink>
            </div>
          </div>
        </div>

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
        {[...PRIMARY_NAV_ITEMS, RIGHT_NAV_ITEM].map((item) => (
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
