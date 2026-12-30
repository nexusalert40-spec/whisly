<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules
- App email uses the managed sender and server-only template helper; `/lovable/` routes authenticate their own callers and bypass app redirects, with no local email queue or suppression tables.
- Legal documents live on the public `/legal` page; acceptance navigates to registration and decline closes or leaves the site without changing an account, because browser tab closure can be restricted.
- Signed-in pages live under `src/routes/_authenticated/` (client-only gate); the layout also forces `/onboarding` when a profile has no country, because the feed is country-scoped.
- Money-related fields (profiles.credits/account_level/subscription_expiry_date/email, stories.likes_count/support_amount) are never writable by the browser: column-level UPDATE grants plus the `profiles_protect_fields` trigger (resets them for authenticated/anon) + security-definer RPCs own them, because table-wide grants can be re-applied by the platform.
- Checkout prices and wallet networks live in `src/lib/plans.ts`; credits and membership time are released only by owner-reviewed crypto RPCs, because submitting a transaction hash is not payment confirmation. Retired provider records remain historical only.
- Story audio is stored privately in the `audio` bucket under `<user_id>/…`; signed-URL read policies explicitly bind the viewer to their own folder or a published story in their profile country and match the story author to the folder, rather than relying only on story RLS.
- UI text goes through `useI18n().t()` from `src/lib/i18n.tsx` (English is the fallback for missing keys; Arabic switches the page to RTL), so new strings need an `en` key.
- Story categories are defined once in `CATEGORIES` (`src/lib/stories.ts`) and must match the `stories_category_check` constraint.
- Messaging and notifications use Lovable Cloud tables (`messages`, `notifications`) with realtime postgres changes via `src/lib/social.ts`; notifications are written only by DB triggers/RPCs so they can't be forged.
- Credits move only through protected gifting and owner-review RPCs; crypto purchase and upgrade reviews verify the protected `user_roles` role, because browser requests must never grant balances or membership time.
- The app-shell service worker (vite-plugin-pwa, /sw.js) is registered only from `src/lib/pwa.ts`, which refuses dev/iframe/preview hosts, because a cached worker in previews serves stale code. Capacitor wraps the published URL via `capacitor.config.json` (server.url) since the app is SSR with no static build.
- `/` is a public SEO landing page; the Google/email sign-in screen lives at `/auth` (noindex) and the signed-in gate redirects there, because crawlers cannot log in. `/sitemap.xml` lists public pages explicitly.
- Account deletion runs only in the `deleteMyAccount` server function (own account, typed DELETE confirmation): it removes storage folders, messages, notifications and the auth user (cascading profile/stories) but keeps `payments`/`crypto_payments` rows for financial record retention.
- Recorder controls keep changing icons and labels in separate stable wrappers so browser translation cannot invalidate React's sibling placement during recording and playback.
- Recording elapsed time uses a monotonic clock, not callback counts, and its numeric timer opts out of browser translation to keep updates visible.
- Load DOM-mutating AdSense after hydration and retain its account verification meta in the head to avoid auto-ad hydration failures.
- Email registration and first-time country onboarding require explicit legal acknowledgement and store its version/time in auth metadata; this is an acknowledgement, not an authorization role.
- Public audio previews may use only separately approved public samples, never protected member audio; store waitlist requests use an explicitly disclosed email link until store listings are available.
- Homepage media uses CDN pointers and manual playback; videos reserve space with a poster and preload="none". Audio credits use supplied names, never fake member records.
- English is the default UI language; only a manual pick (homepage switcher or settings) changes it, and the page opts out of browser auto-translation because translated DOM breaks React. Later translations live in `src/lib/i18n-extra.ts`, merged before English.

- The profile query self-heals with the `ensure_profile()` RPC when a signed-in user has no profiles row, because rows went missing once and every account page depends on it.
- Avatars are either an uploaded private file path or `preset:<id>` for bundled illustrations in `src/assets/avatars`; resolve both only through `useAvatarUrl`/`AvatarImage`.
- Profile completion steps and their equal weights live in `src/lib/profile-completion.ts`; page help tips are i18n keys `help<Topic>T/1-3` shown by `HelpButton`.
- Public story pages (`/stories`, `/stories/$category`, `/story/$id`) show only stories with `is_public` (creator opt-in, default off) via the `public_stories` RPC; audio previews get a short signed URL from `getStoryPreviewUrl` only for public stories and the player stops at 30s, because member audio is private by default. `/sitemap.xml` lists home, categories and public stories dynamically.

- Customer payment and gift entry points render the shared ComingSoon notice instead of checkout or transfer controls; retain balances and historical review records without promoting retired providers.
- Coming soon credit purchases, transfers and gifts are also blocked by their database functions; crypto credit review is reject-only until verified payment fulfilment returns, so direct calls cannot mint spendable or withdrawable balances.
- Public member cards, /members/$handle and sitemap entries use web_profiles only; web_public is explicit web consent separate from in-country suggestions. Sign only avatar paths filtered by that RPC to protect private uploads.

- BottomNav owns the single social realtime subscription; other badges observe the same user-scoped query so opening a thread updates both navigation and inbox counts.

- The phone app lives in `expo/` and shares the website's Lovable Cloud accounts and data through typed operations under `src/routes/api/public/`, never direct table calls, because installed builds keep calling what they shipped with. `capacitor.config.json` is legacy.

- Phone stories play through the one `PlayerProvider` (`expo/lib/player.tsx`) with an on-demand signed URL per story (`getStoryAudio`), so two recordings never play together and list loads sign nothing. Phone recordings publish through `publishStory` (base64 body), which uploads under the caller's own folder.

- The website offers the Android APK as a CDN asset named only in `src/lib/store-links.ts` (`ANDROID_APK`), shown until `GOOGLE_PLAY_URL` is set, so one edit swaps or retires the direct download.
