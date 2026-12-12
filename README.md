# Stepgeon

An incremental dungeon-delving RPG powered by your real-world steps. Put your phone away and walk; your hero delves while you do. Open the app later to see what happened.

Android-first (Health Connect), built with Expo + Expo Router + TypeScript.

## Develop

```bash
npm install
npm run web        # browser preview with a fake step source
npm run check      # typecheck + lint + tests
```

The Android app uses native modules, so it needs a development build rather than Expo Go. Run the **Build dev APK** EAS workflow (`.eas/workflows/build-dev-apk.yml`), install the APK, then `npx expo start`.

For the full setup (local builds on Windows, and testing from the phone with cloud sessions + EAS Update while away from the PC), see [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md).

See [CLAUDE.md](./CLAUDE.md) for the game design, architecture and conventions.
