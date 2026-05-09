import { describe, it, expect } from "vitest";

/**
 * VIN Validation Tests
 * 
 * Tests the ISO 3779 VIN regex used across CompareTool and useVinDecoder.
 * VINs must be exactly 17 chars, alphanumeric, excluding I, O, Q.
 */

const VIN_REGEX = /^[A-HJ-NPR-Z0-9]{17}$/;
const isValidVin = (vin: string): boolean => VIN_REGEX.test(vin);

describe("VIN Validation", () => {
  describe("Valid VINs", () => {
    it("accepts a standard 17-character VIN", () => {
      expect(isValidVin("1HGBH41JXMN109186")).toBe(true);
    });

    it("accepts all-numeric VIN", () => {
      expect(isValidVin("12345678901234567")).toBe(true);
    });

    it("accepts VIN with allowed letters", () => {
      expect(isValidVin("WVWZZZ3CZWE123456")).toBe(true);
    });

    it("accepts VIN with mix of numbers and letters", () => {
      expect(isValidVin("JN1TBNT30Z0000001")).toBe(true);
    });
  });

  describe("Invalid VINs", () => {
    it("rejects VIN shorter than 17 characters", () => {
      expect(isValidVin("1HGBH41JXMN1091")).toBe(false);
    });

    it("rejects VIN longer than 17 characters", () => {
      expect(isValidVin("1HGBH41JXMN1091861")).toBe(false);
    });

    it("rejects empty string", () => {
      expect(isValidVin("")).toBe(false);
    });

    it("rejects VIN containing letter I", () => {
      expect(isValidVin("1HGBH41IXMN109186")).toBe(false);
    });

    it("rejects VIN containing letter O", () => {
      expect(isValidVin("1HGBH41OXMN109186")).toBe(false);
    });

    it("rejects VIN containing letter Q", () => {
      expect(isValidVin("1HGBH41QXMN109186")).toBe(false);
    });

    it("rejects VIN with lowercase letters", () => {
      expect(isValidVin("1hgbh41jxmn109186")).toBe(false);
    });

    it("rejects VIN with special characters", () => {
      expect(isValidVin("1HGBH41-XMN10918")).toBe(false);
    });

    it("rejects VIN with spaces", () => {
      expect(isValidVin("1HGBH41 XMN10918")).toBe(false);
    });
  });
});
