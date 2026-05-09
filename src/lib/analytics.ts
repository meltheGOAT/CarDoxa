/**
 * Analytics Event Tracking Utility
 *
 * A provider-agnostic analytics layer. Currently logs to console in development.
 * Swap the `trackEvent` implementation with your preferred provider:
 *   - Google Analytics: gtag('event', name, properties)
 *   - PostHog: posthog.capture(name, properties)
 *   - Vercel Analytics: track(name, properties)
 *
 * Usage:
 *   import { analytics } from '@/lib/analytics';
 *   analytics.trackEvent('vin_search', { vin: '...', source: 'homepage' });
 */

type EventProperties = Record<string, string | number | boolean | null>;

interface AnalyticsProvider {
  trackEvent: (name: string, properties?: EventProperties) => void;
  trackPageView: (path: string) => void;
  identify: (userId: string, traits?: EventProperties) => void;
}

// Console-based provider for development — swap with a real provider for production
const consoleProvider: AnalyticsProvider = {
  trackEvent(name, properties) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] Event: ${name}`, properties || {});
    }
  },

  trackPageView(path) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] Page View: ${path}`);
    }
  },

  identify(userId, traits) {
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] Identify: ${userId}`, traits || {});
    }
  },
};

// Export a singleton — replace `consoleProvider` with your real provider
export const analytics: AnalyticsProvider = consoleProvider;

// ──────────────────────────────────────────────
// Pre-defined Event Names (type-safe constants)
// ──────────────────────────────────────────────

export const AnalyticsEvents = {
  // Search & Decode
  VIN_SEARCH: "vin_search",
  VIN_DECODE_SUCCESS: "vin_decode_success",
  VIN_DECODE_ERROR: "vin_decode_error",

  // Reports
  FULL_REPORT_REQUESTED: "full_report_requested",
  FULL_REPORT_SUCCESS: "full_report_success",
  FULL_REPORT_ERROR: "full_report_error",
  PDF_DOWNLOADED: "pdf_downloaded",

  // Compare
  COMPARE_STARTED: "compare_started",
  COMPARE_COMPLETED: "compare_completed",

  // Purchases
  CHECKOUT_STARTED: "checkout_started",
  PURCHASE_COMPLETED: "purchase_completed",

  // Auth
  LOGIN: "login",
  SIGNUP: "signup",
  LOGOUT: "logout",

  // Navigation
  PAGE_VIEW: "page_view",
} as const;
