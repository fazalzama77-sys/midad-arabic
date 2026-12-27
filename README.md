# Midad

[Open Midad](https://fazalzama77-sys.github.io/midad-arabic/)

An English-guided introduction to reading Arabic, from the first letters to selected Quran passages and Hadith excerpts. The course uses 180 study days. Choose 5–7 days per week and allow up to 20 minutes on a study day. No account is required.

## Learning plan

| Study days | Focus |
|---|---|
| 1–18 | Letter names, articulation, shape families and listening |
| 19–36 | Vowel marks, joined forms, syllables and phrase reading |
| 37–60 | Vocabulary in context and short grammar patterns |
| 61–84 | Introductory tajweed in individual verses |
| 85–132 | Guided Quran reading |
| 133–156 | Short passages from al-Nawawi’s Forty |
| 157–180 | Independent Quran and Hadith reading |

Every lesson includes four activities. Recall and learn for 5 minutes, listen or read for 5, practise speaking for 6, then check understanding for 4. Review earlier material after 1, 3, 7, 14 and 30 study days. The timer is a reminder. Stop at the daily limit and resume the saved lesson when ready.

Use a qualified teacher for oral correction, especially at every sixth lesson. The app cannot certify pronunciation, tajweed or reading fluency. The content has not received a qualified teacher’s final review. English prompts are learning aids and abbreviated meanings. Consult the full source for context.

## Privacy and connectivity

Progress and bookmarks stay in the current browser or Android app. There is no account or cross-device sync. Recordings are temporary. The pronunciation coach uses a local worker, never a voice upload. The first web check downloads about 85 MB of model and runtime files, cached when space allows. The APK bundles the model and a fallback copy of lessons. Verse audio and publisher links require internet.

Use the tour on Today or open Library → Study guide. Progress shows completed activities, time, estimated work left, quiz answers, sound checks and the next lesson. The sound model can miss errors, especially isolated letters and short syllables. It is not a tajweed assessor.

## Updating the site

Double-click **1-CLICK-SYNC-REPO.bat** on Windows to check, commit and push project changes to GitHub. The launcher also prints an Android installation decision. It builds and signs a local APK automatically for Android changes. The [project guide](CONTEXT.md) explains what gets published, troubleshooting, testing and Android releases.

## Run locally

Serve the static files with `python -m http.server 4791 --bind 127.0.0.1 --directory web`. Visit [localhost](http://127.0.0.1:4791/). A push to `main` runs [.github/workflows/pages.yml](.github/workflows/pages.yml), checks the course and publishes `web/` to GitHub Pages. The deployment stamps the service worker with the commit ID. A running app checks at launch, on focus, on reconnection and every 30 seconds while visible. Updates wait for deployment, network availability and a safe moment outside a recording. Replace the Android package separately if the Java wrapper or permissions change.

Run `node tools/check.cjs` to check the course. For the browser tests, install Playwright with `npm install --no-save playwright`, use installed Chrome, start the server and run `node tools/test.cjs`. The tests use a temporary browser profile and simulated microphone. An optional argument selects the deployed URL.

## Android

The Java wrapper targets Android 15 and supports Android 8.0 and later with a current Android System WebView. On Windows set JAVA_HOME and ANDROID_HOME, install SDK Platform 35 and Build Tools 35.0.0, then run `./tools/build.ps1` from PowerShell. The build needs the original signing key and checks that the signed APK can update the existing app. Securely preserve the key and password for future updates. A different key cannot update an existing installation. Install version 1.2 over the existing installation for live updates and optional local study reminders. The wrapper attempts to carry over existing local progress. Keep Android System WebView current.

## Sources and terms

Read [CREDITS.md](CREDITS.md) for permissions. The speech model requires this app to remain free and non-commercial. See also `node tools/sounds.cjs` and `node tools/voice-test.cjs` for comparison and playback tests.

- Quran verses from [Tanzil Project](https://tanzil.net/), Uthmani v1.1. The complete copyright notice is in [verses.js](web/verses.js). Verse selections omit the separate prefatory basmala outside 1:1. Do not alter the Quran text.
- Quran audio is streamed by verse through Al Quran Cloud. The listening link for Hadith opens the publisher’s own page.
- Arabic Hadith excerpts come from the classical collection of al-Nawawi via the Hadith API.
- Articulation and tajweed references include [Understand Quran](https://understandquran.com/) and [An Introduction to Tajweed](https://d1.islamhouse.com/data/en/ih_books/single2/en-tajweed-sahih-international.pdf).
- Letter recordings from [Arabic alphabet audio](https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio). Icons from [Lucide](https://lucide.dev/). Locally hosted fonts include DM Sans, Lora, Amiri and Amiri Quran. See [licence notices](web/credits/).
- The original landscape and branding are included in the project. Regenerating the art optionally uses @resvg/resvg-js, Lucide Static and FFmpeg. Normal deployment uses the packaged assets.
