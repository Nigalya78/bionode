import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckIcon, TrialsIcon, BioNodeLogo } from "../common/Icons";

const LandingPage = () => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLearnMore = () => {
    setMobileMenuOpen(false);
    const section = document.getElementById("features");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  return (
    <div className="landing-page">
      {/* Ambient background particles and glow */}
      <div className="landing-ambient-bg" aria-hidden="true">
        <div className="landing-glow-orb orb-1" />
        <div className="landing-glow-orb orb-2" />
        <div className="landing-glow-orb orb-3" />
      </div>

      {/* =========================================
          LANDING NAVBAR
          ========================================= */}
      <header className="landing-navbar">
        <div className="landing-navbar-container">
          <Link to="/" className="landing-brand" onClick={closeMobileMenu}>
            <span className="brand-symbol" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07M8.46 8.46a5 5 0 0 0 0 7.07" />
              </svg>
            </span>
            <span className="brand-name">BioNode</span>
            <span className="brand-pill">CTMS</span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="landing-nav-links" aria-label="Main Navigation">
            <a href="#hero" className="landing-nav-link">Home</a>
            <a href="#features" className="landing-nav-link">Features</a>
            <a href="#about" className="landing-nav-link">About</a>
          </nav>

          <div className="landing-nav-actions">
            <Link to="/login" className="landing-btn-secondary">
              Login
            </Link>
            <Link to="/register" className="landing-btn-primary">
              Get Started
            </Link>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              className="landing-mobile-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <div className={`landing-mobile-drawer ${mobileMenuOpen ? "is-open" : ""}`}>
          <a href="#hero" className="landing-mobile-link" onClick={closeMobileMenu}>Home</a>
          <a href="#features" className="landing-mobile-link" onClick={closeMobileMenu}>Features</a>
          <a href="#about" className="landing-mobile-link" onClick={closeMobileMenu}>About</a>
          <div className="landing-mobile-buttons">
            <Link to="/login" className="landing-btn-secondary full-width" onClick={closeMobileMenu}>
              Login
            </Link>
            <Link to="/register" className="landing-btn-primary full-width" onClick={closeMobileMenu}>
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* =========================================
          HERO SECTION
          ========================================= */}
      <section id="hero" className="landing-hero-section">
        <div className="landing-hero-container">
          <div className="landing-hero-content" data-reveal="fade-up">
            <div className="hero-badge">
              <span className="badge-pulse" aria-hidden="true" />
              Next-Gen Clinical Trial Data Platform
            </div>

            <h1 className="hero-title">
              Advancing Clinical Research Together
            </h1>

            <p className="hero-subtitle">
              A unified platform to manage clinical trials, participants, and
              safety data — for a healthier tomorrow.
            </p>

            <div className="hero-cta-group">
              <button
                type="button"
                className="hero-btn-primary"
                onClick={() => navigate("/register")}
              >
                Get Started
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>

              <button
                type="button"
                className="hero-btn-secondary"
                onClick={handleLearnMore}
              >
                Learn More
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>
            </div>

            <div className="hero-compliance-badges">
              <span className="compliance-tag">
                <span className="check-dot"><CheckIcon size={12} /></span> GCP & 21 CFR Part 11 Aligned
              </span>
              <span className="compliance-tag">
                <span className="check-dot"><CheckIcon size={12} /></span> Role-Governed Access
              </span>
              <span className="compliance-tag">
                <span className="check-dot"><CheckIcon size={12} /></span> Real-Time Telemetry
              </span>
            </div>
          </div>

          {/* Biotech Graphic Visual */}
          <div className="landing-hero-visual" data-reveal="fade-left" aria-hidden="true">
            <div className="biotech-visual-card">
              <div className="visual-glow-ring" />
              
              <svg className="biotech-dna-graphic" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="primaryGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#39E69A" />
                    <stop offset="50%" stopColor="#2FD18A" />
                    <stop offset="100%" stopColor="#176B4D" />
                  </linearGradient>
                  <linearGradient id="cardGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#143026" stopOpacity="0.85" />
                    <stop offset="100%" stopColor="#0B1D16" stopOpacity="0.95" />
                  </linearGradient>
                  <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>

                {/* Outer molecular orbit rings */}
                <circle cx="200" cy="200" r="160" stroke="#1E3A30" strokeWidth="1.5" strokeDasharray="6 8" opacity="0.6" />
                <circle cx="200" cy="200" r="115" stroke="#2FD18A" strokeWidth="1" strokeDasharray="4 6" opacity="0.4" />
                <circle cx="200" cy="200" r="70" stroke="#39E69A" strokeWidth="1" opacity="0.3" />

                {/* Central molecular core */}
                <circle cx="200" cy="200" r="28" fill="url(#primaryGradient)" filter="url(#glow)" opacity="0.9" />
                <circle cx="200" cy="200" r="16" fill="#07130F" />
                <circle cx="200" cy="200" r="8" fill="#39E69A" />

                {/* Molecular Nodes and Connectors */}
                {/* Node 1 - Top Left */}
                <line x1="200" y1="200" x2="105" y2="105" stroke="#2FD18A" strokeWidth="2" opacity="0.75" />
                <circle cx="105" cy="105" r="16" fill="#10251D" stroke="#2FD18A" strokeWidth="2" filter="url(#glow)" />
                <circle cx="105" cy="105" r="6" fill="#39E69A" />

                {/* Node 2 - Top Right */}
                <line x1="200" y1="200" x2="295" y2="105" stroke="#2FD18A" strokeWidth="2" opacity="0.75" />
                <circle cx="295" cy="105" r="20" fill="#10251D" stroke="#39E69A" strokeWidth="2" filter="url(#glow)" />
                <circle cx="295" cy="105" r="8" fill="#2FD18A" />

                {/* Node 3 - Bottom Left */}
                <line x1="200" y1="200" x2="105" y2="295" stroke="#176B4D" strokeWidth="2" opacity="0.8" />
                <circle cx="105" cy="295" r="18" fill="#10251D" stroke="#176B4D" strokeWidth="2" />
                <circle cx="105" cy="295" r="7" fill="#2FD18A" />

                {/* Node 4 - Bottom Right */}
                <line x1="200" y1="200" x2="295" y2="295" stroke="#2FD18A" strokeWidth="2" opacity="0.75" />
                <circle cx="295" cy="295" r="15" fill="#10251D" stroke="#2FD18A" strokeWidth="2" filter="url(#glow)" />
                <circle cx="295" cy="295" r="5" fill="#39E69A" />

                {/* Secondary satellite nodes */}
                <circle cx="200" cy="40" r="10" fill="#143026" stroke="#2FD18A" strokeWidth="1.5" />
                <circle cx="200" cy="360" r="10" fill="#143026" stroke="#2FD18A" strokeWidth="1.5" />
                <circle cx="40" cy="200" r="9" fill="#143026" stroke="#176B4D" strokeWidth="1.5" />
                <circle cx="360" cy="200" r="11" fill="#143026" stroke="#39E69A" strokeWidth="1.5" />

                {/* Particle points */}
                <circle cx="150" cy="70" r="2.5" fill="#39E69A" opacity="0.8" />
                <circle cx="250" cy="70" r="2" fill="#2FD18A" opacity="0.7" />
                <circle cx="70" cy="160" r="3" fill="#39E69A" opacity="0.6" />
                <circle cx="330" cy="150" r="2.5" fill="#2FD18A" opacity="0.8" />
                <circle cx="80" cy="240" r="2" fill="#2FD18A" opacity="0.6" />
                <circle cx="320" cy="250" r="3" fill="#39E69A" opacity="0.9" />
                <circle cx="150" cy="330" r="2.5" fill="#2FD18A" opacity="0.7" />
                <circle cx="250" cy="330" r="2" fill="#39E69A" opacity="0.8" />
              </svg>

              {/* Floating Metric Card Overlay */}
              <div className="visual-floating-badge top-left">
                <span className="badge-icon"><TrialsIcon size={14} /></span>
                <div>
                  <div className="badge-label">Trial Protocol</div>
                  <div className="badge-value">Active & Enrolling</div>
                </div>
              </div>

              <div className="visual-floating-badge bottom-right">
                <span className="badge-icon-green"><CheckIcon size={14} /></span>
                <div>
                  <div className="badge-label">Audit Verification</div>
                  <div className="badge-value">100% Verified</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          FEATURES HIGHLIGHT SECTION (EXACTLY 3)
          ========================================= */}
      <section id="features" className="landing-features-section">
        <div className="landing-section-header" data-reveal="fade-up">
          <span className="section-eyebrow">CORE CAPABILITIES</span>
          <h2 className="section-title">Built for Modern Clinical Science</h2>
          <p className="section-subtitle">
            Enterprise-grade workflow tools purposefully engineered to streamline trial operations,
            subject participation, and regulatory surveillance.
          </p>
        </div>

        <div className="landing-features-grid stagger-children">
          {/* Feature 1 */}
          <div className="feature-card" data-reveal="fade-up" style={{ "--reveal-delay": "100ms" }}>
            <div className="feature-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <h3 className="feature-title">Manage Clinical Trials</h3>
            <p className="feature-text">
              Maintain protocol lifecycles from Planning to Completion. Monitor enrollment capacity,
              study phases, and investigator ownership with precision.
            </p>
            <div className="feature-footer">
              <span className="feature-tag">Multi-Phase Tracking</span>
              <span className="feature-tag">Capacity Metrics</span>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="feature-card" data-reveal="fade-up" style={{ "--reveal-delay": "200ms" }}>
            <div className="feature-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <h3 className="feature-title">Simplify Participant Enrollment</h3>
            <p className="feature-text">
              Streamline patient cohort onboarding with structured consent tracking. Manage participant
              status seamlessly across Enrolled, Pending, Declined, or Withdrawn states.
            </p>
            <div className="feature-footer">
              <span className="feature-tag">Consent Workflow</span>
              <span className="feature-tag">Participant Privacy</span>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="feature-card" data-reveal="fade-up" style={{ "--reveal-delay": "300ms" }}>
            <div className="feature-icon-wrapper">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </div>
            <h3 className="feature-title">Monitor Safety & Observations</h3>
            <p className="feature-text">
              Record clinical telemetry including blood pressure, vitals, and laboratory data. Rapidly
              surveil adverse events with immediate hospitalization alerts and audit verifications.
            </p>
            <div className="feature-footer">
              <span className="feature-tag">Adverse Events</span>
              <span className="feature-tag">Audit Verification</span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          ABOUT SECTION
          ========================================= */}
      <section id="about" className="landing-about-section">
        <div className="landing-about-card" data-reveal="fade-up">
          <div className="about-content">
            <span className="section-eyebrow">ABOUT BIONODE</span>
            <h2 className="about-title">Pioneering Clinical Research Integrity</h2>
            <p className="about-text">
              BioNode is designed for research hospitals, biotechnology sponsors, and contract research
              organizations. By unifying trial protocol orchestration, participant consent workflows,
              clinical observations, and regulatory audit verifications in a single dark-mode environment,
              BioNode empowers clinical teams to accelerate medical discovery with uncompromised data integrity.
            </p>
            <div className="about-roles-row">
              <div className="about-role-item" data-reveal="scale-up" style={{ "--reveal-delay": "100ms" }}>
                <span className="role-dot investigator" />
                <strong>Clinical Investigator</strong>
                <span>Protocol orchestration & observation recording</span>
              </div>
              <div className="about-role-item" data-reveal="scale-up" style={{ "--reveal-delay": "200ms" }}>
                <span className="role-dot participant" />
                <strong>Trial Participant</strong>
                <span>Study enrollment & safety event reporting</span>
              </div>
              <div className="about-role-item" data-reveal="scale-up" style={{ "--reveal-delay": "300ms" }}>
                <span className="role-dot auditor" />
                <strong>Compliance Auditor</strong>
                <span>Independent review, verification & flag controls</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          LANDING FOOTER
          ========================================= */}
      <footer className="landing-footer" data-reveal="fade-up">
        <div className="landing-footer-container">
          <div className="footer-brand">
            <div className="landing-brand">
              <span className="brand-symbol" aria-hidden="true"><BioNodeLogo size={22} /></span>
              <span className="brand-name">BioNode</span>
            </div>
            <p className="footer-tagline">
              Clinical Trial Management System — Advancing healthcare through modern technology.
            </p>
          </div>

          <div className="footer-links">
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
            <a href="#hero">Back to Top</a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} BioNode Clinical Trial Management System. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
