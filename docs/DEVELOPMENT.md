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
3. **Android Studio** (optional, for its editor, SDK Manager and Device Manager GUIs):
   ```powershell
   winget install Google.AndroidStudio
   ```
4. **Android SDK command-line tools.** Download the Windows *command line tools only* zip from
   developer.android.com/studio and unzip it so that
   `%LOCALAPPDATA%\Android\Sdk\cmdline-tools\latest\bin\sdkmanager.bat` exists.
5. **SDK packages and emulator:** run the setup script. It installs platform-tools, the emulator,
   Android platforms 36 and 37, build-tools 37, NDK 27.1, CMake 3.31 and an Android 16 Google Play image,
   creates an emulator called `Stepgeon_API36` (Pixel 8), and, if `android/` exists, writes
   `android/local.properties` (`sdk.dir` and `cmake.dir`). It is safe to re-run, and must be re-run
   after `npx expo prebuild` (first time, or `--clean`), because that recreates `android/`.
   ```powershell
   .\scripts\setup-android.ps1
   ```
   If it fails to replace `adb.exe`, stop adb first (`adb kill-server`) and run it again.
   The versions come from `node_modules/react-native/gradle/libs.versions.toml`; update the script after an SDK upgrade.
6. **Environment variables** (user scope), then open a new terminal:
   ```powershell
   [Environment]::SetEnvironmentVariable('JAVA_HOME', 'C:\Program Files\Microsoft\jdk-17.0.21.103-hotspot', 'User')
   [Environment]::SetEnvironmentVariable('ANDROID_HOME', "$env:LOCALAPPDATA\Android\Sdk", 'User')
   [Environment]::SetEnvironmentVariable('Path', "$env:LOCALAPPDATA\Android\Sdk\platform-tools;$env:LOCALAPPDATA\Android\Sdk\emulator;" + [Environment]::GetEnvironmentVariable('Path','User'), 'User')
   ```
7. **A device.** Either:
   - the emulator: `emulator -avd Stepgeon_API36`, and wait for the home screen (about a minute on first boot)
     before building, or the build fails with "device is offline"; or
   - a real phone: enable *Developer options* and *USB debugging*, plug in, accept the prompt, and check `adb devices` lists it.

   Health Connect is built into Android 14+, so any emulator image API 34 or newer has it.

8. **Machine-wide Gradle settings** in `%USERPROFILE%\.gradle\gradle.properties` (not in the repo):
   ```properties
   kotlin.compiler.execution.strategy=in-process
   org.gradle.jvmargs=-Xmx6g -XX:MaxMetaspaceSize=1g -Dfile.encoding=UTF-8
   ```
   See *Windows build problems* below for why.
9. **First build:**
   ```powershell
   npx expo prebuild --platform android   # creates android/
   .\scripts\setup-android.ps1            # writes android/local.properties
   npx expo run:android                   # Gradle build, install on the emulator, start Metro
   ```

### Everyday loop

```powershell
npm run check            # typecheck + lint + tests (must pass before every push)
npm run web              # quick browser preview with the fake step source
npx expo run:android     # build the dev client with Gradle, install it, start Metro
npx expo start           # later sessions: just start Metro and open the installed dev client
```

The first `npx expo prebuild` / `run:android` also rewrites the `android` and `ios` scripts in `package.json`.
Discard that change (`git checkout -- package.json`) to keep it out of commits. (The fingerprint ignores those
two scripts, so it does not change the runtime version either way.)

`npx expo run:android` generates the `android/` folder (CNG). It is git-ignored and must never be hand-edited:
change `app.json` / config plugins instead, then run `npx expo prebuild --clean` if native config changed.

The first Gradle build downloads a lot and takes 10+ minutes; later ones take a few minutes, and JS-only
changes need no rebuild at all (Metro fast-refreshes them).

### Windows build problems (all hit on the first build of this PC)

| Symptom | Cause | Fix |
|---|---|---|
| `Device emulator-5554 is in state offline` | Emulator still booting | Wait for the home screen, run again |
| Build sits at `compileKotlin` with no CPU use | Separate Kotlin daemon hangs | `kotlin.compiler.execution.strategy=in-process` in `~/.gradle/gradle.properties` |
| `Not enough memory to run compilation` | In-process Kotlin needs more than the project's 2 GB heap | `org.gradle.jvmargs=-Xmx6g ...` in `~/.gradle/gradle.properties` |
| `ninja: error: ... Filename longer than 260 characters` | AGP's default CMake 3.22.1 ships an old ninja without long-path support | `cmake.dir` pointing at CMake 3.31 in `android/local.properties` (the setup script writes it) |
| `SDK location not found` | Terminal opened before `ANDROID_HOME` was set | Open a new terminal, or rely on `sdk.dir` in `android/local.properties` |
| sdkmanager says `Package platforms not found` | cmd.exe splits unquoted args on `;` | Quote package names (the script does) |
| sdkmanager cannot replace `adb.exe` | adb server is running | `adb kill-server`, then re-run |
| Phone shows a blank white screen in the dev client | Phone can't reach Metro at the PC's LAN IP over Wi-Fi | Plug in by USB, run `adb reverse tcp:8081 tcp:8081`, then reopen the app at `http://localhost:8081` from the dev launcher |

### Testing Health Connect steps locally

Playtests run in the emulator until the MVP timeline is finished (see `openspec/config.yaml`); phone playtests come back after that.

- **Grant access:** tap **Grant step access**. Health Connect shows its intro, then asks to let Stepgeon read *Steps*.
  Turn on Steps and tap Allow. The permission banner disappears and the app syncs on every open/foreground.
- **Steps on the emulator:** the emulator's Health Connect starts empty, so write steps with Google's
  **Health Connect Toolbox** (version 2.3.5 used so far). Download the ZIP from the
  [Toolbox page](https://developer.android.com/health-and-fitness/health-connect/test/health-connect-toolbox),
  extract it, and install it with `adb install HealthConnectToolbox-<version>.apk`. On first launch, allow its overlay,
  grant it Health Connect write access, then use *Insert Health Record*, Activity, Steps, to add steps for a time range.
  Switch back to Stepgeon (or reopen it) to sync.
- **Known emulator quirk:** the very first read after the Toolbox writes steps can return 0, until Health Connect lists
  the Toolbox as a step source. Nothing is lost: the next open credits them. A phone's step app is already a source,
  so this isn't expected there.
- **On a phone:** walk, or add steps in a fitness app that writes to Health Connect (Samsung Health writes in batches;
  late steps are still credited because today and yesterday are re-read on every sync).
- **Web preview:** `npm run web` and the **+1000 fake steps** button exercise the game rules without Health Connect.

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

1. Ask the project coordinator for a change. Gameplay changes start as an OpenSpec proposal that you approve before
   any code is written (see `CLAUDE.md`). A Claude session then works on a branch, runs `npm run check`, and opens a PR on GitHub.
2. PRs are merged once their checks pass, unless one needs a decision from you (standing project rule since 2026-12-13).
   You can still review or merge from mobile web or the GitHub app.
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
