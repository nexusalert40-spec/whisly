import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PAYMENT_PARTNERS, PaymentMarksRow, CryptoWalletMark } from "./PaymentMarks";

describe("payment provider marks", () => {
  it("offers only Binance and Trust Wallet", () => {
    expect([...PAYMENT_PARTNERS]).toEqual(["binance", "trustwallet"]);
  });

  it("renders both active crypto brands and no retired payment providers", () => {
    const markup = renderToStaticMarkup(<PaymentMarksRow />);
    expect(markup).toContain("Binance");
    expect(markup).toContain("Trust Wallet");
    expect(markup.toLowerCase()).not.toMatch(/stripe|google pay|payoneer|paypal/);
  });

  it("pairs each crypto network with its own brand", () => {
    expect(renderToStaticMarkup(<CryptoWalletMark network="eth_arbitrum" />)).toContain("Binance");
    expect(renderToStaticMarkup(<CryptoWalletMark network="btc" />)).toContain("Trust Wallet");
  });
});
