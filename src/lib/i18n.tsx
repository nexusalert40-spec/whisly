/**
 * Lightweight i18n: a dictionary per language, a React context, and RTL for Arabic.
 * The chosen language is stored in localStorage and applied after hydration.
 */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { languageForCountry } from "./country-language";
import { EXTRA } from "./i18n-extra";
import { detectCountry } from "./geo.functions";

export const LANGS = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "ms", label: "Bahasa Melayu", flag: "🇲🇾" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "ar", label: "العربية", flag: "🇸🇦" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];

const en = {
  rcUnsupported: "Recording isn't supported in this browser",
  rcMicDenied: "Microphone access was denied",
  rcCantPlay: "Can't play this recording",
  rcFirst: "Record your story first",
  rcTitleLen: "Give your story a title (2–120 characters)",
  rcShort: "Recording is too short",
  rcLive: "Your story is live!",
  back: "Back",
  rcCreate: "Create your voice",
  rcShare: "Share your story, your voice.",
  rcTitlePh: "Give your story a title",
  rcTap: "Tap to record",
  rcDuration: "Recording duration",
  delete: "Delete",
  rcRerecord: "Re-record",
  rcPublish: "Publish",
  upGo: "Go Premium",
  upLead: "Extend your registration and upgrade your account.",
  payMethods: "Payment methods",
  gpUnavailShort: "Google Pay is currently unavailable",
  errDeleteStory: "Couldn't delete story",
  signInRequired: "Sign in required",
  errLike: "Couldn't update like",
  errSave: "Couldn't save story",
  prConfirming: "Confirming your payment…",
  prThanks: "Thank you!",
  prMember: "Your membership has been extended.",
  prCredits: "Credits were added to your balance.",
  prSupport: "Your support was sent to the creator.",
  prNotDone: "Payment not completed",
  obChoose: "Choose your country",
  errSaveRetry: "Couldn't save. Please try again.",
  obLast: "One last step",
  obLead: "Your feed shows stories from your country.",
  continue: "Continue",
  crDup: "This transaction was already submitted",
  crSubmitted: "Submitted — credits are released after we verify the payment.",
  crCopy: "Copy address",
  errEmail: "Enter a valid email",
  errForm: "Check the form",
  payPalNotConnected: "PayPal isn't connected yet — the PayPal keys still need to be added.",
  payDone: "Payment complete!",
  payPalFail: "PayPal checkout failed",
  gpBrowser: "Google Pay isn't supported in this browser. Try Chrome.",
  gpDevice: "Google Pay isn't available on this device.",
  gpStart: "Google Pay couldn't start",
  errReport: "Couldn't send report",
  deleteStory: "Delete story",
  country: "Country",
  selectCountry: "Select your country",
  errFirstName: "Enter your first name",
  errProfile: "Couldn't save profile",
  prNotConfirmed: "We could not confirm the payment. Check your payment provider’s receipt before trying again; contact us with the transaction reference if you were charged.",
  lpLogin: "Log in",
  lpJoin: "Join",
  lpKicker: "Listen. Share. Connect.",
  lpH1: "Every Voice Has a Story.",
  lpLead: "Whisly is a social audio network where people record short, true stories in their own voice and listen to others from their country.",
  lpJoinWhisly: "Join Whisly",
  lpExplore: "Explore Stories",
  lpRealPeople: "Real People. Real Stories.",
  lpWorld: "A World Connected Through Voices.",
  lpCommunity: "Whisly is for anyone with something to say — a first love, a hard lesson, a moment of freedom. Each feed is shaped by the country on your profile, so the voices you hear feel close to home, in nine languages.",
  lpF1: "A feed of stories from your own country",
  lpF2: "Private messages and live notifications",
  lpF3: "Drafts stay on your device until you choose to publish",
  lpMatters: "Your Story Matters.",
  lpRps: "Record, publish, share.",
  lpS1T: "Record",
  lpS1B: "Tap the microphone and tell a real moment from your life — up to three minutes. Until you publish, it stays private on your device.",
  lpS2T: "Publish",
  lpS2B: "Add a title and a category. Publishing makes your story available to signed-in members in your country. You can delete it any time.",
  lpS3T: "Listen & connect",
  lpS3B: "Like, save and gift credits to stories that move you, and message storytellers privately.",
  lpDeserve: "Some Stories Deserve to Be Heard.",
  lpAudioH: "Audio at the heart of every post.",
  lpAudioB: "Every story card shows who is speaking, where they are, a live waveform and simple ways to respond: like, save, share, report, or send a gift of credits to the storyteller.",
  lpIllu: "Illustration of the card layout — not a real member's story.",
  lpFeel: "Listen by how you feel.",
  lpFeelB: "Browse stories by category, or describe your mood and Whisly suggests stories that fit.",
  lpBelongs: "Your voice belongs here.",
  lpFree: "Create a free account and share your first story in minutes.",
  lpFooter: "Every voice has a story. A social audio network for real people.",
  lpJoinUs: "Join us",
  lpAbout: "About",
  lpContact: "Contact",
  lpPrivacy: "Privacy Policy",
  lpTerms: "Terms of Service",
  lpStoryteller: "Storyteller",
  lpYourCountry: "Your country",
  lpSampleT: "The song my grandmother hummed",
  lpSampleB: "A short memory about growing up.",
  lpAlt1: "Two friends sharing a story over coffee",
  lpAlt2: "A woman smiling while listening with headphones",
  rlKicker: "Whisly in 20 seconds",
  rlTitle: "What is Whisly?",
  rlK1: "01 · Record",
  rlL1: "Tell a true story in your own voice — up to 3 minutes.",
  rlK2: "02 · Listen",
  rlL2: "Hear real people from your country, in 9 languages.",
  rlK3: "03 · Connect",
  rlL3: "Like, message and send credit gifts to storytellers.",
  rlK4: "Join free",
  pause: "Pause",
  play: "Play",
  appGet: "Get the Whisly app",
  appWeb: "Whisly is available in your browser. Store downloads are not available yet.",
  appWaitlist: "Join Waitlist",
  appStartWeb: "Start on the web — free",
  appWaitlistNote: "Request a store-release notification by email. Send the message from your email app to submit your request.",
  appInstall: "Add to home screen",
  appInstallIOS: "Tap Share, then Add to Home Screen.",
  appInstallBrowser: "Open your browser menu and choose Install app or Add to Home screen.",
  faqTitle: "Your voice. Your choice.",
  faqIntro: "A few things to know before sharing your first story.",
  faqDraftQ: "Can anyone hear my recording before I publish?",
  faqDraftA: "No. While you record and listen back, the audio stays on your device and is not uploaded. Only choosing Publish and confirming sends it to Whisly. Unpublished recordings are temporary: leaving or reloading the recorder may discard them.",
  faqDeleteQ: "Can I delete my story at any time?",
  faqDeleteA: "Yes. Open the menu on your own story and choose Delete to remove it from Whisly. Copies made by listeners cannot be recalled, and protected backups or legally required records may remain temporarily.",
  faqAudienceQ: "Who can listen after I publish?",
  faqAudienceA: "Signed-in Whisly members in the country on your profile can listen. Your voice may identify you, so share only what you are comfortable making available to those listeners.",
  faqPolicy: "Read the full Privacy Policy",
  recordLimitReached: "Reached the 3:00 recording limit",
  acMyProfile: "My Profile", acPersonal: "Personal Information", acRecordings: "My Recordings", acMessages: "My Messages", acNotifications: "Notifications",
  acActivity: "My Activity & Insights", acWallet: "My Whisly Wallet", acPaymentMethods: "Payment Methods", acWithdrawals: "Withdrawal Requests", acSaved: "Saved Stories",
  acSupport: "My Support Activity", acFollowers: "Followers & Following", acPrivacy: "Privacy & Security", acSettings: "Settings", acDelete: "Delete My Account",
  acAdmin: "Admin dashboard", stTotalPlays: "Total listens", stLikes: "Likes received", stMinutes: "Minutes recorded", stSaved: "Stories saved", stWeek: "Stories this week", stTop: "Your most-heard story", stNoTop: "Record your first story to see insights here.", stOverview: "Your overview", stSwipe: "Swipe to see more", stCredits: "Credits", stAvgPlays: "Avg. listens per story", acNext: "Unavailable", acAccount: "My account", acUsernameTaken: "That username is taken", acMemberSince: "Member since",
  acUsername: "Username", acEmail: "Email address", acChange: "Change", acCountry: "Country", acCity: "City", acOptional: "optional", acBirth: "Date of birth",
  acGender: "Gender", acFemale: "Female", acMale: "Male", acOther: "Other", acPreferNot: "Prefer not to say", acAuto: "Automatic (from my country)", acBio: "Biography",
  acVisibility: "What others can see", acVisibilityNote: "Choose what other people can see on your profile. Your email address and payment details are never shown.",
  acShowCountry: "Show my country", acShowCity: "Show my city", acShowBio: "Show my biography", acShowBirth: "Show my date of birth", acShowGender: "Show my gender", acShowSupport: "Show stories I support",
  acEmailVerification: "Email verification", acVerified: "Your email is verified", acResendVerify: "Send verification email", acChangeEmail: "Change email",
  acChangeEmailNote: "We'll send a confirmation link to the new address. Your email changes only after you click it.", acEmailSent: "Check your inbox for the link",
  acChangePassword: "Change password", acNewPassword: "New password", acConfirmPassword: "Confirm new password", acPasswordChanged: "Password changed",
  acSessions: "Signed-in devices", acSessionsNote: "Signs you out on every phone, tablet and computer, including this one.", acLogoutAll: "Log out from all devices",
  acExport: "Download my data", acExportNote: "Get a file with your profile, stories, messages, notifications and payment records.",
  acDel1: "Your profile, photo and personal information are deleted.", acDel2: "Your published stories and their audio are deleted.",
  acDel3: "Messages you sent and received are deleted for both sides.", acDel4: "Unused credits are lost and cannot be refunded or withdrawn after deletion.",
  acDel5: "Payment records are kept as required by law for accounting and fraud prevention, without your profile.",
  acTypeDelete: "Type DELETE to confirm", acDeleteForever: "Permanently delete my account", acDeleted: "Your account was deleted",
  contactEditor: "Contact Editor",
  legalConsent: "I have read and agree to the",
  legalRequired: "Please accept the Terms of Use and Privacy Policy",
  googlePayUnavailable: "Google Pay is currently unavailable. Choose another payment method.",
  socialLoadError: "Could not load this page. Please try again.",
  socialReadError: "Could not mark as read. Please try again.",
  socialReadDone: "Notifications marked as read",
  retry: "Try again",
  legalTitle: "Privacy Policy & Terms of Use",
  legalUpdated: "Last updated: November 8, 2026",
  legalIntro: "These Terms of Use and Privacy Policy govern your access to Whisly, a voice-story community. Please read both documents before registering. Select I Agree to proceed to registration, or I Do Not Agree to leave Whisly.",
  legalReview: "These terms apply to the active Whisly service. Your mandatory rights under applicable law remain protected.",
  legalTerms: "Terms of Use",
  legalPrivacy: "Privacy Policy",
  legalContact: "Contact & requests",
  legalAgree: "I Agree",
  legalDecline: "I Do Not Agree",
  legalBack: "Back to Whisly",
  legalFooterPrefix: "Please review our",
  legalContactBody: "All inquiries, complaints, objections, privacy requests, partnership proposals, and collaboration requests must be sent to the email below. Include enough detail to help us respond, but never send passwords, payment credentials, or sensitive identity documents unless specifically requested through a secure process.",
  terms1Title: "1. Acceptance and scope",
  terms1Body: "By selecting I Agree and using Whisly, you accept these Terms and acknowledge the Privacy Policy. If you disagree, do not register or use the service. Additional clearly disclosed terms may apply to particular paid features. These Terms do not waive mandatory consumer or privacy rights.",
  terms2Title: "2. Eligibility and account registration",
  terms2Body: "You must be legally able to enter this agreement and meet the minimum age requirements of your country. If you are not legally able to consent independently, do not register without any legally required parent or guardian authorization. Paid features are only for users legally entitled to make the purchase. Provide accurate registration information, including your name, email, and country, and keep it current. Do not impersonate anyone or create an account for another person without permission.",
  terms3Title: "3. Account security",
  terms3Body: "Keep your password and sign-in credentials confidential. You are responsible for activity you authorize on your account. Notify us promptly of suspected unauthorized access. Do not share or sell accounts, circumvent access controls, or access another user's account. We may restrict compromised accounts while investigating. You remain free to use any account recovery methods the service provides.",
  terms4Title: "4. The service and feature availability",
  terms4Body: "Whisly lets users record, publish, and listen to voice stories. New recordings are limited to three minutes, and the feed is scoped to the country in your profile. Features may vary by location, account, device, or release. Current features include voice stories, a country feed, likes, saves, credits, notifications, and private messaging. Internet, device, and mobile-data charges are your responsibility. User stories are personal expression, not professional medical, legal, financial, or emergency advice.",
  terms5Title: "5. Community conduct and prohibited content",
  terms5Body: "Do not publish illegal content, threats, harassment, hate speech, sexual exploitation, material involving abuse of children, encouragement of violence or self-harm, scams, spam, or content that infringes others' rights. Do not disclose private information, record people without the consent required by law, impersonate others, manipulate engagement, distribute malware, scrape restricted data, or disrupt the service. Respect other users' dignity and privacy. In an emergency, contact local emergency services rather than relying on Whisly.",
  terms6Title: "6. Your content and permissions",
  terms6Body: "You retain ownership of your original stories. By uploading content, you grant Whisly a non-exclusive, worldwide, royalty-free license to host, store, process, reproduce, and display or play that content only as needed to operate, secure, and provide the service. You confirm that you own or have permission to use all recorded voices, music, and other material. This license ends when content is deleted, except for reasonable backup retention, legal preservation, and copies already shared independently by others. Sharing is not a guarantee of anonymity or confidentiality; listeners may identify your voice or capture your story.",
  terms7Title: "7. Reporting, moderation and objections",
  terms7Body: "We may review reports and restrict or remove content or accounts where reasonably necessary to enforce these Terms, protect users, or comply with law. We do not guarantee review of every story before publication. To report abuse, infringement, or object to a decision, email the contact below with the relevant story or account, the reason, and supporting information. For intellectual-property complaints, identify the protected work, disputed material, your authority to act, and accurate contact details. We may request further information and will consider objections subject to applicable law.",
  terms8Title: "8. Purchases, memberships, credits and gifts",
  terms8Body: "Only features available in the current checkout can be purchased. Before payment, review the price, currency, taxes where applicable, duration, benefits, and any renewal terms. No recurring charge is authorized unless expressly disclosed and accepted. Payment processing is performed by the payment provider shown at checkout under its own terms. A payment is completed only after server verification. Credits and virtual gifts are active features; their pack price and permitted use are disclosed before purchase. Credits are not legal tender, bank deposits, investments, or a promise of cash redemption. Creator support is tracked through verified credit gifts and does not itself guarantee a cash payout to a creator. Do not purchase assuming an undisclosed payout, conversion rate, or future feature.",
  terms9Title: "9. Refunds and payment disputes",
  terms9Body: "For duplicate, incorrect, unauthorized, or failed purchases, contact us with the transaction reference, without sending card details. Refunds, cancellations, withdrawal rights, and any exceptions for digital services are governed by applicable law and the terms disclosed at checkout. Nothing here excludes statutory refunds or consumer remedies. Refund processing may depend on the payment provider. We may investigate disputed or fraudulent transactions, but legitimate complaints and statutory rights remain protected.",
  terms10Title: "10. Whisly intellectual property and third parties",
  terms10Body: "Whisly's branding, interface, and software are protected by intellectual-property law. You receive a limited right to use the service, not ownership of these materials. Do not reproduce or distribute them without permission except where law allows. Third-party sign-in, payment services, advertisements, or external links are governed by their providers' terms. A link or advertisement is not an endorsement. We are not responsible for independent third-party services beyond obligations imposed by law.",
  terms11Title: "11. Suspension, deletion and termination",
  terms11Body: "You may stop using Whisly at any time and permanently delete your account in My account → Privacy & Security with explicit confirmation, or request help through the contact email. We may suspend or terminate access for serious or repeated violations, fraud, security risks, or legal obligations, using proportionate measures and notice where appropriate and legally required. Termination does not remove rights to statutory remedies or erase records that must lawfully be retained. Obligations that by their nature survive termination, including payment obligations already incurred and protection of rights, continue to apply.",
  terms12Title: "12. Availability, disclaimers and liability",
  terms12Body: "We take reasonable steps to operate Whisly securely, but cannot promise uninterrupted access, error-free operation, or the accuracy of user content. To the extent permitted by law, the service is provided as available, and we are not liable for indirect losses arising from use of the service. Nothing excludes liability for fraud, deliberate misconduct, gross negligence where it cannot be excluded, death or injury caused by negligence, or any other liability or consumer right that the law does not allow us to exclude. You remain responsible for your unlawful conduct, without limiting protections you have under applicable law.",
  terms13Title: "13. Changes, applicable law and disputes",
  terms13Body: "We may update these Terms as the service or law changes, showing the revised date and providing notice of material changes where required. Material changes requiring consent will not be imposed retroactively without that consent. Contact us first to try to resolve a dispute. Applicable law, courts, and mandatory consumer protections are determined under the laws that apply to you and the service operator; these Terms do not force arbitration, select an undisclosed jurisdiction, or remove your right to approach a competent court or regulator. If a provision is unenforceable, the remaining provisions continue to apply.",
  privacy11Title: "11. Unpublished and published recordings",
  privacy11Body: "Unpublished recordings are private. While you record, listen back, delete or re-record, the audio stays on your own device and is not uploaded; no other member can listen to it, and you can stop recording, then delete or re-record it before publishing. A recording is uploaded only when you choose Publish and confirm. Once you publish a story it becomes available for listening to signed-in Whisly members in the country set on your profile, under the app's access rules, and its title, category, and engagement counts are visible to them. Published audio is stored in private storage and played through time-limited links, but listeners could still record or share what they hear. You can delete your published stories at any time from the story's menu; deletion removes the story from the feed and storage, although copies made by others, backups retained for a limited period, or records we must keep by law may not be removed immediately.",
  privacy12Title: "12. Private messages",
  privacy12Body: "Whisly includes private one-to-one messaging between members. Messages are visible only to the sender and the recipient and to systems required to deliver and secure the service; we may review reported messages to investigate abuse. You are responsible for what you send. Do not share passwords, payment details, or information you are not authorized to share, and report harassment through the contact below.",
  terms14Title: "14. Messaging",
  terms14Body: "Private messaging is an active Whisly feature. The content rules in these Terms apply to messages as well as stories. Do not use messages for spam, harassment, scams, or unsolicited promotion. We may restrict messaging for accounts that break these rules.",
  publishNotice: "Until you publish, this recording stays private on your device. Publishing makes it available to signed-in Whisly members in your country. You can delete it later.",
  publishConfirm: "Publish this story? Signed-in Whisly members in your country will be able to listen to it. You can delete it later from the story menu.",
  privacy1Title: "1. Scope and responsibility",
  privacy1Body: "This Policy explains how personal information is used in operating Whisly. Whisly is responsible for its own handling of your information; independent sign-in and payment providers are responsible for their own processing. For questions about the responsible operator, your data, or your rights, use the contact email below.",
  privacy2Title: "2. Information we collect",
  privacy2Body: "Account information includes your account identifier, display name, email, country, and sign-in details processed through our authentication provider. If you use Google sign-in, we receive the profile and account information authorized by that flow, not your Google password. We store voice recordings, titles, categories, publication details, likes, saved stories, plays, reports, and membership or payment records needed for available features. Technical information such as IP address, device/browser information, timestamps, and error or security logs may be processed to deliver and protect the service. Correspondence sent to us is also processed. Private messaging is active: message content, participants, timestamps and read status are processed to deliver conversations and notifications.",
  privacy3Title: "3. Microphone and sensitive information",
  privacy3Body: "Microphone access requires your device or browser permission and is used for recordings you initiate. You may revoke permission through device or browser settings. Publishing sends your recording to storage and makes it available to eligible listeners. A voice recording may contain personal or sensitive information about you or others; share only what you are authorized and comfortable to disclose. Whisly does not need sensitive personal details for ordinary registration. We do not describe voice uploads as biometric identification; any future identification use would require separate disclosure and any legally required consent.",
  privacy4Title: "4. Purposes and legal grounds",
  privacy4Body: "We use information to create and secure accounts, show country-relevant stories, host and play recordings, record interactions, process verified purchases, respond to requests, investigate abuse, and meet legal obligations. Where applicable, legal grounds include performance of the service agreement, legitimate interests in security and service operation balanced against your rights, compliance with law, and consent where required. Microphone permission or acceptance of these Terms does not constitute blanket consent for unrelated advertising or sensitive-data processing. You may withdraw consent-based processing without affecting its previous lawfulness.",
  privacy5Title: "5. Who can see information and service providers",
  privacy5Body: "Your display name, published voice stories, and associated engagement information can be visible to authorized users under the app's access rules; stories are generally limited to your country and your own account. Country filtering and private storage are access controls, not a guarantee that listeners cannot copy or share information. We use Lovable Cloud for hosting, authentication, database services, and file storage, Google for optional sign-in, and PayPal for available payments. These providers process the data necessary for their services. Full payment credentials are handled by the payment provider rather than stored by Whisly. Information may also be disclosed when legally required, to protect rights and safety, or in a lawful business transfer subject to appropriate safeguards. We do not sell your voice recordings; any materially different data use would require an updated disclosure and consent where required.",
  privacy6Title: "6. Cookies, browser storage and advertising",
  privacy6Body: "Authentication cookies or equivalent browser storage keep you signed in, and local storage remembers your selected language. These necessary functions are different from advertising tracking. Whisly loads Google AdSense, which may process device information, IP addresses and cookies under Google’s advertising policies. Acceptance of these Terms is not consent to personalized advertising; advertising consent must be obtained where required by applicable law. You can manage browser storage in your browser settings; clearing it may sign you out or reset preferences.",
  privacy7Title: "7. Retention and deletion",
  privacy7Body: "We retain information only for as long as reasonably necessary for the purposes described, including maintaining your account and published stories, resolving disputes, fraud prevention, and legal accounting obligations. Retention varies by data category and applicable law; no indefinite retention is intended. You can delete your own stories using available controls and delete your account in My account → Privacy & Security or request assistance by email. Deleted data may persist temporarily in protected backups, and records subject to a legal requirement or hold may be retained. Copies made independently by listeners or third-party services may not be removable by Whisly.",
  privacy8Title: "8. Security and international processing",
  privacy8Body: "Whisly uses authentication, access restrictions, private audio storage, time-limited playback links, and server-side payment verification to reduce unauthorized access. No internet service can guarantee absolute security. Keep your credentials private and report suspected incidents. Service providers may process information in countries other than yours. Where international-transfer rules apply, legally required safeguards and information will be provided; contact us to ask about the safeguards applicable to your data.",
  privacy9Title: "9. Your privacy rights and choices",
  privacy9Body: "Depending on applicable law, you may request access, correction, deletion, a portable copy, restriction of processing, or object to certain processing, including processing based on legitimate interests. You may withdraw consent where processing relies on it and complain to your competent data-protection authority. Send requests or objections to the contact email. We may verify your identity proportionately before acting and will respond within applicable legal deadlines. Rights can have lawful exceptions, which will be explained where applicable. Changing your country changes the feed; it does not change your legal rights or guarantee relocation of stored data.",
  privacy10Title: "10. Children, updates and contact",
  privacy10Body: "Whisly is not directed at children below the lawful minimum age for independent use in their country. If you believe a child has provided information without required authorization, contact us so we can investigate and take appropriate action. We may update this Policy and will show the revision date, notify users of significant changes where required, and request fresh consent where necessary. All privacy questions, complaints, and objections use the contact email below.",
  createVoice: "Create voice",
  shareStory: "Share your story, your voice",
  storiesFrom: "Unspoken feelings & stories from",
  moodTitle: "How are you feeling?",
  moodHint: "Describe your mood and we will find stories from your country that match it.",
  moodPlaceholder: "e.g. I miss my family and feel a bit lonely tonight",
  moodFind: "Find stories for me",
  moodNone: "No matching stories yet — try describing it differently.",
  noStories: "No stories here yet",
  beFirst: "Be the first voice from your country.",
  loadError: "Couldn't load stories.",
  all: "All", love: "Love", life: "Life", friendship: "Friendship", negative: "Negative Behaviors",
  freedom: "Freedom", family: "Family", other: "Other",
  like: "Like", support: "Support", save: "Save", saved: "Saved", more: "More",
  report: "Report this story", share: "Share to other platforms", linkCopied: "Link copied",
  reportTitle: "Report this story", reportReason: "Why are you reporting it?", send: "Send report",
  reported: "Thanks — our team will review it", you: "You", anonymous: "Anonymous",
  myStories: "My stories", noMine: "You haven't published anything yet.",
  likesReceived: "Likes received", plays: "Plays", stories: "Stories",
  editProfile: "Edit profile", teaser: "Your Story Matters. Listen. Share. Connect.", dismiss: "Dismiss", firstName: "First name", lastName: "Last name", changePhoto: "Change photo", saveChanges: "Save changes", profileSaved: "Profile updated", online: "Online",
  credits: "Credit balance", buyCredits: "Upgrade / Buy credits", signOut: "Sign out",
  premium: "Premium", free: "Free", account: "account", activeUntil: "Active until", noMembership: "No active membership",
  filterByCategory: "Filter by category", inbox: "Inbox", noConversations: "No conversations yet", typeMessage: "Write a message…",
  messageCreator: "Message creator", noNotifications: "You're all caught up", markAllRead: "Mark all as read",
  notifLike: "liked your story", notifMessage: "sent you a message", notifGift: "gifted you credits", notifCredits: "Credits added to your balance",
  buyCreditsTitle: "Buy credits", payCrypto: "Crypto", payPaypal: "PayPal", payGooglePay: "Google Pay",
  txHash: "Transaction Hash / ID", submitTx: "Submit for verification", copied: "Copied", someone: "Someone",
  giftCredits: "Gift credits", notEnoughCredits: "Not enough credits",
  language: "Language", ad: "Sponsored", soon: "Coming soon", deleteConfirm: "Delete this story?",
  home: "Home", messages: "Messages", profile: "Profile", notifications: "Notifications", search: "Search",
  homeLead: "Whisly is a voice-story app. Record a moment from your life in your own voice, publish it to your country's feed, and listen to real stories from people who live near you.",
  homeHow: "How Whisly works",
  homeStep1Title: "Join your country",
  homeStep1Body: "Sign up with Google or email and choose your country — the feed shows only voices from there.",
  homeStep2Title: "Record a story",
  homeStep2Body: "Tap the mic and speak for up to 3 minutes: a memory, a lesson, a confession, a hope.",
  homeStep3Title: "Listen and respond",
  homeStep3Body: "Play stories from your country, like or save the ones that stay with you, and gift credits to a creator.",
  homeCategories: "Every story is filed under love, life, friendship, negative behaviors, freedom, family or other, so you can find the mood you are in.",
  homeMood: "Not sure what to hear? Describe how you feel and Whisly picks the stories that match.",
  homeFor: "Whisly is for anyone with a story worth hearing, and for everyone who would rather listen to a real voice than read another post.",
};
type Dict = typeof en;

