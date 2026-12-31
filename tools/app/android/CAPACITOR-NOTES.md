# The other road: Capacitor (notes only, nothing here is built or tested)

Lane n42-app, 31 Dec 2026. Read `README.md` first. Check every command against the Capacitor docs
on the day (capacitorjs.com/docs); versions move.

## When this would be needed

- Chrome cannot be counted on: phones without Google's apps (some Huawei and Amazon tablets), or a
  kiosk tablet with no browser. A Trusted Web Activity needs a browser that knows it.
- A store or a partner asks for an app that holds its own pages and does not depend on a browser.
- The app must use something a web page in Chrome cannot do (a native purchase screen of a store,
  background work, a native camera pipeline).
- An iPhone store app: Apple has no Trusted Web Activity. Capacitor also makes the iOS project
  (needs a Mac and an Apple developer account).

What changes, and why it is not the first choice:
- the page runs in the phone's built-in web view, not in Chrome. Speed of the body tracking
  (MediaPipe with WebGL or WebGPU) can differ from Chrome and must be measured on real phones;
- saved play lives in the web view's storage, not in Chrome's: play made in Chrome does not show;
- the package itself must ask for the camera (code below), and the store will ask why;
- a service worker and "installed app" features behave differently inside a web view;
- our package then carries responsibility for web view updates and for every permission prompt.

## Two ways to load the app

A. Remote: the web view opens the live site. Smallest work, games update with the site. Stores are
   stricter with apps that are "only a website". Needs internet at first start.
B. Bundled: the files of `public/app/` and of the game pages are copied into the package. Works
   offline from the first start. Every game change needs a new package.

## Commands (way A, remote)

```
mkdir nova-cap && cd nova-cap
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "Nova and friends" app.lovable.refaelaiflow.nova --web-dir www
mkdir -p www && echo '<!doctype html><title>Nova and friends</title>' > www/index.html
npx cap add android
```

`capacitor.config.json`:

```json
{
  "appId": "app.lovable.refaelaiflow.nova",
  "appName": "Nova and friends",
  "webDir": "www",
  "server": {
    "url": "https://refael-ai-flow.lovable.app/app/?src=installed",
    "allowNavigation": ["refael-ai-flow.lovable.app"]
  },
  "android": { "backgroundColor": "#4A3A78" }
}
```

For way B leave `server.url` out, copy the site's built files into `www/`, and run `npx cap copy`.

Then:

```
npx cap sync android
cd android && ./gradlew assembleDebug      # or: npx cap open android  (Android Studio)
```

Portrait and full screen: in `android/app/src/main/AndroidManifest.xml` add
`android:screenOrientation="portrait"` to the main activity, and hide the system bars in
`MainActivity` (WindowInsetsControllerCompat, hide systemBars) or with a full screen theme.

## The camera in a web view

A page that calls `navigator.mediaDevices.getUserMedia({video: true})` inside a web view gets the
camera only when BOTH are true:

1. The package holds the Android right and the person said yes. In `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera.any" android:required="false" />
```

   No `RECORD_AUDIO`, no `MODIFY_AUDIO_SETTINGS`: the app does not use the microphone.

2. The web view passes the page's request on. Capacitor's own web view client (`BridgeWebChromeClient`)
   already answers `onPermissionRequest`: for a video request it asks Android for `CAMERA` at that
   moment and grants the page when the person says yes. So with Capacitor the two manifest lines
   above are normally all that is needed. Check it in the Capacitor version in use
   (file `BridgeWebChromeClient.java`, method `onPermissionRequest`).

If a plain web view is used without Capacitor, this is the code that is needed (Kotlin, shortened):

```kotlin
class MainActivity : AppCompatActivity() {
    private var waiting: PermissionRequest? = null
    private val askCamera = registerForActivityResult(ActivityResultContracts.RequestPermission()) { yes ->
        val req = waiting; waiting = null
        if (req != null) { if (yes) req.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else req.deny() }
    }

    override fun onCreate(b: Bundle?) {
        super.onCreate(b)
        val web = WebView(this); setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                // only our own site, and only the camera. Everything else is refused.
                val ours = request.origin.host == "refael-ai-flow.lovable.app"
                val wantsVideo = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                if (!ours || !wantsVideo || request.resources.size != 1) { request.deny(); return }
                if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) {
                    request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                } else { waiting = request; askCamera.launch(Manifest.permission.CAMERA) }
            }
            override fun onPermissionRequestCanceled(request: PermissionRequest) { if (waiting == request) waiting = null }
        }
        web.loadUrl("https://refael-ai-flow.lovable.app/app/?src=installed")
    }
}
```

Rules for that code: grant only to our own address, only the camera, only after the person's yes;
never grant by default. The page must be on https (it is). The game frames are on the same address,
so the frame rule of the web app (`allow="camera"`) stays as it is.

## What must be tested before choosing this road

- frames per second of the body tracking in the web view against Chrome, on two cheap phones;
- camera prompt, refusal, and taking the yes back in the phone's settings;
- saved play after an app update; the back button; sound after the screen was off;
- the store's rules for children's apps that ask for the camera (a clear reason on the listing and
  in the privacy policy: the picture never leaves the phone).
