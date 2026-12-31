# Nova and friends: the Android package

Lane n42-app, 31 Dec 2026. Plan: `tools/app/PLAN-APP.md` part 11.

State, said plainly: the package was BUILT here. It was NOT run on a phone or an emulator (there is
none on the build machine). So "full screen", the camera inside the package and the back button are
NOT tested. The list in part 6 is what to check on a real phone.

## 1. What this is

A very small Android app that opens the web app `https://refael-ai-flow.lovable.app/app/?src=installed`
full screen, upright, with its own icon and a purple start screen (#4A3A78).

The kind of app is called a Trusted Web Activity. In plain words: the page does not run inside our
package. It runs in the phone's own Chrome, and Chrome hides its address bar because the site and
the package prove that they belong together. So the games, the speed, the camera and the saved play
are exactly those of the web app in Chrome. A game that is changed on the site is changed in the app
at once, with no new package.

What is inside the package:
- one library from Google, `com.google.androidbrowserhelper:androidbrowserhelper:2.8.0`, and what it needs itself;
- the icons, the name, the colour, the address;
- no code of our own, no analytics, no ads, no Firebase, no tracking.

Permissions: the package asks the phone for none. (The package list shows one entry,
`app.lovable.refaelaiflow.nova.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`. That is an inner marker
that a Google library adds to every app. It is not a right over the phone and nobody is asked about it.)

Package id: `app.lovable.refaelaiflow.nova`. IMPORTANT: the id is final once the app is uploaded to
a store. Before the first upload, change it to an id from the owner's own domain (for a domain
`example.com`: `com.example.nova`). It is one line, `packageId`, in `app/build.gradle`, and the same
id goes into `public/.well-known/assetlinks.json`.

## 2. Camera: what is true

- In a Trusted Web Activity the page runs in Chrome. The question "may this site use the camera?"
  is asked by Chrome, for the site, the same way as in the browser. If the grown-up already said yes
  to the site in Chrome, the package uses that yes.
- Chrome itself needs the phone's camera right. The first time, Android may ask that for Chrome too.
- Checked in the library itself (version 2.8.0, its class files and its manifest): it holds no camera
  code at all. It can pass on notifications, and location with one more library. There is no
  "camera delegation". So nothing of that kind is set here.
- Because of that, the manifest has NO `android.permission.CAMERA` line. It would do nothing for the
  page and it would make the store ask why a children's app wants the camera.
- One case where the camera would not work: a phone with no Chrome and no other browser that knows
  Trusted Web Activities. The library could then show the page in a built-in web view. That web view
  code has no camera handling (checked in the same class files), so this package does not use it.
  It is set to open the site in a normal browser tab instead (with an address bar, camera as in that browser).
- NOT tested on a phone. The first thing to check is in part 6.

## 3. Build again from zero (for a developer)

On a fresh Linux machine with Java 17 or newer, `curl`, `unzip` and internet:

```
git clone <the repo> && cd <the repo>
bash tools/app/android/build.sh
```

That one command:
1. downloads the Android command line tools, platform 36 and build tools 36.0.0 into `/dev/shm/app/android-sdk`
   (set `NOVA_WORK=/some/folder` to use another place; about 1 GB with the build caches). It accepts
   the Android SDK licences for you;
2. builds with the Gradle wrapper of this folder (Gradle 8.14.3, Android Gradle plugin 8.13.2);
3. copies the results to `/dev/shm/app/out/` (or `NOVA_OUT`): a debug APK, a release APK and a release AAB;
4. prints the package facts and the fingerprint of the key that signed them.

The same by hand:

```
export ANDROID_HOME=/dev/shm/app/android-sdk GRADLE_USER_HOME=/dev/shm/app/gradle
cd tools/app/android
./gradlew assembleDebug        # app/build/outputs/apk/debug/app-debug.apk
./gradlew assembleRelease      # app/build/outputs/apk/release/
./gradlew bundleRelease        # app/build/outputs/bundle/release/app-release.aab  (the file a store wants)
```

Known hiccup: the public library store (Maven Central) sometimes answers "429 Too Many Requests".
Nothing is broken. Run the same command again; what was fetched is kept. `build.sh` retries by itself.

Icons: `python3 tools/app/android/make-icons.py` makes them again from `public/app/img/icon-512.png`
and `icon-maskable-512.png` (needs Pillow). The made icons are in the repo, so this is only needed
when the web icons change.

A new version for a store: raise `versionCode` by one and set `versionName` in `app/build.gradle`.

What is never in the repo: the Android SDK, build outputs, and any signing key or password
(`.gitignore` of this folder blocks the usual file names).

## 4. The signing key

Every Android package is signed with a key. Android only installs an update when it is signed with
the same key, and the site only hides the address bar for the key named in
`public/.well-known/assetlinks.json`.

### The key used today is a TEST key
- Made by an agent on the build machine: `/dev/shm/app/keys/nova-TEST-key.jks` (not in the repo, and
  that folder is wiped when the machine restarts).
- Its SHA-256 fingerprint (public, fine to show):
  `85:29:9D:B1:37:E3:65:0A:E4:95:24:C7:0D:81:74:80:E1:A7:CB:AF:13:CD:B6:FD:28:19:EA:66:38:8B:37:F6`
- That fingerprint is in `public/.well-known/assetlinks.json` today, so that the packages built
  today can be tried. It must NOT stay there for a real release.

### Make the real key (the owner, once, about 10 minutes)
On your own computer, with Java installed:

```
keytool -genkeypair -v -keystore nova-release-key.jks -alias nova -keyalg RSA -keysize 2048 -validity 10000
```

It asks for a password and a name. Then:
- keep the file `nova-release-key.jks` in two safe places (for example a password manager and an
  offline stick). Never in the repo, never in a chat, never in an email;
