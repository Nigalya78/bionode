import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchSafetyEvents,
  deleteSafetyEvent,
  clearSafetyError,
} from "../../store/slices/safetySlice";

import SearchFilterBar from "../common/SearchFilterBar";
import EmptyState from "../common/EmptyState";
import ErrorHandler from "../ErrorHandler";
import {
  isInvestigator,
  isParticipant,
  isAuditor,
} from "../../utils/rbac";

const AdverseEventList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: events,
    loading,
    error,
  } = useSelector((state) => state.safety);

  const { role, user } = useSelector((state) => state.auth || {});
  const userRole = role || user?.role || localStorage.getItem("role") || "";

  const isUserInvestigator = isInvestigator(userRole);
  const isUserParticipant = isParticipant(userRole);
  const isUserAuditor = isAuditor(userRole);

  // Investigators and Participants can report adverse events; auditors cannot
  const canReportEvent = !userRole || isUserInvestigator || isUserParticipant;

  // Only Investigators can edit or delete adverse events
  const canManageEvent = !userRole || isUserInvestigator;

  const currentUserId = user?.userId || user?.id || localStorage.getItem("userId");
  const currentUserEmail = user?.email || localStorage.getItem("email") || "";

  const [searchTerm, setSearchTerm] = useState("");
  const [severity, setSeverity] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchSafetyEvents());
  }, [dispatch]);

  // Participants should ONLY see their own reported symptoms / events
  const visibleEvents = useMemo(() => {
    if (isUserParticipant) {
      return (events || []).filter((e) => {
        const pId = e.enrollment?.participant?.id ?? e.enrollment?.participantId ?? e.patientId;
        const pEmail = e.enrollment?.participant?.email ?? "";
        const isOwn = (currentUserId && String(pId) === String(currentUserId)) ||
          (currentUserEmail && String(pEmail).toLowerCase() === String(currentUserEmail).toLowerCase());
        return isOwn;
      });
    }
    return events || [];
  }, [events, isUserParticipant, currentUserId, currentUserEmail]);

  const filteredEvents = useMemo(() => {
    return visibleEvents.filter((event) => {
      const search = searchTerm.toLowerCase();

      const participantText = `${event.enrollment?.participant?.name || ""} ${event.enrollment?.participant?.email || ""} ${event.patientName || ""} ${event.patientId || ""}`;
      const trialText = `${event.enrollment?.trial?.title || ""} ${event.enrollment?.trial?.id || ""} ${event.trialId || ""}`;
      const descText = `${event.description || event.eventDescription || ""}`;
      const severityText = `${event.severity || ""}`;

      const matchesSearch =
        !search ||
        String(event.id || "").toLowerCase().includes(search) ||
        participantText.toLowerCase().includes(search) ||
        trialText.toLowerCase().includes(search) ||
        descText.toLowerCase().includes(search) ||
        severityText.toLowerCase().includes(search);

      const matchesSeverity =
        !severity ||
        String(event.severity || "").toUpperCase() === severity;

      return matchesSearch && matchesSeverity;
    });
  }, [visibleEvents, searchTerm, severity]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this adverse event?"
    );

    if (!confirmed) {
      return;
    }

    const result = await dispatch(deleteSafetyEvent(id));

    if (deleteSafetyEvent.fulfilled.match(result)) {
      setSuccessMessage(
        "Adverse event deleted successfully."
      );
    }
  };

  const getSeverityBadgeClass = (sev = "") => {
    const s = String(sev).toUpperCase();
    if (s === "LIFE_THREATENING") return "status-life-threatening";
    if (s === "SEVERE") return "status-severe";
    if (s === "MODERATE") return "status-moderate";
    return "status-mild";
  };

  return (
    <div className="page-container">
      <div className="page-header" data-reveal="fade-down">
        <div>
          <div className="page-eyebrow">
            {isUserParticipant
              ? "HEALTH & SAFETY REPORTING"
              : isUserAuditor
              ? "SAFETY SURVEILLANCE AUDIT"
              : "PHARMACOVIGILANCE & SAFETY"}
          </div>
          <h1>
            {isUserParticipant
              ? "Adverse Events & Symptoms"
              : isUserAuditor
              ? "Adverse Events Surveillance"
              : "Adverse Events"}
          </h1>

          <p>
            {isUserParticipant
              ? "Report any health changes or symptoms experienced during your clinical trial."
              : isUserAuditor
              ? "Audit reported adverse incidents, hospitalization cases, and severity distributions."
              : "Monitor and manage adverse events reported during clinical trials."}
          </p>
        </div>

        {canReportEvent && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              navigate("/safety/new");
            }}
          >
            <span className="add-icon">+</span>
            {isUserParticipant ? "Report Symptom / Event" : "Report Event"}
          </button>
        )}
      </div>

      {/* Safety Surveillance Summary Strip */}
      <div className="safety-surveillance-strip stagger-children" data-reveal="fade-up">
        <div className="safety-stat-card">
          <span className="safety-stat-label">Total Events</span>
          <strong className="safety-stat-num">{visibleEvents.length}</strong>
        </div>

        <div className="safety-stat-card mild">
          <span className="safety-stat-label">Mild</span>
          <strong className="safety-stat-num">
            {visibleEvents.filter((e) => String(e.severity || "").toUpperCase() === "MILD").length}
          </strong>
        </div>

        <div className="safety-stat-card moderate">
          <span className="safety-stat-label">Moderate</span>
          <strong className="safety-stat-num">
            {visibleEvents.filter((e) => String(e.severity || "").toUpperCase() === "MODERATE").length}
          </strong>
        </div>

        <div className="safety-stat-card severe">
          <span className="safety-stat-label">Severe / Critical</span>
          <strong className="safety-stat-num">
            {visibleEvents.filter((e) => ["SEVERE", "LIFE_THREATENING"].includes(String(e.severity || "").toUpperCase())).length}
          </strong>
        </div>

        <div className="safety-stat-card hospitalized">
          <span className="safety-stat-label">Inpatient Hospitalized</span>
          <strong className="safety-stat-num">
            {visibleEvents.filter((e) => Boolean(e.requiresHospitalization)).length}
          </strong>
        </div>
      </div>

      {error && (
        <ErrorHandler
          error={error}
          onClear={() => dispatch(clearSafetyError())}
        />
      )}

      {successMessage && (
        <ErrorHandler
          success={successMessage}
          onClear={() => setSuccessMessage("")}
        />
      )}

      <SearchFilterBar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterValue={severity}
        onFilterChange={setSeverity}
        filterLabel="Severity"
        placeholder="Search adverse events..."
        filterOptions={[
          {
            value: "MILD",
            label: "Mild",
          },
          {
            value: "MODERATE",
            label: "Moderate",
          },
          {
            value: "SEVERE",
            label: "Severe",
          },
          {
            value: "LIFE_THREATENING",
            label: "Life Threatening",
          },
        ]}
      />

      {loading ? (
        <div className="loading-text">
          Loading adverse events...
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          title="No Adverse Events Found"
          message={
            searchTerm || severity
              ? "No adverse events match your search or filter."
              : "There are currently no adverse events."
          }
        />
      ) : (
        <div className="table-container" data-reveal="fade-up">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Participant</th>
                <th>Trial</th>
                <th>Description</th>
                <th>Severity</th>
                <th>Hospitalization</th>
                <th>Reported Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => {
                const isLifeThreatening = String(event.severity || "").toUpperCase() === "LIFE_THREATENING";

                return (
                  <tr
                    key={event.id}
                    className={isLifeThreatening ? "row-life-threatening" : ""}
                  >
                    <td>
                      <span className="trial-id">#{event.id}</span>
                    </td>

                    <td>
                      <div className="participant-info-cell">
                        <strong>
                          {event.enrollment?.participant?.name ||
                            event.enrollment?.participant?.email ||
                            (event.enrollment?.participant?.id
                              ? `Participant #${event.enrollment.participant.id}`
                              : event.patientName || event.patientId || "N/A")}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <span className="trial-title-cell">
                        {event.enrollment?.trial?.title ||
                          (event.enrollment?.trial?.id
                            ? `Trial #${event.enrollment.trial.id}`
                            : event.trialId || "N/A")}
                      </span>
                    </td>

                    <td style={{ maxWidth: "320px" }}>
                      <span className="event-description-text">
                        {event.description ||
                          event.eventDescription ||
                          "N/A"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${getSeverityBadgeClass(event.severity)}`}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        {event.severity || "N/A"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          event.requiresHospitalization
                            ? "status-severe"
                            : "status-mild"
                        }`}
                      >
                        {event.requiresHospitalization ? "Yes" : "No"}
                      </span>
                    </td>

                    <td>
                      <span className="date-cell">
                        {event.reportedAt
                          ? new Date(event.reportedAt).toLocaleDateString()
                          : event.eventDate || event.date || "N/A"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        {canManageEvent && (
                          <>
                            <button
                              type="button"
                              className="edit-btn"
                              onClick={() => {
                                navigate(`/safety/edit/${event.id}`);
                              }}
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              className="delete-btn"
                              onClick={() =>
                                handleDelete(event.id)
                              }
                            >
                              Delete
                            </button>
                          </>
                        )}

                        {isUserParticipant && (
                          <span
                            className="status-badge"
                            style={{ fontSize: "11px", opacity: 0.8 }}
                          >
                            Logged
                          </span>
                        )}

                        {isUserAuditor && (
                          <span
                            className="status-badge status-verified"
                            style={{ fontSize: "11px" }}
                          >
                            Surveillance
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdverseEventList;