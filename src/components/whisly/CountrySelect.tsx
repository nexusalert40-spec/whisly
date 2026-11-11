import { useI18n } from "@/lib/i18n";
import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { countryFlag, countryOptions } from "@/lib/countries";
import { cn } from "@/lib/utils";

export function CountrySelect({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string | undefined;
}) {
  const { t } = useI18n();
  // Browser and worker Intl datasets differ; populate after hydration.
  const [options, setOptions] = useState<ReturnType<typeof countryOptions>>([]);
  useEffect(() => setOptions(countryOptions()), []);
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-foreground">{t("country")}</span>
      <span
        className={cn(
          "flex items-center gap-3 rounded-full border bg-muted/60 px-4",
          error ? "border-destructive" : "border-input",
        )}
      >
        <Globe className="size-5 text-secondary-foreground" />
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none"
        >
          <option value="">{t("selectCountry")}</option>
          {options.map((o) => (
            <option key={o.code} value={o.code}>
              {countryFlag(o.code)} {o.name}
            </option>
          ))}
        </select>
      </span>
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
