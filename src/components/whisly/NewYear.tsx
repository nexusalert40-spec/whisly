import { useI18n } from "@/lib/i18n";

/** Temporary New Year 2027 celebration. Set to false to remove every decoration site-wide. */
export const NEW_YEAR_2027 = true;

const FLAGS = [
  ["us", "USA"], ["gb", "UK"], ["ca", "Canada"], ["fr", "France"], ["de", "Germany"], ["es", "Spain"], ["it", "Italy"],
  ["jp", "Japan"], ["cn", "China"], ["in", "India"], ["br", "Brazil"], ["au", "Australia"], ["kr", "South Korea"],
  ["sa", "Saudi Arabia"], ["ae", "UAE"], ["dz", "Algeria"], ["eg", "Egypt"], ["tr", "Turkey"], ["mx", "Mexico"], ["id", "Indonesia"],
] as const;

function FlagSet({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className={hidden ? "ny-flag-set ny-flag-copy" : "ny-flag-set"} aria-hidden={hidden || undefined}>
      {FLAGS.map(([code, name]) => (
        <li key={code} className="ny-flag">
          <img src={`https://flagcdn.com/w80/${code}.png`} srcSet={`https://flagcdn.com/w160/${code}.png 2x`} alt={hidden ? "" : name} title={name} width={44} height={30} loading="lazy" decoding="async" />
        </li>
      ))}
    </ul>
  );
}

/** Homepage banner: greeting, fireworks, sparkles and the row of world flags. */
export function NewYearBanner() {
  const { t } = useI18n();
  if (!NEW_YEAR_2027) return null;
  return (
    <section aria-labelledby="ny-title" className="ny-banner">
      <div aria-hidden="true" className="ny-sparkles" />
      <span aria-hidden="true" className="ny-fw ny-fw-1" />
      <span aria-hidden="true" className="ny-fw ny-fw-2" />
      <span aria-hidden="true" className="ny-fw ny-fw-3" />
      <span aria-hidden="true" className="ny-fw ny-fw-4" />
      <div className="relative mx-auto max-w-6xl px-5 py-9 text-center sm:py-12">
        <h2 id="ny-title" className="ny-title text-3xl font-semibold tracking-tight sm:text-5xl">{t("nyTitle")}</h2>
        <p className="ny-tagline mx-auto mt-3 max-w-2xl text-sm sm:text-lg">{t("nyTagline")}</p>
      </div>
      <div className="ny-flags" dir="ltr">
        <div className="ny-flag-track">
          <FlagSet />
          <FlagSet hidden />
        </div>
      </div>
    </section>
  );
}

/** Thin festive string of lights along the top of every page. */
export function NewYearLights() {
  if (!NEW_YEAR_2027) return null;
  return <div aria-hidden="true" className="ny-lights" />;
}
