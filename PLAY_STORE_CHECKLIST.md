# Google Play Store Submission Checklist
## Budget Tracker

Quick reference — check items off as you complete them.
Full details in `PRODUCTION_READINESS_AUDIT.md`.

---

## PHASE 1 — Blockers (must complete before any submission)

### Configuration
- [ ] Add `android.package` to `app.json` (e.g. `com.yourname.budgettracker`)
- [ ] Add `android.versionCode: 1` to `app.json`
- [ ] Add `ios.bundleIdentifier` to `app.json`
- [ ] Add `ios.buildNumber: "1"` to `app.json`
- [ ] Add `android.permissions: ["android.permission.VIBRATE", "android.permission.INTERNET"]`
- [ ] Add `privacyPolicyUrl` to `app.json`

### Legal
- [ ] Write Privacy Policy (see outline in PRODUCTION_READINESS_AUDIT.md §13)
- [ ] Host Privacy Policy at a public URL
- [ ] (Optional) Write Terms of Service

### Build Infrastructure
- [ ] Install EAS CLI: `npm install -g eas-cli`
- [ ] Login: `eas login`
- [ ] Create `eas.json` (see PRODUCTION_READINESS_AUDIT.md §12)
- [ ] Run: `eas build:configure`
- [ ] Successful build: `eas build --platform android --profile production`
- [ ] Back up signing keystore

### Crash Reporting
- [ ] Integrate Sentry (`npx expo install @sentry/react-native`) or Firebase Crashlytics
- [ ] Verify crash reports are received in dashboard

### Google Play Console
- [ ] Create Google Play Developer account ($25)
- [ ] Create new app — category: Finance
- [ ] Enter Privacy Policy URL
- [ ] Write short description (max 80 chars)
- [ ] Write full description (max 4000 chars)
- [ ] Upload screenshots (min 2, max 8 — phone)
- [ ] Upload feature graphic (1024 × 500 px)
- [ ] Upload high-res icon (512 × 512 px PNG)
- [ ] Complete Content Rating questionnaire (IARC)
- [ ] Set pricing: Free
- [ ] Set target countries
- [ ] Upload `.aab` to Internal Testing track
- [ ] Test internal build on real device
- [ ] Write release notes for v1.0.0

---

## PHASE 2 — Quality (before promoting to production)

- [ ] Fix hardcoded MAD/fr locale defaults — detect device locale
- [ ] Add input validation on transaction amount field
- [ ] Add CSV/JSON data export feature
- [ ] Add biometric / PIN lock screen
- [ ] Add global React Error Boundary
- [ ] Add `accessibilityLabel` to icon-only buttons
- [ ] Remove unused dependencies (verify: `@shopify/react-native-skia`, `victory-native`, `react-native-worklets`)

---

## PHASE 3 — Promote to Production

- [ ] Promote from Internal Testing → Closed Testing → Open Testing → Production
- [ ] Monitor crash-free rate in Play Console (target > 99%)
- [ ] Monitor ANR rate in Play Console (target < 0.47%)
- [ ] Respond to first user reviews

---

*Last updated: 2026-03-28*
