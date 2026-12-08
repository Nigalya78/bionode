import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchObservations,
  deleteObservation,
  verifyObservation,
  flagObservation,
  clearObservationError,
} from "../../store/slices/observationSlice";

import SearchFilterBar from "../common/SearchFilterBar";
import EmptyState from "../common/EmptyState";
import ErrorHandler from "../ErrorHandler";
import {
  StethoscopeIcon,
  HeartPulseIcon,
  DropletIcon,
  ThermometerIcon,
  PillIcon,
  ScaleIcon,
  ActivityWaveIcon,
  TrialsIcon,
} from "../common/Icons";
import {
  isInvestigator,
  isParticipant,
  isAuditor,
} from "../../utils/rbac";

const ClinicalObservationList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: observations,
    loading,
    error,
  } = useSelector((state) => state.observations);

  const { role, user } = useSelector((state) => state.auth || {});
  const userRole = role || user?.role || localStorage.getItem("role") || "";

  const isUserInvestigator = isInvestigator(userRole);
  const isUserParticipant = isParticipant(userRole);
  const isUserAuditor = isAuditor(userRole);

  // Only Clinical Investigators can record, edit, or delete observations
  const canManageObservations = !userRole || isUserInvestigator;

  // Auditors and Investigators can audit (verify/flag) observations
  const canAuditObservations = !userRole || isUserInvestigator || isUserAuditor;

  const [searchTerm, setSearchTerm] = useState("");
  const [auditStatus, setAuditStatus] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchObservations());
  }, [dispatch]);

  const filteredObservations = useMemo(() => {
    return observations.filter((observation) => {
      const search = searchTerm.toLowerCase();

      const participantText = `${observation.enrollment?.participant?.name || ""} ${observation.enrollment?.participant?.email || ""} ${observation.patientName || ""} ${observation.patientId || ""}`;
      const trialText = `${observation.enrollment?.trial?.title || ""} ${observation.enrollment?.trial?.id || ""} ${observation.trialId || ""}`;
      const typeText = `${observation.metricType || observation.type || ""}`;
      const valueText = `${observation.metricValue ?? observation.value ?? ""}`;
      const statusText = `${observation.auditStatus || "PENDING"}`;

      const matchesSearch =
        !search ||
        String(observation.id || "").toLowerCase().includes(search) ||
        participantText.toLowerCase().includes(search) ||
        trialText.toLowerCase().includes(search) ||
        typeText.toLowerCase().includes(search) ||
        valueText.toLowerCase().includes(search) ||
        statusText.toLowerCase().includes(search);

      const matchesStatus =
        !auditStatus ||
        String(observation.auditStatus || "PENDING").toUpperCase() === auditStatus;

      return matchesSearch && matchesStatus;
    });
  }, [observations, searchTerm, auditStatus]);

  const handleVerify = async (id) => {
    const result = await dispatch(verifyObservation(id));
    if (verifyObservation.fulfilled.match(result)) {
      setSuccessMessage("Observation marked as verified.");
    }
  };

  const handleFlag = async (id) => {
    const result = await dispatch(flagObservation(id));
    if (flagObservation.fulfilled.match(result)) {
      setSuccessMessage("Observation flagged for compliance review.");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this clinical observation?"
    );

    if (!confirmed) {
      return;
    }

    const result = await dispatch(deleteObservation(id));

    if (deleteObservation.fulfilled.match(result)) {
      setSuccessMessage("Clinical observation deleted successfully.");
    }
  };

  const renderMetricIcon = (type = "") => {
    const normalized = String(type).toUpperCase();
    if (normalized.includes("PRESSURE")) return <StethoscopeIcon size={14} />;
    if (normalized.includes("HEART") || normalized.includes("PULSE")) return <HeartPulseIcon size={14} />;
    if (normalized.includes("GLUCOSE") || normalized.includes("SUGAR")) return <DropletIcon size={14} />;
    if (normalized.includes("TEMP")) return <ThermometerIcon size={14} />;
    if (normalized.includes("DOSAGE") || normalized.includes("DOSE")) return <PillIcon size={14} />;
    if (normalized.includes("RESPIRATORY") || normalized.includes("BREATH")) return <ActivityWaveIcon size={14} />;
    if (normalized.includes("WEIGHT")) return <ScaleIcon size={14} />;
    return <TrialsIcon size={14} />;
  };

  if (isUserParticipant) {
    return (
      <div className="page-container">
        <div
          className="empty-state-card"
          data-reveal="fade-up"
          style={{ padding: "60px 20px", textAlign: "center" }}
        >
          <div className="empty-icon" style={{ margin: "0 auto 16px" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <h2 style={{ fontSize: "22px", marginBottom: "10px" }}>Access Restricted</h2>
          <p style={{ color: "var(--secondary-text)", maxWidth: "480px", margin: "0 auto 24px" }}>
            Clinical observation telemetry and metric verifications are reserved for Clinical Investigators and Compliance Auditors.
          </p>
          <button
            type="button"
            className="primary-btn"
            onClick={() => navigate("/dashboard")}
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header" data-reveal="fade-down">
        <div>
          <div className="page-eyebrow">
            {isUserAuditor ? "REGULATORY DATA INTEGRITY" : "CLINICAL TELEMETRY"}
          </div>
          <h1>
            {isUserAuditor ? "Clinical Observations Audit" : "Clinical Observations"}
          </h1>
          <p>
            {isUserAuditor
              ? "Review, verify GCP compliance, or flag telemetry and metric records."
              : "Manage and record clinical observations recorded during trials."}
          </p>
        </div>

        {canManageObservations && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              navigate("/observations/new");
            }}
          >
            <span className="add-icon">+</span>
            Add Observation
          </button>
        )}
      </div>

      {/* Observation Metric Quick Strip */}
      <div className="telemetry-stats-strip stagger-children" data-reveal="fade-up">
        <div className="telemetry-box">
          <span className="telemetry-label">Total Records</span>
          <strong className="telemetry-value">{observations.length}</strong>
        </div>
        <div className="telemetry-box verified">
          <span className="telemetry-label">Verified (GCP)</span>
          <strong className="telemetry-value">
            {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "VERIFIED").length}
          </strong>
        </div>
        <div className="telemetry-box pending">
          <span className="telemetry-label">Pending Audit</span>
          <strong className="telemetry-value">
            {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "PENDING").length}
          </strong>
        </div>
        <div className="telemetry-box flagged">
          <span className="telemetry-label">Flagged</span>
          <strong className="telemetry-value">
            {observations.filter((o) => String(o.auditStatus || "").toUpperCase() === "FLAGGED").length}
          </strong>
        </div>
      </div>

      {error && (
        <ErrorHandler
          error={error}
          onClear={() => dispatch(clearObservationError())}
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
        filterValue={auditStatus}
        onFilterChange={setAuditStatus}
        filterLabel="Audit Status"
        placeholder="Search observations..."
        filterOptions={[
          {
            value: "PENDING",
            label: "Pending",
          },
          {
            value: "VERIFIED",
            label: "Verified",
          },
          {
            value: "FLAGGED",
            label: "Flagged",
          },
        ]}
      />

      {loading ? (
        <div className="loading-text">
          Loading clinical observations...
        </div>
      ) : filteredObservations.length === 0 ? (
        <EmptyState
          title="No Clinical Observations Found"
          message={
            searchTerm || auditStatus
              ? "No observations match your search or filter."
              : "There are currently no clinical observations."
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
                <th>Metric Type</th>
                <th>Value</th>
                <th>Audit Status</th>
                <th>Recorded Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredObservations.map((observation) => {
                const status = String(observation.auditStatus || "PENDING").toUpperCase();
                const metricType = observation.metricType || observation.type || "N/A";
                const metricIcon = renderMetricIcon(metricType);

                return (
                  <tr key={observation.id}>
                    <td>
                      <span className="trial-id">#{observation.id}</span>
                    </td>

                    <td>
                      <div className="participant-info-cell">
                        <strong>
                          {observation.enrollment?.participant?.name ||
                            observation.enrollment?.participant?.email ||
                            (observation.enrollment?.participant?.id
                              ? `Participant #${observation.enrollment.participant.id}`
                              : observation.patientName || observation.patientId || "N/A")}
                        </strong>
                      </div>
                    </td>

                    <td>
                      <span className="trial-title-cell">
                        {observation.enrollment?.trial?.title ||
                          (observation.enrollment?.trial?.id
                            ? `Trial #${observation.enrollment.trial.id}`
                            : observation.trialId || "N/A")}
                      </span>
                    </td>

                    <td>
                      <span className="metric-badge">
                        <span className="metric-icon" aria-hidden="true">{metricIcon}</span>
                        {metricType}
                      </span>
                    </td>

                    <td>
                      <strong className="metric-value-text">
                        {observation.metricValue ?? observation.value ?? observation.result ?? "N/A"}
                      </strong>
                    </td>

                    <td>
                      <span
                        className={`status-badge status-${status.toLowerCase()}`}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        {status}
                      </span>
                    </td>

                    <td>
                      <span className="date-cell">
                        {observation.recordedAt
                          ? new Date(observation.recordedAt).toLocaleString()
                          : observation.observationDate || observation.date || "N/A"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        {canAuditObservations && status !== "VERIFIED" && (
                          <button
                            type="button"
                            className="primary-btn"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleVerify(observation.id)}
                          >
                            Verify
                          </button>
                        )}

                        {canAuditObservations && status !== "FLAGGED" && (
                          <button
                            type="button"
                            className="delete-btn"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleFlag(observation.id)}
                          >
                            Flag
                          </button>
                        )}

                        {canManageObservations && (
                          <button
                            type="button"
                            className="edit-btn"
                            onClick={() => {
                              navigate(`/observations/edit/${observation.id}`);
                            }}
                          >
                            Edit
                          </button>
                        )}

                        {canManageObservations && (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              handleDelete(observation.id)
                            }
                          >
                            Delete
                          </button>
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

export default ClinicalObservationList;