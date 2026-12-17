import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const DEFAULT_APP_CONTROLS = { upgrades_enabled: true, credits_enabled: true, gifts_enabled: true };

/** Empty controls mean all features are open; only the owner can save overrides. */
export function useAppControls() {
  return useQuery({
    queryKey: ["app-controls"],
    queryFn: async () => {
      const { data, error } = await supabase.from("app_controls").select("upgrades_enabled,credits_enabled,gifts_enabled").eq("id", true).maybeSingle();
      if (error) throw error;
      return data ?? DEFAULT_APP_CONTROLS;
    },
  });
}
