# Whisly Phase 2
- [x] Dec 21 phone app: five tabs, real story feed with trending and creators, discovery with search/category/language, recorder (pause, resume, review, publish), likes, comments, saves, share, follow, member profiles, messages, alerts, balance, language, country, settings, about, report. Checked in Quick view only; publish the project so installed phones reach the new services.
- [ ] Phone app, still open: app screens in the nine languages and Arabic RTL; threaded comment replies; profile photos; Sign in with Apple before an App Store release; check on a real Android phone.
- [x] Dec 16: credited supplied audio to Meli bsafon without inventing a member account; added the uploaded 10-second video with a poster and manual playback. Video/audio play and pause, signup link and no overflow verified at 360px and 1280px. Publish required for the live site.
- [ ] Email setup for whisly.online: managed sender scaffolded; publish and complete DNS verification before testing delivery or adding specific email triggers.
- [ ] Nov 28 final verification: check signed-in crypto checkout, wallet switching/copying, invalid-hash feedback, public/social/SEO routes and phone/desktop layouts; correct any regressions and save the changes.
- [ ] Nov 27 payments: remove Stripe, Google Pay and Payoneer from all website flows; leave only Binance/ETH Arbitrum One and Trust Wallet/BTC, including manually reviewed membership upgrades.
- [ ] Nov 27 social: add official YouTube and LinkedIn links alongside the active X, Facebook and TikTok accounts in footer/about/contact and Organization metadata.
- [ ] Nov 27 SEO: refine unique public metadata, natural voice-story keywords, Open Graph/Twitter tags and accurate JSON-LD; verify sitemap and robots.
- [x] Nov 16 discovery + recorder: added 10 labelled sample cards filled around opt-in real creators ranked by selected interest, country and genuine engagement; added privacy-safe creator RPC/avatar access and an account opt-in. Rebuilt the recorder stage with responsive depth and real microphone/playback waveforms, fixed 3D touch hit-testing, preserved the 3-minute limit. Inspected every card/image/title at phone and desktop widths, verified Family/Love reordering, opt-in save/reload/restore, real record → central-button stop → playback → central-button pause at both widths without publishing, no overflow/page errors, build/security checks and all 53 tests.
- [x] Nov 16 preview crash: replaced the cross-request shared server-entry promise with fulfilled-value-only caching, swept all public/server paths for the same rule, added overlapping-request and retry regression coverage, and rechecked every public page plus 12 concurrent homepage requests. Build and 47 tests pass; no blank pages, page errors or DOM-property warnings. Exact production Worker behavior still requires publish.
- [x] Nov 16 technical SEO: audited every public route, crawling/indexing, canonicals, metadata, headings, image alternatives, structured data, sitemap, HTTPS/duplicates, 404s and real-visitor Core Web Vitals; removed login from the sitemap, protected sensitive screens with noindex, optimized homepage metadata/structured data and responsive WebP slideshow loading. Build, 45 tests, desktop/mobile browser checks and 404/sitemap checks passed; publish required for the live site, and post-publish field data is needed to measure CWV improvement.
- [x] Nov 14: official Google Pay TEST button for all three upgrade plans, with truthful test-only receipt (no real upgrade); simulated official-button completion and all plan prices tested
- [x] Nov 14: homepage open-amount project support across available payment methods, with clear test/manual disclosures; provider switching, crypto addresses and visible Stripe account restriction checked
- [x] Nov 14: owner-only controls for upgrades, credit sales, gifts and member bans; owner confirmed as nexusalert40@gmail.com; activation waits for that email to register
- [x] Nov 14: member wallet balances and credit transfers at 1 Whisly = USD 1; only received gifts are withdrawable, manual cash withdrawals from USD 100 with actual variable fees disclosed before payout, no automatic payout claim
- [ ] Homepage conversion: country-specific public audio previews — needs approved sample recordings and their countries; never expose private member audio.
- [x] Homepage conversion: replaced unavailable store badges with disclosed email waitlist requests; added truthful privacy FAQ including temporary draft lifetime. Verified FAQ, legal link, install feedback and layouts in Arabic/English on phone/desktop; 4 relevant tests pass.
- [x] Nov 8 review: inspected all content pages, removed pre-launch wording, required explicit registration/onboarding agreement, fixed hydration, recorder cleanup, profile like/save and message/notification errors. Passed 19 tests and real recording → playback → publish → save/reload → delete/reload; saved unchanged profile; checked phone/desktop layouts.
- [ ] Full payment/payout checks — conversion, $100 minimum and variable-fee rules are implemented; Stripe currently reports that the account cannot make live charges, and signed-in fulfilment/withdrawal checks need the owner account or an identified test account.
- [ ] Two-user messaging delivery/admin approval checks — no identified second test account or approved admin available; existing inbox/thread rendering checked.
- [ ] Destructive account-security checks (password/email changes, logout-all, account deletion) — intentionally not executed against the real owner account; needs a dedicated test account.
- [x] Legal terms/privacy page
- [x] Languages, flags, categories, More menu, profile stats, ads, responsive layout
- [x] Category search, real-time messaging + notification badges (Lovable Cloud realtime)
- [x] Replaced checkout: removed PayPal/Google Pay code (no stored PayPal secrets existed); added live Stripe card checkout for credits and one-time membership extensions
- [x] Added Payoneer credit purchases with explicit manual reference review; retained Binance/Arbitrum and BTC manual crypto verification
- [x] Made Binance visible for credit purchases and added direct site-support wallet with a clear no-credit disclosure; exact-address copy, English/Arabic and RTL verified
- [x] Stripe, Payoneer, Binance and Trust Wallet brand marks shown together (homepage partners strip, credits page) and each crypto wallet row carries its own mark; marks tested, homepage strip verified in English
- [ ] Signed-in payment-return, admin-review and export browser verification — needs an identified test account/admin; live Stripe session creation/expiry, localized copy and provider tax setup verified; no real-money charge test
- [ ] First admin account — nexusalert40@gmail.com must register/sign in; the owner role is assigned only to that email at signup
- [ ] First ad campaign — direction, image headline and all four final images approved; platform copy next; account connection declined, tracking and spend approval pending
- [ ] Publish to whisly.lovable.app — re-publish requested 2026-11-02 15:07 UTC; confirm the deploy finished and the URL serves

