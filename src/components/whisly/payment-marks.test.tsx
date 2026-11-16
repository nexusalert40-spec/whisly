import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PAYMENT_PARTNERS, PaymentMarksRow, CryptoWalletMark } from "./PaymentMarks";

describe("payment provider marks", () => {
  it("shows Stripe, TEST-only Google Pay, Payoneer, Binance and Trust Wallet", () => {
    expect([...PAYMENT_PARTNERS]).toEqual(["stripe", "googlepay", "payoneer", "binance", "trustwallet"]);
  });

  it("renders every provider, marks Google Pay TEST and never shows PayPal", () => {
    const markup = renderToStaticMarkup(<PaymentMarksRow />);
    expect(markup).toContain("Stripe");
    expect(markup).toContain("Google Pay TEST");
    expect(markup).toContain("google-pay-mark-official");
    expect(markup).toContain(">TEST</span>");
    expect(markup).toContain("Payoneer");
    expect(markup).toContain("Binance");
    expect(markup).toContain("Trust Wallet");
    expect(markup.toLowerCase()).not.toContain("paypal");
  });

  it("pairs each crypto wallet with its own brand", () => {
    expect(renderToStaticMarkup(<CryptoWalletMark network="eth_arbitrum" />)).toContain("Binance");
    expect(renderToStaticMarkup(<CryptoWalletMark network="btc" />)).toContain("Trust Wallet");
  });
});
