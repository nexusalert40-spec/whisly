// Explicit opt-in: uses only the requester's sandbox session and sends no successful writes.
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

describe.skipIf(process.env["WHISLY_LIVE_SECURITY_CHECK"] !== "1")("Coming soon payment security (live)", () => {
  let origin: string;
  let headers: Record<string, string>;
  let me: string;
  beforeAll(() => {
    const session = JSON.parse(readFileSync(join(homedir(), ".cache/lovable-auth/session.json"), "utf8"));
    const url = process.env["SUPABASE_URL"] || import.meta.env["VITE_SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key || !session.access_token || !session.user_id) throw new Error("A fresh sandbox session and project settings are required");
    origin = new URL(url).origin;
    headers = { apikey: key, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" };
    me = session.user_id;
  });

  async function balance() {
    const response = await fetch(`${origin}/rest/v1/profiles?select=credits,withdrawable_credits&id=eq.${me}`, { headers });
    expect(response.ok).toBe(true);
    return response.json();
  }

  async function blocked(name: string, args: Record<string, unknown>, message: string) {
    const before = await balance();
    const response = await fetch(`${origin}/rest/v1/rpc/${name}`, { method: "POST", headers, body: JSON.stringify(args) });
    expect(response.ok).toBe(false);
    const error = await response.json();
    expect(error.code).toBe("42501");
    expect(error.message).toBe(message);
    expect(await balance()).toEqual(before);
  }

  it("prevents even an administrator from approving an unpaid credit order", async () => {
    const response = await fetch(`${origin}/rest/v1/rpc/has_role`, { method: "POST", headers, body: JSON.stringify({ _user_id: me, _role: "admin" }) });
    expect(response.ok).toBe(true);
    expect(await response.json()).toBe(true);
    await blocked("review_crypto_payment", { _id: crypto.randomUUID(), _approve: true }, "Credit purchases are coming soon");
  });

  it("blocks username transfers without minting cash-eligible funds", async () => {
    await blocked("transfer_credits_by_username", { _username: "security-check", _amount: 100 }, "Credit transfers are coming soon");
  });

  it("blocks direct transfers without minting cash-eligible funds", async () => {
    await blocked("transfer_credits", { _recipient_id: crypto.randomUUID(), _amount: 100 }, "Credit transfers are coming soon");
  });

  it("blocks story gifts without minting cash-eligible funds", async () => {
    await blocked("gift_credits", { _story_id: crypto.randomUUID(), _amount: 100 }, "Gifts are coming soon");
  });
});