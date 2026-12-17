import { Link } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, loading } = useAuth();

  return (
    <header className="header">
      <nav className="navbar">

        <a href="#home" className="logo">
          GameProg
        </a>

        <ul className={`nav-links ${menuOpen ? "show" : ""}`}>

          <li>
            <a
              href="#features"
              onClick={() => setMenuOpen(false)}
            >
              Features
            </a>
          </li>

          <li>
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
            >
              How It Works
            </a>
          </li>

          {!loading && (
            user ? (
              <li>
                <Link
                  to="/dashboard"
                  className="primary-button"
                  onClick={() => setMenuOpen(false)}
                >
                  My Dashboard
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>
                </li>

                <li>
                  <Link
                    to="/register"
                    className="primary-button"
                    onClick={() => setMenuOpen(false)}
                  >
                    Get Started for Free
                  </Link>
                </li>
              </>
            )
          )}

        </ul>

        <button
          className="menu-toggle"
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