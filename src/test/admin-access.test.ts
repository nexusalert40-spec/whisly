import { beforeEach, describe, expect, it, vi } from "vitest";

const client = vi.hoisted(() => ({ getUser: vi.fn(), rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { auth: { getUser: client.getUser }, rpc: client.rpc },
}));
import { requireOwnerAccess } from "@/routes/_authenticated/admin";

describe("owner-only administration", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    client.getUser.mockResolvedValue({ data: { user: { id: "member-id" } }, error: null });
  });

  it("does not let an ordinary member open the owner controls", async () => {
    client.rpc.mockResolvedValue({ data: false, error: null });
    await expect(requireOwnerAccess()).rejects.toMatchObject({ options: { to: "/account" } });
  });

  it("allows only a role confirmed by the protected role lookup", async () => {
    client.rpc.mockResolvedValue({ data: true, error: null });
    await expect(requireOwnerAccess()).resolves.toBeUndefined();
    expect(client.rpc).toHaveBeenCalledWith("has_role", { _user_id: "member-id", _role: "admin" });
  });

  it("keeps controls closed if the role check fails", async () => {
    client.rpc.mockResolvedValue({ data: null, error: { message: "Unavailable" } });
    await expect(requireOwnerAccess()).rejects.toMatchObject({ options: { to: "/account" } });
  });

  it("requires a signed-in account", async () => {
    client.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(requireOwnerAccess()).rejects.toMatchObject({ options: { to: "/auth" } });
    expect(client.rpc).not.toHaveBeenCalled();
  });
});