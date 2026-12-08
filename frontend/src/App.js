import Register from "./components/Register";import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";

import Login from "./components/Login";
import Navbar from "./components/layout/Navbar";

import Dashboard from "./components/dashboard/Dashboard";

import ClinicalTrialList from "./components/clinicalTrial/ClinicalTrialList";
import ClinicalTrialForm from "./components/clinicalTrial/ClinicalTrialForm";

import TrialEnrollmentList from "./components/trialEnrollment/TrialEnrollmentList";
import TrialEnrollmentForm from "./components/trialEnrollment/TrialEnrollmentForm";

import ClinicalObservationList from "./components/clinicalObservation/ClinicalObservationList";
import ClinicalObservationForm from "./components/clinicalObservation/ClinicalObservationForm";

import AdverseEventList from "./components/adverseEvent/AdverseEventList";
import AdverseEventForm from "./components/adverseEvent/AdverseEventForm";

import ErrorHandler from "./components/ErrorHandler";
import LandingPage from "./components/landing/LandingPage";
import ScrollEnhancer from "./components/common/ScrollEnhancer";
import { ROLES, normalizeRole } from "./utils/rbac";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector(
    (state) => state.auth
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const RoleRoute = ({ children, allowedRoles = [], fallback = "/dashboard" }) => {
  const { isAuthenticated, role, user } = useSelector(
    (state) => state.auth || {}
  );

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const currentRole = normalizeRole(
    role || user?.role || localStorage.getItem("role")
  );

  if (
    allowedRoles.length > 0 &&
    currentRole &&
    !allowedRoles.includes(currentRole)
  ) {
    return <Navigate to={fallback} replace />;
  }

  return children;
};

const AppLayout = ({ children }) => {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="app-main-viewport">
        <main className="app-main-content page-route-enter">{children}</main>
      </div>
    </div>
  );
};

const App = () => {
  const { isAuthenticated } = useSelector(
    (state) => state.auth
  );

  return (
    <>
      <ScrollEnhancer />
      <Routes>
      {/* =========================
          PUBLIC ROUTES
      ========================= */}

      <Route
        path="/login"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login />
          )
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Register />
          )
        }
      />

      {/* =========================
          PROTECTED ROUTES
      ========================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* =========================
          CLINICAL TRIALS
      ========================= */}

      <Route
        path="/trials"
        element={
          <ProtectedRoute>
            <AppLayout>
              <ClinicalTrialList />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/trials/new"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR]}
            fallback="/trials"
          >
            <AppLayout>
              <ClinicalTrialForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/trials/edit/:id"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR]}
            fallback="/trials"
          >
            <AppLayout>
              <ClinicalTrialForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* =========================
          TRIAL ENROLLMENTS
      ========================= */}

      <Route
        path="/enrollments"
        element={
          <ProtectedRoute>
            <AppLayout>
              <TrialEnrollmentList />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/enrollments/new"
        element={
          <RoleRoute
            allowedRoles={[ROLES.PARTICIPANT]}
            fallback="/enrollments"
          >
            <AppLayout>
              <TrialEnrollmentForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/enrollments/edit/:id"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR, ROLES.PARTICIPANT]}
            fallback="/enrollments"
          >
            <AppLayout>
              <TrialEnrollmentForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* =========================
          CLINICAL OBSERVATIONS
          (Investigator & Auditor ONLY, Participants Forbidden)
      ========================= */}

      <Route
        path="/observations"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR, ROLES.AUDITOR]}
            fallback="/dashboard"
          >
            <AppLayout>
              <ClinicalObservationList />
            </AppLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/observations/new"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR]}
            fallback="/observations"
          >
            <AppLayout>
              <ClinicalObservationForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/observations/edit/:id"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR]}
            fallback="/observations"
          >
            <AppLayout>
              <ClinicalObservationForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* =========================
          ADVERSE EVENTS / SAFETY
      ========================= */}

      <Route
        path="/safety"
        element={
          <ProtectedRoute>
            <AppLayout>
              <AdverseEventList />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/safety/new"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR, ROLES.PARTICIPANT]}
            fallback="/safety"
          >
            <AppLayout>
              <AdverseEventForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      <Route
        path="/safety/edit/:id"
        element={
          <RoleRoute
            allowedRoles={[ROLES.INVESTIGATOR]}
            fallback="/safety"
          >
            <AppLayout>
              <AdverseEventForm />
            </AppLayout>
          </RoleRoute>
        }
      />

      {/* =========================
          ERROR PAGE
      ========================= */}

      <Route
        path="/error"
        element={
          <ErrorHandler
            error="Something went wrong."
          />
        }
      />

      {/* =========================
          DEFAULT ROUTE & LANDING
      ========================= */}

      <Route
        path="/landing"
        element={
          isAuthenticated ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <LandingPage />
          )
        }
      />

      <Route
        path="/"
        element={
          isAuthenticated ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <LandingPage />
          )
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to={
              isAuthenticated
                ? "/dashboard"
                : "/login"
            }
            replace
          />
        }
      />
    </Routes>
  </>
);
};

export default App;