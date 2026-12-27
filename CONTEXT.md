# Midad project guide

[Open the app](https://fazalzama77-sys.github.io/midad-arabic/) · [Source on GitHub](https://github.com/fazalzama77-sys/midad-arabic) · [Publishing status](https://github.com/fazalzama77-sys/midad-arabic/actions)

## What the learner sees

Midad teaches Arabic reading from the alphabet through short Quran passages and Hadith excerpts. There are 180 study days. A learner can study 5, 6 or 7 days per week. Each day allows 5 minutes to learn, 5 to listen, 6 to speak and 4 for a quiz. The timer reminds the learner to stop. A qualified teacher should check pronunciation and tajweed, especially every sixth lesson.

The first visit opens a skippable eight-part tour. Replay it from Today or Library → Study guide. Today shows the first unfinished day. Progress → Continue opens the most recent unfinished lesson, activity and card. Learning path opens the chosen day. Tap the lesson title to switch activities. The arrow returns to the section that opened the lesson. Practice contains individual sounds, vocabulary, bookmarks and mistakes. Library includes passage links, tajweed examples, a manual and sources.

The gear opens study settings. Choose weekdays and a local time for an optional reminder. On the website, import the downloaded calendar file once. Manage alerts and cancellation in the calendar. Android 1.2 can schedule a quiet local notification. The device may delay it. Turn it off in the same panel.

Use **Settings → Clear cache** while online to replace the offline lesson files and remove cached speech downloads. Saved study records stay in place. The browser may download the sound model again. The APK keeps its bundled model. Avoid the device’s Clear storage option if you want to keep progress.

## Publish from Windows

1. Save the files you intend to make public. Keep private files outside this folder. The launcher includes all staged and unstaged project edits and new files allowed by Git.
2. Double-click **1-CLICK-SYNC-REPO.bat** in the project folder. Git and Node.js must be installed and Git must be signed into an account with push access.
3. Read the result. **GitHub confirmed** means GitHub received the commit. Check [Actions](https://github.com/fazalzama77-sys/midad-arabic/actions) for the green Publish Midad result before checking the site. **Already up to date** means there was nothing to push.

4. Read the **ANDROID** section. **NEW APK REQUIRED: NO** means the sync needs no new installation if your phone is already on the listed version. **INSTALL UPDATE: YES** means install the listed APK over the old app if your version is older. Check your phone under Settings → Apps → Midad. The launcher cannot read your phone or install the update remotely.

The launcher compares the staged Android sources and manifest, launcher icon, build script and bundled speech engine files against tools/android-release.json. It treats changes to bundled speech dependencies conservatively. The web worker listener, pronunciation feedback, lessons and interface update online. If a build is required, the launcher increments the patch version and Android version code unless you supplied newer ones. It builds from a clean temporary copy, checks the signing certificate and package version, then saves the APK beside the launcher. A failed build stops publication. Leave the release record under version control. Only the source and release record go to GitHub. Keep the original signing files in your Windows user profile under .android/midad-release.

The launcher calls `tools/sync-repo.cjs`. It checks the destination and main branch, fetches the remote, checks for missing files and unfinished Git work, then stages the changes. It tests a temporary copy of the staged files before committing and pushing. It never force-pushes. A failure can leave changes staged or committed locally. Fix the reported problem and run the launcher again. If GitHub has newer work, reconcile it locally first. If a tracked file is missing, restore it or stage the deletion deliberately. Local APKs, signing keys, build files and installed packages are excluded. Review changes before publishing since filename checks cannot detect every secret.

Only `web/` becomes the website. The Pages workflow stamps the service worker with the commit ID. Web clients check for updates on startup, focus, reconnection and every 30 seconds while visible. Updates can wait for connectivity, an open dialog, playback or a recording. Android 1.1 and later use the same live site. Publishing updates the web lessons and interface. Android permissions, native code, bundled speech files and the built-in offline snapshot require a fresh APK.

## Project map

| File or folder | What to maintain |
| --- | --- |
| web/index.html, style.css, learn.css | Script order, layout, mobile and Android navigation |
| web/app.js, session.js | Navigation, cards, recordings, quizzes, review intervals and timer |
| web/progress.js, reminders.js | Tour, dashboard, help and reminder controls |
| web/course.js, words.js, reading.js, hadith.js, verses.js | Course order, letter drills, vocabulary, passages and source text |
| web/coach.js, phonetics.js, engine/ | Local sound comparison, speech worker, model and runtime |
| web/sw.js, updates.js | Offline cache and update recovery. Include new page dependencies in the cache list |
| android/ | Java WebView, offline fallback, microphone access, reminders and manifest |
| tools/, .github/workflows/pages.yml | Checks, APK packaging, one-click sync and deployment |
| CREDITS.md, web/credits/ | Permissions and licence notices |

## Preserve existing learners and sources

- Keep the local storage key `midad-1`. Day numbers, activity numbers, card indexes and quiz option order affect saved data. Migrate existing records before changing these identifiers. The tour uses `midad-tour`. Website and Android progress stay separate. Clearing site or app data removes progress.
- Recordings are temporary. Sound analysis runs on the device. The first browser check downloads about 85 MB. Some short sounds may be unclear and the model can miss mistakes. A match cannot certify correct recitation.
- Keep the app free and non-commercial. Follow [CREDITS.md](CREDITS.md), preserve licence notices and use authorised materials. Keep the Tanzil text unaltered. The Farhat Hashmi listening link opens the publisher’s page. The app does not package her lessons or recordings.

## Verification and Android release

Use Node.js and run `node tools/check.cjs` and `node tools/sounds.cjs`. When the local reference files `build/tanzil.txt` and `build/h.json` are present, the first command also compares Arabic passages and checks verse audio IDs. These private build inputs are absent from a fresh clone. Structural checks do not establish teaching accuracy.

Install Chrome and Playwright (`npm install --no-save playwright`). Start the site from the project root with `python -m http.server 4791 --bind 127.0.0.1 --directory web`. Run the following commands individually in another terminal.

```powershell
node tools/navigation-test.cjs
node tools/test.cjs
node tools/voice-test.cjs
node tools/cache-test.cjs
node tools/update-test.cjs
```

The first four accept a site URL as an argument. They use fresh browser profiles. The voice test uses recorded letter examples. The update test serves two simulated deployments under the GitHub Pages path.

Set JAVA_HOME and ANDROID_HOME and install Platform 35 and Build Tools 35.0.0. Run `./tools/build.ps1` in PowerShell. The package is com.fazalzama.midad. Check tools/android-release.json for the latest release version. Preserve the original signing key outside Git. Install the signed update over the existing app to retain data. The one-click launcher manages version increments. Running the build script directly uses the current manifest version. Verify the signature, check an upgrade on an Android phone, allow and deny the microphone and notifications, test a reminder, system Back, offline reopening and live updates.