const DICTS: Record<Lang, Partial<Dict>> = {
  en,
  fr: { createVoice: "Créer une voix", shareStory: "Partagez votre histoire, votre voix", storiesFrom: "Sentiments et histoires de", noStories: "Aucune histoire pour l'instant", beFirst: "Soyez la première voix de votre pays.", all: "Tout", love: "Amour", life: "Vie", friendship: "Amitié", negative: "Comportements négatifs", freedom: "Liberté", family: "Famille", other: "Autre", like: "J'aime", support: "Soutenir", save: "Enregistrer", saved: "Enregistré", more: "Plus", report: "Signaler cette histoire", share: "Partager sur d'autres plateformes", linkCopied: "Lien copié", reportTitle: "Signaler cette histoire", reportReason: "Pourquoi la signalez-vous ?", send: "Envoyer", reported: "Merci — notre équipe va vérifier", you: "Vous", anonymous: "Anonyme", myStories: "Mes histoires", noMine: "Vous n'avez encore rien publié.", likesReceived: "J'aime reçus", plays: "Écoutes", stories: "Histoires", credits: "Solde de crédits", buyCredits: "Améliorer / Acheter des crédits", signOut: "Déconnexion", language: "Langue", ad: "Sponsorisé", soon: "Bientôt disponible", home: "Accueil", messages: "Messages", profile: "Profil", homeLead: "Whisly est une application d'histoires vocales. Enregistrez un moment de votre vie avec votre propre voix, publiez-le dans le fil de votre pays et écoutez de vraies histoires racontées par des gens qui vivent près de vous.", homeHow: "Comment fonctionne Whisly", homeStep1Title: "Rejoignez votre pays", homeStep1Body: "Inscrivez-vous avec Google ou votre e-mail et choisissez votre pays — le fil n'affiche que les voix de ce pays.", homeStep2Title: "Enregistrez une histoire", homeStep2Body: "Appuyez sur le micro et parlez jusqu'à 3 minutes : un souvenir, une leçon, une confidence, un espoir.", homeStep3Title: "Écoutez et réagissez", homeStep3Body: "Écoutez les histoires de votre pays, aimez ou enregistrez celles qui vous marquent et offrez des crédits à un créateur.", homeCategories: "Chaque histoire est classée en amour, vie, amitié, comportements négatifs, liberté, famille ou autre, pour trouver l'ambiance qui vous correspond.", homeMood: "Vous ne savez pas quoi écouter ? Décrivez ce que vous ressentez et Whisly choisit les histoires qui collent.", homeFor: "Whisly est fait pour ceux qui ont une histoire à raconter et pour ceux qui préfèrent écouter une vraie voix plutôt qu'un post de plus." },
  it: { createVoice: "Crea voce", shareStory: "Condividi la tua storia, la tua voce", storiesFrom: "Sentimenti e storie da", noStories: "Ancora nessuna storia", beFirst: "Sii la prima voce del tuo paese.", all: "Tutto", love: "Amore", life: "Vita", friendship: "Amicizia", negative: "Comportamenti negativi", freedom: "Libertà", family: "Famiglia", other: "Altro", like: "Mi piace", support: "Supporta", save: "Salva", saved: "Salvato", more: "Altro", report: "Segnala questa storia", share: "Condividi su altre piattaforme", linkCopied: "Link copiato", send: "Invia", you: "Tu", anonymous: "Anonimo", myStories: "Le mie storie", likesReceived: "Mi piace ricevuti", plays: "Ascolti", stories: "Storie", credits: "Saldo crediti", buyCredits: "Upgrade / Compra crediti", signOut: "Esci", language: "Lingua", ad: "Sponsorizzato", home: "Home", messages: "Messaggi", profile: "Profilo", homeLead: "Whisly è un'app di storie vocali. Registra un momento della tua vita con la tua voce, pubblicalo nel feed del tuo paese e ascolta storie vere raccontate da chi vive vicino a te.", homeHow: "Come funziona Whisly", homeStep1Title: "Unisciti al tuo paese", homeStep1Body: "Iscriviti con Google o e-mail e scegli il tuo paese: il feed mostra solo le voci di lì.", homeStep2Title: "Registra una storia", homeStep2Body: "Tocca il microfono e parla per un massimo di 3 minuti: un ricordo, una lezione, una confidenza, una speranza.", homeStep3Title: "Ascolta e rispondi", homeStep3Body: "Riproduci le storie del tuo paese, metti mi piace o salva quelle che ti restano e regala crediti a un creator.", homeCategories: "Ogni storia è classificata in amore, vita, amicizia, comportamenti negativi, libertà, famiglia o altro, così trovi l'umore che cerchi.", homeMood: "Non sai cosa ascoltare? Descrivi come ti senti e Whisly sceglie le storie giuste.", homeFor: "Whisly è per chi ha una storia da raccontare e per chi preferisce ascoltare una voce vera invece di leggere un altro post." },
  ru: { createVoice: "Создать голос", shareStory: "Поделитесь историей своим голосом", storiesFrom: "Невысказанные чувства и истории из", noStories: "Пока нет историй", beFirst: "Станьте первым голосом своей страны.", all: "Все", love: "Любовь", life: "Жизнь", friendship: "Дружба", negative: "Негативное поведение", freedom: "Свобода", family: "Семья", other: "Другое", like: "Нравится", support: "Поддержать", save: "Сохранить", saved: "Сохранено", more: "Ещё", report: "Пожаловаться", share: "Поделиться", linkCopied: "Ссылка скопирована", send: "Отправить", you: "Вы", anonymous: "Аноним", myStories: "Мои истории", likesReceived: "Получено лайков", plays: "Прослушивания", stories: "Истории", credits: "Баланс кредитов", buyCredits: "Улучшить / Купить кредиты", signOut: "Выйти", language: "Язык", ad: "Реклама", home: "Главная", messages: "Сообщения", profile: "Профиль", homeLead: "Whisly — приложение голосовых историй. Запишите момент из своей жизни своим голосом, опубликуйте его в ленте своей страны и слушайте настоящие истории людей, живущих рядом.", homeHow: "Как работает Whisly", homeStep1Title: "Присоединяйтесь к своей стране", homeStep1Body: "Зарегистрируйтесь через Google или e-mail и выберите страну — лента показывает только голоса оттуда.", homeStep2Title: "Запишите историю", homeStep2Body: "Нажмите микрофон и говорите до 3 минут: воспоминание, урок, признание, надежда.", homeStep3Title: "Слушайте и откликайтесь", homeStep3Body: "Слушайте истории своей страны, ставьте лайки, сохраняйте то, что задело, и дарите кредиты автору.", homeCategories: "Каждая история относится к рубрике: любовь, жизнь, дружба, негативное поведение, свобода, семья или другое — чтобы вы нашли нужное настроение.", homeMood: "Не знаете, что послушать? Опишите своё состояние, и Whisly подберёт подходящие истории.", homeFor: "Whisly — для тех, кому есть что рассказать, и для тех, кто предпочитает слушать настоящий голос, а не читать очередной пост." },
  ms: { createVoice: "Cipta suara", shareStory: "Kongsi kisah anda, suara anda", storiesFrom: "Perasaan & kisah dari", noStories: "Belum ada kisah", beFirst: "Jadilah suara pertama negara anda.", all: "Semua", love: "Cinta", life: "Kehidupan", friendship: "Persahabatan", negative: "Tingkah laku negatif", freedom: "Kebebasan", family: "Keluarga", other: "Lain", like: "Suka", support: "Sokong", save: "Simpan", saved: "Disimpan", more: "Lagi", report: "Laporkan kisah ini", share: "Kongsi ke platform lain", send: "Hantar", you: "Anda", anonymous: "Tanpa nama", myStories: "Kisah saya", plays: "Main", stories: "Kisah", credits: "Baki kredit", buyCredits: "Naik taraf / Beli kredit", signOut: "Log keluar", language: "Bahasa", ad: "Ditaja", home: "Utama", messages: "Mesej", profile: "Profil", homeLead: "Whisly ialah aplikasi kisah suara. Rakam satu detik dalam hidup anda dengan suara anda sendiri, siarkannya ke suapan negara anda, dan dengar kisah sebenar daripada orang yang tinggal berhampiran anda.", homeHow: "Cara Whisly berfungsi", homeStep1Title: "Sertai negara anda", homeStep1Body: "Daftar dengan Google atau e-mel dan pilih negara anda — suapan hanya memaparkan suara dari sana.", homeStep2Title: "Rakam sebuah kisah", homeStep2Body: "Tekan mikrofon dan bercakap sehingga 3 minit: kenangan, pengajaran, pengakuan, harapan.", homeStep3Title: "Dengar dan beri respons", homeStep3Body: "Mainkan kisah dari negara anda, suka atau simpan yang melekat di hati, dan hadiahkan kredit kepada pencipta.", homeCategories: "Setiap kisah dikategorikan sebagai cinta, kehidupan, persahabatan, tingkah laku negatif, kebebasan, keluarga atau lain-lain, supaya anda menemui mood yang dicari.", homeMood: "Tidak pasti apa mahu didengar? Terangkan perasaan anda dan Whisly akan memilih kisah yang sepadan.", homeFor: "Whisly untuk sesiapa yang punya kisah untuk didengari, dan untuk mereka yang lebih suka mendengar suara sebenar daripada membaca satu lagi hantaran." },
  ja: { createVoice: "声を作成", shareStory: "あなたの声で物語を", storiesFrom: "言葉にできない気持ちと物語：", noStories: "まだ物語がありません", beFirst: "あなたの国で最初の声になろう。", all: "すべて", love: "恋愛", life: "人生", friendship: "友情", negative: "ネガティブな行動", freedom: "自由", family: "家族", other: "その他", like: "いいね", support: "応援", save: "保存", saved: "保存済み", more: "その他", report: "この物語を報告", share: "他のアプリで共有", linkCopied: "リンクをコピーしました", send: "送信", you: "あなた", anonymous: "匿名", myStories: "私の物語", likesReceived: "受け取ったいいね", plays: "再生数", stories: "物語", credits: "クレジット残高", buyCredits: "アップグレード / クレジット購入", signOut: "ログアウト", language: "言語", ad: "広告", home: "ホーム", messages: "メッセージ", profile: "プロフィール", homeLead: "Whislyは音声ストーリーのアプリです。自分の声で人生のある一瞬を録音し、あなたの国のフィードに公開し、近くに住む人々の本当のストーリーを聴けます。", homeHow: "Whislyの使い方", homeStep1Title: "あなたの国に参加", homeStep1Body: "Googleまたはメールで登録し、国を選択してください。フィードにはその国の声だけが表示されます。", homeStep2Title: "ストーリーを録音", homeStep2Body: "マイクをタップし、最大3分で話しましょう。思い出、教訓、告白、希望。", homeStep3Title: "聴いて反応する", homeStep3Body: "自国のストーリーを再生し、心に残ったものにはいいねや保存、クリエイターへのギフトもできます。", homeCategories: "すべてのストーリーは、恋愛、人生、友情、ネガティブな行動、自由、家族、その他に分類されます。", homeMood: "何を聴くか迷ったら、気持ちを書き込めばWhislyが合った物語を探します。", homeFor: "Whislyは、語りたい物語を持つ人と、投稿を読むより本物の声を聴きたい人のためのアプリです。" },
  ar: {
    appGet: "احصل على تطبيق Whisly",
    appWeb: "Whisly متاح عبر المتصفح. التنزيل من المتاجر غير متاح بعد.",
    appWaitlist: "انضم لقائمة الانتظار",
    appStartWeb: "ابدأ الآن عبر الموقع — مجانًا",
    appWaitlistNote: "اطلب إشعارًا عند توفر التطبيق في المتاجر عبر البريد. أرسل الرسالة من تطبيق بريدك لإرسال الطلب.",
    appInstall: "أضف إلى الشاشة الرئيسية",
    appInstallIOS: "اضغط مشاركة، ثم إضافة إلى الشاشة الرئيسية.",
    appInstallBrowser: "افتح قائمة المتصفح واختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية.",
    faqTitle: "صوتك. قرارك.",
    faqIntro: "إجابات تطمئنك قبل مشاركة قصتك الأولى.",
    faqDraftQ: "هل يستطيع أحد سماع تسجيلي قبل النشر؟",
    faqDraftA: "لا. أثناء التسجيل والاستماع، يبقى الصوت على جهازك ولا يُرفع إلى Whisly إلا عندما تختار النشر وتؤكده. التسجيلات غير المنشورة مؤقتة: قد تفقدها عند مغادرة صفحة التسجيل أو إعادة تحميلها.",
    faqDeleteQ: "هل يمكنني حذف قصتي في أي وقت؟",
    faqDeleteA: "نعم. افتح قائمة قصتك واختر الحذف لإزالتها من Whisly. لا يمكن استرجاع النسخ التي أنشأها المستمعون، وقد تبقى النسخ الاحتياطية المحمية والسجلات المطلوبة قانونًا مؤقتًا.",
    faqAudienceQ: "من يستطيع الاستماع بعد النشر؟",
    faqAudienceA: "الأعضاء المسجلون في Whisly من البلد المحدد في ملفك. قد يكشف صوتك هويتك؛ شارك فقط ما ترتاح لإتاحته لهؤلاء المستمعين.",
    faqPolicy: "اقرأ سياسة الخصوصية كاملة",
    legalConsent: "قرأت وأوافق على", legalRequired: "يرجى الموافقة على شروط الاستخدام وسياسة الخصوصية", legalUpdated: "آخر تحديث: 8 نوفمبر 2026", legalReview: "تسري هذه الشروط على خدمة Whisly الفعالة، وتبقى حقوقك القانونية محفوظة.", googlePayUnavailable: "Google Pay غير متاح حاليًا؛ اختر طريقة دفع أخرى.", stTotalPlays: "مجموع الاستماعات", stLikes: "الإعجابات المستلمة", stMinutes: "دقائق مسجّلة", stSaved: "قصص محفوظة", stWeek: "قصص هذا الأسبوع", stTop: "قصتك الأكثر استماعًا", stNoTop: "سجّل قصتك الأولى لتظهر إحصاءاتك هنا.", stOverview: "نظرة عامة", stSwipe: "اسحب لرؤية المزيد", stCredits: "العملات", stAvgPlays: "متوسط الاستماع لكل قصة", acNext: "غير متاح", teaser: "قصتك مهمة. استمع. شارك. تواصل.", moodTitle: "بماذا تشعر؟", moodHint: "صف مشاعرك وسنجد لك قصصًا من بلدك تناسبها.", moodPlaceholder: "مثلاً: أشتاق لعائلتي وأشعر بالوحدة الليلة", moodFind: "اعثر على قصص لي", moodNone: "لا توجد قصص مطابقة بعد — جرّب وصفًا آخر.", createVoice: "أنشئ صوتك", shareStory: "شارك قصتك بصوتك", storiesFrom: "مشاعر وقصص من", noStories: "لا توجد قصص بعد", beFirst: "كن أول صوت من بلدك.", all: "الكل", love: "حب", life: "حياة", friendship: "صداقة", negative: "سلوكيات سلبية", freedom: "حرية", family: "عائلة", other: "أخرى", like: "إعجاب", support: "دعم", save: "حفظ", saved: "محفوظ", more: "المزيد", report: "الإبلاغ عن القصة", share: "مشاركة على منصات أخرى", linkCopied: "تم نسخ الرابط", reportTitle: "الإبلاغ عن القصة", reportReason: "لماذا تبلغ عنها؟", send: "إرسال", reported: "شكرًا — سيراجعها فريقنا", you: "أنت", anonymous: "مجهول", myStories: "قصصي", noMine: "لم تنشر شيئًا بعد.", likesReceived: "الإعجابات", plays: "الاستماعات", stories: "القصص", credits: "رصيد العملات", buyCredits: "ترقية / شراء عملات", signOut: "تسجيل الخروج", language: "اللغة", ad: "إعلان", soon: "قريبًا", home: "الرئيسية", messages: "الرسائل", profile: "الملف", homeLead: "Whisly تطبيق للقصص الصوتية. سجّل لحظة من حياتك بصوتك، وانشرها في موجز بلدك، واستمع إلى قصص حقيقية من أشخاص يعيشون قربك.", homeHow: "كيف يعمل Whisly", homeStep1Title: "انضم إلى بلدك", homeStep1Body: "سجّل عبر Google أو البريد الإلكتروني واختر بلدك — يعرض الموجز أصوات بلدك فقط.", homeStep2Title: "سجّل قصتك", homeStep2Body: "اضغط على الميكروفون وتحدّث حتى 3 دقائق: ذكرى، درس، اعتراف، أو أمنية.", homeStep3Title: "استمع وتفاعل", homeStep3Body: "شغّل قصص بلدك، وأَعْجب أو احفظ ما يترك أثرًا، وامنح عملات لصانع تحبه.", homeCategories: "تُصنَّف كل قصة في حب، حياة، صداقة، سلوكيات سلبية، حرية، عائلة، أو أخرى — لتجد المزاج الذي تبحث عنه.", homeMood: "لا تعرف ماذا تسمع؟ صِف شعورك وWhisly يختار لك القصص المناسبة.", homeFor: "Whisly لمن يملك قصة تستحق أن تُسمع، ولمن يفضّل الاستماع إلى صوت حقيقي على قراءة منشور آخر." },
  es: { createVoice: "Crear voz", shareStory: "Comparte tu historia, tu voz", storiesFrom: "Sentimientos e historias de", noStories: "Aún no hay historias", beFirst: "Sé la primera voz de tu país.", all: "Todo", love: "Amor", life: "Vida", friendship: "Amistad", negative: "Conductas negativas", freedom: "Libertad", family: "Familia", other: "Otro", like: "Me gusta", support: "Apoyar", save: "Guardar", saved: "Guardado", more: "Más", report: "Denunciar historia", share: "Compartir en otras plataformas", linkCopied: "Enlace copiado", send: "Enviar", you: "Tú", anonymous: "Anónimo", myStories: "Mis historias", likesReceived: "Me gusta recibidos", plays: "Reproducciones", stories: "Historias", credits: "Saldo de créditos", buyCredits: "Mejorar / Comprar créditos", signOut: "Cerrar sesión", language: "Idioma", ad: "Patrocinado", home: "Inicio", messages: "Mensajes", profile: "Perfil", homeLead: "Whisly es una app de historias de voz. Graba un momento de tu vida con tu propia voz, publícalo en el feed de tu país y escucha historias reales de gente que vive cerca de ti.", homeHow: "Cómo funciona Whisly", homeStep1Title: "Únete a tu país", homeStep1Body: "Regístrate con Google o correo y elige tu país: el feed solo muestra voces de allí.", homeStep2Title: "Graba una historia", homeStep2Body: "Toca el micrófono y habla hasta 3 minutos: un recuerdo, una lección, una confesión, una esperanza.", homeStep3Title: "Escucha y responde", homeStep3Body: "Reproduce historias de tu país, da me gusta o guarda las que te marcan y regala créditos a un creador.", homeCategories: "Cada historia se clasifica en amor, vida, amistad, conductas negativas, libertad, familia u otro, para que encuentres el estado de ánimo que buscas.", homeMood: "¿No sabes qué escuchar? Describe cómo te sientes y Whisly elige historias que encajen.", homeFor: "Whisly es para quien tiene una historia que merece ser oída y para quien prefiere escuchar una voz real antes que leer otra publicación." },
  pt: { createVoice: "Criar voz", shareStory: "Partilhe a sua história, a sua voz", storiesFrom: "Sentimentos e histórias de", noStories: "Ainda sem histórias", beFirst: "Seja a primeira voz do seu país.", all: "Tudo", love: "Amor", life: "Vida", friendship: "Amizade", negative: "Comportamentos negativos", freedom: "Liberdade", family: "Família", other: "Outro", like: "Gosto", support: "Apoiar", save: "Guardar", saved: "Guardado", more: "Mais", report: "Denunciar história", share: "Partilhar noutras plataformas", linkCopied: "Link copiado", send: "Enviar", you: "Você", anonymous: "Anónimo", myStories: "As minhas histórias", likesReceived: "Gostos recebidos", plays: "Reproduções", stories: "Histórias", credits: "Saldo de créditos", buyCredits: "Melhorar / Comprar créditos", signOut: "Sair", language: "Idioma", ad: "Patrocinado", home: "Início", messages: "Mensagens", profile: "Perfil", homeLead: "Whisly é um app de histórias em áudio. Grave um momento da sua vida com a sua voz, publique-o no feed do seu país e ouça histórias reais de pessoas que vivem perto de você.", homeHow: "Como o Whisly funciona", homeStep1Title: "Entre no seu país", homeStep1Body: "Cadastre-se com Google ou e-mail e escolha o seu país — o feed mostra só vozes de lá.", homeStep2Title: "Grave uma história", homeStep2Body: "Toque no microfone e fale por até 3 minutos: uma lembrança, uma lição, uma confissão, uma esperança.", homeStep3Title: "Ouça e responda", homeStep3Body: "Reproduza histórias do seu país, curta ou salve as que ficam e envie créditos a um criador.", homeCategories: "Cada história entra em amor, vida, amizade, comportamentos negativos, liberdade, família ou outro, para achar o clima que você procura.", homeMood: "Sem ideia do que ouvir? Descreva como se sente e o Whisly escolhe histórias que combinam.", homeFor: "Whisly é para quem tem uma história que vale a pena ouvir e para quem prefere uma voz real a mais um post." },
};

