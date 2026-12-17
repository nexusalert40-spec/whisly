import { describe, expect, it, vi } from "vitest";
import { createSettledValueLoader } from "./settled-value-loader";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

describe("request-safe settled value loading", () => {
  it("does not share an in-flight promise between overlapping requests", async () => {
    const first = deferred<{ name: string }>();
    const second = deferred<{ name: string }>();
    const entry = { name: "server" };
    const load = vi.fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const getEntry = createSettledValueLoader(load);

    const firstRequest = getEntry();
    const secondRequest = getEntry();
    expect(load).toHaveBeenCalledTimes(2);

    first.resolve(entry);
    second.resolve(entry);
    await expect(firstRequest).resolves.toBe(entry);
    await expect(secondRequest).resolves.toBe(entry);
    await expect(getEntry()).resolves.toBe(entry);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("allows a later request to retry after a loading failure", async () => {
    const entry = { name: "recovered" };
    const load = vi.fn()
      .mockRejectedValueOnce(new Error("first request failed"))
      .mockResolvedValueOnce(entry);
    const getEntry = createSettledValueLoader(load);

    await expect(getEntry()).rejects.toThrow("first request failed");
    await expect(getEntry()).resolves.toBe(entry);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
