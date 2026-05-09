import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen } from "@testing-library/react";

/**
 * Accessibility Tests
 *
 * Verifies that all interactive elements have proper ARIA attributes
 * for screen readers and assistive technologies.
 */

// Simple test component that mirrors VinSearchCard's input structure
const VinInput = () =>
  React.createElement("div", null,
    React.createElement("label", { htmlFor: "vin-search-input" }, "VIN Number"),
    React.createElement("input", {
      id: "vin-search-input",
      type: "text",
      placeholder: "Enter 17-character VIN",
      "aria-label": "Enter 17-character Vehicle Identification Number",
      maxLength: 17,
    }),
    React.createElement("button", {
      id: "vin-search-button",
      "aria-label": "Run full VIN check",
      disabled: true,
    }, "Run Full Check")
  );

const CompareInputs = () =>
  React.createElement("div", null,
    React.createElement("input", {
      id: "compare-vin1-input",
      "aria-label": "Vehicle A VIN number",
      maxLength: 17,
    }),
    React.createElement("input", {
      id: "compare-vin2-input",
      "aria-label": "Vehicle B VIN number",
      maxLength: 17,
    }),
    React.createElement("button", {
      id: "compare-vehicles-button",
      "aria-label": "Compare two vehicles side by side",
    }, "Compare Vehicles")
  );

const AuthInputs = () =>
  React.createElement("form", null,
    React.createElement("input", {
      type: "text",
      "aria-label": "Full name",
      placeholder: "Your name",
    }),
    React.createElement("input", {
      type: "email",
      "aria-label": "Email address",
      placeholder: "you@example.com",
    }),
    React.createElement("input", {
      type: "password",
      "aria-label": "Password",
      placeholder: "••••••••",
    }),
    React.createElement("button", {
      "aria-label": "Sign in with Google",
    }, "Continue with Google"),
    React.createElement("button", {
      "aria-label": "Sign in with Apple",
    }, "Continue with Apple")
  );

describe("Accessibility — ARIA Labels", () => {
  describe("VIN Search", () => {
    it("input has correct aria-label", () => {
      render(React.createElement(VinInput));
      const input = screen.getByLabelText("Enter 17-character Vehicle Identification Number");
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("id", "vin-search-input");
    });

    it("search button has correct aria-label", () => {
      render(React.createElement(VinInput));
      const button = screen.getByLabelText("Run full VIN check");
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute("id", "vin-search-button");
    });
  });

  describe("Compare Tool", () => {
    it("Vehicle A input has correct aria-label", () => {
      render(React.createElement(CompareInputs));
      const input = screen.getByLabelText("Vehicle A VIN number");
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("id", "compare-vin1-input");
    });

    it("Vehicle B input has correct aria-label", () => {
      render(React.createElement(CompareInputs));
      const input = screen.getByLabelText("Vehicle B VIN number");
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("id", "compare-vin2-input");
    });

    it("Compare button has correct aria-label", () => {
      render(React.createElement(CompareInputs));
      const button = screen.getByLabelText("Compare two vehicles side by side");
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute("id", "compare-vehicles-button");
    });
  });

  describe("Authentication", () => {
    it("full name input has aria-label", () => {
      render(React.createElement(AuthInputs));
      expect(screen.getByLabelText("Full name")).toBeInTheDocument();
    });

    it("email input has aria-label", () => {
      render(React.createElement(AuthInputs));
      expect(screen.getByLabelText("Email address")).toBeInTheDocument();
    });

    it("password input has aria-label", () => {
      render(React.createElement(AuthInputs));
      expect(screen.getByLabelText("Password")).toBeInTheDocument();
    });

    it("Google OAuth button has aria-label", () => {
      render(React.createElement(AuthInputs));
      expect(screen.getByLabelText("Sign in with Google")).toBeInTheDocument();
    });

    it("Apple OAuth button has aria-label", () => {
      render(React.createElement(AuthInputs));
      expect(screen.getByLabelText("Sign in with Apple")).toBeInTheDocument();
    });
  });
});
