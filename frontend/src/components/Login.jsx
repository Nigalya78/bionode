import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, clearError } from "../store/slices/authSlice";
import { AlertWarningIcon } from "./common/Icons";

const Login = () => {
  const dispatch = useDispatch();

  const { loading, error } = useSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    dispatch(
      loginUser({
        email,
        password,
      })
    );
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);

    if (error) {
      dispatch(clearError());
    }
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);

    if (error) {
      dispatch(clearError());
    }
  };

  return (
    <div className="login-container">
      {/* Background Decorative Biotech Lattice */}
      <div className="auth-bg-ambient" aria-hidden="true">
        <div className="auth-ambient-glow top-left" />
        <div className="auth-ambient-glow bottom-right" />
      </div>

      <div className="login-card auth-fade-in" data-reveal="scale-up">
        {/* Brand Header */}
        <div className="auth-brand-header">
          <div className="auth-brand-logo" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" />
            </svg>
          </div>
          <h1>Bionode</h1>
          <p className="login-subtitle">
            Clinical Trial Management System
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate={false}>
          {/* Email Input */}
          <div className="form-group">
            <label htmlFor="email">
              Email Address
            </label>
            <div className="input-with-icon">
              <span className="input-prefix-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
              </span>
              <input
                id="email"
                type="email"
                value={email}
                onChange={handleEmailChange}
                placeholder="investigator@bionode.com"
                required
              />
            </div>
          </div>

          {/* Password Input with Visibility Toggle */}
          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>
            <div className="input-with-icon">
              <span className="input-prefix-icon" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              </span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter your security token"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                tabIndex="-1"
              >
                {showPassword ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              className="error-message"
              role="alert"
            >
              <span className="error-icon" aria-hidden="true">
                <AlertWarningIcon size={14} />
              </span>
              <span>{error}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="auth-submit-btn"
          >
            {loading ? (
              <span className="btn-spinner-content">
                <span className="btn-spinner" aria-hidden="true" />
                Authenticating...
              </span>
            ) : (
              "Secure Login"
            )}
          </button>
        </form>

        <p className="register-link">
          Don't have an account?{" "}
          <Link to="/register">Register</Link>
        </p>

        {/* Security / System Footer Note */}
        <div className="auth-card-footer">
          <span className="auth-security-badge">
            <span className="shield-dot" aria-hidden="true" />
            256-bit Encrypted GCP Clinical Protocol Hub
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;