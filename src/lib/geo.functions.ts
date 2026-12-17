import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

/** Best-effort visitor country from the request IP (ISO alpha-2), or null. */
export const detectCountry = createServerFn({ method: "GET" }).handler(async () => {
  const req = getRequest();
  const h = req.headers;
  const direct = (h.get("cf-ipcountry") || h.get("x-vercel-ip-country") || "").toUpperCase();
  if (/^[A-Z]{2}$/.test(direct) && direct !== "XX" && direct !== "T1") return { country: direct };
  const ip = (h.get("cf-connecting-ip") || h.get("x-forwarded-for") || "").split(",")[0]?.trim();
  if (!ip) return { country: null };
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country_code`);
    const j = (await res.json()) as { success?: boolean; country_code?: string };
    return { country: j.success && j.country_code ? j.country_code.toUpperCase() : null };
  } catch {
    return { country: null };
  }
});
