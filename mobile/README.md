# Tafsula mobile

Native Android and iOS app (React Native + Expo). It talks to the existing Next.js API. It is not a WebView wrapper.

## Architecture

- **Backend:** Next.js on Vercel + Postgres on Supabase (already used by the website).
- **Auth:** `POST /api/auth/mobile/login` issues a NextAuth JWT. The app stores it in Expo SecureStore (Keychain / Android Keystore).
- **API origin:** `EXPO_PUBLIC_API_URL` (public origin only — never a database URL).

## Local run

```bash
cd mobile
cp .env.example .env
# set EXPO_PUBLIC_API_URL
npm install
npx expo start
```

- Android emulator: `EXPO_PUBLIC_API_URL=http://10.0.2.2:3000`
- Physical phone: `http://YOUR_LAN_IP:3000` with `npm run dev` on the laptop (development only)
- Production: your Vercel HTTPS origin

## Android APK (public sideload)

Free Expo account. No Play Store fee required for a direct APK link.

```bash
npm i -g eas-cli
eas login
cd mobile
eas init
eas secret:create --name EXPO_PUBLIC_API_URL --value https://YOUR-VERCEL-APP.vercel.app --force
eas build -p android --profile preview
```

When the build finishes, Expo gives a **https://expo.dev/artifacts/...** URL. That is the public APK download. You can also attach the APK to a GitHub Release.

`preview` produces an **APK**. `production` produces an AAB for Play Store (optional, still free to build; store listing is a separate Google account).

This environment has **not** run `eas build`. An APK is not in this repo until you run the command above while logged in.

## iOS — what is and is not possible for $0

Apple does **not** allow unrestricted public iOS installs without paying.

| Option | Cost | Who can install |
| --- | --- | --- |
| Expo Go | Free | Your devices, development only |
| EAS `preview` + `ios.simulator: true` | Free | iOS Simulator on a Mac, not a real iPhone |
| Ad Hoc / TestFlight / App Store | **Apple Developer Program, $99 / year** | Real iPhones |

`eas build -p ios --profile preview` in this repo is configured for a **simulator** binary so a free Expo account can still produce an iOS build for testing. It will **not** install on a random public iPhone.

There is no legitimate free way to publish an iOS app to the world like an Android APK.

## Features in this app

Sign in / register, home, events (browse + register), clubs (browse + join request), tasks (members) / bureau member list (HR), profile + sign out.

Story Studio, QR designer, PDF/PPTX export stay on the **website** — they are bureau desktop tools, not native screens.

## Hosting (laptop off)

The phone never talks to your laptop in production:

1. Vercel hosts Next.js (set `NEXTAUTH_URL` / `NEXT_PUBLIC_APP_URL` to the Vercel URL).
2. Supabase hosts Postgres.
3. The APK / Expo build uses `EXPO_PUBLIC_API_URL` pointing at Vercel.
