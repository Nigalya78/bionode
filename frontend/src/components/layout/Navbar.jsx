import React, { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/slices/authSlice";
import {
  isParticipant,
  formatRoleLabel,
  formatRoleBadge,
} from "../../utils/rbac";

import {
  DashboardIcon,
  TrialsIcon,
  EnrollmentsIcon,
  ObservationsIcon,
  SafetyIcon,
} from "../common/Icons";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, role: authRole } = useSelector((state) => state.auth || {});

  const role =
    authRole ||
    user?.role ||
    localStorage.getItem("role") ||
    "";

  const isUserParticipant = isParticipant(role);
  const canAccessObservations = !isUserParticipant;

  const displayName =
    user?.name ||
    user?.username ||
    (user?.email ? user.email.split("@")[0] : "Researcher");

  const userInitial = displayName ? displayName.charAt(0).toUpperCase() : "B";

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await dispatch(logout());
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* MOBILE TOPBAR (Shown only on screen <= 960px) */}
      <header className="mobile-header-bar" role="banner">
        <Link to="/dashboard" className="mobile-brand" onClick={closeMobileMenu}>
          <div className="brand-logo-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" />
            </svg>
          </div>
          <span className="brand-text">BioNode</span>
          <span className="brand-pill">CTMS</span>
        </Link>

        <div className="mobile-header-actions">
          {role && (
            <span className="user-role-badge">
              <span className="user-role-indicator" aria-hidden="true" />
              {formatRoleBadge(role)}
            </span>
          )}
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* MOBILE BACKDROP */}
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR NAVIGATION: PRIMARY <nav> ELEMENT */}
      <nav
        className={`navbar app-sidebar ${mobileMenuOpen ? "sidebar-mobile-open" : ""}`}
        aria-label="Main Navigation"
      >
        {/* SIDEBAR BRAND HEADER */}
        <div className="sidebar-brand-wrapper">
          <Link to="/dashboard" className="navbar-brand sidebar-brand" onClick={closeMobileMenu}>
            <div className="brand-logo-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" />
              </svg>
            </div>
            <div className="brand-info-col">
              <div className="brand-title-row">
                <span className="brand-text">BioNode</span>
                <span className="brand-dot" aria-hidden="true" />
              </div>
              <span className="brand-subtext">Clinical Trial Management</span>
            </div>
          </Link>
        </div>

        {/* USER PROFILE CARD */}
        <div className="sidebar-profile-card">
          <div className="user-avatar sidebar-avatar" aria-hidden="true">
            {userInitial}
          </div>
          <div className="sidebar-profile-meta">
            <div className="navbar-user-name sidebar-user-name" title={displayName}>
              {displayName}
            </div>
            {role && (
              <span
                className="user-role-badge navbar-role-badge sidebar-role-badge"
                title={formatRoleLabel(role)}
              >
                <span className="user-role-indicator" aria-hidden="true" />
                <span className="role-badge-text">{formatRoleBadge(role)}</span>
              </span>
            )}
          </div>
        </div>

        {/* NAVIGATION LINKS SECTION */}
        <div className="sidebar-nav-section">
          <div className="sidebar-section-title">CLINICAL PROTOCOLS</div>
          <div className="navbar-links sidebar-links-list">
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={closeMobileMenu}
            >
              <span className="nav-link-icon" aria-hidden="true">
                <DashboardIcon size={16} />
              </span>
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/trials"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={closeMobileMenu}
            >
              <span className="nav-link-icon" aria-hidden="true">
                <TrialsIcon size={16} />
              </span>
              <span>{isUserParticipant ? "Browse Trials" : "Clinical Trials"}</span>
            </NavLink>

            <NavLink
              to="/enrollments"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={closeMobileMenu}
            >
              <span className="nav-link-icon" aria-hidden="true">
                <EnrollmentsIcon size={16} />
              </span>
              <span>{isUserParticipant ? "My Enrollments" : "Enrollments"}</span>
            </NavLink>

            {canAccessObservations && (
              <NavLink
                to="/observations"
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
                onClick={closeMobileMenu}
              >
                <span className="nav-link-icon" aria-hidden="true">
                  <ObservationsIcon size={16} />
                </span>
                <span>Observations</span>
              </NavLink>
            )}

            <NavLink
              to="/safety"
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={closeMobileMenu}
            >
              <span className="nav-link-icon" aria-hidden="true">
                <SafetyIcon size={16} />
              </span>
              <span>{isUserParticipant ? "Safety & Symptoms" : "Safety"}</span>
            </NavLink>
          </div>
        </div>

        {/* SIDEBAR FOOTER & SYSTEM TELEMETRY */}
        <div className="sidebar-footer">
          

          {/* LOGOUT BUTTON: PROMINENT, FUNCTIONAL, TEST-COMPATIBLE */}
          <button
            type="button"
            className="logout-btn sidebar-logout-btn"
            onClick={handleLogout}
            title="Sign out of BioNode"
            aria-label="Logout"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="logout-svg"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span className="logout-text">Logout</span>
          </button>
        </div>
      </nav>
    </>
  );
};

export default Navbar;