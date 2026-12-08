import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  fetchEnrollments,
  deleteEnrollment,
  provideEnrollmentConsent,
  declineEnrollment,
  withdrawEnrollment,
  clearEnrollmentError,
} from "../../store/slices/enrollmentSlice";
import { fetchTrials } from "../../store/slices/trialSlice";

import SearchFilterBar from "../common/SearchFilterBar";
import EmptyState from "../common/EmptyState";
import ErrorHandler from "../ErrorHandler";
import {
  isInvestigator,
  isParticipant,
  isAuditor,
} from "../../utils/rbac";

const TrialEnrollmentList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items: enrollments,
    loading,
    error,
  } = useSelector((state) => state.enrollments);

  const { role, user } = useSelector((state) => state.auth || {});
  const userRole = role || user?.role || localStorage.getItem("role") || "";

  const currentUserId = user?.userId || user?.id || localStorage.getItem("userId");
  const currentUserEmail = user?.email || localStorage.getItem("email") || "";

  const isUserInvestigator = isInvestigator(userRole);
  const isUserParticipant = isParticipant(userRole);
  const isUserAuditor = isAuditor(userRole);

  // Only TRIAL_PARTICIPANT can enroll into trials
  const canAddEnrollment = !userRole || isUserParticipant;

  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    dispatch(fetchEnrollments());
  }, [dispatch]);

  // Participants MUST ONLY see their own study enrollments
  const visibleEnrollments = useMemo(() => {
    if (isUserParticipant) {
      return (enrollments || []).filter((e) => {
        const pId = e.participant?.id ?? e.participantId ?? e.participant?.userId;
        const pEmail = e.participant?.email ?? "";
        const isOwn =
          (currentUserId && String(pId) === String(currentUserId)) ||
          (currentUserEmail && String(pEmail).toLowerCase() === String(currentUserEmail).toLowerCase());
        return isOwn;
      });
    }
    return enrollments || [];
  }, [enrollments, isUserParticipant, currentUserId, currentUserEmail]);

  const filteredEnrollments = useMemo(() => {
    return visibleEnrollments.filter((enrollment) => {
      const search = searchTerm.toLowerCase();

      const participantText = `${enrollment.participant?.name || ""} ${enrollment.participant?.email || ""} ${enrollment.patientName || ""} ${enrollment.patientId || ""}`;
      const trialText = `${enrollment.trial?.title || ""} ${enrollment.trial?.id || ""} ${enrollment.trialId || ""}`;

      const matchesSearch =
        !search ||
        String(enrollment.id || "").toLowerCase().includes(search) ||
        participantText.toLowerCase().includes(search) ||
        trialText.toLowerCase().includes(search) ||
        String(enrollment.status || "").toLowerCase().includes(search);

      const matchesStatus =
        !status ||
        String(enrollment.status || "").toUpperCase() === status.toUpperCase();

      return matchesSearch && matchesStatus;
    });
  }, [visibleEnrollments, searchTerm, status]);

  const handleConsent = async (id) => {
    const result = await dispatch(provideEnrollmentConsent(id));
    if (provideEnrollmentConsent.fulfilled.match(result)) {
      setSuccessMessage("Enrollment consent approved successfully.");
      dispatch(fetchTrials());
    }
  };

  const handleDecline = async (id) => {
    const result = await dispatch(declineEnrollment(id));
    if (declineEnrollment.fulfilled.match(result)) {
      setSuccessMessage("Enrollment declined successfully.");
      dispatch(fetchTrials());
    }
  };

  const handleWithdraw = async (id) => {
    const result = await dispatch(withdrawEnrollment(id));
    if (withdrawEnrollment.fulfilled.match(result)) {
      setSuccessMessage("Enrollment withdrawn successfully.");
      dispatch(fetchTrials());
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this enrollment?"
    );

    if (!confirmed) {
      return;
    }

    const result = await dispatch(deleteEnrollment(id));

    if (deleteEnrollment.fulfilled.match(result)) {
      setSuccessMessage(
        "Trial enrollment deleted successfully."
      );
      dispatch(fetchTrials());
    }
  };

  return (
    <div className="page-container">
      <div className="page-header" data-reveal="fade-down">
        <div>
          <div className="page-eyebrow">
            {isUserParticipant
              ? "MY STUDY ENROLLMENTS"
              : isUserAuditor
              ? "REGULATORY CONSENT AUDIT"
              : "PARTICIPANT COHORTS"}
          </div>
          <h1>
            {isUserParticipant
              ? "My Trial Enrollments"
              : isUserAuditor
              ? "Enrollment Compliance Audit"
              : "Trial Enrollments"}
          </h1>
          <p>
            {isUserParticipant
              ? "Track your clinical trial enrollment status, consent records, and study participation."
              : isUserAuditor
              ? "Audit participant cohorts, informed consent compliance, and study withdrawals."
              : "Review participant enrollments, grant informed consent, or update cohort status."}
          </p>
        </div>

        {canAddEnrollment && (
          <button
            type="button"
            className="primary-btn"
            onClick={() => {
              navigate("/enrollments/new");
            }}
          >
            <span className="add-icon">+</span>
            New Enrollment
          </button>
        )}
      </div>

      {/* Quick Status Workflow Cards */}
      <div className="workflow-summary-strip stagger-children" data-reveal="fade-up">
        <div className="workflow-step-box">
          <div className="workflow-step-header">
            <span className="step-number">1</span>
            <span className="step-title">PENDING</span>
          </div>
          <p className="step-desc">Application submitted, awaiting investigator review</p>
          <span className="step-count">
            {visibleEnrollments.filter((e) => String(e.status || "").toUpperCase() === "PENDING").length}
          </span>
        </div>

        <div className="workflow-step-box active-step">
          <div className="workflow-step-header">
            <span className="step-number">2</span>
            <span className="step-title">ENROLLED</span>
          </div>
          <p className="step-desc">Active cohort participant with verified consent</p>
          <span className="step-count highlight">
            {visibleEnrollments.filter((e) => String(e.status || "").toUpperCase() === "ENROLL").length}
          </span>
        </div>

        <div className="workflow-step-box">
          <div className="workflow-step-header">
            <span className="step-number">3</span>
            <span className="step-title">DECLINED</span>
          </div>
          <p className="step-desc">Participant declined or study criteria not met</p>
          <span className="step-count">
            {visibleEnrollments.filter((e) => String(e.status || "").toUpperCase() === "DECLINED").length}
          </span>
        </div>

        <div className="workflow-step-box">
          <div className="workflow-step-header">
            <span className="step-number">4</span>
            <span className="step-title">WITHDRAWN</span>
          </div>
          <p className="step-desc">Participation discontinued per protocol or consent</p>
          <span className="step-count">
            {visibleEnrollments.filter((e) => String(e.status || "").toUpperCase() === "WITHDRAWN").length}
          </span>
        </div>
      </div>

      {error && (
        <ErrorHandler
          error={error}
          onClear={() => dispatch(clearEnrollmentError())}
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
        filterValue={status}
        onFilterChange={setStatus}
        filterLabel="Status"
        placeholder="Search enrollments..."
        filterOptions={[
          {
            value: "PENDING",
            label: "Pending",
          },
          {
            value: "ENROLL",
            label: "Enrolled",
          },
          {
            value: "DECLINED",
            label: "Declined",
          },
          {
            value: "WITHDRAWN",
            label: "Withdrawn",
          },
        ]}
      />

      {loading ? (
        <div className="loading-text">
          Loading enrollments...
        </div>
      ) : filteredEnrollments.length === 0 ? (
        <EmptyState
          title="No Enrollments Found"
          message={
            searchTerm || status
              ? "No enrollments match your search or filter."
              : "There are currently no trial enrollments."
          }
        />
      ) : (
        <div className="table-container" data-reveal="fade-up">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Participant</th>
                <th>Clinical Trial</th>
                <th>Status</th>
                <th>Enrollment Date</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredEnrollments.map((enrollment) => {
                const currentStatus = String(enrollment.status || "PENDING").toUpperCase();

                return (
                  <tr key={enrollment.id}>
                    <td>
                      <span className="trial-id">#{enrollment.id}</span>
                    </td>

                    <td>
                      <div className="participant-info-cell">
                        <strong>
                          {enrollment.participant?.name ||
                            enrollment.patientName ||
                            enrollment.participant?.email ||
                            (enrollment.participant?.id
                              ? `Participant #${enrollment.participant.id}`
                              : enrollment.participantId
                              ? `Participant #${enrollment.participantId}`
                              : "N/A")}
                        </strong>
                        {enrollment.participant?.email && enrollment.participant?.name && (
                          <span className="table-description">
                            {enrollment.participant.email}
                          </span>
                        )}
                      </div>
                    </td>

                    <td>
                      <span className="trial-title-cell">
                        {enrollment.trial?.title ||
                          (enrollment.trial?.id
                            ? `Trial #${enrollment.trial.id}`
                            : enrollment.trialId
                            ? `Trial #${enrollment.trialId}`
                            : "N/A")}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`status-badge status-${currentStatus.toLowerCase()}`}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        {currentStatus}
                      </span>
                    </td>

                    <td>
                      <span className="date-cell">
                        {enrollment.enrollmentDate
                          ? new Date(enrollment.enrollmentDate).toLocaleDateString()
                          : enrollment.date || "N/A"}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        {/* Investigator Controls */}
                        {isUserInvestigator && currentStatus === "PENDING" && (
                          <>
                            <button
                              type="button"
                              className="primary-btn"
                              style={{ padding: "6px 12px", fontSize: "12px" }}
                              onClick={() => handleConsent(enrollment.id)}
                            >
                              Consent
                            </button>
                            <button
                              type="button"
                              className="edit-btn"
                              style={{ padding: "6px 12px", fontSize: "12px" }}
                              onClick={() => handleDecline(enrollment.id)}
                            >
                              Decline
                            </button>
                          </>
                        )}

                        {isUserInvestigator && currentStatus === "ENROLL" && (
                          <button
                            type="button"
                            className="edit-btn"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleWithdraw(enrollment.id)}
                          >
                            Withdraw
                          </button>
                        )}

                        {isUserInvestigator && (
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() =>
                              handleDelete(enrollment.id)
                            }
                          >
                            Delete
                          </button>
                        )}

                        {/* Participant Controls - Can only manage their own enrollment */}
                        {isUserParticipant && currentStatus === "PENDING" && (
                          <button
                            type="button"
                            className="delete-btn"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleDelete(enrollment.id)}
                          >
                            Cancel Request
                          </button>
                        )}

                        {isUserParticipant && currentStatus === "ENROLL" && (
                          <button
                            type="button"
                            className="edit-btn"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                            onClick={() => handleWithdraw(enrollment.id)}
                          >
                            Withdraw
                          </button>
                        )}

                        {isUserParticipant && (currentStatus === "DECLINED" || currentStatus === "WITHDRAWN") && (
                          <span
                            className="status-badge"
                            style={{ fontSize: "11px", opacity: 0.75 }}
                          >
                            Concluded
                          </span>
                        )}

                        {/* Auditor Read-only Indicator */}
                        {isUserAuditor && (
                          <span
                            className="status-badge status-verified"
                            style={{ fontSize: "11px" }}
                          >
                            Audited Record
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

export default TrialEnrollmentList;