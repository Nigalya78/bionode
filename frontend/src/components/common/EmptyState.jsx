import React from "react";

const EmptyState = ({
  title = "No Data Found",
  message = "There are no records to display.",
}) => {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
        </svg>
      </div>

      <h3>{title}</h3>

      <p>{message}</p>
    </div>
  );
};

export default EmptyState;