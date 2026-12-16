import { useState } from "react";
import type { FormEvent } from "react";

import {
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  signIn,
  signUp
} from "../../services/auth";

import { useAuth } from "../../hooks/useAuth";

interface AuthFormProps {
  mode: "login" | "register";
}

export default function AuthForm({
  mode
}: AuthFormProps) {

  const navigate = useNavigate();
  const { user, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {

    event.preventDefault();

    setMessage("");
    setIsError(false);
    setSubmitting(true);

    try {

      if (isLogin) {

        const { error } = await signIn(
          email.trim(),
          password
        );

        if (error) {
          throw error;
        }

        navigate("/dashboard", {
          replace: true
        });

      } else {

        const { data, error } = await signUp(
          email.trim(),
          password
        );

        if (error) {
          throw error;
        }

        if (data.session) {

          navigate("/dashboard", {
            replace: true
          });

        } else {

          setMessage(
            "Check your email to confirm your account."
          );

          setPassword("");

        }

      }

    } catch (error) {

      setIsError(true);

      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );

    } finally {

      setSubmitting(false);

    }

  }

  if (loading) {
    return (
      <main className="auth-loading">
        <p>Loading...</p>
      </main>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main className="auth-page">

      <div className="auth-card">

        <Link to="/" className="auth-logo">
          GameProg
        </Link>

        <h1>
          {isLogin ? "Welcome Back" : "Create an Account"}
        </h1>

        <p className="auth-description">
          {isLogin
            ? "Sign in to manage your personal game library."
            : "Start building your personal gaming library."}
        </p>

        <div className="auth-tabs">

          <Link
            to="/login"
            className={`auth-tab ${
              isLogin ? "active" : ""
            }`}
          >
            Login
          </Link>

          <Link
            to="/register"
            className={`auth-tab ${
              !isLogin ? "active" : ""
            }`}
          >
            Sign Up
          </Link>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="auth-form-group">

            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email..."
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              disabled={submitting}
              required
            />

          </div>

          <div className="auth-form-group">

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              autoComplete={
                isLogin
                  ? "current-password"
                  : "new-password"
              }
              placeholder="Enter your password..."
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              disabled={submitting}
              required
            />

          </div>

          {message && (
            <p
              role={isError ? "alert" : "status"}
              className={`auth-message ${
                isError ? "error" : "success"
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >
            {submitting
              ? isLogin
                ? "Logging in..."
                : "Creating account..."
              : isLogin
                ? "Login"
                : "Sign Up"}
          </button>

        </form>

        <p className="auth-switch">

          {isLogin
            ? "Don't have an account? "
            : "Already have an account? "}

          <Link to={isLogin ? "/register" : "/login"}>
            {isLogin ? "Sign Up" : "Login"}
          </Link>

        </p>

      </div>

    </main>
  );
}