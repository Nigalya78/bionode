import React, { useEffect, useState, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollEnhancer
 * Provides:
 * 1. Window scroll-to-top on route changes
 * 2. Real-time scroll progress indicator at the top of the viewport
 * 3. Animated Back-To-Top button with smooth scrolling
 * 4. IntersectionObserver-based Scroll Reveal system for elements with [data-reveal] or .reveal-on-scroll
 */
const ScrollEnhancer = () => {
  const location = useLocation();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const observerRef = useRef(null);

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [location.pathname]);

  // Handle scroll progress and back-to-top visibility
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalHeight =
            document.documentElement.scrollHeight - window.innerHeight;
          const currentScroll = window.scrollY;

          if (totalHeight > 0) {
            const progress = Math.min(
              100,
              Math.max(0, (currentScroll / totalHeight) * 100)
            );
            setScrollProgress(progress);
          } else {
            setScrollProgress(0);
          }

          setShowScrollTop(currentScroll > 260);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // IntersectionObserver for Scroll-on-reveal animations
  const setupObserver = useCallback(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      // Fallback if IntersectionObserver not supported: reveal all immediately
      document
        .querySelectorAll(".reveal-on-scroll, [data-reveal]")
        .forEach((el) => {
          el.classList.add("is-revealed");
        });
      return;
    }

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            // Unobserve once revealed for performance
            observerRef.current?.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -25px 0px",
      }
    );

    const elementsToReveal = document.querySelectorAll(
      ".reveal-on-scroll, [data-reveal]"
    );

    elementsToReveal.forEach((el) => {
      // If already in viewport on mount, reveal right away
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add("is-revealed");
      } else {
        observerRef.current?.observe(el);
      }
    });
  }, []);

  // Re-run observer on route changes and DOM mutations
  useEffect(() => {
    const timer = setTimeout(() => {
      setupObserver();
    }, 60);

    const mutationObserver = new MutationObserver(() => {
      setupObserver();
    });

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      clearTimeout(timer);
      mutationObserver.disconnect();
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [location.pathname, setupObserver]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Real-time Top Scroll Progress Bar */}
      <div
        className="scroll-progress-container"
        role="progressbar"
        aria-valuenow={Math.round(scrollProgress)}
        aria-valuemin="0"
        aria-valuemax="100"
        aria-label="Page scroll progress"
      >
        <div
          className="scroll-progress-bar"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Floating Animated Back-To-Top Button */}
      <button
        type="button"
        className={`scroll-to-top-btn ${showScrollTop ? "is-visible" : ""}`}
        onClick={scrollToTop}
        aria-label="Scroll back to top of page"
        title="Scroll to top"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="18 15 12 9 6 15" />
        </svg>
      </button>
    </>
  );
};

export default ScrollEnhancer;
