import { Link } from "react-router-dom";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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

          <li>
            <Link to="/login">
              Login
            </Link>
          </li>

          <li>
            <Link
              to="/register"
              className="primary-button"
            >
              Get Started for Free
            </Link>
          </li>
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