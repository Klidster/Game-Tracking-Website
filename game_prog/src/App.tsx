import { lazy, Suspense } from "react";

import {
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import Landing from "./pages/Landing";

const Login = lazy(
  () => import("./pages/Login")
);

const Register = lazy(
  () => import("./pages/Register")
);

const Dashboard = lazy(
  () => import("./pages/Dashboard")
);

const NotFound = lazy(
  () => import("./pages/NotFound")
);

export default function App() {

  return (
    <Suspense
      fallback={
        <main
          className="app-loading"
          role="status"
        >

          <div
            className="app-loading-spinner"
            aria-hidden="true"
          />

          <p>Loading GameProg...</p>

        </main>
      }
    >

      <Routes>

        <Route
          path="/"
          element={<Landing />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/login.html"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/register.html"
          element={<Navigate to="/register" replace />}
        />

        <Route
          path="/dashboard.html"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

    </Suspense>
  );

}