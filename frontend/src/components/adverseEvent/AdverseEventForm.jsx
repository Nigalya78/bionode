import React, { useEffect, useState, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  createSafetyEvent,
  updateSafetyEvent,
  fetchSafetyEvents,
  clearSafetyError,
} from "../../store/slices/safetySlice";

import { fetchEnrollments } from "../../store/slices/enrollmentSlice";
import ErrorHandler from "../ErrorHandler";
import { SafetyIcon, CheckIcon, AlertWarningIcon } from "../common/Icons";
import { isParticipant } from "../../utils/rbac";

const AdverseEventForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const {
    items: events,
    loading,
    error,
  } = useSelector((state) => state.safety);

  const { items: enrollments = [] } = useSelector((state) => state.enrollments);
  const { user, role } = useSelector((state) => state.auth || {});

  const currentUserId = user?.userId || user?.id || localStorage.getItem("userId");
  const currentUserEmail = user?.email || localStorage.getItem("email") || "";
  const isUserParticipant = isParticipant(role || user?.role || localStorage.getItem("role"));

  // Participants should ONLY see their own enrollments
  const eligibleEnrollments = useMemo(() => {
    if (isUserParticipant) {
      return enrollments.filter((e) => {
        const pId = e.participant?.id ?? e.participantId ?? e.participant?.userId;
        const pEmail = e.participant?.email ?? "";
        const isOwn = (currentUserId && String(pId) === String(currentUserId)) ||
          (currentUserEmail && String(pEmail).toLowerCase() === String(currentUserEmail).toLowerCase());
        const status = String(e.status || "").toUpperCase();
        return isOwn && status !== "DECLINED" && status !== "WITHDRAWN";
      });
    }
    return enrollments;
  }, [enrollments, isUserParticipant, currentUserId, currentUserEmail]);

  const [formData, setFormData] = useState({
    enrollmentId: "",
    severity: "MILD",
    description: "",
    requiresHospitalization: false,
  });

  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchEnrollments());
  }, [dispatch]);

  // If participant only has 1 enrollment, auto-select it
  useEffect(() => {
    if (isUserParticipant && eligibleEnrollments.length === 1 && !formData.enrollmentId) {
      setFormData((prev) => ({
        ...prev,
        enrollmentId: eligibleEnrollments[0].id,
      }));
    }
  }, [isUserParticipant, eligibleEnrollments, formData.enrollmentId]);

  useEffect(() => {
    if (isEditMode && events.length === 0) {
      dispatch(fetchSafetyEvents());
    }
  }, [dispatch, isEditMode, events.length]);

  useEffect(() => {
    if (isEditMode) {
      const event = events.find(
        (item) => String(item.id) === String(id)
      );

      if (event) {
        setFormData({
          enrollmentId:
            event.enrollment?.id ||
            event.enrollmentId ||
            "",
          severity: event.severity || "MILD",
          description:
            event.description ||
            event.eventDescription ||
            "",
          requiresHospitalization: Boolean(event.requiresHospitalization),
        });
      }
    }
  }, [id, isEditMode, events]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error) {
      dispatch(clearSafetyError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = {
      enrollmentId: Number(formData.enrollmentId),
      severity: formData.severity,
      description: formData.description,
      requiresHospitalization: Boolean(formData.requiresHospitalization),
    };

    let result;

    if (isEditMode) {
      result = await dispatch(
        updateSafetyEvent({
          id: Number(id),
          data,
        })
      );
    } else {
      result = await dispatch(createSafetyEvent(data));
    }

    if (
      createSafetyEvent.fulfilled.match(result) ||
      updateSafetyEvent.fulfilled.match(result)
    ) {
      setSuccessMessage(
        isEditMode
          ? "Adverse event updated successfully."
          : "Adverse event reported successfully."
      );

      setTimeout(() => {
        navigate("/safety");
      }, 1000);
    }
  };

  return (
    <div className="page-container form-page-container">
      <div className="form-page-header" data-reveal="fade-down">
        <div className="page-eyebrow">
          <span>SAFETY SURVEILLANCE</span>
          <span className="eyebrow-divider">/</span>
          <span>{isEditMode ? `EVENT #${id}` : "PHARMACOVIGILANCE REPORT"}</span>
        </div>

        <h1>
          {isEditMode
            ? "Edit Adverse Event"
            : "Report Adverse Event"}
        </h1>

        <p>
          {isEditMode
            ? "Update the adverse event details."
            : "Record an adverse event associated with an enrolled clinical trial participant."}
        </p>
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

      <form className="clinical-trial-form" data-reveal="fade-up" onSubmit={handleSubmit}>
        <div className="form-section-banner warning-banner">
          <span className="banner-icon" aria-hidden="true"><SafetyIcon size={18} /></span>
          <div>
            <h4>Pharmacovigilance Incident Details</h4>
            <p>Document symptoms, clinical severity grading, and inpatient hospitalization criteria.</p>
          </div>
        </div>

        {/* Reporting Identity is AUTO-DETECTED */}
        <div className="form-group">
          <label>Reporter Identity (Auto-Detected)</label>
          <div className="identity-auto-card">
            <div className="auto-card-icon" aria-hidden="true">
              <CheckIcon size={18} />
            </div>
            <div className="auto-card-details">
              <span className="auto-card-label">
                {isUserParticipant ? "Enrolled Participant" : "Clinical Investigator"}
              </span>
              <span className="auto-card-name">
                {user?.name || user?.username || "Verified Reporter"}
              </span>
              <span className="auto-card-sub">
                {user?.email || "Verified Account"} • {isUserParticipant ? `Participant #${currentUserId || "N/A"}` : `Investigator #${currentUserId || "1"}`}
              </span>
            </div>
            <span className="auto-badge">Auto-Detected</span>
          </div>
        </div>

        {/* Empty notice if participant has no active enrollments */}
        {isUserParticipant && eligibleEnrollments.length === 0 && (
          <div
            className="enrolling-empty-notice"
            style={{
              padding: "14px 18px",
              background: "rgba(245, 158, 11, 0.08)",
              border: "1px solid rgba(245, 158, 11, 0.25)",
              borderRadius: "8px",
              marginBottom: "16px",
              display: "flex",
              gap: "12px",
              alignItems: "flex-start",
            }}
          >
            <AlertWarningIcon size={18} style={{ color: "#F59E0B", flexShrink: 0, marginTop: "2px" }} />
            <div>
              <strong style={{ color: "#FBBF24", display: "block", marginBottom: "4px", fontSize: "13px" }}>
                No Active Study Enrollments Found
              </strong>
              <p style={{ margin: "0 0 10px 0", fontSize: "12px", color: "var(--color-text-secondary, #94A3B8)", lineHeight: "1.4" }}>
                Adverse events and symptoms must be associated with an active clinical trial protocol. Please enroll in a study first.
              </p>
              <button
                type="button"
                className="secondary-btn"
                style={{ padding: "5px 12px", fontSize: "12px" }}
                onClick={() => navigate("/trials")}
              >
                Browse Clinical Trials &rarr;
              </button>
            </div>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="enrollmentId">
            {isUserParticipant ? "My Study Protocol" : "Target Study Enrollment"} <span style={{ color: "#EF4444" }}>*</span>
          </label>

          {eligibleEnrollments.length > 0 ? (
            <select
              id="enrollmentId"
              name="enrollmentId"
              value={formData.enrollmentId}
              onChange={handleChange}
              required
            >
              <option value="">
                {isUserParticipant
                  ? `-- Select Your Study Protocol (${eligibleEnrollments.length} Available) --`
                  : `-- Select an Enrollment (${eligibleEnrollments.length} Available) --`}
              </option>
              {eligibleEnrollments.map((e) => (
                <option key={e.id} value={e.id}>
                  Enrollment #{e.id} • {e.trial?.title || `Trial #${e.trial?.id || e.trialId || "N/A"}`} [{e.status || "PENDING"}]
                </option>
              ))}
            </select>
          ) : (
            <select id="enrollmentId" disabled>
              <option>No eligible enrollments available</option>
            </select>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="severity">Severity Level</label>
          <select
            id="severity"
            name="severity"
            value={formData.severity}
            onChange={handleChange}
            required
          >
            <option value="MILD">Mild</option>
            <option value="MODERATE">Moderate</option>
            <option value="SEVERE">Severe</option>
            <option value="LIFE_THREATENING">Life Threatening</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="description">Event Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the symptoms, observations, or adverse reaction..."
            rows="5"
            required
          />
        </div>

        <div className="form-group checkbox-form-group">
          <input
            type="checkbox"
            id="requiresHospitalization"
            name="requiresHospitalization"
            checked={formData.requiresHospitalization}
            onChange={handleChange}
          />
          <label htmlFor="requiresHospitalization" className="checkbox-label">
            Requires Inpatient Hospitalization
          </label>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate("/safety")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading
              ? "Saving..."
              : isEditMode
              ? "Update Event"
              : "Report Event"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdverseEventForm;