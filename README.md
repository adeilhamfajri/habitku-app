# HabitKu

Built with MahirGPT App Builder (React Native + Expo SDK 58, Expo Router, TypeScript).

## Run it on your computer

1. Install Node.js 22 or newer.
2. In this folder run:

   ```bash
   npm install
   npx expo start
   ```

3. Press `a` for an Android emulator, `i` for the iOS Simulator (macOS), or `w` for the web,
   or scan the QR code with a development build on your phone.

## Build it yourself (EAS)

```bash
npm install -g eas-cli
eas login
eas init            # links the app to your own Expo account
eas build -p android --profile apk        # installable APK
eas build -p android --profile aab        # Google Play bundle
eas build -p ios --profile simulator      # iOS Simulator build
```

`app.json` already holds the app name, package name (Android) and bundle identifier (iOS).
Icons are in `assets/` (`assets/icon.svg` is the source).