- keep the password in a password manager;
- if the key is lost, an app that is already on phones can no longer be updated by you. With
  "Play App Signing" (part 7) Google keeps the final key and a lost upload key can be replaced.

Print the fingerprint of a key:

```
keytool -list -v -keystore nova-release-key.jks -alias nova
```

Look for the line `SHA256:`. Or read it from a built package:

```
$ANDROID_HOME/build-tools/36.0.0/apksigner verify --print-certs the-file.apk
```

Build with the real key:

```
export NOVA_KEYSTORE=/path/to/nova-release-key.jks NOVA_KEY_ALIAS=nova
export NOVA_KEYSTORE_PASSWORD='...' NOVA_KEY_PASSWORD='...'
bash tools/app/android/build.sh
```

### Put the right fingerprint on the site
Open `public/.well-known/assetlinks.json` and replace the test fingerprint with:
- the fingerprint of your real key, for packages you install yourself; and
- when the app is in Google Play with "Play App Signing": the fingerprint that Play shows under
  the app's signing settings ("App signing key certificate", SHA-256; the menu may be named slightly
  differently). Play signs the store version with its own key, so that one must be listed. Both can
  be in the list at the same time.

Then publish the site and check that `https://refael-ai-flow.lovable.app/.well-known/assetlinks.json`
opens in a browser and shows the file. Not checked yet: that the site builder serves this folder.

## 5. Put the debug package on a phone

The file: `/dev/shm/app/out/nova-and-friends-debug-TESTKEY.apk` (about 5 MB).

By sending the file (no cable):
1. Send the APK to the phone (your own drive, or a message to yourself).
2. Tap it on the phone. Android asks to allow "install unknown apps" for the app you opened it
   from. Allow once, install, then you can take that right back in the phone's settings.
3. Play Protect may warn about an app from outside the store. That is expected for a test package.

By cable (developer): turn on "USB debugging" in the phone's developer options, then

```
$ANDROID_HOME/platform-tools/adb install -r /dev/shm/app/out/nova-and-friends-debug-TESTKEY.apk
```

Remove it again: long press the icon, "Uninstall". The saved play is not in the package, it is in
Chrome's storage of the site, so it stays.

## 6. What to check on the phone (nothing of this was tested)

1. The icon "Nova and friends" is on the home screen and looks right in the phone's icon shape.
2. Tap it: a purple start screen with the icon, then the app.
3. FULL SCREEN WITH NO ADDRESS BAR. This happens only when all three are true:
   - the site is published and `/.well-known/assetlinks.json` opens on it;
   - that file holds the fingerprint of the key that signed THIS package and the same package id;
   - the phone has Chrome (version 72 or newer) and was online at the first start.
   If a bar with the address shows on top, one of the three is not true. The app still works with
   the bar. After fixing the file, clear Chrome's storage for the site or reinstall, then try again.
4. Upright only: turning the phone does not turn the app.
5. Camera: open a game. The game's own grown-up gate comes first, then Chrome asks for the camera
   for the site (and perhaps Android asks for Chrome). After yes, the game sees the child. Close and
   open the app: it must not ask again.
6. Back button or back swipe: inside the app it goes one screen back; on the first screen it leaves
   the app. It must never land on a blank page.
7. Home button, then the icon again: the app comes back where it was, the game is not lost by itself.
8. Flight mode, then open the app: the shell opens (the web app's own offline page), a game that is
   not on the phone says so.
9. A link to `https://refael-ai-flow.lovable.app/app/` tapped in a message offers to open in the app
   (only when point 3 is true).
10. Saved play made in Chrome on the same phone shows in the app, and the other way round.
11. The release package too (`nova-and-friends-release-TESTKEY.apk`): it is made smaller by a tool
    that removes unused code, so it needs its own first start test.

## 7. The store: steps that need the owner (nothing was uploaded by us)

1. A Google Play developer account (25 USD once, with an identity check). A new personal account
   must run a closed test with real testers before the first public release. Check the numbers on
   the day; they change.
2. Decide the final package id (part 1) and make the real key (part 4). Turn on "Play App Signing".
3. Build the AAB with the real key and a new `versionCode`. Upload the `.aab` file, not the APK.
4. Put Play's signing fingerprint into `assetlinks.json` and publish the site (part 4).
5. The store forms for a children's app: target age, the "Families" rules, the data safety form,
   the privacy policy address (`/app/privacy.html` is a draft that a lawyer must read first), content rating.
   Answer them from what the code does: the package collects nothing; the site keeps play on the
   phone and, only with a grown-up's account, in our database.
6. The store may require a newer "target" Android version at the time of upload. It is one number,
   `targetSdk` in `app/build.gradle` (36 today).
7. Do not write that the app follows a law. Say what it does.

## 8. If a Trusted Web Activity is not enough

See `CAPACITOR-NOTES.md` in this folder: when a package with its own web view would be needed, the
commands, and the camera code it needs. Notes only, nothing of it is built.

## 9. Files in this folder

| File | What it is |
|---|---|
| `build.sh` | one command from zero to the three packages |
| `settings.gradle`, `build.gradle`, `gradle.properties`, `gradlew`, `gradle/` | the build set-up and the Gradle wrapper |
| `app/build.gradle` | every value that names the app (id, address, name, colour, versions) and the signing from outside |
| `app/src/main/AndroidManifest.xml` | the one screen, full screen and upright, the link filter, no permission |
| `app/src/main/res/` | icons, start picture, two small settings files |
| `make-icons.py` | makes the icons again from the web app's icons |
| `CAPACITOR-NOTES.md` | the other road, as notes |
| `../../../public/.well-known/assetlinks.json` | the site's half of the proof, with the TEST fingerprint today |
