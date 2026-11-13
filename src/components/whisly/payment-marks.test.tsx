import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PAYMENT_PARTNERS, PaymentMarksRow, CryptoWalletMark } from "./PaymentMarks";

describe("payment provider marks", () => {
  it("shows exactly Stripe, Payoneer, Binance and Trust Wallet", () => {
    expect([...PAYMENT_PARTNERS]).toEqual(["stripe", "payoneer", "binance", "trustwallet"]);
  });

  it("renders all four brands together and never PayPal or Google Pay", () => {
    const markup = renderToStaticMarkup(<PaymentMarksRow />);
    expect(markup).toContain("Stripe");
    expect(markup).toContain("Payoneer");
    expect(markup).toContain("Binance");
    expect(markup).toContain("Trust Wallet");
    expect(markup.toLowerCase()).not.toContain("paypal");
    expect(markup.toLowerCase()).not.toContain("google pay");
  });

  it("pairs each crypto wallet with its own brand", () => {
    expect(renderToStaticMarkup(<CryptoWalletMark network="eth_arbitrum" />)).toContain("Binance");
    expect(renderToStaticMarkup(<CryptoWalletMark network="btc" />)).toContain("Trust Wallet");
  });
});
