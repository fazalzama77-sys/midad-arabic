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

Progress and bookmarks are stored locally in the browser or Android WebView. There is no cross-device sync. Clearing site or app data removes progress. Microphone access is optional. Temporary recordings stay on the device and are discarded when leaving the card. The web app caches lessons, fonts and letter audio after the first successful installation. The Android app bundles these resources. External audio and links require a connection and contact their respective hosts.

## Run locally

Serve the static files with `python -m http.server 4791 --bind 127.0.0.1 --directory web`. Visit [localhost](http://127.0.0.1:4791/). No build step is required for the website. Publish the contents of `web/` as the Pages branch. Change the service worker cache version when updating assets.

Run `node tools/check.cjs` to check the course. For the browser tests, install Playwright with `npm install --no-save playwright`, use installed Chrome, start the server and run `node tools/test.cjs`. The tests use a temporary browser profile and simulated microphone. An optional argument selects the deployed URL.

## Android

The Java wrapper targets Android 15 and supports Android 8.0 and later with a current Android System WebView. On Windows set JAVA_HOME and ANDROID_HOME, install SDK Platform 35 and Build Tools 35.0.0, then run `./tools/build.ps1` from PowerShell. The build creates a local signing key on first use outside this repository. Securely preserve the key and password for future updates. A different key cannot update an existing installation.

## Sources and credits

- Quran verses from [Tanzil Project](https://tanzil.net/), Uthmani v1.1. The complete copyright notice is in [verses.js](web/verses.js). Verse selections omit the separate prefatory basmala outside 1:1. Do not alter the Quran text.
- Verse recordings by Maḥmūd Khalīl al-Ḥuṣarī streamed from [Every Ayah](https://everyayah.com/). Individual words streamed from [Quran.com](https://quran.com/).
- Selected Arabic excerpts from [al-Nawawi’s Forty](https://sunnah.com/nawawi40) via [Hadith API](https://github.com/fawazahmed0/hadith-api). Full readings streamed from [Al-Huda Media via Farhat Hashmi](https://www.farhathashmi.com/hadith-section/arbain-nawawi/hadith-audios/). Reading introductions and wording can differ between narrations.
- Articulation and tajweed references include [Understand Quran](https://understandquran.com/) and [An Introduction to Tajweed](https://d1.islamhouse.com/data/en/ih_books/single2/en-tajweed-sahih-international.pdf).
- Letter recordings from [Arabic alphabet audio](https://github.com/razunatmohammed88-cyber/arabic-alphabet-audio). Icons from [Lucide](https://lucide.dev/). Locally hosted fonts include DM Sans, Lora, Amiri and Amiri Quran. See [licence notices](web/credits/).
- The original landscape and branding are included in the project. Regenerating the art optionally uses @resvg/resvg-js, Lucide Static and FFmpeg. Normal deployment uses the packaged assets.
