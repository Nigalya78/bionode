import React from "react";
import { isParticipant, isAuditor } from "../../utils/rbac";

const StatCards = ({
  trials = 0,
  enrollments = 0,
  observations = 0,
  adverseEvents = 0,
  extraStats = {},
  role = "",
}) => {
  const userIsParticipant = isParticipant(role);
  const userIsAuditor = isAuditor(role);

  let cards = [];

  if (userIsParticipant) {
    cards = [
      {
        title: "Available Trials",
        value: trials,
        description: "Clinical studies in repository",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        ),
        trend: extraStats.activeTrials !== undefined ? `${extraStats.activeTrials} Recruiting` : null,
        accent: "green",
      },
      {
        title: "My Enrollments",
        value: enrollments,
        description: "Your enrolled study protocols",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
        trend: extraStats.enrolledCount !== undefined ? `${extraStats.enrolledCount} Active` : null,
        accent: "cyan",
      },
      {
        title: "Reported Symptoms",
        value: adverseEvents,
        description: "Self-reported health logs",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
        trend: "Safety Log",
        accent: "amber",
      },
      {
        title: "Study Participation",
        value: enrollments > 0 ? "Active" : "Ready",
        description: "Trial participant status",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        ),
        trend: "Verified",
        accent: "emerald",
      },
    ];
  } else if (userIsAuditor) {
    cards = [
      {
        title: "Audited Trials",
        value: trials,
        description: "Protocols under compliance audit",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        ),
        trend: extraStats.activeTrials !== undefined ? `${extraStats.activeTrials} Active` : null,
        accent: "green",
      },
      {
        title: "Enrollment Cohorts",
        value: enrollments,
        description: "Informed consent audit logs",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
        trend: extraStats.enrolledCount !== undefined ? `${extraStats.enrolledCount} Consented` : null,
        accent: "cyan",
      },
      {
        title: "Observations Audit",
        value: observations,
        description: "GCP telemetry records",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        ),
        trend: extraStats.verifiedObservations !== undefined ? `${extraStats.verifiedObservations} Verified` : null,
        accent: "emerald",
      },
      {
        title: "Safety Surveillance",
        value: adverseEvents,
        description: "Incident logs under review",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
        trend: extraStats.severeEvents !== undefined ? `${extraStats.severeEvents} Severe` : null,
        accent: "amber",
      },
    ];
  } else {
    cards = [
      {
        title: "Clinical Trials",
        value: trials,
        description: "Total study protocols",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
        ),
        trend: extraStats.activeTrials !== undefined ? `${extraStats.activeTrials} Active` : null,
        accent: "green",
      },
      {
        title: "Enrollments",
        value: enrollments,
        description: "Total cohort participants",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        ),
        trend: extraStats.enrolledCount !== undefined ? `${extraStats.enrolledCount} Enrolled` : null,
        accent: "cyan",
      },
      {
        title: "Observations",
        value: observations,
        description: "Clinical telemetry & metrics",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        ),
        trend: extraStats.verifiedObservations !== undefined ? `${extraStats.verifiedObservations} Verified` : null,
        accent: "emerald",
      },
      {
        title: "Adverse Events",
        value: adverseEvents,
        description: "Reported adverse reactions",
        icon: (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        ),
        trend: extraStats.severeEvents !== undefined ? `${extraStats.severeEvents} Severe` : null,
        accent: "amber",
      },
    ];
  }

  return (
    <div className="stat-cards stagger-children">
      {cards.map((card, index) => (
        <div
          className={`stat-card accent-${card.accent}`}
          key={card.title}
          data-reveal="fade-up"
          style={{ "--reveal-delay": `${index * 90 + 50}ms` }}
        >
          <div className="stat-card-topbar">
            <div className="stat-card-title">
              {card.title}
            </div>
            <div className="stat-card-icon" aria-hidden="true">
              {card.icon}
            </div>
          </div>

          <div className="stat-card-value">
            {card.value}
          </div>

          <div className="stat-card-bottom">
            <div className="stat-card-description">
              {card.description}
            </div>
            {card.trend && (
              <span className="stat-card-trend-badge">
                {card.trend}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatCards;