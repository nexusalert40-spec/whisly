import { describe, expect, it } from "vitest";
import { createGooglePayRequest, GOOGLE_PAY_ENVIRONMENT, GOOGLE_PAY_SCRIPT } from "./google-pay";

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
