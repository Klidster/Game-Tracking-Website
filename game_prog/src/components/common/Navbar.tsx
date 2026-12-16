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
            <a href="/login.html">
              Login
            </a>
          </li>

          <li>
            <a
              href="/login.html?mode=signup"
              className="nav-button"
            >
              Get Started
            </a>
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