import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  createObservation,
  updateObservation,
  fetchObservations,
  clearObservationError,
} from "../../store/slices/observationSlice";

import { fetchEnrollments } from "../../store/slices/enrollmentSlice";
import ErrorHandler from "../ErrorHandler";
import { StethoscopeIcon } from "../common/Icons";

const ClinicalObservationForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const {
    items: observations,
    loading,
    error,
  } = useSelector((state) => state.observations);

  const { items: enrollments } = useSelector((state) => state.enrollments);
  const { user } = useSelector((state) => state.auth || {});

  const storedUserId = localStorage.getItem("userId");
  const defaultInvestigatorId =
    user?.userId ||
    user?.id ||
    (storedUserId ? Number(storedUserId) : 1);

  const nowString = new Date().toISOString().slice(0, 16);

  const [formData, setFormData] = useState({
    enrollmentId: "",
    investigatorId: defaultInvestigatorId,
    metricType: "BLOOD_PRESSURE",
    metricValue: "",
    recordedAt: nowString,
  });

  const [manualEnrollment, setManualEnrollment] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchEnrollments());
  }, [dispatch]);

  useEffect(() => {
    if (isEditMode && observations.length === 0) {
      dispatch(fetchObservations());
    }
  }, [dispatch, isEditMode, observations.length]);

  useEffect(() => {
    if (isEditMode) {
      const observation = observations.find(
        (item) => String(item.id) === String(id)
      );

      if (observation) {
        let recAt = "";
        if (observation.recordedAt) {
          recAt = observation.recordedAt.slice(0, 16);
        } else if (observation.observationDate || observation.date) {
          recAt = String(observation.observationDate || observation.date).slice(0, 16);
        }

        setFormData({
          enrollmentId:
            observation.enrollment?.id ||
            observation.enrollmentId ||
            "",
          investigatorId:
            observation.investigator?.id ||
            observation.investigatorId ||
            defaultInvestigatorId,
          metricType:
            observation.metricType ||
            observation.type ||
            "BLOOD_PRESSURE",
          metricValue:
            observation.metricValue ??
            observation.value ??
            "",
          recordedAt: recAt || nowString,
        });
      }
    }
  }, [id, isEditMode, observations, defaultInvestigatorId, nowString]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      dispatch(clearObservationError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let formattedRecordedAt = formData.recordedAt;
    if (formattedRecordedAt && formattedRecordedAt.length === 16) {
      formattedRecordedAt = `${formattedRecordedAt}:00`;
    } else if (!formattedRecordedAt) {
      formattedRecordedAt = new Date().toISOString().slice(0, 19);
    }

    const data = {
      enrollmentId: Number(formData.enrollmentId),
      investigatorId: Number(formData.investigatorId || defaultInvestigatorId),
      metricType: formData.metricType,
      metricValue: formData.metricValue,
      recordedAt: formattedRecordedAt,
    };

    let result;

    if (isEditMode) {
      result = await dispatch(
        updateObservation({
          id: Number(id),
          data,
        })
      );
    } else {
      result = await dispatch(createObservation(data));
    }

    if (
      createObservation.fulfilled.match(result) ||
      updateObservation.fulfilled.match(result)
    ) {
      setSuccessMessage(
        isEditMode
          ? "Clinical observation updated successfully."
          : "Clinical observation recorded successfully."
      );

      setTimeout(() => {
        navigate("/observations");
      }, 1000);
    }
  };

  return (
    <div className="page-container form-page-container">
      <div className="form-page-header" data-reveal="fade-down">
        <div className="page-eyebrow">
          <span>CLINICAL OBSERVATION</span>
          <span className="eyebrow-divider">/</span>
          <span>{isEditMode ? `RECORD #${id}` : "NEW TELEMETRY"}</span>
        </div>

        <h1>
          {isEditMode
            ? "Edit Clinical Observation"
            : "Record Clinical Observation"}
        </h1>

        <p>
          {isEditMode
            ? "Update the clinical observation details."
            : "Record a new clinical observation for an enrolled participant."}
        </p>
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

      <form className="clinical-trial-form" data-reveal="fade-up" onSubmit={handleSubmit}>
        <div className="form-section-banner">
          <span className="banner-icon" aria-hidden="true"><StethoscopeIcon size={18} /></span>
          <div>
            <h4>Observation Parameters</h4>
            <p>Specify subject enrollment, investigator ID, metric classification, and recorded values.</p>
          </div>
        </div>

        <div className="form-group">
          <div className="field-header-row">
            <label htmlFor="enrollmentId">Trial Enrollment</label>
            {enrollments.length > 0 && (
              <button
                type="button"
                className="field-toggle-btn"
                onClick={() => setManualEnrollment(!manualEnrollment)}
              >
                {manualEnrollment ? "Select from list" : "Enter ID manually"}
              </button>
            )}
          </div>

          {enrollments.length > 0 && !manualEnrollment ? (
            <select
              id="enrollmentId"
              name="enrollmentId"
              value={formData.enrollmentId}
              onChange={handleChange}
              required
            >
              <option value="">Select an Enrollment</option>
              {enrollments.map((e) => (
                <option key={e.id} value={e.id}>
                  Enrollment #{e.id} - Participant: {e.participant?.name || e.participant?.email || `#${e.participant?.id || e.participantId || "N/A"}`} | Trial: {e.trial?.title || `#${e.trial?.id || e.trialId || "N/A"}`} ({e.status})
                </option>
              ))}
            </select>
          ) : (
            <input
              id="enrollmentId"
              name="enrollmentId"
              type="number"
              min="1"
              value={formData.enrollmentId}
              onChange={handleChange}
              placeholder="Enter enrollment ID (e.g. 1)"
              required
            />
          )}
        </div>

        {/* Investigator Identity is AUTO-DETECTED - never ask for ID */}
        <div className="form-group">
          <label>Investigator Identity (Auto-Detected)</label>
          <div className="identity-auto-card">
            <div className="auto-card-icon" aria-hidden="true">
              <StethoscopeIcon size={18} />
            </div>
            <div className="auto-card-details">
              <span className="auto-card-label">Observing Investigator</span>
              <span className="auto-card-name">
                {user?.name || user?.username || "Dr. Alice Investigator"}
              </span>
              <span className="auto-card-sub">
                {user?.email || "Staff Account"} • Investigator ID #{defaultInvestigatorId || "1"}
              </span>
            </div>
            <span className="auto-badge">Auto-Detected</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="metricType">Observation Metric Type</label>
          <input
            id="metricType"
            name="metricType"
            type="text"
            list="metric-types-list"
            value={formData.metricType}
            onChange={handleChange}
            placeholder="Select or type metric type"
            required
          />
          <datalist id="metric-types-list">
            <option value="BLOOD_PRESSURE" />
            <option value="HEART_RATE" />
            <option value="BODY_TEMPERATURE" />
            <option value="RESPIRATORY_RATE" />
            <option value="BLOOD_GLUCOSE" />
            <option value="WEIGHT" />
            <option value="VITAL_SIGNS" />
            <option value="LAB_RESULT" />
            <option value="DOSAGE_RESPONSE" />
            <option value="SYMPTOM" />
          </datalist>
        </div>

        <div className="form-group">
          <label htmlFor="metricValue">Observation Value</label>
          <input
            id="metricValue"
            name="metricValue"
            type="text"
            value={formData.metricValue}
            onChange={handleChange}
            placeholder="e.g. 120/80 mmHg, 72 bpm, 98.6 F"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="recordedAt">Recorded At</label>
          <input
            id="recordedAt"
            name="recordedAt"
            type="datetime-local"
            value={formData.recordedAt}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate("/observations")}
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
              ? "Update Observation"
              : "Record Observation"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ClinicalObservationForm;