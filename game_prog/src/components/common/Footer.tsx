import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">

      <div>
        <a href="#home" className="logo">
          GameProg
        </a>

        <p>
          Your games. Your progress.
        </p>
      </div>

      <div className="footer-links">
        <a href="#features">Features</a>

        <a href="#how-it-works">How It Works</a>

        <Link to="/login">
          Login
        </Link>
      </div>

      <p>
        &copy; {new Date().getFullYear()} GameProg.
      </p>

    </footer>
  );
}