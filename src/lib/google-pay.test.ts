import { describe, expect, it } from "vitest";
import { createGooglePayRequest, describeGooglePayError, GOOGLE_PAY_ENVIRONMENT, GOOGLE_PAY_SCRIPT } from "./google-pay";

describe("official Google Pay TEST configuration", () => {
  it.each(["month_1", "month_6", "year_1"] as const)("uses the selected price for %s", (planId) => {
    const request = createGooglePayRequest(planId);
    expect(GOOGLE_PAY_SCRIPT).toBe("https://pay.google.com/gp/p/js/pay.js");
    expect(GOOGLE_PAY_ENVIRONMENT).toBe("TEST");
    expect(request.merchantInfo.merchantName).toBe("Whisly");
    expect(request.transactionInfo!.totalPrice).toBe({ month_1: "4.99", month_6: "19.99", year_1: "34.99" }[planId]);
    expect(request.allowedPaymentMethods[0]?.tokenizationSpecification?.parameters).toMatchObject({ gateway: "example" });
  });
});

describe("Google Pay request details and errors", () => {
  it("uses the required TEST card settings", () => {
    const r = createGooglePayRequest("month_6");
    const m = r.allowedPaymentMethods[0]!;
    expect(m.parameters.allowedCardNetworks).toEqual(["AMEX", "DISCOVER", "INTERAC", "JCB", "MASTERCARD", "VISA"]);
    expect(m.tokenizationSpecification).toEqual({ type: "PAYMENT_GATEWAY", parameters: { gateway: "example", gatewayMerchantId: "exampleGatewayMerchantId" } });
    expect(r.transactionInfo).toMatchObject({ currencyCode: "USD", totalPriceStatus: "FINAL", checkoutOption: "COMPLETE_IMMEDIATE_PURCHASE" });
  });
  it("treats a closed sheet as a cancellation, not a success or failure", () => {
    expect(describeGooglePayError({ statusCode: "CANCELED" }).kind).toBe("canceled");
    expect(describeGooglePayError({ statusCode: "DEVELOPER_ERROR", statusMessage: "bad" }).kind).toBe("invalid");
  });
});
