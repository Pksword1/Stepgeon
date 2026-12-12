# Developing Stepgeon: local mode and away mode

Stepgeon has two ways to work:

| | **Local mode** (at the PC) | **Away mode** (phone only) |
|---|---|---|
| Who writes code | You or Claude on the PC | Cloud Claude sessions |
| Where it builds | Gradle on the PC (`npx expo run:android`) | EAS servers (workflows) |
| How JS reaches the phone | Metro dev server over USB / Wi-Fi | EAS Update on the `development` channel |
| Feedback loop | Seconds (fast refresh) | Minutes (merge, update publishes, reopen app) |

Both modes use the same **development build** (the dev client APK). Expo Go does not work, because Health Connect is a native module.

---

## Local mode (Windows PC)

### One-time setup

1. **Node** (current LTS or newer; the PC has Node 26). `npm ci` in the repo.
2. **JDK 17.** React Native's Gradle build is tested with 17; newer JDKs (for example 25) can break it.
   ```powershell
   winget install Microsoft.OpenJDK.17
   ```
   Then set `JAVA_HOME` to its folder (for example `C:\Program Files\Microsoft\jdk-17.x.x-hotspot`).
   Android Studio's bundled JBR (`C:\Program Files\Android\Android Studio\jbr`) also works.
3. **Android Studio** (brings the SDK Manager and emulator):
   ```powershell
   winget install Google.AndroidStudio
   ```
   Open it once and let the setup wizard install the SDK. In **SDK Manager** make sure you have:
   the latest *Android SDK Platform*, *Android SDK Build-Tools*, *Android SDK Platform-Tools*,
   *Android SDK Command-line Tools*, and *NDK (Side by side)*.
4. **Environment variables** (user scope), then open a new terminal:
   ```powershell
   [Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
   [Environment]::SetEnvironmentVariable('Path', "$env:LOCALAPPDATA\Android\Sdk\platform-tools;" + [Environment]::GetEnvironmentVariable('Path','User'), 'User')
   ```
5. **A device.** Either:
   - a real phone: enable *Developer options* and *USB debugging*, plug in, accept the prompt, and check `adb devices` lists it; or
   - an emulator: Android Studio, *Device Manager*, create a Pixel device with a recent Google Play image.
     Health Connect is built into Android 14+ images, so use API 34 or newer.

### Everyday loop

```powershell
npm run check            # typecheck + lint + tests (must pass before every push)
npm run web              # quick browser preview with the fake step source
npx expo run:android     # build the dev client with Gradle and install it on the device/emulator
npx expo start           # later sessions: just start Metro and open the installed dev client
```

`npx expo run:android` generates the `android/` folder (CNG). It is git-ignored and must never be hand-edited:
change `app.json` / config plugins instead, then run `npx expo prebuild --clean` if native config changed.

The first Gradle build takes 10+ minutes; later ones are incremental.

### Testing Health Connect steps locally

- On a real phone, walk around, or add steps in a fitness app that writes to Health Connect.
- On an emulator, open the Health Connect app and add test step data, or install an app that writes steps.
- Grant Stepgeon's *Steps* read permission when asked. Reopen the app to trigger a sync.

---

## Away mode (no PC)

Nothing here needs the PC to be on.

### Before you leave

1. Have a **dev client APK installed on the phone** that was built from the current native code.
   - Run the build workflow (from any machine with `eas-cli`, or ask a cloud Claude session to):
     ```powershell
     npx eas-cli@latest workflow:run build-dev-apk.yml
     ```
   - Open the build page on expo.dev from the phone and install the APK.
     Install it before its download link expires; once installed it keeps working.
2. In the dev client, open the dev menu, **Extensions** tab, and **log in** to the Expo account `symboleft`.
   This is what lets the dev client list and open EAS Updates without Metro.

### The loop

1. Ask the project coordinator for a change. A cloud Claude session works on a branch, runs `npm run check`, and opens a PR on GitHub.
2. Review and **merge the PR on GitHub** (mobile web or the GitHub app).
3. Merging to `main` runs `.eas/workflows/publish-dev-update.yml`, which publishes an EAS Update to the `development` channel.
4. On the phone: open the dev client, **Extensions** tab, under *EAS Update* tap branch `development`, then the newest update.
   (Or open `https://u.expo.dev/3da781fe-811a-45c0-abd3-8657687733ed?channel-name=development` from the dev launcher.)

### When a new APK is needed

`runtimeVersion` uses the **fingerprint** policy. JS-only changes (game logic, UI) reach the installed APK as updates.
Any native change (adding a package with native code, changing `app.json` plugins or permissions, an SDK upgrade)
changes the fingerprint, and the old APK will **not** see updates published after that.
Then run `build-dev-apk.yml` again (free-tier queue can take about an hour) and install the new APK.

Cloud sessions should say in the PR when a change touches native code, so you know a new APK is coming.

### What cloud sessions can and can't do

- Can: edit code, run `npm run check`, the web preview, push branches, open PRs, start EAS builds / updates (if the session has an `EXPO_TOKEN`).
- Can't: run the app on your phone, read Health Connect, or see your screen. Testing on the device is yours:
  report what you see (a screenshot helps) back in the thread.
