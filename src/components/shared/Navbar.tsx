import { useCallback, useEffect, useId, useState } from "react";
import { NavLink } from "react-router-dom";
import huskyLogo from "../../assets/brand/Husky-logo.png";

const navItems = [
  { to: "/projects", label: "Projects" },
  { to: "/highlights", label: "Highlights" },
  { to: "/minigame", label: "Mini-Game" },
  { to: "/contact", label: "Contact me" }
] as const;

const MOBILE_NAV_MQ = "(max-width: 899px)";

function useIsMobileNav() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_NAV_MQ);
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return isMobile;
}

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const isMobileNav = useIsMobileNav();

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  return (
    <nav className="navbar" aria-label="Hlavná navigácia">
      <div className="navbar-brand">
        <NavLink
          to="/"
          end
          className="navbar-brand-link"
          title="Domov"
          onClick={closeMenu}
        >
          <img src={huskyLogo} alt="Bubinoo" className="navbar-brand-logo" />
        </NavLink>
      </div>

      <button
        type="button"
        className="navbar-menu-toggle"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        aria-label={menuOpen ? "Zavrieť menu" : "Otvoriť menu"}
        onClick={() => setMenuOpen((o) => !o)}
      >
        <span className="navbar-menu-toggle-bars" aria-hidden />
      </button>

      <ul
        id={menuId}
        className={`navbar-links ${menuOpen ? "navbar-links--open" : ""}`}
        aria-hidden={isMobileNav && !menuOpen ? true : undefined}
      >
        {navItems.map(({ to, label }) => (
          <li key={to}>
            <NavLink to={to} onClick={closeMenu}>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>

      {menuOpen && (
        <button
          type="button"
          className="navbar-backdrop"
          aria-label="Zavrieť menu"
          tabIndex={-1}
          onClick={closeMenu}
        />
      )}
    </nav>
  );
}
