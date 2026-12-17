import { act, fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/_authenticated/record";

vi.mock("@/lib/i18n", () => ({ useI18n: () => ({ t: (key: string) => key }) }));
vi.mock("@/hooks/use-profile", () => ({ useProfile: () => ({ data: { id: "test-owner" } }) }));
vi.mock("@tanstack/react-query", () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: React.ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("Recorder with browser-translated controls", () => {
  it("stops the recorder and microphone without creating audio when leaving the page", async () => {
    const stopTrack = vi.fn();
    const stopRecorder = vi.fn();
    const stream = { getTracks: () => [{ stop: stopTrack }] };
    class FakeRecorder {
      state = "inactive";
      mimeType = "audio/webm";
      stream = stream;
      ondataavailable: ((event: { data: Blob }) => void) | null = null;
      onstop: (() => void) | null = null;
      static isTypeSupported() { return true; }
      start() { this.state = "recording"; }
      stop() { stopRecorder(); this.state = "inactive"; this.onstop?.(); }
    }
    vi.stubGlobal("MediaRecorder", FakeRecorder);
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) } });
    URL.createObjectURL = vi.fn();
    const Component = Route.options.component;
    if (!Component) throw new Error("Recorder component missing");
    const view = render(<Component />);
    await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: "rcRecord" })[0]!); });
    view.unmount();
    expect(stopRecorder).toHaveBeenCalledOnce();
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });
  it("continues recording and finalizes audio after a translator replaces label text nodes", async () => {
    const stopTrack = vi.fn();
    const stream = { getTracks: () => [{ stop: stopTrack }] };
    let recorder: FakeRecorder | undefined;
    class FakeRecorder {
      state = "inactive";
      mimeType = "audio/webm";
      stream = stream;
      ondataavailable?: (event: { data: Blob }) => void;
      onstop?: () => void;
      static isTypeSupported() { return true; }
      constructor() { recorder = this; }
      start() { this.state = "recording"; }
      stop() {
        this.state = "inactive";
        this.ondataavailable?.({ data: new Blob(["audio"], { type: this.mimeType }) });
        this.onstop?.();
      }
    }
    vi.stubGlobal("MediaRecorder", FakeRecorder);
    vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: vi.fn().mockResolvedValue(stream) } });
    URL.createObjectURL = vi.fn().mockReturnValue("blob:test-recording");
    URL.revokeObjectURL = vi.fn();
    const Component = Route.options.component;
    if (!Component) throw new Error("Recorder component missing");
    render(<Component />);
    const label = screen.getAllByRole("button", { name: "rcRecord" })[1]?.querySelector("span:last-child");
    if (!label?.firstChild) throw new Error("Record label missing");
    const translated = document.createElement("font");
    translated.textContent = "تسجيل";
    label.firstChild.replaceWith(translated);
    await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: "rcRecord" })[0]!); });
    expect(recorder?.state).toBe("recording");
    await act(async () => { fireEvent.click(screen.getAllByRole("button", { name: "rcStop" })[0]!); });
    expect(recorder?.state).toBe("inactive");
    expect(stopTrack).toHaveBeenCalledOnce();
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
  });
});