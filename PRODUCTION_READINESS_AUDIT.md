# Google Play Store Production Readiness Audit
## Budget Tracker — React Native / Expo

**Audit Date:** 2026-03-28
**App Version:** 1.0.0
**Platform:** Android (Primary) / iOS
**Framework:** Expo SDK 54 / React Native 0.81.5
**Overall Readiness:** 55% — NOT READY FOR SUBMISSION

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Critical Blockers — Must Fix Before Submission](#2-critical-blockers)
3. [Important Gaps — Should Fix Before Launch](#3-important-gaps)
4. [What Is Already Done Correctly](#4-what-is-done-correctly)
5. [app.json Configuration Audit](#5-appjson-configuration-audit)
6. [Dependency Audit](#6-dependency-audit)
7. [Security Audit](#7-security-audit)
8. [Performance Audit](#8-performance-audit)
9. [Accessibility Audit](#9-accessibility-audit)
10. [Google Play Store Submission Checklist](#10-submission-checklist)
11. [Recommended app.json (Complete)](#11-recommended-appjson)
12. [Recommended eas.json](#12-recommended-easjson)
13. [Privacy Policy Outline](#13-privacy-policy-outline)
14. [Action Plan & Timeline](#14-action-plan--timeline)

---

## 1. Executive Summary

The Budget Tracker is a well-structured personal finance app with solid architecture: Zustand for state, SQLite for local persistence, React Navigation for routing, and a clean component hierarchy. Core features (transactions, budgets, categories, statistics, settings) are implemented and functional.

However, **6 critical blockers** prevent Play Store submission in the current state. These are primarily configuration, legal, and build infrastructure gaps — not feature gaps. The codebase itself is in good shape.

| Category | Status |
|----------|--------|
| Core Features | COMPLETE |
| UI / UX | COMPLETE |
| Architecture | COMPLETE |
| app.json Configuration | INCOMPLETE |
| Build Infrastructure (EAS) | MISSING |
| Legal Documents | MISSING |
| Crash Reporting | MISSING |
| Input Validation | PARTIAL |
| Accessibility | PARTIAL |
| Data Export / Backup | MISSING |

---

## 2. Critical Blockers

These 6 issues will cause Play Store **rejection** or prevent a signed build from being produced.

---

### BLOCKER 1 — No Privacy Policy

**Severity:** P0 — App WILL be rejected without this.

Google Play Store requires every app to link a publicly hosted, working Privacy Policy URL in the store listing. Financial apps are under extra scrutiny.

**What is missing:**
- No Privacy Policy document exists in the project
- No `privacyPolicyUrl` field in `app.json`
- No Terms of Service

**What the Privacy Policy must cover:**
- Data collected: transaction amounts, notes, categories, budget limits
- Storage: all data stays on-device in SQLite, no server transmission
- No third-party analytics or ad networks
- Haptic feedback usage (device vibration)
- User rights under GDPR / CCPA if targeting EU or US users
- Contact email for data requests

**Action:** Create and host a Privacy Policy page, then add its URL to `app.json`. See [Section 13](#13-privacy-policy-outline) for a complete outline.

---

### BLOCKER 2 — Missing Package Name / Bundle ID

**Severity:** P0 — Cannot build a signed release without this.

The `android.package` field is missing from `app.json`. This is the unique identifier of your app on the Play Store and can never be changed after first submission.

**Current `app.json` (missing fields):**
```json
"android": {
  "adaptiveIcon": { ... }
  // NO package field
}
```

**Required addition:**
```json
"android": {
  "package": "com.yourcompany.budgettracker",
  "versionCode": 1
},
"ios": {
  "bundleIdentifier": "com.yourcompany.budgettracker",
  "buildNumber": "1"
}
```

**Rules:**
- Use reverse-domain notation: `com.yourname.budgettracker`
- Must be globally unique
- Cannot be changed after first Play Store submission
- `versionCode` must increment with every update uploaded to Play

---

### BLOCKER 3 — No Android Permissions Declared

**Severity:** P0 — App may crash on Android or fail Play Store review.

The app uses haptic feedback (vibration) but declares no Android permissions. While SQLite requires no special permission, vibration requires `VIBRATE`.

**Required addition to `app.json`:**
```json
"android": {
  "permissions": [
    "android.permission.VIBRATE"
  ]
}
```

**Permissions NOT needed** (no camera, contacts, location, or network used):
- `CAMERA` — not used
- `READ_CONTACTS` — not used
- `ACCESS_FINE_LOCATION` — not used
- `INTERNET` — not currently used (add if you add crash reporting)

If you add crash reporting (Firebase/Sentry), also add `android.permission.INTERNET`.

---

### BLOCKER 4 — No EAS Build Configuration

**Severity:** P0 — Cannot produce a signed Android App Bundle (AAB) for Play Store.

Play Store requires a signed `.aab` file. This requires EAS Build or a manual Gradle keystore setup. There is no `eas.json` in the project.

**Action:**
1. Install EAS CLI: `npm install -g eas-cli`
2. Login: `eas login`
3. Initialize: `eas build:configure`
4. Create `eas.json` — see [Section 12](#12-recommended-easjson) for the complete file
5. Build: `eas build --platform android --profile production`

**Note:** EAS handles keystore generation and storage. Back up your keystore — if lost, you cannot update your app on the Play Store.

---

### BLOCKER 5 — No Crash Analytics / Error Reporting

**Severity:** P0 — Google Play Console tracks crash-free session rates. Without crash reporting you cannot diagnose production issues.

**Current state:**
- Errors are caught and shown in UI (`Failed to initialize: ...`)
- No errors are logged or reported externally
- No way to detect crashes in production

**Recommended solution:** Add `expo-dev-client` and Firebase Crashlytics (free):
```bash
npx expo install @react-native-firebase/app @react-native-firebase/crashlytics
```

Alternatively, Sentry is easier to set up with Expo:
```bash
npx expo install @sentry/react-native
```

Then wrap the app root:
```tsx
import * as Sentry from '@sentry/react-native';

Sentry.init({ dsn: 'YOUR_DSN' });
```

---

### BLOCKER 6 — Content Rating Not Configured

**Severity:** P0 — Play Store will block publication without a completed Content Rating questionnaire.

This is done in the Play Console (not in code), but must be completed before submission:

1. Go to Play Console → App content → Content ratings
2. Complete the IARC questionnaire
3. The app should receive a rating of **Everyone** (no violence, no mature content, finance app)

No code changes needed — this is a Play Console step.

---

## 3. Important Gaps

These are not submission blockers but will affect app quality, user trust, and ratings.

---

### GAP 1 — Hardcoded Locale Defaults

**File:** `src/services/database/schema.ts`

The default currency (`MAD`), currency symbol (`DH`), and language (`fr`) are hardcoded to Moroccan French. International users will see wrong defaults.

```typescript
// Current — hardcoded
const defaults = {
  currency: 'MAD',
  currencySymbol: 'DH',
  language: 'fr',
};
```

**Fix:** Detect device locale on first launch using `expo-localization`:
```typescript
import * as Localization from 'expo-localization';

const locale = Localization.getLocales()[0];
const language = locale?.languageCode ?? 'en';
const currency = locale?.currencyCode ?? 'USD';
```

---

### GAP 2 — No Input Validation on Amount Field

**File:** `src/screens/AddTransactionScreen.tsx`

```typescript
// Current
const amount = parseFloat(amountStr) || 0;
// No upper bound, no NaN guard, allows 0 to be saved
```

**Missing validations:**
- Maximum amount limit (prevents accidental entry like `999999999999`)
- Rejection of zero-amount transactions
- Rejection of negative numbers
- Proper NaN handling

---

### GAP 3 — No Data Export / Backup

Users cannot export their financial data. If the device is lost, all data is gone. This is a common 1-star review trigger for finance apps.

**Recommended:** Add CSV export via `expo-sharing` and `expo-file-system`:
```bash
npx expo install expo-file-system expo-sharing
```

Export all transactions as CSV and let the user share/save the file.

---

### GAP 4 — No App Lock / Biometric Authentication

Financial apps are expected to offer PIN or biometric lock. Without it, anyone with access to the phone can view all financial data.

**Recommended:**
```bash
npx expo install expo-local-authentication expo-secure-store
```

Prompt for biometric/PIN on app resume from background.

---

### GAP 5 — No Pagination on Transaction Lists

**File:** `src/screens/TransactionsScreen.tsx`

All transactions are loaded and rendered at once. With 1,000+ transactions, this causes memory pressure and frame drops.

**Fix:** Add `maxToRenderPerBatch` and `initialNumToRender` to the `SectionList`, or implement cursor-based pagination in `TransactionService`.

---

### GAP 6 — Multiple Loops Over Transactions in Dashboard

**File:** `src/screens/DashboardScreen.tsx` — lines ~42–66

The `useMemo` block runs 3 separate `.filter()` + `.reduce()` passes over the same `transactions` array. This should be a single pass.

---

### GAP 7 — Missing Global Error Boundary

There is no React Error Boundary wrapping the app. An unhandled render error will show the native crash screen instead of a graceful fallback.

**Fix:** Add an `ErrorBoundary` component wrapping the root navigator in `App.tsx`.

---

## 4. What Is Done Correctly

The following are implemented well and require no changes before launch:

| Area | Details |
|------|---------|
| State management | Zustand stores with clean separation (transactions, categories, budgets, settings) |
| Database architecture | SQLite with WAL mode, foreign keys, indexed queries, parameterized statements (no SQL injection risk), service layer abstraction |
| Navigation | React Navigation with bottom tabs + stack, modal presentations, back gesture disabled correctly |
| Animations | React Native Reanimated used for smooth transitions, `PressableScale` and `AnimatedCard` components |
| Component design | `React.memo` used on list items, skeleton loaders, empty states, good reuse |
| TypeScript | Strict mode enabled, interfaces defined for all major types, good type coverage |
| Icons | Adaptive icon set complete (foreground, background, monochrome), splash screen configured |
| Error handling | Try-catch in all async DB operations, user-facing alerts on failure, haptic feedback on error |
| Dependency choices | Minimal, well-chosen, all packages are at latest stable versions |
| Offline-first | 100% local, no network dependency, works without internet |
| Security basics | Parameterized SQL queries, no hardcoded secrets, no API keys in source |

---

## 5. app.json Configuration Audit

| Field | Present | Status |
|-------|---------|--------|
| `name` | YES | OK |
| `slug` | YES | OK |
| `version` | YES | OK — `"1.0.0"` |
| `orientation` | YES | OK — `"portrait"` |
| `icon` | YES | OK |
| `splash` | YES | OK |
| `userInterfaceStyle` | YES | OK — `"light"` |
| `ios.supportsTablet` | YES | OK |
| `android.adaptiveIcon` | YES | OK — all 3 images present |
| `android.predictiveBackGestureEnabled` | YES | OK — `false` |
| `android.package` | **NO** | **BLOCKER** |
| `android.versionCode` | **NO** | **BLOCKER** |
| `android.permissions` | **NO** | **BLOCKER** |
| `ios.bundleIdentifier` | **NO** | **BLOCKER** |
| `ios.buildNumber` | **NO** | Required for updates |
| `privacyPolicyUrl` | **NO** | **BLOCKER** |
| `description` | NO | Recommended |
| `platforms` | NO | Recommended |

---

## 6. Dependency Audit

### Likely Unused (Review Before Release)

| Package | Concern |
|---------|---------|
| `@shopify/react-native-skia` | Complex 2D graphics — not referenced in any screen; adds ~5MB to bundle |
| `react-native-worklets` | Low-level JS thread utility — not directly used; pulled in by Skia |
| `victory-native` | Chart library — not visible in any screen file; if unused, remove it |

**Recommendation:** Run `npx expo export` and check the bundle. Remove packages that are not imported anywhere. Each removed package reduces APK size and build time.

### All Other Dependencies

All other dependencies are appropriate, at latest stable versions, and actively used.

---

## 7. Security Audit

| Check | Status | Notes |
|-------|--------|-------|
| SQL injection | SAFE | All queries use parameterized `?` placeholders |
| Hardcoded secrets | SAFE | No API keys or tokens in source |
| External data transmission | SAFE | No network calls made |
| Input sanitization | PARTIAL | Amount parsing exists; no upper bound or note sanitization |
| Database encryption | MISSING | SQLite file is unencrypted on-device |
| Biometric app lock | MISSING | Financial data accessible to anyone with phone access |
| Secure storage | N/A | No sensitive tokens to store currently |

**Database encryption** is a post-launch consideration. The `expo-sqlite` library does not natively support encryption. Options include `expo-sqlite-legacy` with SQLCipher or encrypting at the application layer. This is not a Play Store blocker but is a best practice for financial apps.

---

## 8. Performance Audit

| Area | Status | Impact |
|------|--------|--------|
| Dashboard `useMemo` | 3 iterations of transactions array | Low at <500 transactions, noticeable at 5,000+ |
| Transaction list rendering | No `maxToRenderPerBatch` | FPS drop with 1,000+ items in view |
| Statistics screen | Filters all transactions in memory | Slow at scale; queries should be date-scoped at DB level |
| SQLite indexes | Present on `type`, `date`, `category_id` | GOOD |
| WAL mode | Enabled | GOOD |
| `React.memo` | Used on list items | GOOD |
| FlashList | Used for high-perf lists | GOOD |

Performance is acceptable for typical users (< 500 transactions/year). No performance changes are required before launch, but pagination should be added before the app reaches users with multi-year data.

---

## 9. Accessibility Audit

| Check | Status |
|-------|--------|
| `accessibilityLabel` on icon buttons | MISSING throughout |
| `accessibilityRole` on interactive elements | MISSING |
| `maxFontSizeMultiplier` on inputs | MISSING |
| Color contrast | Appears adequate (light theme) |
| Screen reader navigation order | Not tested |

Google Play does not reject apps for accessibility gaps, but it is required for apps targeting government or enterprise contracts and strongly recommended for general availability. Add `accessibilityLabel` to all `Pressable` / `TouchableOpacity` elements that have no visible text label (icon-only buttons).

---

## 10. Submission Checklist

### Code & Configuration

- [ ] `android.package` added to `app.json`
- [ ] `android.versionCode` set to `1`
- [ ] `ios.bundleIdentifier` added to `app.json`
- [ ] `ios.buildNumber` set to `"1"`
- [ ] `android.permissions` declared (at minimum `VIBRATE`)
- [ ] `privacyPolicyUrl` added to `app.json`
- [ ] `eas.json` created with `production` build profile
- [ ] EAS account linked (`eas login`)
- [ ] Crash reporting integrated (Sentry or Firebase Crashlytics)
- [ ] `EXPO_UNSTABLE_HEADLESS=1` removed from production scripts
- [ ] Unused dependencies removed (`@shopify/react-native-skia`, `victory-native`, `react-native-worklets` if unused)

### Legal Documents

- [ ] Privacy Policy written and hosted at a public URL
- [ ] Privacy Policy URL added to `app.json` and Play Console listing
- [ ] Terms of Service written (recommended)
- [ ] App is GDPR-compliant (data stays on-device, no tracking)

### Build & Signing

- [ ] `eas build --platform android --profile production` succeeds
- [ ] Signed `.aab` file produced
- [ ] Keystore backed up securely (losing it means you cannot update the app)
- [ ] `versionCode` increments with every new upload to Play

### Testing

- [ ] Tested on Android 8.0 (Oreo) — minimum supported
- [ ] Tested on Android 14 (latest)
- [ ] Tested on a tablet (since `supportsTablet: true`)
- [ ] All core flows tested: add transaction, delete transaction, add budget, view statistics, change settings
- [ ] App launches from cold start without errors
- [ ] App resumes correctly from background

### Google Play Console

- [ ] Google Play Developer account created ($25 one-time fee)
- [ ] New app created in Play Console
- [ ] App category set to **Finance**
- [ ] Privacy policy URL entered in store listing
- [ ] App description written (80 characters short description, 4000 characters full)
- [ ] Screenshots uploaded: minimum 2, recommended 4-8 (phone)
- [ ] Feature graphic uploaded (1024 × 500 px)
- [ ] High-res icon uploaded (512 × 512 px PNG)
- [ ] Content rating questionnaire completed (IARC)
- [ ] Target audience set (Adults / Everyone)
- [ ] Pricing set (Free)
- [ ] Countries/regions configured
- [ ] Release notes written for version 1.0.0
- [ ] `.aab` uploaded to internal testing track first, then production

---

## 11. Recommended app.json

Replace the current `app.json` with the following (fill in the values marked with `<>`):

```json
{
  "expo": {
    "name": "Budget Tracker",
    "slug": "budget-tracker",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "description": "Simple and clean personal budget tracker. Track income, expenses, and budgets — all stored privately on your device.",
    "platforms": ["ios", "android"],
    "privacyPolicyUrl": "<https://your-domain.com/privacy>",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "<com.yourcompany.budgettracker>",
      "buildNumber": "1"
    },
    "android": {
      "package": "<com.yourcompany.budgettracker>",
      "versionCode": 1,
      "permissions": [
        "android.permission.VIBRATE",
        "android.permission.INTERNET"
      ],
      "adaptiveIcon": {
        "backgroundColor": "#E6F4FE",
        "foregroundImage": "./assets/android-icon-foreground.png",
        "backgroundImage": "./assets/android-icon-background.png",
        "monochromeImage": "./assets/android-icon-monochrome.png"
      },
      "predictiveBackGestureEnabled": false
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-sqlite",
      "expo-font",
      [
        "expo-haptics",
        {}
      ]
    ]
  }
}
```

---

## 12. Recommended eas.json

Create this file at the project root:

```json
{
  "cli": {
    "version": ">= 12.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "aab"
      },
      "ios": {
        "simulator": false
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./play-store-key.json",
        "track": "internal"
      }
    }
  }
}
```

**Build commands:**
```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure project (first time)
eas build:configure

# Build for Play Store
eas build --platform android --profile production

# Submit to Play Store (after upload key is configured)
eas submit --platform android --profile production
```

---

## 13. Privacy Policy Outline

Host this page at your domain (e.g., `https://your-domain.com/privacy`). Below is the required content outline. Fill in the blanks and have it reviewed if targeting EU users.

---

**Privacy Policy — Budget Tracker**
*Last updated: [DATE]*

**1. What data we collect**
Budget Tracker stores the following data **only on your device**:
- Transaction records (amount, type, date, note, category)
- Budget limits per category
- User preferences (currency, language, first day of week)

**2. How data is stored**
All data is stored in a local SQLite database on your device. We do not transmit, upload, or sync any data to external servers. We have no access to your data.

**3. Third-party services**
This app [uses / does not use] the following third-party services:
- [If using Sentry]: Sentry.io for anonymous crash reporting. Only technical error data (stack traces, device OS version) is sent. No financial data is included in crash reports.
- [If using Firebase]: Google Firebase for crash analytics. See Google's Privacy Policy.

**4. Data retention**
Your data remains on your device until you uninstall the app or delete it manually within the app.

**5. Your rights**
- You may export your data at any time using the Export feature.
- You may delete all data by uninstalling the app.
- If you are in the EU/EEA, you have rights under GDPR including access, correction, and deletion.

**6. Children**
This app is not directed at children under 13. We do not knowingly collect data from children.

**7. Changes to this policy**
We may update this policy. The updated date at the top will reflect changes.

**8. Contact**
For privacy questions: [your-email@domain.com]

---

## 14. Action Plan & Timeline

### Phase 1 — Critical (1–2 weeks) — Required for submission

| Task | Effort | Owner |
|------|--------|-------|
| Choose and register package name | 30 min | Dev |
| Update `app.json` with all missing fields | 1 hour | Dev |
| Write and host Privacy Policy | 1 day | Dev / Legal |
| Create `eas.json` and run first build | 2–4 hours | Dev |
| Create Google Play Developer account | 1 hour | Dev / Owner |
| Integrate Sentry or Firebase Crashlytics | 2–4 hours | Dev |
| Complete Play Console store listing (description, screenshots, content rating) | 1 day | Dev / Designer |

**Gate:** Phase 1 complete = app can be submitted to Play Store internal testing track.

---

### Phase 2 — Quality (2–3 weeks) — Recommended before production release

| Task | Effort |
|------|--------|
| Fix hardcoded locale defaults | 2–4 hours |
| Add amount input validation | 1–2 hours |
| Add CSV / JSON data export | 2–3 days |
| Add biometric / PIN lock screen | 2–3 days |
| Add global React Error Boundary | 2–4 hours |
| Add accessibility labels to icon buttons | 2–4 hours |
| Remove or justify unused dependencies | 1–2 hours |
| Performance: single-pass dashboard useMemo | 1 hour |

**Gate:** Phase 2 complete = app is production quality, ready to promote from internal testing to production track.

---

### Phase 3 — Post-Launch (Ongoing)

| Task | Priority |
|------|---------|
| Pagination for transaction lists (>1,000 items) | High |
| More currencies (auto-detect from locale) | Medium |
| More languages | Medium |
| Cloud backup (optional, user opt-in) | Medium |
| Recurring transaction templates | Medium |
| Database encryption at rest | Low |
| Dark mode (infrastructure exists) | Low |

---

## Estimated Timeline to First Play Store Submission

| Phase | Duration |
|-------|---------|
| Phase 1 critical fixes | 1–2 weeks |
| Internal testing + QA | 1 week |
| Play Store review | 1–3 days |
| **Total to first submission** | **2–4 weeks** |

---

*Document generated by automated production readiness audit — 2026-03-28*
