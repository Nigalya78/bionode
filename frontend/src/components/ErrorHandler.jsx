import React from "react";
import { AlertWarningIcon, AlertSuccessIcon } from "./common/Icons";

const ErrorHandler = ({ error, success, onClear }) => {
  if (!error && !success) {
    return null;
  }

  const isError = Boolean(error);
  const message = error || success;

  return (
    <div
      role="alert"
      className={`alert-message ${
        isError
          ? "alert-error"
          : "alert-success"
      }`}
    >
      <div className="alert-content-group">
        <span className="alert-status-icon" aria-hidden="true">
          {isError ? <AlertWarningIcon size={16} /> : <AlertSuccessIcon size={16} />}
        </span>
        <span className="alert-text">{message}</span>
      </div>

      {onClear && (
        <button
          type="button"
          className="alert-close"
          aria-label="Close alert"
          onClick={onClear}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default ErrorHandler;