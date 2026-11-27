import { describe, expect, it } from "vitest";
import { CREDIT_PACKS, CRYPTO_WALLETS, MAX_RECORDING_SECONDS, normaliseSupportAmount, normaliseWholeSupportAmount, PLANS, WITHDRAWAL_MINIMUM_CREDITS, isValidTxHash, withdrawalUsd } from "./plans";

describe("plans & limits", () => {
  it("recordings max out at 3 minutes", () => {
    expect(MAX_RECORDING_SECONDS).toBe(180);
  });
  it("uses the agreed plan durations and prices", () => {
    expect(PLANS.month_1).toMatchObject({ days: 30, price: "4.99" });
    expect(PLANS.month_6).toMatchObject({ days: 180, price: "19.99" });
    expect(PLANS.year_1).toMatchObject({ days: 365, price: "34.99" });
  });
  it("support amount bounds", () => {
    expect(normaliseSupportAmount(0.5)).toBeNull();
    expect(normaliseSupportAmount(101)).toBeNull();
    expect(normaliseSupportAmount(5)).toBe("5.00");
  });
  it("open support accepts whole dollars from $1 to $100", () => {
    expect(normaliseWholeSupportAmount(1)).toBe(1);
    expect(normaliseWholeSupportAmount(100)).toBe(100);
    expect(normaliseWholeSupportAmount(5.5)).toBeNull();
    expect(normaliseWholeSupportAmount(101)).toBeNull();
  });
  it("withdrawals use 1 Whisly = 1 USD with a 100 USD minimum", () => {
    expect(WITHDRAWAL_MINIMUM_CREDITS).toBe(100);
    expect(withdrawalUsd(99)).toBeNull();
    expect(withdrawalUsd(100)).toBe(100);
    expect(withdrawalUsd(150)).toBe(150);
  });
});

describe("credits & crypto", () => {
  it("credit pack 100 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_100).toEqual({ credits: 100, price: "0.99" });
  });
  it("credit pack 550 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_550).toEqual({ credits: 550, price: "4.99" });
  });
  it("credit pack 1200 keeps its agreed credits and price", () => {
    expect(CREDIT_PACKS.pack_1200).toEqual({ credits: 1200, price: "9.99" });
  });
  it("uses only the supplied Binance and Trust Wallet addresses", () => {
    expect(CRYPTO_WALLETS).toEqual({
      eth_arbitrum: { label: "Binance · ETH (Arbitrum One)", address: "0x753Db4F99846DAfc585bcA3cA124821d0D7dF63F" },
      btc: { label: "Trust Wallet · BTC", address: "bc1q368d2erhav6qzh7pwv7evtju66jea7d3r7qtae" },
    });
  });
  it("validates the transaction hash shape for each network", () => {
    expect(isValidTxHash("eth_arbitrum", "0x" + "a".repeat(64))).toBe(true);
    expect(isValidTxHash("eth_arbitrum", "a".repeat(64))).toBe(false);
    expect(isValidTxHash("btc", "b".repeat(64))).toBe(true);
    expect(isValidTxHash("btc", "xyz")).toBe(false);
  });
});
