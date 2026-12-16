import { Link } from "react-router-dom";

export default function CallToAction() {
  return (
    <section className="call-to-action">

      <h2>
        Ready to organise your backlog?
      </h2>

      <p>
        Start building your personal gaming library today.
      </p>

      <Link
        to="/register"
        className="primary-button"
      >
        Get Started for Free
      </Link>

    </section>
  );
}