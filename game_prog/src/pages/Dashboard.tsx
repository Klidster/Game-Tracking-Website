import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import { signOut } from "../services/auth";

export default function Dashboard() {

  const { user } = useAuth();
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleLogout() {

    setSubmitting(true);
    setError("");

    try {

      const { error } = await signOut();

      if (error) {
        throw error;
      }

      navigate("/login", {
        replace: true
      });

    } catch (error) {

      setError(
        error instanceof Error
          ? error.message
          : "Could not sign out."
      );

    } finally {

      setSubmitting(false);

    }

  }

  return (
    <main style={{ padding: "2rem" }}>

      <h1>My Games</h1>

      <p>Signed in as {user?.email}</p>

      <p>
        The new React dashboard is under development.
      </p>

      <div style={{
        display: "flex",
        gap: "1rem",
        flexWrap: "wrap",
        marginTop: "1.5rem"
      }}>

        <a
          href="/dashboard.html"
          className="secondary-button"
        >
          Open Existing Dashboard
        </a>

        <button
          className="primary-button"
          onClick={handleLogout}
          disabled={submitting}
        >
          {submitting ? "Logging out..." : "Logout"}
        </button>

      </div>

      {error && (
        <p role="alert" style={{ marginTop: "1rem" }}>
          {error}
        </p>
      )}

    </main>
  );
}