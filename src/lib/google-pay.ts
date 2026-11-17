/// <reference types="googlepay" />
import type { PlanId } from "./plans";
import { PLANS } from "./plans";

export const GOOGLE_PAY_SCRIPT = "https://pay.google.com/gp/p/js/pay.js";
export const GOOGLE_PAY_ENVIRONMENT = "TEST" as const;

/** Official Google Pay TEST request. The example gateway never charges a card. */
export function createGooglePayRequest(planId: PlanId): google.payments.api.PaymentDataRequest {
  const plan = PLANS[planId];
  return {
    apiVersion: 2,
    apiVersionMinor: 0,
    // TEST environment needs no Google merchant ID; Google substitutes a test one.
    merchantInfo: { merchantName: "Whisly" } as google.payments.api.MerchantInfo,
    allowedPaymentMethods: [{
      type: "CARD",
      parameters: {
        allowedAuthMethods: ["PAN_ONLY", "CRYPTOGRAM_3DS"],
        allowedCardNetworks: ["AMEX", "DISCOVER", "INTERAC", "JCB", "MASTERCARD", "VISA"],
      },
      tokenizationSpecification: {
        type: "PAYMENT_GATEWAY",
        parameters: { gateway: "example", gatewayMerchantId: "exampleGatewayMerchantId" },
      },
    }],
    transactionInfo: {
      totalPriceStatus: "FINAL",
      totalPrice: plan.price,
      currencyCode: "USD",
      countryCode: "US",
      checkoutOption: "COMPLETE_IMMEDIATE_PURCHASE",
    },
  };
}

let loader: Promise<void> | undefined;

/** Load Google's official script once, only after a user visits the upgrade page. */
export function loadGooglePayScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("Google Pay is browser-only"));
  if (window.google?.payments?.api?.PaymentsClient) return Promise.resolve();
  if (loader) return loader;
  loader = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_PAY_SCRIPT}"]`);
    const script = existing ?? document.createElement("script");
    const done = () => resolve();
    const failed = () => {
      loader = undefined;
      reject(new Error("Google Pay could not load"));
    };
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", failed, { once: true });
    if (!existing) {
      script.src = GOOGLE_PAY_SCRIPT;
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return loader;
}

/** Turns a Google Pay error into a clear, user-facing reason. */
export function describeGooglePayError(error: unknown): { kind: "canceled" | "popup" | "invalid" | "api"; detail: string } {
  const e = (error && typeof error === "object" ? error : {}) as { statusCode?: string; statusMessage?: string; message?: string };
  const detail = e.statusMessage || e.message || String(error);
  if (e.statusCode === "CANCELED") return { kind: "canceled", detail };
  if (/popup|blocked|gesture/i.test(detail)) return { kind: "popup", detail };
  if (e.statusCode === "DEVELOPER_ERROR" || e.statusCode === "BUYER_ACCOUNT_ERROR") return { kind: "invalid", detail };
  return { kind: "api", detail };
}
