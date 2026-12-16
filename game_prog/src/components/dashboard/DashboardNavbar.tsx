import { useState } from "react";
import { Link } from "react-router-dom";

interface DashboardNavbarProps {
  email: string;
  onLogout: () => Promise<void>;
  loggingOut: boolean;
}

export default function DashboardNavbar({
  email,
  onLogout,
  loggingOut
}: DashboardNavbarProps) {

  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="dashboard-header">

      <nav className="dashboard-navbar">

        <Link to="/" className="dashboard-logo">
          GameProg
        </Link>

        <div
          className={`dashboard-nav-links ${
            menuOpen ? "show" : ""
          }`}
        >

          <a
            href="#library"
            onClick={() => setMenuOpen(false)}
          >
            My Games
          </a>

          <a
            href="#add-game"
            onClick={() => setMenuOpen(false)}
          >
            Add Game
          </a>

          <span className="dashboard-user">
            {email}
          </span>

          <button
            type="button"
            className="dashboard-secondary-button"
            onClick={onLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

        </div>

        <button
          type="button"
          className="dashboard-menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          ☰
        </button>

      </nav>

    </header>
  );
}