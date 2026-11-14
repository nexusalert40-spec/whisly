import { describe, expect, it } from "vitest";
import { MAX_RECORDING_SECONDS, normaliseSupportAmount, normaliseWholeSupportAmount, PLANS, SUPPORT_PRICE_ID, WITHDRAWAL_MINIMUM_CREDITS, withdrawalUsd } from "./plans";

describe("plans & limits", () => {
  it("recordings max out at 3 minutes", () => {
    expect(MAX_RECORDING_SECONDS).toBe(180);
  });
  it("plan durations", () => {
    expect(PLANS.month_1.days).toBe(30);
    expect(PLANS.month_6.days).toBe(180);
    expect(PLANS.year_1.days).toBe(365);
  });
  it("support amount bounds", () => {
    expect(normaliseSupportAmount(0.5)).toBeNull();
    expect(normaliseSupportAmount(101)).toBeNull();
    expect(normaliseSupportAmount(5)).toBe("5.00");
  });
  it("open support uses whole dollars and a tracked Stripe price", () => {
    expect(normaliseWholeSupportAmount(1)).toBe(1);
    expect(normaliseWholeSupportAmount(100)).toBe(100);
    expect(normaliseWholeSupportAmount(5.5)).toBeNull();
    expect(normaliseWholeSupportAmount(101)).toBeNull();
    expect(SUPPORT_PRICE_ID).toBe("price_1UbeUwE1dMWSbrhFRORFMGqp");
  });
  it("withdrawals use 1 Whisly = 1 USD with a 100 USD minimum", () => {
    expect(WITHDRAWAL_MINIMUM_CREDITS).toBe(100);
    expect(withdrawalUsd(99)).toBeNull();
    expect(withdrawalUsd(100)).toBe(100);
    expect(withdrawalUsd(150)).toBe(150);
  });
});

import { CREDIT_PACKS, CRYPTO_WALLETS, PAYONEER_URL, isValidTxHash } from "./plans";
describe("credits & crypto", () => {
  it("credit pack 100 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_100.credits).toBe(100);
    expect(CREDIT_PACKS.pack_100.price).toBe("0.99");
  });
  it("credit pack 550 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_550.credits).toBe(550);
    expect(CREDIT_PACKS.pack_550.price).toBe("4.99");
  });
  it("credit pack 1200 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_1200.credits).toBe(1200);
    expect(CREDIT_PACKS.pack_1200.price).toBe("9.99");
  });
  it("every credit pack uses a Stripe price", () => {
    expect(Object.values(CREDIT_PACKS).every((pack) => pack.priceId.startsWith("price_"))).toBe(true);
  });
  it("uses the supplied Payoneer checkout link", () => {
    expect(PAYONEER_URL).toBe("https://link.payoneer.com/Token?t=50BCB12FA8A3454EB4F8505B9A23A085&src=pl");
  });
  it("wallet addresses", () => {
    expect(CRYPTO_WALLETS.eth_arbitrum.address).toBe("0x753Db4F99846DAfc585bcA3cA124821d0D7dF63F");
    expect(CRYPTO_WALLETS.btc.address).toBe("bc1q368d2erhav6qzh7pwv7evtju66jea7d3r7qtae");
  });
  it("tx hash shape", () => {
    expect(isValidTxHash("eth_arbitrum", "0x" + "a".repeat(64))).toBe(true);
    expect(isValidTxHash("eth_arbitrum", "a".repeat(64))).toBe(false);
    expect(isValidTxHash("btc", "b".repeat(64))).toBe(true);
    expect(isValidTxHash("btc", "xyz")).toBe(false);
  });
});
