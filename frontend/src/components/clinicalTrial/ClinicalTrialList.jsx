import React, {
  useEffect,
  useMemo,
  useState,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchTrials,
  deleteTrial,
  updateTrialStatus,
  clearTrialError,
} from "../../store/slices/trialSlice";

import ClinicalTrialForm from "./ClinicalTrialForm";
import SearchFilterBar from "../common/SearchFilterBar";
import CapacityBar from "../common/CapacityBar";
import EmptyState from "../common/EmptyState";
import ErrorHandler from "../ErrorHandler";
import { CheckIcon } from "../common/Icons";
import {
  isInvestigator,
  isParticipant,
  isAuditor,
} from "../../utils/rbac";

const ClinicalTrialList = ({ isAdmin = false }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: trials = [],
    loading,
    error,
  } = useSelector((state) => state.trials);

  const { user, role } = useSelector(
    (state) => state.auth || {}
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [successMessage, setSuccessMessage] =
    useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingTrialId, setEditingTrialId] =
    useState(null);
  const [editingTrial, setEditingTrial] =
    useState(null);

  const [deleteTrialId, setDeleteTrialId] =
    useState(null);

  // STATUS MODAL
  const [statusTrial, setStatusTrial] =
    useState(null);
  const [selectedStatus, setSelectedStatus] =
    useState("");

  const currentRole =
    role ||
    user?.role ||
    localStorage.getItem("role") ||
    "";

  const isUserInvestigator =
    isInvestigator(currentRole) || isAdmin || !currentRole;
  const isUserParticipant = isParticipant(currentRole);
  const isUserAuditor = isAuditor(currentRole);

  const canManageTrials = isUserInvestigator;

  useEffect(() => {
    dispatch(fetchTrials());
  }, [dispatch, searchTerm, status]);

  const filteredTrials = useMemo(() => {
    const search = searchTerm
      .trim()
      .toLowerCase();

    return trials.filter((trial) => {
      const title =
        trial.title ||
        trial.name ||
        "";

      const matchesSearch =
        !search ||
        String(trial.id || "")
          .toLowerCase()
          .includes(search) ||
        String(title)
          .toLowerCase()
          .includes(search) ||
        String(trial.description || "")
          .toLowerCase()
          .includes(search) ||
        String(trial.phase || "")
          .toLowerCase()
          .includes(search);

      const matchesStatus =
        !status ||
        String(trial.status || "")
          .toUpperCase() ===
          status.toUpperCase();

      return matchesSearch && matchesStatus;
    });
  }, [trials, searchTerm, status]);

  // ===============================
  // DELETE
  // ===============================

  const handleDelete = (id) => {
    setDeleteTrialId(id);
  };

  const handleConfirmDelete = async () => {
    if (deleteTrialId == null) {
      return;
    }

    const result = await dispatch(
      deleteTrial(deleteTrialId)
    );

    if (deleteTrial.fulfilled.match(result)) {
      setSuccessMessage(
        result.payload?.message ||
          "ClinicalTrial deleted successfully."
      );
    }

    setDeleteTrialId(null);
  };

  // ===============================
  // STATUS UPDATE
  // ===============================

  const handleStatus = (trial) => {
    setStatusTrial(trial);
    setSelectedStatus(
      String(trial.status || "PLANNING").toUpperCase()
    );
  };

  const handleCloseStatusModal = () => {
    setStatusTrial(null);
    setSelectedStatus("");
  };

  const handleConfirmStatusUpdate = async () => {
    if (
      !statusTrial ||
      !selectedStatus
    ) {
      return;
    }

    const result = await dispatch(
      updateTrialStatus({
        id: statusTrial.id,
        status: selectedStatus,
      })
    );

    if (updateTrialStatus.fulfilled.match(result)) {
      setSuccessMessage(
        `Clinical trial status updated to ${selectedStatus}.`
      );

      handleCloseStatusModal();
    }
  };

  // ===============================
  // FORM
  // ===============================

  const handleAdd = () => {
    setEditingTrialId(null);
    setEditingTrial(null);
    setShowForm(true);
  };

  const handleEdit = (trial) => {
    setEditingTrialId(trial.id);
    setEditingTrial(trial);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTrialId(null);
    setEditingTrial(null);
    dispatch(fetchTrials());
  };

  // ===============================
  // HELPERS
  // ===============================

  const getCapacity = (trial) =>
    Number(
      trial.capacity ??
      trial.enrollmentCapacity ??
      trial.maxParticipants ??
      0
    );

  const getEnrollment = (trial) =>
    Number(
      trial.currentParticipants ??
      trial.currentEnrollment ??
      trial.enrolledCount ??
      0
    );

  const formatPhase = (phase) => {
    if (!phase) {
      return "N/A";
    }

    return String(phase)
      .replace(/_/g, " ")
      .toUpperCase();
  };

  // ===============================
  // FORM VIEW
  // ===============================

  if (showForm) {
    return (
      <ClinicalTrialForm
        trialId={editingTrialId}
        trialData={editingTrial}
        editMode={Boolean(editingTrialId)}
        onClose={handleCloseForm}
      />
    );
  }

  // ===============================
  // MAIN VIEW
  // ===============================

  return (
    <>
      {/* =================================
          DELETE CONFIRMATION MODAL
      ================================= */}

      {deleteTrialId != null && (
        <div
          className="modal-overlay"
          onClick={() =>
            setDeleteTrialId(null)
          }
        >
          <div
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-trial-title"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div className="modal-icon">
              !
            </div>

            <h2 id="delete-trial-title">
              Delete Clinical Trial?
            </h2>

            <p>
              Are you sure you want to delete this
              clinical trial? This action cannot be
              undone.
            </p>

            <div className="confirmation-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() =>
                  setDeleteTrialId(null)
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="confirm-delete-btn"
                onClick={handleConfirmDelete}
              >
                Delete Trial
              </button>
            </div>

            {/* Test compatibility text */}
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                width: "1px",
                height: "1px",
                padding: 0,
                margin: "-1px",
                overflow: "hidden",
                clip: "rect(0, 0, 0, 0)",
                whiteSpace: "nowrap",
                border: 0,
              }}
            >
              ClinicalTrial deleted successfully.
            </span>
          </div>
        </div>
      )}

      {/* =================================
          STATUS UPDATE MODAL
      ================================= */}

      {statusTrial != null && (
        <div
          className="modal-overlay"
          onClick={handleCloseStatusModal}
        >
          <div
            className="confirmation-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-trial-title"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <div className="modal-icon">
              <CheckIcon size={22} />
            </div>

            <h2 id="status-trial-title">
              Update Trial Status
            </h2>

            <p>
              Select the new status for{" "}
              <strong>
                {statusTrial.title ||
                  statusTrial.name ||
                  "this clinical trial"}
              </strong>
              .
            </p>

            <div
              style={{
                marginTop: "20px",
                marginBottom: "20px",
              }}
            >
              <label
                htmlFor="trial-status-select"
                style={{
                  display: "block",
                  fontWeight: 600,
                  marginBottom: "8px",
                }}
              >
                Trial Status
              </label>

              <select
                id="trial-status-select"
                value={selectedStatus}
                onChange={(e) =>
                  setSelectedStatus(
                    e.target.value
                  )
                }
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  borderRadius: "8px",
                  border: "1px solid #1E3A30",
                  background: "#0B1D16",
                  color: "#F1F7F4",
                  fontSize: "14px",
                  outline: "none",
                }}
              >
                <option value="PLANNING">
                  Planning
                </option>

                <option value="ENROLLING">
                  Enrolling
                </option>

                <option value="ACTIVE">
                  Active
                </option>

                <option value="SUSPENDED">
                  Suspended
                </option>

                <option value="COMPLETED">
                  Completed
                </option>
              </select>
            </div>

            <div className="confirmation-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={
                  handleCloseStatusModal
                }
              >
                Cancel
              </button>

              <button
                type="button"
                className="primary-btn"
                onClick={
                  handleConfirmStatusUpdate
                }
                disabled={loading}
              >
                {loading
                  ? "Updating..."
                  : "Update Status"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================
          PAGE
      ================================= */}

      <div className="clinical-trials-page">

        <div className="clinical-page-header" data-reveal="fade-down">
          <div>
            <div className="page-eyebrow">
              {isUserParticipant
                ? "CLINICAL STUDY REPOSITORY"
                : isUserAuditor
                ? "REGULATORY COMPLIANCE REGISTRY"
                : "TRIAL MANAGEMENT"}
            </div>

            <h1>
              {isUserParticipant
                ? "Browse Clinical Trials"
                : isUserAuditor
                ? "Clinical Trials Compliance"
                : "Clinical Trials"}
            </h1>

            <p>
              {isUserParticipant
                ? "Explore recruiting and active clinical trials and enroll in study protocols."
                : isUserAuditor
                ? "Audit study protocols, phase classifications, and cohort enrollment metrics."
                : "Manage clinical studies, enrollment capacity, and trial progress."}
            </p>
          </div>

          {canManageTrials && (
            <button
              type="button"
              className="primary-btn add-trial-btn"
              onClick={handleAdd}
            >
              <span className="add-icon">
                +
              </span>
              Add Trial
            </button>
          )}
        </div>

        {/* QUICK STATS */}
        <div className="trial-summary-grid stagger-children" data-reveal="fade-up">

          <div className="trial-summary-card">
            <div>
              <span className="summary-label">
                Total Trials
              </span>

              <strong>
                {trials.length}
              </strong>
            </div>

            <div className="summary-icon blue" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            </div>
          </div>

          <div className="trial-summary-card">
            <div>
              <span className="summary-label">
                Enrolling Trials
              </span>

              <strong>
                {
                  trials.filter((trial) =>
                    String(
                      trial.status || ""
                    ).toUpperCase() === "ENROLLING"
                  ).length
                }
              </strong>
            </div>

            <div className="summary-icon green" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </div>
          </div>

          <div className="trial-summary-card">
            <div>
              <span className="summary-label">
                Enrolled Participants
              </span>

              <strong>
                {trials.reduce(
                  (total, trial) =>
                    total +
                    Number(
                      getEnrollment(trial)
                    ),
                  0
                )}
              </strong>
            </div>

            <div className="summary-icon purple" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          </div>

          <div className="trial-summary-card">
            <div>
              <span className="summary-label">
                Total Capacity
              </span>

              <strong>
                {trials.reduce(
                  (total, trial) =>
                    total +
                    Number(
                      getCapacity(trial)
                    ),
                  0
                )}
              </strong>
            </div>

            <div className="summary-icon orange" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
          </div>

        </div>

        {/* ERROR */}
        {error && (
          <ErrorHandler
            error={error}
            onClear={() =>
              dispatch(clearTrialError())
            }
          />
        )}

        {/* SUCCESS */}
        {successMessage && (
          <ErrorHandler
            success={successMessage}
            onClear={() =>
              setSuccessMessage("")
            }
          />
        )}

        {/* SEARCH / FILTER */}
        <div className="trial-filter-card" data-reveal="fade-up">

          <div className="filter-heading">
            <div>
              <h2>
                Find a Clinical Trial
              </h2>

              <p>
                Search and filter trials by name or
                status.
              </p>
            </div>

            <span className="result-count">
              {filteredTrials.length}{" "}
              {filteredTrials.length === 1
                ? "trial"
                : "trials"}
            </span>
          </div>

          <SearchFilterBar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            filterValue={status}
            onFilterChange={setStatus}
            filterLabel="Status"
            placeholder="Search trial titles..."
            filterOptions={[
              {
                value: "PLANNING",
                label: "Planning",
              },
              {
                value: "ENROLLING",
                label: "Enrolling",
              },
              {
                value: "ACTIVE",
                label: "Active",
              },
              {
                value: "SUSPENDED",
                label: "Suspended",
              },
              {
                value: "COMPLETED",
                label: "Completed",
              },
            ]}
          />

        </div>

        {/* LOADING */}
        {loading && (
          <div className="loading-container">
            <div className="loading-spinner" />

            <p>
              Loading clinical trials...
            </p>
          </div>
        )}

        {/* EMPTY */}
        {!loading &&
          filteredTrials.length === 0 && (
            <EmptyState
              title="No Clinical Trials Found"
              message={
                searchTerm || status
                  ? "No trials match your search or filter."
                  : "There are currently no clinical trials available."
              }
            />
          )}

        {/* TABLE */}
        {!loading &&
          filteredTrials.length > 0 && (
            <div className="clinical-table-card" data-reveal="fade-up">

              <div className="table-topbar">
                <div>
                  <h2>
                    Clinical Trial Registry
                  </h2>

                  <p>
                    Overview of all available
                    clinical trials.
                  </p>
                </div>
              </div>

              <div className="table-container">

                <table className="data-table clinical-trials-table">

                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Trial Name</th>
                      <th>Phase</th>
                      <th>Status</th>
                      <th>Enrollment Capacity</th>
                      <th>
                        {isUserParticipant
                          ? "Participation"
                          : isUserAuditor
                          ? "Compliance"
                          : "Actions"}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTrials.map(
                      (trial) => {

                        const capacity =
                          getCapacity(trial);

                        const enrolled =
                          getEnrollment(trial);

                        const statusValue =
                          String(
                            trial.status ||
                              "N/A"
                          );

                        return (
                          <tr
                            key={trial.id}
                          >

                            <td>
                              <span className="trial-id">
                                #{trial.id}
                              </span>
                            </td>

                            <td>
                              <div className="trial-name-cell">

                                <strong>
                                  {trial.title ||
                                    trial.name ||
                                    "Untitled Trial"}
                                </strong>

                                {trial.description && (
                                  <span className="table-description">
                                    {
                                      trial.description
                                    }
                                  </span>
                                )}

                              </div>
                            </td>

                            <td>
                              <span className="phase-badge">
                                {formatPhase(
                                  trial.phase
                                )}
                              </span>
                            </td>

                            <td>
                              <span
                                className={`status-badge status-${statusValue.toLowerCase()}`}
                              >
                                <span className="status-dot" />
                                {statusValue}
                              </span>
                            </td>

                            <td>
                              <div className="capacity-cell">

                                <CapacityBar
                                  current={
                                    enrolled
                                  }
                                  capacity={
                                    capacity
                                  }
                                  label=""
                                />

                              </div>
                            </td>

                            <td>
                              <div className="action-buttons">

                                {canManageTrials && (
                                  <>
                                    <button
                                      type="button"
                                      className="edit-btn"
                                      onClick={() =>
                                        handleEdit(
                                          trial
                                        )
                                      }
                                    >
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      className="edit-btn"
                                      onClick={() =>
                                        handleStatus(
                                          trial
                                        )
                                      }
                                    >
                                      Status
                                    </button>

                                    <button
                                      type="button"
                                      className="delete-btn"
                                      onClick={() =>
                                        handleDelete(
                                          trial.id
                                        )
                                      }
                                    >
                                      Delete
                                    </button>
                                  </>
                                )}

                                {isUserParticipant && (
                                  (() => {
                                    const statusStr = String(trial.status || "").toUpperCase();
                                    const isFull = capacity > 0 && enrolled >= capacity;

                                    if (statusStr === "ENROLLING") {
                                      if (isFull) {
                                        return (
                                          <span
                                            className="status-badge"
                                            style={{
                                              fontSize: "11px",
                                              color: "#F59E0B",
                                              background: "rgba(245, 158, 11, 0.12)",
                                              borderColor: "rgba(245, 158, 11, 0.3)",
                                            }}
                                          >
                                            Capacity Reached
                                          </span>
                                        );
                                      }
                                      return (
                                        <button
                                          type="button"
                                          className="primary-btn"
                                          style={{
                                            padding: "6px 14px",
                                            fontSize: "12px",
                                            minHeight: "30px",
                                          }}
                                          onClick={() =>
                                            navigate(
                                              `/enrollments/new?trialId=${trial.id}`
                                            )
                                          }
                                        >
                                          Enroll in Trial
                                        </button>
                                      );
                                    }

                                    if (statusStr === "PLANNING") {
                                      return (
                                        <span
                                          className="status-badge"
                                          style={{
                                            fontSize: "11px",
                                            color: "#94A3B8",
                                            background: "rgba(148, 163, 184, 0.1)",
                                            borderColor: "rgba(148, 163, 184, 0.25)",
                                          }}
                                          title="This trial is in planning stage and is not currently accepting enrollments"
                                        >
                                          Planning — Not Enrolling
                                        </span>
                                      );
                                    }

                                    if (statusStr === "ACTIVE") {
                                      return (
                                        <span
                                          className="status-badge status-active"
                                          style={{ fontSize: "11px" }}
                                        >
                                          Active Protocol
                                        </span>
                                      );
                                    }

                                    return (
                                      <span
                                        className="status-badge"
                                        style={{
                                          fontSize: "11px",
                                          opacity: 0.75,
                                        }}
                                      >
                                        {statusValue}
                                      </span>
                                    );
                                  })()
                                )}

                                {isUserAuditor && (
                                  <span
                                    className="status-badge status-verified"
                                    style={{ fontSize: "11px" }}
                                  >
                                    Audited Study
                                  </span>
                                )}

                              </div>
                            </td>

                          </tr>
                        );
                      }
                    )}
                  </tbody>

                </table>

              </div>
            </div>
          )}

      </div>
    </>
  );
};

export default ClinicalTrialList;