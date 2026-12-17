import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function CallToAction() {

  const { user } = useAuth();

  return (
    <section className="call-to-action">

      <h2>
        Ready to organise your backlog?
      </h2>

      <p>
        Start building your personal gaming library today.
      </p>

      <Link
        to={user ? "/dashboard" : "/register"}
        className="primary-button"
      >
        {user ? "My Dashboard" : "Get Started for Free"}
      </Link>

    </section>
  );
}