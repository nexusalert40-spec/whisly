import { Languages } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LANGS, useI18n, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang, t } = useI18n();
  const qc = useQueryClient();
  const choose = async (code: Lang) => {
    setLang(code);
    // Signed-in: remember the choice on the account so every page and device uses it.
    const { data } = await supabase.auth.getUser();
    if (!data.user) return;
    await supabase.from("profiles").update({ preferred_language: code }).eq("id", data.user.id);
    void qc.invalidateQueries();
  };
  const cur = LANGS.find((l) => l.code === lang)!;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("language")}
        className={cn("flex items-center gap-1 rounded-full p-1.5 transition hover:bg-secondary", className)}
      >
        <Languages className="size-6" />
        <span className="text-xs font-semibold uppercase">{cur.code}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="rounded-2xl">
        {LANGS.map((l) => (
          <DropdownMenuItem key={l.code} onClick={() => void choose(l.code)} className={cn(l.code === lang && "font-semibold text-primary")}>
            <span className="me-2">{l.flag}</span>
            {l.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
