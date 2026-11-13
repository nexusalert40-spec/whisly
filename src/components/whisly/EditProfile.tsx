import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Check, Loader2, Pencil, Trash2, Upload, UserRound } from "lucide-react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { profileQuery } from "@/hooks/use-profile";
import { isPresetAvatar, PRESET_AVATARS, uploadAvatar, useAvatarUrl } from "@/lib/avatar";
import { useI18n } from "@/lib/i18n";

const nameSchema = z.string().trim().max(50, "Max 50 characters");

type P = { id: string; first_name: string; last_name: string; name: string; avatar_url: string | null };

export function AvatarImage({ path, className }: { path: string | null | undefined; className: string }) {
  const url = useAvatarUrl(path);
  return url ? (
    <img src={url} alt="" className={`${className} rounded-full object-cover`} />
  ) : (
    <div className={`${className} flex items-center justify-center rounded-full bg-gradient-orb text-primary-foreground shadow-glow`}>
      <UserRound className="size-1/2" fill="currentColor" />
    </div>
  );
}

/** Tappable avatar that opens a sheet to upload a photo, pick an avatar, or edit names. */
export function EditProfile({ profile, size = "size-16", showButton = true }: { profile: P; size?: string; showButton?: boolean }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [first, setFirst] = useState(profile.first_name || profile.name.split(" ")[0] || "");
  const [last, setLast] = useState(profile.last_name || profile.name.split(" ").slice(1).join(" "));
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setFirst(profile.first_name || profile.name.split(" ")[0] || "");
    setLast(profile.last_name || profile.name.split(" ").slice(1).join(" "));
  }, [profile.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function update(patch: Partial<P>) {
    const { error } = await supabase.from("profiles").update(patch).eq("id", profile.id);
    if (error) throw error;
    qc.setQueryData(profileQuery.queryKey, (old: any) => (old ? { ...old, ...patch } : old));
  }

  async function setAvatar(next: string | null, uploaded?: File) {
    setBusy(true);
    try {
      const old = profile.avatar_url;
      const path = uploaded ? await uploadAvatar(profile.id, uploaded) : next;
      await update({ avatar_url: path });
      if (old && !isPresetAvatar(old) && old !== path) void supabase.storage.from("avatars").remove([old]);
      toast.success(t("avSaved"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("errProfile"));
    } finally {
      setBusy(false);
    }
  }

  function onPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) void setAvatar(null, f);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    const f = nameSchema.safeParse(first);
    const l = nameSchema.safeParse(last);
    if (!f.success || !l.success || !f.data) {
      toast.error(!f.data ? t("errFirstName") : "Max 50 characters");
      return;
    }
    setBusy(true);
    try {
      await update({ first_name: f.data, last_name: l.data, name: `${f.data} ${l.data}`.trim() });
      toast.success(t("profileSaved"));
      setOpen(false);
    } catch {
      toast.error(t("errProfile"));
    } finally {
      setBusy(false);
    }
  }

  const input = "h-12 w-full rounded-2xl border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring";
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t("editProfile")} className="relative shrink-0 rounded-full transition active:scale-95">
        <AvatarImage path={profile.avatar_url} className={size} />
        <span className="absolute -bottom-0.5 -end-0.5 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow ring-2 ring-card">
          <Camera className="size-3" />
        </span>
      </button>
      {showButton && (
        <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold transition hover:bg-secondary">
          <span aria-hidden><Pencil className="size-3.5" /></span>
          <span>{t("changePhoto")}</span>
        </button>
      )}
      <input ref={file} type="file" accept="image/*" hidden onChange={onPhoto} />
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="mx-auto max-h-[92vh] max-w-md rounded-t-4xl pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <DrawerHeader><DrawerTitle className="text-center text-lg">{t("editProfile")}</DrawerTitle></DrawerHeader>
          <div className="overflow-y-auto px-5">
            <div className="flex flex-col items-center gap-3">
              <div className="relative">
                <AvatarImage path={profile.avatar_url} className="size-24" />
                {busy && <span className="absolute inset-0 flex items-center justify-center rounded-full bg-background/60"><Loader2 className="size-6 animate-spin text-primary" /></span>}
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" disabled={busy} onClick={() => file.current?.click()} className="flex items-center gap-1.5 rounded-full bg-gradient-cta px-4 py-2 text-sm font-semibold text-primary-foreground shadow-glow disabled:opacity-60">
                  <span aria-hidden><Upload className="size-4" /></span><span>{t("avUpload")}</span>
                </button>
                {profile.avatar_url && (
                  <button type="button" disabled={busy} onClick={() => void setAvatar(null)} className="flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-destructive disabled:opacity-60">
                    <span aria-hidden><Trash2 className="size-4" /></span><span>{t("avRemove")}</span>
                  </button>
                )}
              </div>
            </div>

            <p className="mt-5 text-sm font-semibold">{t("avChoose")}</p>
            <div className="mt-2 grid grid-cols-4 gap-3">
              {Object.entries(PRESET_AVATARS).map(([id, src]) => {
                const active = profile.avatar_url === `preset:${id}`;
                return (
                  <button key={id} type="button" disabled={busy} onClick={() => void setAvatar(`preset:${id}`)} aria-label={`${t("avChoose")} ${id.slice(1)}`} aria-pressed={active}
                    className={`relative aspect-square overflow-hidden rounded-full ring-offset-2 ring-offset-card transition active:scale-95 ${active ? "ring-2 ring-primary" : "ring-1 ring-border"}`}>
                    <img src={src} alt="" loading="lazy" width={256} height={256} className="size-full object-cover" />
                    {active && <span className="absolute inset-0 flex items-center justify-center bg-primary/30 text-primary-foreground"><Check className="size-5" /></span>}
                  </button>
                );
              })}
            </div>

            <form onSubmit={onSave} className="mt-5 flex flex-col gap-4">
              <label className="text-sm font-medium">{t("firstName")}
                <input className={`${input} mt-1`} value={first} maxLength={50} onChange={(e) => setFirst(e.target.value)} />
              </label>
              <label className="text-sm font-medium">{t("lastName")}
                <input className={`${input} mt-1`} value={last} maxLength={50} onChange={(e) => setLast(e.target.value)} />
              </label>
              <button disabled={busy} className="h-12 rounded-full bg-gradient-cta font-semibold text-primary-foreground shadow-glow disabled:opacity-60">
                {t("saveChanges")}
              </button>
            </form>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}
