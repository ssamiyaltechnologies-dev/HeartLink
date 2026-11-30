# HeartLink — Milestone 1 setup

This covers connecting the app to Firebase, enabling sign-in, deploying the security rules, and
checking the Milestone 1 acceptance criteria.

The app builds and runs **without** Firebase config: it shows a "Firebase isn't set up yet" screen.
Once `app/google-services.json` exists, the Google Services plugin is applied automatically
(see `app/build.gradle.kts`).

## 1. Firebase projects

Create **two** Firebase projects, for example `heartlink-dev` and `heartlink-prod`. Do all testing,
especially anything destructive, against dev.

In the dev project:

1. **Add an Android app** with package name `com.ssamiyal.heartlink` (final; it can't be changed
   in Firebase or Play once registered).
2. Add the **SHA-1 and SHA-256** fingerprints. For this machine's debug keystore:
   - SHA-1: `65:23:EF:A5:3E:47:B2:8A:4D:EB:E9:BF:AD:05:B8:14:84:65:BA:93`
   - SHA-256: `4B:21:03:9B:AB:77:E8:AA:D4:DE:80:11:B4:3C:67:B4:69:5A:37:EE:1A:7C:9B:45:15:CB:92:3D:E5:17:A4:2C`

   Phone auth (Play Integrity) and Google sign-in both need them. Add your release/upload key and
   the Play App Signing key later.
3. **Authentication → Sign-in method**: enable **Phone** and **Google**.
4. **Phone → test numbers**: add fictional numbers with fixed codes, e.g. `+91 99999 00001` / `123456`.
   These don't send SMS and don't count against quota.
5. **Firestore**: create the database (production mode, region `asia-south1` (Mumbai) for India).
6. Download **google-services.json** into `app/`. It's gitignored so dev and prod configs aren't
   committed by accident. Download it **after** enabling Google sign-in so it contains the web client
   ID (`default_web_client_id`) used for Google sign-in.

## 2. Deploy security rules

Install the Firebase CLI (`npm install -g firebase-tools`), then from the project root:

```bash
firebase login
```

```bash
firebase use --add
```

```bash
firebase deploy --only firestore:rules,storage
```

### What the rules allow

| Path | Read | Create | Update | Delete |
|---|---|---|---|---|
| `users/{uid}` | owner | owner, exactly `uid`, `createdAt` (server time), `termsVersion` | owner, `updatedAt` only | never |
| `profiles/{uid}` | owner | owner, all required fields valid, DOB 18+ years ago | owner; `dateOfBirth`, `uid`, `createdAt`, `photoUrls` immutable | never |
| everything else | denied | denied | denied | denied |

Profile validation mirrors `ProfileRequirements.kt` (name 2–40, bio 20–500, 3–10 interests,
known gender and intent values, preferred ages 18–80, at least one "interested in"). Change both
together. Never loosen rules globally to get past a client error.

Known limitations:
- Interest list elements aren't type-checked (rules can't iterate lists).
- On 29 February the 18+ check errors and denies new profiles for that day.
- Account and profile deletion are disabled until the server-side deletion flow (Milestone 5).

## 3. Run

```bash
./gradlew assembleDebug
```

Gradle needs Android Studio's JDK if `java` isn't on PATH:
`$env:JAVA_HOME="C:\Program Files\Android\Android Studio\jbr"`.

Unit tests (eligibility rules and phone normalisation):

```bash
./gradlew testDebugUnitTest
```

## 4. Acceptance checklist (Milestone 1)

| Criterion | How to check |
|---|---|
| Builds and launches | Install on an API 26+ emulator and a physical device. |
| Phone auth with test numbers | Welcome → tick both boxes → phone → test number → fixed code → profile setup. |
| Phone auth on a real device | Same, with a real SIM number (requires SHA fingerprints and Play Integrity). |
| Google sign-in | Welcome → Continue with Google → account sheet → profile setup or home. |
| Session restore | Sign in, force-stop the app, reopen: you land on home with no sign-in. |
| Sign-out | Home → Sign out → Welcome; Google sign-in shows the account picker again. |
| Create and retrieve own profile | Complete setup → home shows it; reinstall or sign in on a second device → same profile loads. |
| No cross-user access | In the Firebase console Rules Playground, simulate `get /users/A` and `get /profiles/A` authenticated as uid `B`: both denied. Also try a create with an extra field or a DOB under 18: denied. |
| Underage/incomplete profiles stay out of discovery | `ProfileRequirementsTest`; the rules also reject under-18 DOBs. The home screen lists what's missing (photos are required for discovery and arrive in Milestone 2). |
| Nothing sensitive in logs | The app writes no logs. Check with `adb logcat --pid=$(adb shell pidof com.ssamiyal.heartlink)` during sign-in: no OTP, phone number or token should appear from app code. |
| Rules and setup documented | This file and `firestore.rules`. |

Network failures: with airplane mode on, sign-in shows "No connection…". Profile saves made
offline are queued by Firestore and sync on reconnect. The app routes to home from the local
write and shows an error if the server later rejects it.

## 5. Privacy and safety defaults in this build

- Backup and device-to-device transfer are disabled, so a session can't be restored onto another device.
- Phone numbers are shown masked; OTPs are never stored in UI state that survives the screen.
- Only the owner can read their profile. Other daters will see a server-produced public projection
  (approximate distance, age rather than DOB) when discovery is built.
