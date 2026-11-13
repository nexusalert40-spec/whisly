import { describe, expect, it } from "vitest";
import { stripeSubtotalMatches } from "./payment-validation";

describe("Stripe payment verification", () => {
  it("accepts the exact $0.99 subtotal in USD", () => {
    expect(stripeSubtotalMatches(99, "usd", 0.99, "USD")).toBe(true);
  });
  it("rejects a subtotal that differs from the selected pack", () => {
    expect(stripeSubtotalMatches(499, "usd", 0.99, "USD")).toBe(false);
  });
  it("rejects a different currency even with the same numeric amount", () => {
    expect(stripeSubtotalMatches(99, "eur", 0.99, "USD")).toBe(false);
  });
});
