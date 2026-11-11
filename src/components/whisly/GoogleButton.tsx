import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { GoogleIcon } from "@/components/whisly/fields";
import { signInWithGoogle } from "@/lib/auth";

/** One Google button for /auth, /login and /signup. After Google, the user returns to /auth, which forwards to the feed. */
export function GoogleButton({ label = "Continue with Google" }: { label?: string }) {
  const [busy, setBusy] = useState(false);
  async function go() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await signInWithGoogle();
      if (res.error) throw res.error;
      if (res.redirected) return;
      // Popup flow (preview): session is set; /auth listener or caller navigates.
      window.location.assign("/feed");
    } catch {
      toast.error("Google sign-in failed. Please try again.");
      setBusy(false);
    }
  }
  return (
    <button
      type="button"
      onClick={go}
      disabled={busy}
      className="flex h-14 w-full items-center justify-center gap-3 rounded-full border border-border bg-card text-base font-medium text-foreground shadow-soft transition active:scale-[0.98] disabled:opacity-60"
    >
      <span aria-hidden className="inline-flex">{busy ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />}</span>
      <span>{label}</span>
    </button>
  );
}
