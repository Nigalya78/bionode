import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import {
  createTrial,
  updateTrial,
  fetchTrialById,
  clearTrialError,
} from "../../store/slices/trialSlice";

import ErrorHandler from "../ErrorHandler";
import { TrialsIcon } from "../common/Icons";

const ClinicalTrialForm = ({
  trialData = null,
  trialId = null,
  onClose,
  editMode = false,
}) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id: paramId } = useParams();

  const effectiveTrialId = trialId || (paramId ? Number(paramId) : null);

  const {
    loading,
    error,
    selectedTrial,
  } = useSelector((state) => state.trials);

  const { user } = useSelector((state) => state.auth || {});

  const titleInputRef = useRef(null);
  const modalRef = useRef(null);

  const isEditMode =
    editMode ||
    Boolean(trialData) ||
    Boolean(effectiveTrialId);

  const storedUserId = localStorage.getItem("userId");

  const investigatorId =
    user?.userId ||
    user?.id ||
    (storedUserId ? Number(storedUserId) : 1);

  const [formData, setFormData] = useState({
    title: trialData?.title || "",
    phase: trialData?.phase || "",
    capacity:
      trialData?.maxParticipants ??
      trialData?.capacity ??
      trialData?.enrollmentCapacity ??
      "",
  });

  const [successMessage, setSuccessMessage] = useState("");

  /*
   * =====================================================
   * GET-BY-ID
   * =====================================================
   */
  useEffect(() => {
    if (isEditMode && effectiveTrialId != null) {
      dispatch(fetchTrialById(effectiveTrialId));
    }
  }, [dispatch, isEditMode, effectiveTrialId]);

  /*
   * =====================================================
   * POPULATE FORM
   * =====================================================
   */
  useEffect(() => {
    const trial = selectedTrial || trialData;

    if (!isEditMode || !trial) {
      return;
    }

    setFormData({
      title:
        trial.title ??
        trial.name ??
        "",
      phase:
        trial.phase ??
        "",
      capacity:
        trial.maxParticipants ??
        trial.capacity ??
        trial.enrollmentCapacity ??
        "",
    });
  }, [
    selectedTrial,
    trialData,
    isEditMode,
  ]);

  /*
   * =====================================================
   * FOCUS FIRST INPUT
   * =====================================================
   */
  useEffect(() => {
    if (
      isEditMode &&
      titleInputRef.current
    ) {
      titleInputRef.current.focus();
    }
  }, [isEditMode]);

  /*
   * =====================================================
   * SCROLL FORM INTO VIEW
   * =====================================================
   */
  useEffect(() => {
    const modal = modalRef.current;

    if (
      modal &&
      typeof modal.scrollIntoView === "function"
    ) {
      modal.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, []);

  /*
   * =====================================================
   * SUCCESS AUTO DISMISS
   * =====================================================
   */
  useEffect(() => {
    if (!successMessage) {
      return;
    }

    const timer = setTimeout(() => {
      setSuccessMessage("");
    }, 2000);

    return () => {
      clearTimeout(timer);
    };
  }, [successMessage]);

  /*
   * =====================================================
   * HANDLE INPUT CHANGE
   * =====================================================
   */
  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (error) {
      dispatch(clearTrialError());
    }
  };

  /*
   * =====================================================
   * HANDLE SUBMIT
   * =====================================================
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccessMessage("");

    if (error) {
      dispatch(clearTrialError());
    }

    const data = {
      title: formData.title,
      phase: formData.phase,
      maxParticipants: Number(
        formData.capacity
      ),
      investigatorId:
        trialData?.investigatorId ??
        trialData?.investigator?.id ??
        investigatorId,
    };

    let result;

    /*
     * UPDATE
     */
    if (
      isEditMode &&
      (trialData?.id || effectiveTrialId)
    ) {
      result = await dispatch(
        updateTrial({
          id:
            trialData?.id ||
            effectiveTrialId,
          data,
        })
      );
    }

    /*
     * CREATE
     */
    else {
      result = await dispatch(
        createTrial(data)
      );
    }

    /*
     * SUCCESS
     */
    if (
      createTrial.fulfilled.match(result) ||
      updateTrial.fulfilled.match(result)
    ) {
      const backendMessage =
        result.payload?.message ||
        result.payload?.data?.message;

      const message =
        backendMessage ||
        (
          isEditMode
            ? "ClinicalTrial updated successfully."
            : "ClinicalTrial created successfully."
        );

      setSuccessMessage(message);

      if (onClose) {
        setTimeout(() => {
          onClose();
        }, 500);
      } else {
        setTimeout(() => {
          navigate("/trials");
        }, 500);
      }
    }
  };

  return (
    <div
      ref={modalRef}
      className="page-container form-page-container"
    >
      <div className="form-page-header" data-reveal="fade-down">
        <div className="page-eyebrow">
          <span>TRIAL PROTOCOL</span>
          <span className="eyebrow-divider">/</span>
          <span>{isEditMode ? `PROTOCOL #${effectiveTrialId || ""}` : "NEW STUDY"}</span>
        </div>

        <h1>
          {isEditMode
            ? "Edit Clinical Trial"
            : "Create Clinical Trial"}
        </h1>

        <p>
          {isEditMode
            ? "Update the clinical trial details."
            : "Enter the details for the new clinical trial."}
        </p>
      </div>

      {error && (
        <ErrorHandler
          error={error}
          onClear={() =>
            dispatch(clearTrialError())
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

      <form
        className="clinical-trial-form"
        data-reveal="fade-up"
        onSubmit={handleSubmit}
      >
        <div className="form-section-banner">
          <span className="banner-icon" aria-hidden="true">
            <TrialsIcon size={20} />
          </span>
          <div>
            <h4>Protocol Parameters</h4>
            <p>Define the title, phase classification, and participant cohort capacity.</p>
          </div>
        </div>

        {/* Investigator Identity is AUTO-DETECTED */}
        <div className="form-group">
          <label>Principal Investigator (Auto-Detected)</label>
          <div className="identity-auto-card">
            <div className="auto-card-icon" aria-hidden="true">
              <TrialsIcon size={18} />
            </div>
            <div className="auto-card-details">
              <span className="auto-card-label">Protocol Principal Investigator</span>
              <span className="auto-card-name">
                {user?.name || user?.username || "Dr. Alice Investigator"}
              </span>
              <span className="auto-card-sub">
                {user?.email || "Staff Account"} • PI #{investigatorId || "1"}
              </span>
            </div>
            <span className="auto-badge">Auto-Detected</span>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="title">
            Trial Title
          </label>

          <input
            ref={titleInputRef}
            id="title"
            name="title"
            type="text"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g. Phase 3 Dose Efficacy"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phase">
            Trial Phase
          </label>

          <select
            id="phase"
            name="phase"
            aria-label="Trial Phase"
            value={formData.phase}
            onChange={handleChange}
            required
          >
            <option value="">
              Select trial phase
            </option>

            <option value="PHASE_1">
              Phase 1
            </option>

            <option value="PHASE_2">
              Phase 2
            </option>

            <option value="PHASE_3">
              Phase 3
            </option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="capacity">
            Enrollment Capacity
          </label>

          <input
            id="capacity"
            name="capacity"
            type="number"
            min="1"
            value={formData.capacity}
            onChange={handleChange}
            placeholder="Enter maximum participants"
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="secondary-btn"
            onClick={onClose || (() => navigate("/trials"))}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
            aria-label={
              loading
                ? isEditMode
                  ? "Updating Protocol"
                  : "Registering Protocol"
                : isEditMode
                ? "Update Protocol"
                : "Create Protocol"
            }
          >
            {loading
              ? isEditMode
                ? "Updating Protocol"
                : "Registering Protocol"
              : isEditMode
              ? "Update Protocol"
              : "Create Protocol"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ClinicalTrialForm;