import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Hero() {

  const { user } = useAuth();

  return (
    <section className="hero" id="home">
      <div className="hero-text">

        <p className="eyebrow">
          Your personal gaming library
        </p>

        <h1>
          More playing.
          <span> Less losing track.</span>
        </h1>

        <p className="hero-description">
          Organise your gaming backlog, keep track of your
          progress and remember every game you've completed.
        </p>

        <div className="hero-actions">

          <Link
            to={user ? "/dashboard" : "/register"}
            className="primary-button"
          >
            {user ? "My Dashboard" : "Get Started for Free"}
          </Link>

          <a href="#features" className="secondary-button">
            Learn More
          </a>

        </div>

        <p className="hero-note">
          Free to use. Your games, your progress.
        </p>

      </div>
    </section>
  );
}