import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { fetchTrials } from "../../store/slices/trialSlice";
import { fetchEnrollments } from "../../store/slices/enrollmentSlice";
import { fetchObservations } from "../../store/slices/observationSlice";
import { fetchSafetyEvents } from "../../store/slices/safetySlice";

import StatCards from "./StatCards";
import DomainChart from "./DomainChart";
import RecentActivity from "./RecentActivity";
import {
  TrialsIcon,
  EnrollmentsIcon,
  ObservationsIcon,
  ArrowRightIcon,
  PlusIcon,
} from "../common/Icons";
import {
  isInvestigator,
  isParticipant,
  isAuditor,
  formatRoleLabel,
} from "../../utils/rbac";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items: trials = [] } = useSelector(
    (state) => state.trials
  );

  const { items: enrollments = [] } = useSelector(
    (state) => state.enrollments
  );

  const { items: observations = [] } = useSelector(
    (state) => state.observations
  );

  const { items: adverseEvents = [] } = useSelector(
    (state) => state.safety
  );

  const { user, role } = useSelector((state) => state.auth || {});

  const currentRole =
    role ||
    user?.role ||
    localStorage.getItem("role") ||
    "CLINICAL_INVESTIGATOR";

  const userIsInvestigator = isInvestigator(currentRole);
  const userIsParticipant = isParticipant(currentRole);
  const userIsAuditor = isAuditor(currentRole);

  // Dynamic user name from real user object or email
  const userName = useMemo(() => {
    if (user?.name && user.name.trim()) {
      return user.name.trim();
    }
    if (user?.username && user.username.trim()) {
      return user.username.trim();
    }
    if (user?.email && user.email.includes("@")) {
      const emailName = user.email.split("@")[0];
      return emailName.charAt(0).toUpperCase() + emailName.slice(1);
    }
    return "Researcher";
  }, [user]);

  const roleTitle = formatRoleLabel(currentRole);

  useEffect(() => {
    dispatch(fetchTrials());
    dispatch(fetchEnrollments());
    if (!userIsParticipant) {
      dispatch(fetchObservations());
    }
    dispatch(fetchSafetyEvents());
  }, [dispatch, userIsParticipant]);

  // Derive extra stats for summary cards
  const extraStats = useMemo(() => {
    const activeTrials = trials.filter((t) =>
      ["ENROLLING", "ACTIVE"].includes(String(t.status || "").toUpperCase())
    ).length;

    const enrolledCount = enrollments.filter(
      (e) => String(e.status || "").toUpperCase() === "ENROLL"
    ).length;

    const verifiedObservations = observations.filter(
      (o) => String(o.auditStatus || "").toUpperCase() === "VERIFIED"
    ).length;

    const severeEvents = adverseEvents.filter((e) =>
      ["SEVERE", "LIFE_THREATENING"].includes(
        String(e.severity || "").toUpperCase()
      )
    ).length;

    return {
      activeTrials,
      enrolledCount,
      verifiedObservations,
      severeEvents,
    };
  }, [trials, enrollments, observations, adverseEvents]);

  const recentActivities = [
    ...trials.map((trial) => ({
      id: `trial-${trial.id}`,
      type: "trial",
      title: `Clinical trial created: ${
        trial.title || trial.name || `#${trial.id}`
      }`,
      date: trial.createdAt || trial.date || "Recently",
    })),

    ...enrollments.map((enrollment) => ({
      id: `enrollment-${enrollment.id}`,
      type: "enrollment",
      title: `Participant enrolled in ${
        enrollment.trial?.title ||
        (enrollment.trial?.id
          ? `Trial #${enrollment.trial.id}`
          : enrollment.trialId
          ? `Trial #${enrollment.trialId}`
          : "trial")
      }`,
      date:
        enrollment.enrollmentDate ||
        enrollment.date ||
        "Recently",
    })),

    ...(!userIsParticipant
      ? observations.map((observation) => ({
          id: `observation-${observation.id}`,
          type: "observation",
          title: `Observation (${
            observation.metricType || observation.type || "Metric"
          }: ${observation.metricValue || observation.value || ""})`,
          date:
            observation.recordedAt ||
            observation.observationDate ||
            observation.date ||
            "Recently",
        }))
      : []),

    ...adverseEvents.map((event) => ({
      id: `event-${event.id}`,
      type: "adverseEvent",
      title: `Adverse event (${event.severity || "Event"}): ${
        event.description || event.eventDescription || "Reported"
      }`,
      date:
        event.reportedAt ||
        event.eventDate ||
        event.date ||
        "Recently",
    })),
  ];

  const sortedActivities = recentActivities
    .slice()
    .reverse()
    .slice(0, 6);

  return (
    <div className="page-container dashboard-page">
      {/* PERSONALIZED WELCOME & HEADER */}
      <div className="dashboard-header" data-reveal="fade-down">
        <div className="dashboard-header-text">
          <div className="page-eyebrow">
            <span className="dashboard-tag">DASHBOARD</span>
            <span className="eyebrow-divider">/</span>
            <span className="role-pill-indicator">{roleTitle}</span>
          </div>

          <h1>Welcome back, {userName}</h1>

          <p>
            Here's an overview of your clinical research activity.
          </p>
        </div>

        {/* ROLE-AWARE QUICK ACTIONS */}
        <div className="dashboard-quick-actions">
          {userIsInvestigator && (
            <>
              <button
                type="button"
                className="primary-btn"
                onClick={() => navigate("/trials/new")}
              >
                <span className="btn-icon"><PlusIcon size={14} /></span>
                New Trial Protocol
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => navigate("/observations/new")}
              >
                Record Observation
              </button>
            </>
          )}

          {userIsParticipant && (
            <>
              <button
                type="button"
                className="primary-btn"
                onClick={() => navigate("/enrollments/new")}
              >
                <span className="btn-icon"><PlusIcon size={14} /></span>
                Enroll in Trial
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => navigate("/safety/new")}
              >
                Report Adverse Event
              </button>
            </>
          )}

          {userIsAuditor && (
            <>
              <button
                type="button"
                className="primary-btn"
                onClick={() => navigate("/observations")}
              >
                Verify Observations
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => navigate("/safety")}
              >
                Safety Reports
              </button>
            </>
          )}
        </div>
      </div>

      {/* SUMMARY STAT CARDS */}
      <StatCards
        trials={trials.length}
        enrollments={enrollments.length}
        observations={observations.length}
        adverseEvents={adverseEvents.length}
        extraStats={extraStats}
        role={currentRole}
      />

      {/* ROLE-SPECIFIC INSIGHT SECTION */}
      {userIsInvestigator && (
        <div className="role-insight-panel" data-reveal="fade-up">
          <div className="role-insight-header">
            <div className="insight-title-group">
              <span className="insight-icon" aria-hidden="true">
                <TrialsIcon size={20} />
              </span>
              <div>
                <h3>Investigator Protocol Pipeline</h3>
                <p>Status breakdown across active clinical trial protocols.</p>
              </div>
            </div>
            <button
              type="button"
              className="insight-link-btn"
              onClick={() => navigate("/trials")}
            >
              View Registry <ArrowRightIcon size={14} />
            </button>
          </div>

          <div className="role-pipeline-grid">
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Planning</span>
              <strong className="pipeline-value">
                {trials.filter((t) => String(t.status || "").toUpperCase() === "PLANNING").length}
              </strong>
            </div>
            <div className="pipeline-stat-box highlight">
              <span className="pipeline-label">Enrolling</span>
              <strong className="pipeline-value">
                {trials.filter((t) => String(t.status || "").toUpperCase() === "ENROLLING").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Active</span>
              <strong className="pipeline-value">
                {trials.filter((t) => String(t.status || "").toUpperCase() === "ACTIVE").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Completed</span>
              <strong className="pipeline-value">
                {trials.filter((t) => String(t.status || "").toUpperCase() === "COMPLETED").length}
              </strong>
            </div>
          </div>
        </div>
      )}

      {userIsParticipant && (
        <div className="role-insight-panel" data-reveal="fade-up">
          <div className="role-insight-header">
            <div className="insight-title-group">
              <span className="insight-icon" aria-hidden="true">
                <EnrollmentsIcon size={20} />
              </span>
              <div>
                <h3>Participant Study Overview</h3>
                <p>Your current study enrollment status and safety compliance portal.</p>
              </div>
            </div>
            <button
              type="button"
              className="insight-link-btn"
              onClick={() => navigate("/enrollments")}
            >
              My Enrollments <ArrowRightIcon size={14} />
            </button>
          </div>

          <div className="role-pipeline-grid">
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Total Enrollments</span>
              <strong className="pipeline-value">{enrollments.length}</strong>
            </div>
            <div className="pipeline-stat-box highlight">
              <span className="pipeline-label">Active Enrolled</span>
              <strong className="pipeline-value">
                {enrollments.filter((e) => String(e.status || "").toUpperCase() === "ENROLL").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Pending Consent</span>
              <strong className="pipeline-value">
                {enrollments.filter((e) => String(e.status || "").toUpperCase() === "PENDING").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Reported Events</span>
              <strong className="pipeline-value">{adverseEvents.length}</strong>
            </div>
          </div>
        </div>
      )}

      {userIsAuditor && (
        <div className="role-insight-panel" data-reveal="fade-up">
          <div className="role-insight-header">
            <div className="insight-title-group">
              <span className="insight-icon" aria-hidden="true">
                <ObservationsIcon size={20} />
              </span>
              <div>
                <h3>Compliance & Audit Surveillance</h3>
                <p>Independent verification progress and adverse event hospitalization audit.</p>
              </div>
            </div>
            <button
              type="button"
              className="insight-link-btn"
              onClick={() => navigate("/observations")}
            >
              Audit Queue <ArrowRightIcon size={14} />
            </button>
          </div>

          <div className="role-pipeline-grid">
            <div className="pipeline-stat-box highlight">
              <span className="pipeline-label">Pending Review</span>
              <strong className="pipeline-value">
                {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "PENDING").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Verified</span>
              <strong className="pipeline-value">
                {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "VERIFIED").length}
              </strong>
            </div>
            <div className="pipeline-stat-box danger">
              <span className="pipeline-label">Flagged</span>
              <strong className="pipeline-value">
                {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "FLAGGED").length}
              </strong>
            </div>
            <div className="pipeline-stat-box">
              <span className="pipeline-label">Hospitalizations</span>
              <strong className="pipeline-value">
                {adverseEvents.filter((e) => Boolean(e.requiresHospitalization)).length}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* CHARTS AND RECENT ACTIVITY GRID */}
      <div className="dashboard-grid" data-reveal="fade-up">
        <DomainChart
          trials={trials.length}
          enrollments={enrollments.length}
          observations={observations.length}
          adverseEvents={adverseEvents.length}
          role={currentRole}
        />

        <RecentActivity
          activities={sortedActivities}
        />
      </div>
    </div>
  );
};

export default Dashboard;