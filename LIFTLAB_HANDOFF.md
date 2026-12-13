# LiftLab project handoff

This file summarizes the work so far so the project can be continued in another Codex project or chat.

## Project goal

Build and improve **LiftLab**, a mobile-friendly workout tracker, one app element at a time. The user wants to learn how the app is built as changes are made. Explain the relevant UI, CSS, JavaScript, local storage, PWA, and GitHub Pages layers as they come up. Keep changes focused, preserve workout history, and let the user commit and push changes unless they ask otherwise.

### Phone-app goals

Near-term, build and validate LiftLab for the user's personal local use on their phone. The current implementation is a PWA: GitHub Pages supplies the HTTPS-hosted files so Android Chrome can install the app and cache it for offline launch. Long-term, the user wants an Android app that other people can download. The packaging format and distribution channel (such as app store or direct download) are undecided and should be planned after the personal-use experience is stable. Prioritize and verify the installed standalone phone experience in the current phase.

## App and repository context

- Repository: <https://github.com/mousmaliki/workout-tracker>
- Published app: <https://mousmaliki.github.io/workout-tracker/>
- User-designated working folder: `C:\Users\malik\Documents\workout-tracker`
- Earlier folder (do not assume it is the active working copy): `C:\Users\malik\OneDrive\Documenten\workout app`
- The app is a vanilla HTML/CSS/JavaScript progressive web app. Main files include `index.html`, `styles.css`, `app.js`, `core.js`, `manifest.webmanifest`, and `sw.js`.
- Workout data is stored locally in the browser (LocalStorage); it is not automatically synced between devices. The app has import/export controls for backups.
- The user has opened the app on an Android phone and confirmed its buttons work after a JavaScript scoping issue was fixed.
- The sample routine is marked as sample data; it should not be confused with actual completed workout records.

## What has been done

1. The app was developed as a local-first workout tracker/PWA and deployed through GitHub Pages.
2. A prior deployed JavaScript issue (`Identifier 'STORAGE_KEY' has already been declared`) was fixed by wrapping the top-level `app.js` code in an IIFE. The user confirmed the app then worked on their phone.
3. The user chose the first design task: **add labels to the phone navigation**.
4. The navigation buttons already have text in `index.html` (Workout, Progress, Exercises, History). The phone breakpoint in `styles.css` was hiding the text by setting `.nav-item` to `font-size: 0` and laying it out horizontally.
5. A local CSS change was made in `styles.css` to stack each existing icon above its label and distribute the four navigation buttons evenly. Intended mobile declarations:

   ```css
   .nav { display: flex; flex: 1; gap: 0; margin-left: 6px; }
   .nav-item {
     min-width: 0;
     flex: 1 1 0;
     flex-direction: column;
     gap: 2px;
     padding: 3px 0;
     font-size: 8px;
     line-height: 1;
     white-space: nowrap;
   }
   ```

   These rules are in the `@media (max-width: 690px)` section. The HTML labels were already present, so this is only a CSS presentation change; no JavaScript or workout data was changed.

## Current status and next step

The latest check of the published GitHub Pages app showed that its mobile CSS still has the old rules (`font-size: 0`), so the labels are **not live yet**. The deployed site still loads and shows the four navigation buttons. The local change has not been confirmed pushed.

The user wants to perform Git operations themselves. In PowerShell, from the designated working folder, they can publish the change with:

```powershell
cd C:\Users\malik\Documents\workout-tracker
git status
git add styles.css
git commit -m "Show labels in mobile navigation"
git push
```

After pushing, reload the published app on the phone and review whether the labels fit and are readable. If the phone continues showing an older copy after GitHub Pages has updated, check the PWA/service-worker cache and reload/update the installed app before changing code again.

## Teaching notes for the next iteration

- Start by confirming which folder/repository is open and checking `git status` before editing. The conversation has referenced both the old OneDrive folder and the newer Documents folder.
- Explain the layers plainly: `index.html` holds the navigation text and structure; `styles.css` controls its phone layout; `app.js` handles interactions; `core.js` contains reusable logic; LocalStorage persists records in that browser; the manifest/service worker support installation and offline behavior; Git and GitHub Pages publish the files.
- Do not edit or reset LocalStorage as part of visual changes. Avoid changing workout records or app behavior unless the user asks for it.
- Ask the user to describe the next workout-screen/design change after they have reviewed the navigation update. Continue one element at a time and have the user commit/push.

## Background preferences

- App name: LiftLab.
- Main theme: blue.
- Training schedule: Monday back and legs; Wednesday shoulders and biceps; Friday chest and triceps.
- The original feature vision includes logging exercises, sets, reps, weight, RIR, previous performance, transparent progression suggestions, progress charts, local persistence, and export.
- The user is learning app building and prefers understanding what changed and where, not just receiving finished code.
