import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  createEnrollment,
  fetchEnrollments,
  clearEnrollmentError,
} from "../../store/slices/enrollmentSlice";

import { fetchTrials } from "../../store/slices/trialSlice";
import ErrorHandler from "../ErrorHandler";
import { AlertInfoIcon, EnrollmentsIcon, AlertWarningIcon, CheckIcon } from "../common/Icons";

const TrialEnrollmentForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlTrialId = searchParams.get("trialId") || "";

  const {
    loading,
    error,
  } = useSelector(
    (state) => state.enrollments
  );

  const { items: trials = [] } = useSelector((state) => state.trials);
  const { user } = useSelector((state) => state.auth || {});

  const storedUserId = localStorage.getItem("userId");
  const defaultParticipantId =
    user?.userId ||
    user?.id ||
    (storedUserId ? Number(storedUserId) : "");

  const [formData, setFormData] = useState({
    trialId: urlTrialId,
    participantId: defaultParticipantId,
  });

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchTrials());
    dispatch(fetchEnrollments());
  }, [dispatch]);

  useEffect(() => {
    if (!formData.participantId && defaultParticipantId) {
      setFormData((prev) => ({
        ...prev,
        participantId: defaultParticipantId,
      }));
    }
  }, [defaultParticipantId, formData.participantId]);

  useEffect(() => {
    if (urlTrialId) {
      setFormData((prev) => ({
        ...prev,
        trialId: urlTrialId,
      }));
    }
  }, [urlTrialId]);

  // Filter ONLY trials that are currently ENROLLING and have capacity left
  // Trials in PLANNING, ACTIVE, COMPLETED, or SUSPENDED must NOT be listed
  const enrollingTrials = useMemo(() => {
    return trials.filter((trial) => {
      const isEnrolling = String(trial.status || "").toUpperCase() === "ENROLLING";
      const capacity = Number(trial.maxParticipants ?? trial.capacity ?? 0);
      const enrolled = Number(trial.currentParticipants ?? trial.currentEnrollment ?? trial.enrolledCount ?? 0);
      const hasCapacity = capacity === 0 || enrolled < capacity;
      return isEnrolling && hasCapacity;
    });
  }, [trials]);

  // Inspect selected trial if specified
  const selectedTrial = useMemo(() => {
    return trials.find((t) => String(t.id) === String(formData.trialId));
  }, [trials, formData.trialId]);

  const isSelectedTrialPlanning = selectedTrial && String(selectedTrial.status || "").toUpperCase() === "PLANNING";
  const isSelectedTrialNotEnrolling = selectedTrial && String(selectedTrial.status || "").toUpperCase() !== "ENROLLING";
  const isSelectedTrialFull = selectedTrial &&
    Number(selectedTrial.maxParticipants ?? selectedTrial.capacity ?? 0) > 0 &&
    Number(selectedTrial.currentParticipants ?? selectedTrial.currentEnrollment ?? selectedTrial.enrolledCount ?? 0) >=
    Number(selectedTrial.maxParticipants ?? selectedTrial.capacity ?? 0);

  const activeParticipantId = formData.participantId || defaultParticipantId;

  const isSubmitDisabled = loading ||
    !formData.trialId ||
    !activeParticipantId ||
    (selectedTrial && (isSelectedTrialNotEnrolling || isSelectedTrialFull));

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      dispatch(clearEnrollmentError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.trialId || !activeParticipantId) {
      return;
    }

    if (selectedTrial && String(selectedTrial.status || "").toUpperCase() !== "ENROLLING") {
      return;
    }

    const data = {
      trialId: Number(formData.trialId),
      participantId: Number(activeParticipantId),
    };

    const result = await dispatch(
      createEnrollment(data)
    );

    if (
      createEnrollment.fulfilled.match(result)
    ) {
      // Re-fetch trials and enrollments immediately so the trial list reflects the new count
      await dispatch(fetchTrials());
      await dispatch(fetchEnrollments());

      const trialTitle = selectedTrial?.title || `Trial #${formData.trialId}`;
      setSuccessMessage(
        `Successfully enrolled in ${trialTitle}! The participant count has been updated on the Clinical Trials registry.`
      );

      setTimeout(() => {
        navigate("/trials");
      }, 1200);
    }
  };

  return (
    <div className="page-container form-page-container">
      <div className="form-page-header" data-reveal="fade-down">
        <div className="page-eyebrow">
          <span>PARTICIPANT ENROLLMENT</span>
          <span className="eyebrow-divider">/</span>
          <span>STUDY ALLOCATION</span>
        </div>
        <h1>Create Trial Enrollment</h1>
        <p>Enroll a verified participant in an actively recruiting clinical trial.</p>
      </div>

      {error && (
        <ErrorHandler
          error={error}
          onClear={() =>
            dispatch(clearEnrollmentError())
          }
        />
      )}

      {successMessage && (
        <ErrorHandler
          success={successMessage}
          onClear={() =>
            setSuccessMessage("")
          }
        />
      )}

      {user && user.role && user.role !== "TRIAL_PARTICIPANT" && (
        <div className="role-notice-banner">
          <span className="notice-icon" aria-hidden="true">
            <AlertInfoIcon size={16} />
          </span>
          <div>
            <strong>Role Notice:</strong> Clinical trial enrollments must be submitted by participants with the <code>TRIAL_PARTICIPANT</code> role (e.g. <code>bob@bionode.com</code>). You are currently logged in as <strong>{user.role}</strong>.
          </div>
        </div>
      )}

      <form
        className="clinical-trial-form"
        data-reveal="fade-up"
        onSubmit={handleSubmit}
      >
        <div className="form-section-banner">
          <span className="banner-icon" aria-hidden="true">
            <EnrollmentsIcon size={18} />
          </span>
          <div>
            <h4>Enrollment Allocation</h4>
            <p>Select an actively recruiting study and confirm the participant subject identifier.</p>
          </div>
        </div>

        {/* Advisory box when no trials are enrolling */}
        {enrollingTrials.length === 0 && (
          <div
            className="enrolling-empty-notice"
            style={{
              padding: "16px 20px",
              background: "rgba(245, 158, 11, 0.08)",
              border: "1px solid rgba(245, 158, 11, 0.25)",
              borderRadius: "10px",
              marginBottom: "20px",
              display: "flex",
              gap: "14px",
              alignItems: "flex-start",
            }}
          >
            <span style={{ color: "#F59E0B", flexShrink: 0, marginTop: "2px" }} aria-hidden="true">
              <AlertWarningIcon size={20} />
            </span>
            <div>
              <strong style={{ color: "#FBBF24", display: "block", marginBottom: "4px", fontSize: "14px" }}>
                No Clinical Trials Currently Accepting Enrollments
              </strong>
              <p style={{ margin: "0 0 10px 0", fontSize: "13px", color: "var(--color-text-secondary, #94A3B8)", lineHeight: "1.5" }}>
                All registered clinical trials are currently in <strong>PLANNING</strong>, <strong>ACTIVE</strong>, or <strong>COMPLETED</strong> stages. Trials in <em>PLANNING</em> stage do not accept participant enrollments until a Clinical Investigator updates their status to <strong>ENROLLING</strong>.
              </p>
              <button
                type="button"
                className="secondary-btn"
                style={{ padding: "6px 14px", fontSize: "12px" }}
                onClick={() => navigate("/trials")}
              >
                Browse Clinical Trials Registry &rarr;
              </button>
            </div>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="trialId">
            Recruiting Clinical Trial <span style={{ color: "#EF4444" }}>*</span>
          </label>

          {enrollingTrials.length > 0 ? (
            <select
              id="trialId"
              name="trialId"
              value={formData.trialId}
              onChange={handleChange}
              required
            >
              <option value="">
                -- Select an Enrolling Clinical Trial ({enrollingTrials.length} Recruiting) --
              </option>
              {enrollingTrials.map((trial) => {
                const capacity = Number(trial.maxParticipants ?? trial.capacity ?? 0);
                const enrolled = Number(trial.currentParticipants ?? trial.currentEnrollment ?? trial.enrolledCount ?? 0);
                const capacityLabel = capacity > 0 ? `${capacity - enrolled} slots available (${enrolled}/${capacity})` : `${enrolled} enrolled`;
                const phaseLabel = trial.phase ? String(trial.phase).replace(/_/g, " ") : "N/A";
                return (
                  <option key={trial.id} value={trial.id}>
                    #{trial.id} - {trial.title} [{phaseLabel}] • {capacityLabel}
                  </option>
                );
              })}
            </select>
          ) : (
            <select id="trialId" disabled>
              <option>No clinical trials are currently accepting enrollments</option>
            </select>
          )}

          {/* Warning banner if selected trial is in PLANNING status */}
          {isSelectedTrialPlanning && (
            <div
              className="trial-status-warning"
              style={{
                marginTop: "10px",
                padding: "12px 16px",
                borderRadius: "8px",
                background: "rgba(239, 68, 68, 0.1)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                color: "#FCA5A5",
                fontSize: "13px",
                lineHeight: "1.5",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", color: "#EF4444", fontWeight: 600 }}>
                <AlertWarningIcon size={16} />
                Trial in Planning Stage — Not Accepting Enrollments
              </div>
              Trial #{selectedTrial.id} (<em>{selectedTrial.title}</em>) is currently in <strong>PLANNING</strong> status. Only trials with status <code>ENROLLING</code> can accept participant enrollments. An investigator can set the status to <code>ENROLLING</code> from the Clinical Trials registry.
            </div>
          )}

          {/* Warning banner if selected trial is non-enrolling (Active, Completed, Suspended) */}
          {selectedTrial && !isSelectedTrialPlanning && isSelectedTrialNotEnrolling && (
            <div
              className="trial-status-warning"
              style={{
                marginTop: "10px",
                padding: "12px 16px",
                borderRadius: "8px",
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                color: "#FCD34D",
                fontSize: "13px",
                lineHeight: "1.5",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", color: "#F59E0B", fontWeight: 600 }}>
                <AlertWarningIcon size={16} />
                Trial Not Accepting Enrollments
              </div>
              Trial #{selectedTrial.id} is currently in <strong>{selectedTrial.status}</strong> status. Only trials in <code>ENROLLING</code> status are eligible for participant registration.
            </div>
          )}

          {/* Warning banner if selected trial has reached capacity */}
          {isSelectedTrialFull && (
            <div
              className="trial-status-warning"
              style={{
                marginTop: "10px",
                padding: "12px 16px",
                borderRadius: "8px",
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.3)",
                color: "#FCD34D",
                fontSize: "13px",
              }}
            >
              <strong>Capacity Reached:</strong> Trial #{selectedTrial.id} has already reached its maximum capacity of {selectedTrial.maxParticipants} participants.
            </div>
          )}
        </div>

        {/* Participant Identity is AUTO-DETECTED - never ask for ID */}
        <div className="form-group">
          <label>Participant Identity (Auto-Detected)</label>
          <div className="identity-auto-card">
            <div className="auto-card-icon" aria-hidden="true">
              <CheckIcon size={18} />
            </div>
            <div className="auto-card-details">
              <span className="auto-card-label">Enrolling Subject</span>
              <span className="auto-card-name">
                {user?.name || user?.username || "Verified Participant"}
              </span>
              <span className="auto-card-sub">
                {user?.email || "Participant Account"} • Subject #{defaultParticipantId || "N/A"}
              </span>
            </div>
            <span className="auto-badge">Auto-Detected</span>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() =>
              navigate("/trials")
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={isSubmitDisabled}
          >
            {loading
              ? "Enrolling Participant..."
              : "Confirm Trial Enrollment"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TrialEnrollmentForm;