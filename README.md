# Pactum — international affairs and law study app

Expo SDK 54 · React Native 0.81 · TypeScript. Runs fully on the phone; no account, no backend.

## Get the APK (no setup on your computer)

1. Create a free GitHub account and a new empty repository.
2. Upload the contents of this folder to it (drag and drop in the browser works) and commit to `main`.
3. Open the **Actions** tab. The *Build Android APK* workflow starts by itself (about 10–15 minutes the first time).
4. When it finishes, open the repository's **Releases** page **on your phone**, tap `Pactum.apk`, and install.
   (Android will ask once to allow installs from your browser. That is normal for APKs outside Google Play.)

The same file is also under the workflow run's **Artifacts**.

## Build locally instead

With Node 20+, JDK 17 and the Android SDK installed: `npm run build:apk` → `Pactum.apk`.

## Features

- **News**: live international coverage via GDELT, topic chips, live search, publisher-country filters, pull to refresh, offline cache of the last feed, save/share/open original.
- **Academy**: 4 courses, 12 lessons with key points, check questions, course exams, daily mixed quiz, score history.
- **Flashcards**: 18 legal terms with spaced repetition.
- **Focus timer**: real countdown, screen kept awake, vibration at the end, daily goal and streak.
- **Library**: 9 instruments with key provisions and official links, 6 courts, 13 country profiles, glossary, searchable notes (create, edit, share, delete).
- **Profile**: stats, daily goal, your own briefings, export, erase all data.
- Android back button support; data stored locally with AsyncStorage.

## Notes

- The APK is signed with the standard debug key, which is fine for installing on your own devices. For Google Play, use EAS (`eas.json` is included) with your own keystore.
- Headlines come from third parties and are not verified. Legal summaries are educational, not legal advice; confirm treaty status at official sources.
