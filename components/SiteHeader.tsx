"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuoteModal } from "@/components/QuoteModalContext";

const NAV_LINKS = [
  { label: "Home", href: "#home", path: "home", active: true },
  { label: "About", href: "#about", path: "about", active: false },
  { label: "Services", href: "#solutions-section", path: "services", active: false },
  { label: "Calculator", href: "#calculator-section", path: "calculator", active: false },
  { label: "Resources", href: "#resources", path: "resources", active: false },
  { label: "Contact", href: "#quote-section", path: "contact", active: false },
] as const;

export function SiteHeader() {
  const { openQuoteModal } = useQuoteModal();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const toggleButtonRef = useRef<HTMLButtonElement | null>(null);
  const firstMenuLinkRef = useRef<HTMLAnchorElement | null>(null);
  const lastMenuLinkRef = useRef<HTMLAnchorElement | null>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMobileMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        toggleButtonRef.current?.focus({ preventScroll: true });
      });
    }
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      firstMenuLinkRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
        return;
      }

      if (event.key === "Tab") {
        const firstLink = firstMenuLinkRef.current;
        const lastLink = lastMenuLinkRef.current;
        const toggleBtn = toggleButtonRef.current;
        if (!firstLink || !lastLink || !toggleBtn) {
          return;
        }
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === toggleBtn) {
            event.preventDefault();
            lastLink.focus();
          } else if (active === firstLink) {
            event.preventDefault();
            toggleBtn.focus();
          }
        } else {
          if (active === lastLink) {
            event.preventDefault();
            toggleBtn.focus();
          } else if (active === toggleBtn) {
            event.preventDefault();
            firstLink.focus();
          }
        }
      }
    };

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    mediaQuery.addEventListener("change", handleMediaChange);

    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      mediaQuery.removeEventListener("change", handleMediaChange);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [mobileMenuOpen, closeMenu]);

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/90 backdrop-blur-xl border-b border-surface-container-high/60 shadow-[0_2px_12px_rgba(0,69,70,0.06)] transition-all duration-300">
      <div className="h-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-3 sm:gap-6">
        <a
          className="flex items-center gap-3 shrink-0 group"
          data-path="home"
          href="#home"
          onClick={() => {
            if (mobileMenuOpen) closeMenu(false);
          }}
        >
          <img
            alt="Solar Prowess - Switch To Solar"
            className="h-11 md:h-12 w-auto object-contain rounded-md shadow-sm transition-transform duration-300 group-hover:scale-105"
            src="/images/logo.webp"
          />
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-4 lg:gap-8"
          data-active-classes="text-primary font-label-lg"
        >
          {NAV_LINKS.map((item) =>
            item.active ? (
              <a
                key={item.href}
                aria-current="page"
                className="whitespace-nowrap transition-colors text-primary font-label-lg font-bold relative after:content-[''] after:absolute after:-bottom-1.5 after:left-0 after:w-full after:h-0.5 after:bg-gradient-to-r after:from-emerald-500 after:to-teal-600 after:rounded-full"
                data-path={item.path}
                href={item.href}
              >
                {item.label}
              </a>
            ) : (
              <a
                key={item.href}
                className="whitespace-nowrap font-body-sm text-body-sm font-bold text-on-surface-variant hover:text-emerald-700 transition-colors"
                data-path={item.path}
                href={item.href}
              >
                {item.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
          <button
            type="button"
            aria-haspopup="dialog"
            aria-controls="quote-popup"
            data-open-quote=""
            onClick={(e) => {
              if (mobileMenuOpen) closeMenu(false);
              openQuoteModal({ opener: e.currentTarget });
            }}
            className="relative group overflow-hidden px-4 sm:px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-800 text-white font-label-lg text-label-lg transition-all duration-300 shadow-[0_4px_16px_rgba(16,185,129,0.28)] hover:shadow-[0_6px_22px_rgba(16,185,129,0.4)] active:scale-95 flex items-center gap-2"
          >
            <span className="relative z-10">Get A Free Quote</span>
            <svg
              aria-hidden="true"
              className="ui-icon text-[18px] relative z-10 group-hover:translate-x-0.5 transition-transform"
              viewBox="0 0 24 24"
            >
              <use href="#sp-icon-arrow_forward" />
            </svg>
            <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
          </button>

          <button
            ref={toggleButtonRef}
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-emerald-200/70 bg-surface-container-lowest text-primary hover:bg-emerald-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c64]"
          >
            {mobileMenuOpen ? (
              <svg
                aria-hidden="true"
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-20 bottom-0 bg-emerald-950/35 md:hidden"
            onClick={() => closeMenu(true)}
          />
          <nav
            id="mobile-nav-menu"
            aria-label="Mobile navigation"
            className="md:hidden fixed inset-x-0 top-20 z-50 bg-surface border-b border-surface-container-high shadow-[0_12px_28px_rgba(0,69,70,0.14)] px-6 py-4"
          >
            <ul className="flex flex-col divide-y divide-emerald-100/80">
              {NAV_LINKS.map((item, idx) => (
                <li key={item.href}>
                  <a
                    ref={
                      idx === 0
                        ? firstMenuLinkRef
                        : idx === NAV_LINKS.length - 1
                          ? lastMenuLinkRef
                          : undefined
                    }
                    href={item.href}
                    data-path={item.path}
                    aria-current={item.active ? "page" : undefined}
                    onClick={() => closeMenu(false)}
                    className={`flex items-center justify-between min-h-[44px] py-2.5 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007c64] ${
                      item.active
                        ? "text-primary font-label-lg"
                        : "font-body-md text-on-surface-variant hover:text-emerald-700"
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
