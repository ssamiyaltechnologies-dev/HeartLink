# Chemistry

A personality-first dating app prototype for Hyderabad. React Native, Expo and TypeScript, with mock data and no backend yet.

## Run

```bash
npm install
npx expo start
```

## Build an Android APK locally

```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

If your installed NDK differs from React Native's default, set `ext { ndkVersion = "<your version>" }` in `android/build.gradle` before the `expo-root-project` plugin line.

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

## Structure

- `src/theme`: colours, type, spacing
- `src/components`: shared UI (buttons, cards, chips, profile view, sheets, verification badges)
- `src/data`: mock profiles, places, options
- `src/lib/chemistryEngine.ts`: explains why two people might click (no percentages)
- `src/state/AppStore.tsx`: app state and actions (later replaced by Supabase calls)
- `src/navigation`, `src/screens`: auth, onboarding, Discover, Likes, Matches, Plans, Profile
