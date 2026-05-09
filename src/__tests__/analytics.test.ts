import { describe, it, expect, vi, beforeEach } from "vitest";
import { analytics, AnalyticsEvents } from "@/lib/analytics";

describe("Analytics Utility", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
  });

  describe("trackEvent", () => {
    it("does not throw when called with valid event name", () => {
      expect(() => analytics.trackEvent("test_event")).not.toThrow();
    });

    it("does not throw when called with properties", () => {
      expect(() =>
        analytics.trackEvent("test_event", { key: "value", count: 42 })
      ).not.toThrow();
    });

    it("accepts null property values", () => {
      expect(() =>
        analytics.trackEvent("test_event", { key: null })
      ).not.toThrow();
    });

    it("accepts boolean property values", () => {
      expect(() =>
        analytics.trackEvent("test_event", { success: true })
      ).not.toThrow();
    });
  });

  describe("trackPageView", () => {
    it("does not throw when called with a path", () => {
      expect(() => analytics.trackPageView("/dashboard")).not.toThrow();
    });
  });

  describe("identify", () => {
    it("does not throw when called with user ID", () => {
      expect(() => analytics.identify("user-123")).not.toThrow();
    });

    it("does not throw when called with traits", () => {
      expect(() =>
        analytics.identify("user-123", { email: "test@example.com" })
      ).not.toThrow();
    });
  });

  describe("AnalyticsEvents constants", () => {
    it("has all expected event names defined", () => {
      expect(AnalyticsEvents.VIN_SEARCH).toBe("vin_search");
      expect(AnalyticsEvents.VIN_DECODE_SUCCESS).toBe("vin_decode_success");
      expect(AnalyticsEvents.VIN_DECODE_ERROR).toBe("vin_decode_error");
      expect(AnalyticsEvents.FULL_REPORT_REQUESTED).toBe("full_report_requested");
      expect(AnalyticsEvents.FULL_REPORT_SUCCESS).toBe("full_report_success");
      expect(AnalyticsEvents.FULL_REPORT_ERROR).toBe("full_report_error");
      expect(AnalyticsEvents.PDF_DOWNLOADED).toBe("pdf_downloaded");
      expect(AnalyticsEvents.COMPARE_STARTED).toBe("compare_started");
      expect(AnalyticsEvents.COMPARE_COMPLETED).toBe("compare_completed");
      expect(AnalyticsEvents.CHECKOUT_STARTED).toBe("checkout_started");
      expect(AnalyticsEvents.PURCHASE_COMPLETED).toBe("purchase_completed");
      expect(AnalyticsEvents.LOGIN).toBe("login");
      expect(AnalyticsEvents.SIGNUP).toBe("signup");
      expect(AnalyticsEvents.LOGOUT).toBe("logout");
      expect(AnalyticsEvents.PAGE_VIEW).toBe("page_view");
    });

    it("has immutable event names (const assertion)", () => {
      // TypeScript enforces this at compile time via `as const`,
      // but we verify at runtime that values are strings
      const events = Object.values(AnalyticsEvents);
      events.forEach((event) => {
        expect(typeof event).toBe("string");
        expect(event.length).toBeGreaterThan(0);
      });
    });
  });
});