type Ctx = {
  lang: Lang;
  /** Manual choice from the switcher — overrides the country language until the country changes. */
  setLang: (l: Lang) => void;
  /** Country-driven language. `force` ignores (and clears) any manual override. */
  applyCountry: (country: string | null | undefined, force?: boolean) => void;
  t: (k: keyof Dict) => string;
};
const I18nCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, applyCountry: () => {}, t: (k) => en[k] });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem("whisly-lang") as Lang | null;
    const nav = navigator.language.slice(0, 2) as Lang;
    const isLang = (x: string | null): x is Lang => !!x && LANGS.some((l) => l.code === x);
    if (isLang(saved)) { setLangState(saved); return; }
    setLangState(isLang(nav) ? nav : "en");
    // First visit: pick the language of the visitor's country (by IP). Not a manual choice.
    detectCountry().then(({ country }) => {
      if (!country || localStorage.getItem("whisly-lang")) return;
      const l = languageForCountry(country);
      localStorage.setItem("whisly-lang", l);
      localStorage.setItem("whisly-lang-country", country);
      setLangState(l);
    }).catch(() => {});
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = useCallback((l: Lang) => {
    localStorage.setItem("whisly-lang", l);
    localStorage.setItem("whisly-lang-manual", "1");
    setLangState(l);
  }, []);
  const applyCountry = useCallback((country: string | null | undefined, force = false) => {
    if (!country) return;
    const last = localStorage.getItem("whisly-lang-country");
    // A manual pick sticks until the user's country changes (or a forced apply).
    if (!force && localStorage.getItem("whisly-lang-manual") && last === country) return;
    const l = languageForCountry(country);
    localStorage.setItem("whisly-lang", l);
    localStorage.setItem("whisly-lang-country", country);
    localStorage.removeItem("whisly-lang-manual");
    setLangState(l);
  }, []);
  const t = useCallback((k: keyof Dict) => DICTS[lang][k] ?? (EXTRA[lang]?.[k] as string | undefined) ?? en[k], [lang]);
  return <I18nCtx.Provider value={{ lang, setLang, applyCountry, t }}>{children}</I18nCtx.Provider>;
}

export const useI18n = () => useContext(I18nCtx);
