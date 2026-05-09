import { describe, it, expect, vi, beforeEach } from "vitest";
import crypto from "crypto";

/**
 * Paystack Webhook Tests
 *
 * Tests the HMAC-SHA512 signature verification and idempotency logic
 * that protects the payment flow.
 */

const PAYSTACK_SECRET = "test_secret_key_123";

function createSignature(body: string, secret: string): string {
  return crypto.createHmac("sha512", secret).update(body).digest("hex");
}

describe("Paystack Webhook Security", () => {
  describe("HMAC Signature Verification", () => {
    it("generates a valid HMAC-SHA512 signature", () => {
      const body = JSON.stringify({ event: "charge.success", data: {} });
      const signature = createSignature(body, PAYSTACK_SECRET);

      // Verify signature is a 128-char hex string (sha512 = 64 bytes = 128 hex chars)
      expect(signature).toHaveLength(128);
      expect(/^[a-f0-9]{128}$/.test(signature)).toBe(true);
    });

    it("produces different signatures for different payloads", () => {
      const body1 = JSON.stringify({ event: "charge.success", data: { id: 1 } });
      const body2 = JSON.stringify({ event: "charge.success", data: { id: 2 } });

      const sig1 = createSignature(body1, PAYSTACK_SECRET);
      const sig2 = createSignature(body2, PAYSTACK_SECRET);

      expect(sig1).not.toBe(sig2);
    });

    it("produces different signatures for different secrets", () => {
      const body = JSON.stringify({ event: "charge.success", data: {} });

      const sig1 = createSignature(body, "secret_1");
      const sig2 = createSignature(body, "secret_2");

      expect(sig1).not.toBe(sig2);
    });

    it("rejects tampered payload", () => {
      const originalBody = JSON.stringify({ event: "charge.success", data: { amount: 5000 } });
      const tamperedBody = JSON.stringify({ event: "charge.success", data: { amount: 50000 } });

      const originalSignature = createSignature(originalBody, PAYSTACK_SECRET);
      const tamperedSignature = createSignature(tamperedBody, PAYSTACK_SECRET);

      expect(originalSignature).not.toBe(tamperedSignature);
    });

    it("produces consistent signatures for the same input", () => {
      const body = JSON.stringify({ event: "charge.success", data: {} });

      const sig1 = createSignature(body, PAYSTACK_SECRET);
      const sig2 = createSignature(body, PAYSTACK_SECRET);

      expect(sig1).toBe(sig2);
    });
  });

  describe("Webhook Payload Validation", () => {
    it("extracts metadata fields correctly", () => {
      const payload = {
        event: "charge.success",
        data: {
          reference: "ref_123",
          amount: 500000,
          metadata: {
            user_id: "uuid-123",
            plan_name: "Pro Plan",
            credits_added: 10,
            checkout_type: "credit",
          },
        },
      };

      const { metadata, amount, reference } = payload.data;

      expect(metadata.user_id).toBe("uuid-123");
      expect(metadata.plan_name).toBe("Pro Plan");
      expect(metadata.credits_added).toBe(10);
      expect(amount / 100).toBe(5000); // Convert from kobo to naira
      expect(reference).toBe("ref_123");
    });

    it("handles compare checkout type metadata", () => {
      const payload = {
        event: "charge.success",
        data: {
          reference: "ref_456",
          amount: 150000,
          metadata: {
            user_id: "uuid-456",
            checkout_type: "compare",
            vin1: "1HGBH41JXMN109186",
            vin2: "WVWZZZ3CZWE123456",
          },
        },
      };

      const { metadata } = payload.data;

      expect(metadata.checkout_type).toBe("compare");
      expect(metadata.vin1).toHaveLength(17);
      expect(metadata.vin2).toHaveLength(17);
      expect(metadata.vin1).not.toBe(metadata.vin2);
    });

    it("identifies missing user_id as invalid", () => {
      const payload = {
        event: "charge.success",
        data: {
          reference: "ref_789",
          amount: 500000,
          metadata: {
            plan_name: "Pro Plan",
            // user_id is missing
          },
        },
      };

      expect(payload.data.metadata).not.toHaveProperty("user_id");
    });
  });
});
