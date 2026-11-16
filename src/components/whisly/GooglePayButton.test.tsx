// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GooglePayButton } from "./GooglePayButton";

const mocks = vi.hoisted(() => ({
  createButton: vi.fn(),
  isReadyToPay: vi.fn(),
  loadPaymentData: vi.fn(),
  paymentsClient: vi.fn(),
}));

vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));

vi.mock("@/lib/google-pay", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/google-pay")>();
  return {
    ...actual,
    loadGooglePayScript: vi.fn(async () => {
      window.google = {
        payments: { api: { PaymentsClient: mocks.paymentsClient } },
      } as unknown as typeof window.google;
    }),
  };
});

describe("Official Google Pay TEST button", () => {
  beforeEach(() => {
    mocks.createButton.mockReset().mockImplementation((options: { onClick: () => void }) => {
      const button = document.createElement("button");
      button.textContent = "Official Google Pay button";
      button.addEventListener("click", options.onClick);
      return button;
    });
    mocks.isReadyToPay.mockReset().mockResolvedValue({ result: true });
    mocks.loadPaymentData.mockReset().mockResolvedValue({
      apiVersion: 2,
      apiVersionMinor: 0,
      paymentMethodData: { description: "TEST Visa •••• 1111" },
    });
    mocks.paymentsClient.mockReset().mockImplementation(function () {
      return {
        createButton: mocks.createButton,
        isReadyToPay: mocks.isReadyToPay,
        loadPaymentData: mocks.loadPaymentData,
      };
    });
  });

  afterEach(cleanup);

  it("opens TEST with the selected price and returns a clearly non-billing receipt", async () => {
    const onSuccess = vi.fn();
    render(<GooglePayButton planId="year_1" onSuccess={onSuccess} />);

    await waitFor(() => expect(mocks.createButton).toHaveBeenCalledOnce());
    expect(mocks.paymentsClient).toHaveBeenCalledWith({ environment: "TEST" });
    expect(mocks.createButton).toHaveBeenCalledWith(expect.objectContaining({
      buttonColor: "black",
      buttonType: "pay",
      buttonSizeMode: "fill",
    }));

    fireEvent.click(screen.getByRole("button", { name: "Official Google Pay button" }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(mocks.loadPaymentData).toHaveBeenCalledWith(expect.objectContaining({
      merchantInfo: expect.objectContaining({ merchantName: "Whisly" }),
      allowedPaymentMethods: [expect.objectContaining({
        tokenizationSpecification: expect.objectContaining({
          parameters: expect.objectContaining({ gateway: "example" }),
        }),
      })],
      transactionInfo: expect.objectContaining({ totalPrice: "34.99", currencyCode: "USD" }),
    }));
    const receipt = onSuccess.mock.calls[0]?.[0];
    expect(receipt).toMatchObject({
      planId: "year_1",
      price: "34.99",
      paymentMethod: "TEST Visa •••• 1111",
    });
    expect(receipt.reference).toMatch(/^GP-TEST-/);
  });

  it("explains when Google Pay is unavailable instead of showing a permanent loader", async () => {
    mocks.isReadyToPay.mockResolvedValue({ result: false });
    render(<GooglePayButton planId="month_1" onSuccess={vi.fn()} />);

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("gpayUnavailable"));
    expect(mocks.createButton).not.toHaveBeenCalled();
    expect(screen.getByRole("img", { name: "Google Pay TEST" })).toBeInTheDocument();
  });
});