# Account & wallet upgrade (Nov 3)
- [x] Phase 1: account menu, personal info + privacy toggles, privacy & security (password, email, verify, log out everywhere, data export, delete account)
- [ ] Phase 2: My Recordings (drafts, archive, edit, stats)
- [x] Phase 3: wallet, gift-credit withdrawals, transfers, member quote acceptance and manual owner payout review implemented; signed-in end-to-end verification remains with the payment checks above
- [ ] Phase 4: follow/block/report users, message search, notification preferences, activity insights
- [ ] Phase 5: discover, trending, search, help center, admin moderation tools

# December 6 images and search
- [x] Replace editorial portraits and homepage lifestyle photos with inspected CC0 photos; brightened editorial imagery, added a fresh sunset photo and a non-repeating opening photo on each homepage visit; checked phone/desktop loading.
- [x] Dec 8: replaced the ten sample portraits with consistent CC0 smiling headshots; added breadcrumb/collection structured data, explicit index rules and cross-links on all public pages; removed unused old images.
- [ ] After the next publish: delete the old `creator-*` CDN pointers and re-check live pages.
- [ ] Bing verification/submission — waiting for owner choice and connection.

# December 12 availability
- [x] Dec 15 selected security fixes: blocked credit approval and transfer/gift balance bypasses in Lovable Cloud; all four live rejection tests preserved the caller's balance, all 61 tests passed, and the admin review screen keeps rejection enabled and approval disabled. Marked only the four selected findings fixed; nine outside the selection remain untouched. Publish required for the admin-screen change only; database protections are already applied.
- [ ] Remove customer payment provider options and replace payment/gift entry points with localized Coming soon notices; verify homepage and gift/checkout notices without altering existing balances/history.

- [ ] Check domains, clarify Whisly’s idea and enable opt-in public member pages and search discovery.
- [x] Dec 15 final verification: 57 tests and typecheck passed; simulated unread notifications cleared independently, opening a conversation cleared its navigation/inbox counts and stayed cleared after Back. Checked community links and Coming soon gifts at 360px and 1280px; microphone recording, advancing timer, stop, playback and pause passed without publishing a story. Real two-user delivery and live deployment remain separate checks.

# Phone app (Dec 18)
- [x] iPhone/Android app created with Whisly's colours, typeface, icon and a Listen screen playing the four shared stories (play, pause, switch, move within a story checked in Quick view only, not on a phone).
- [ ] Phone app next: connect the shared accounts (sign-in with email and Google), country feed, recording and publishing, messages and notifications, profile and in-app account deletion and privacy screen. Waits on the phone's account connection file, which is created at the start of the next request.
- [ ] Store release: needs paid Apple and Google developer accounts, store listing and a publish of the website first.
