# Learn how the workout app is built

This project is a small web app made from HTML, CSS, and plain JavaScript. There is no framework, database server, account, or paid API. The browser runs the app and keeps its data on the device.

## The layers

```mermaid
flowchart TD
  A[index.html: page structure and manifest link] --> B[app.js: buttons, screens, and install flow]
  C[styles.css: appearance and mobile layout] --> A
  B --> D[core.js: workout data, storage, and progression rules]
  D --> E[Browser localStorage: saved on this device]
  F[test/*.test.js] --> D
  G[sw.js: offline app-file cache] --> A
  H[manifest.webmanifest and icons] --> A
  I[server.mjs: optional local web server] --> A
```

| File | What it does | A good first change |
|---|---|---|
| `index.html` | Describes the page: navigation, buttons, dialogs, and empty places for content. | Change a page heading or button label. |
| `styles.css` | Controls color, spacing, type, cards, and responsive layouts. | Change the colors in the `:root` section near the top. |
| `app.js` | Connects the page to the data. It responds to clicks and typing, draws the workout, progress, exercises, and history screens. | Search for `renderWorkout`, `renderHistory`, or `renderExercises`. |
| `core.js` | Holds the exercise and starter-plan data, input shape checks, local saving/loading, previous-session lookup, and progression math. It also exposes these functions to both the browser app and tests. | Change the progression rule and its test together. |
| `test/` | Checks the shared core rules, including saving/loading and progression. | Add a case for a rule you changed. |
| `server.mjs` | Serves the files locally when you want to use a phone on the same Wi-Fi. | Usually you will not need to change it. |
| `manifest.webmanifest` | Gives Android the app name, launch behavior, colors, and icon. | Change the app name or theme color here. |
| `icons/app-icon.svg` | The scalable source icon used by browsers and as the favicon. | Change the shapes or colors in the SVG. |
| `icons/app-icon-192.png`, `icons/app-icon-512.png` | Raster app icons at common Android install sizes. The 512px icon is also marked maskable so Android can crop it to different launcher shapes. | Edit the SVG and run the generator to make new PNGs. |
| `tools/generate-icons.ps1` | Draws the two PNG sizes from simple vector strokes using Windows' built-in drawing library. | If you change the design, update the SVG and the stroke coordinates here, then run it. |
| `sw.js` | Caches the app shell so it can open offline after the first online visit. | Add a new file here if the app starts needing it offline. |
| `README.md` | Launch and backup instructions. | Update it if the launch steps change. |

The page HTML is loaded first. The browser then loads `core.js`, followed by `app.js`. `app.js` asks the core for data, places that data into the page, and attaches click/input handlers. When the data changes, the app saves it and refreshes the relevant screen. On a hosted secure site, `app.js` registers `sw.js`, which fetches fresh app files while online and uses its cache if the network is unavailable.

## What happens when you start a workout

1. `app.js` reads the selected plan and looks up the most recent logged performance for each exercise.
2. `core.js` applies the progression rule and returns a suggested target.
3. `app.js` creates an in-progress session and shows weight, reps, and RIR fields.
4. Each edit is saved to browser `localStorage`, so reloading the page can restore the active session.
5. **Finish and save** moves the session into workout history. The progress charts and previous-performance display use those saved records.

The starter routines are *plans*, not pretend workout history. Charts stay empty until you log a real session.

## Changes you can make

### Change the look

Open `styles.css`. The first `:root` block holds the main colors, for example `--green`, `--deep`, and `--canvas`. Change a value and reload `index.html`. More specific rules lower in the file control individual cards and screen widths.

### Add or change exercises

For your own account, the easiest way is the **Exercises** screen in the app: add an exercise, choose its muscle group, and set its rep range. To change the starter catalog for a fresh browser profile, edit the `defaultExercises` list in `core.js`. Each entry has a name, muscle group, minimum reps, and maximum reps.

### Change the weekly plan

Use **Edit plan** in the app to change your saved routines. For the initial Monday, Wednesday, and Friday examples that appear in a fresh browser profile, edit `createInitialData()` in `core.js`. Plans store exercise IDs, which link a routine to the exercise catalog.

### Change progression

The `recommendNext()` function in `core.js` owns the rule. At present, it adds 2.5 kg only when every set reaches the top of the rep range with at least 2 RIR. Otherwise it holds the weight and suggests one more rep per set, capped at the range maximum. The tests in `test/progression.test.js` show the expected behavior for both cases. Change the function and tests together, then run the tests.

### Change what the charts measure

`estimatedOneRepMax()` in `core.js` uses `weight × (1 + reps / 30)`. `renderProgress()` in `app.js` builds weekly volume by adding `weight × reps` for logged sets. You can change either calculation, but update or add tests for calculations that belong in `core.js`.

## Saving and moving your data

The app stores one JSON object under the `my-muscle-progress-v1` key in this browser's `localStorage`. That includes plans, custom exercises, saved sessions, and an in-progress workout. It is local to the current browser and origin; it does not automatically sync to another device.

Use **Export data** to download a JSON backup. **Import** replaces the data in the browser where you import it, so export the current data first if you might need it. This is also how to move data between your PC and phone.

## Install on Android

The PWA needs to be hosted on an HTTPS address before Android Chrome can use its service worker and install flow. `file://` is only for local development, and the included Wi-Fi server is plain HTTP. Upload the static app files to an HTTPS host, open the site in Chrome on the phone, and use the page's **Install app** button if Chrome offers it. You can also use Chrome's menu and choose **Install app** or **Add to Home screen**. The manifest describes the installed app; the service worker makes the app files available offline after they have been cached. The manifest includes 192px and 512px PNG icons, which are recommended for Chromium installation. [Chrome installability guidance](https://developer.chrome.com/docs/lighthouse/pwa/installable-manifest/)

The service worker uses a network-first strategy so the hosted app can pick up file updates when the phone is online. If you change that strategy to serve from cache first, update the cache version in `sw.js` when you want to replace previously cached files.

## Run and test

- On Windows, double-click `index.html`; the app works without installing Node.js.
- To test on a phone, publish the static files to an HTTPS host. `npm run start:network` is useful for local HTTP testing on Wi-Fi, but it is not enough for the service worker/PWA install flow. See `README.md` for details.
- To run the tests, install Node.js and run `npm test` in this folder.

When learning, make one small change at a time, reload the page, and observe what changed. For progression edits, run the tests after each change.

## Learning while developing LiftLab

The project is being developed as a sequence of small milestones. Each feature is a chance to understand how the pieces of an app work together, not just where code is written.

For each completed task, add a short note here covering:

1. **The app concept:** for example, browser storage, data migration, filtering, accessible dialogs, or service-worker caching.
2. **The user-visible change and decision:** what problem it solves and why this approach was chosen.
3. **The components involved:** which page structure, styles, event handlers, shared logic, saved data, tests, or PWA files participate.
4. **How it was checked:** automated test results and any manual browser or phone checks, including things not verified.

Keep explanations plain-language and useful to someone learning app development. Record meaningful alternatives or tradeoffs, not every code detail. If the intended scope changes, explain why in `PLAN.md` and record the verified status separately in `PROGRESS.md`.

## Project decision records

These documents have distinct jobs:

- `PLAN.md` describes the intended scope, milestones, dependencies, and acceptance criteria.
- `PROGRESS.md` records what has actually been completed and verified, known issues, and the next action.
- `AGENTS.md` carries working instructions forward between sessions.
- This guide explains the architecture and the reasoning behind decisions as the app evolves.

Current product decisions include keeping workout data on the device, adding separate local profiles before expanding exercise metadata, using a curated exercise catalog with combined search and filters, and keeping demonstration media optional. The user wants Milestone 6 to cover visual design and UX broadly: button size and behavior, colors, layout, hierarchy, and usability. We will review the interface together, then implement and inspect one agreed change at a time. A later planning feature may add premade multi-week programs by level and objective, training split choices, and session suggestions based on muscle focus and recent workout history. Since reusable routines already exist, we will first check whether their current workflow needs improvement. No recommendation system or AI provider has been selected.

The near-term goal is personal local use on the user's phone. LiftLab currently uses PWA technology: GitHub Pages provides the HTTPS address required for installation, and the browser installs the app shell and caches its files. The hosted page is the current delivery path; phone installation and standalone use are what we should validate. The long-term goal is an Android app other people can download. Whether that means a packaged PWA or native/hybrid app, and whether it is distributed through an app store or direct download, is a later product and architecture decision.

## How the roadmap grows the app

The current app already has the main web-app layers: HTML structure, CSS presentation, JavaScript interactions, shared workout logic, browser storage, tests, and PWA packaging. Planned features will add to those layers:

- **Profiles and migration** teach how a saved-data format can evolve while preserving existing user records.
- **Exercise tags and filters** show how structured content supports search and discovery.
- **Coaching details and optional media** connect content design, accessible UI, and loading assets efficiently.
- **Progress insights** turn saved workout records into calculations and charts that need clear definitions and tests.
- **Collaborative UI iterations** connect user feedback to design decisions, implementation, and visual verification.
- **Optional training suggestions** require a separate evidence and privacy review before any service or AI integration is chosen.

Use the milestone learning notes to add concrete examples after the relevant work is implemented and verified. Do not describe planned behavior as if it already exists.

### First debugging lesson: classic-script scope

`core.js` declares a top-level `STORAGE_KEY`, and `app.js` reads the same name from the shared core object. When both files are loaded as classic scripts, top-level `const` declarations share a page-wide lexical scope and cannot redeclare the same name. The app's immediately invoked function expression (IIFE) gives `app.js` its own local scope and prevents that parse error. Removing the wrapper reproduced the browser error `Identifier 'STORAGE_KEY' has already been declared`, so it was restored.

The manifest warning seen when opening `index.html` through `file://` is a separate browser security limitation: local files have an opaque `null` origin, so the browser may block fetching the manifest. Use `npm.cmd start` and open `http://localhost:4173` to check the manifest over HTTP. After the wrapper restoration, JavaScript syntax checks and all seven core tests passed; the user also confirmed that the localhost app worked.

### Run LiftLab through localhost

There are two ways to open the app while developing:

- Double-click `index.html` to open the page directly from disk (`file://`). This is quick for basic layout and interaction checks, but browsers restrict some web features on file pages. In particular, a manifest or service worker may not load as it would on a website.
- Run `npm.cmd start` in PowerShell from the project folder, then open `http://localhost:4173` in the browser. This starts the small Node.js web server in `server.mjs`. It sends the project files to your browser over local HTTP, the same kind of connection used by a website, without publishing them to the internet.

`localhost` is a special name for the same computer you are using. The browser requests the app from a server running on your own computer, and port `4173` identifies LiftLab's local server. Other people cannot reach this address as a public website. The server keeps running in the terminal until you stop it with **Ctrl+C**; closing the terminal also stops it.

`npm` is Node.js's command-line tool for running project scripts. In this project, `package.json` defines `start` as `node server.mjs`, so `npm.cmd start` is a convenient way to launch that server. On this Windows setup, use `npm.cmd` in PowerShell because the `npm` PowerShell script can be blocked by the machine's script execution policy. `npm.cmd test` similarly runs the test script.

Localhost is treated as a secure development origin by modern browsers, so it can support development features such as the service worker that are unavailable to a `file://` page. It is still not the same as the hosted HTTPS URL used for installing the PWA on your phone. For phone access on the same Wi-Fi, the project also has `npm.cmd run start:network`; that shares the local server on the network using plain HTTP, which is useful for testing screens but does not provide the HTTPS secure origin required for Android PWA installation.

The user has manually added and completed two workout sessions and reported that both worked well. This is a useful real-use check that entering and saving sessions works. Automated tests also cover draft restoration and session edge cases, because a manual success does not cover every data state.

The user also manually tested draft recovery: they started a workout, closed the app before finishing, then reopened the same localhost address and found the workout still in progress. Starting a workout saves its draft in LocalStorage, so reopening the same browser origin restores it. The browser keeps localhost, `file://`, and the hosted PWA's data separately.

The user then finished a valid session and confirmed it appeared in history. They also left all sets empty and confirmed **Finish and save** showed the validation message asking for at least one rep and weight instead of saving. Together with draft recovery, these checks verify the main workout lifecycle in the browser: start, save progress, reopen, finish a valid session, block an empty session, and discard a draft.

### Testable session completion

The workout screen collects set values, but the shared `core.js` now owns the final decision about which values become a saved history record. `finalizeSessionDraft()` rejects a draft with no exercises or no complete, valid sets. It converts logged weight, reps, and RIR values to numbers, excludes incomplete or invalid weight/rep sets, and defaults invalid RIR values to zero. `app.js` calls this helper when the user presses **Finish and save**, then clears the active draft only after it receives a completed record.

Keeping this rule in the browser-safe core means Node tests can exercise the same decision the app uses without simulating every button and page element. Tests cover saved draft restoration and simulated set edits, additions, and removal; history preservation when routine/exercise details change; valid session finalization; invalid or empty session rejection; and leaving the active draft unchanged while preparing a saved record. All 11 tests passed at the time of that task, and the user manually confirmed draft recovery, valid saving to history, and empty-session blocking in the browser.

### Versioned profile data and migration

The current saved object is version 1: exercises, routines, sessions, and an optional active workout sit at the top level. To support separate local users, version 2 groups those same fields inside each profile and records which profile is active. The migration names the existing user's profile **Personal** and gives it the stable ID `profile-default`.

`migrateToProfileDatabase()` is a pure conversion helper: given valid version 1 data, it returns the version 2 envelope and leaves the input untouched. `validateProfileDatabase()` checks the envelope and its profiles. The app now runs this migration when it loads existing data and stores the converted record. Every profile owns its exercise list, plans, saved sessions, and active draft. Switching profiles saves the current draft first. A new profile gets a separate copy of the starter exercises and plans, with no history or active workout.

Export includes the entire profile database. Import validates the selected file before asking to replace local data; it supports both old flat version 1 backups and version 2 backups with multiple profiles. Support for all-profile backups was brought into the profile integration task so a user cannot create profiles that are omitted by export. Tests cover old-data migration, profile data isolation, fresh profile defaults, and backup conversion/preservation. The user manually confirmed profile creation, export/import, persistence after reload, and profile separation. Milestone 2 is complete; the next section explains how the exercise catalog was added without breaking profile data.

### Exercise catalog data and source choices

The exercise list now lives in `exercise-catalog.js`, loaded before `core.js`. Keeping catalog data separate makes the list easier to audit and extend without mixing it into workout calculations. The 30 existing `base-*` identifiers remain unchanged because routines and saved workout entries refer to those IDs. The curated catalog now has 91 strength exercises; new items use descriptive `lib-*` identifiers. The library now displays its count for the active profile, including any custom exercises, so a selected filter can be distinguished from the full list.

Each built-in entry has one or more `primaryMuscles`, optional `secondaryMuscles`, normalized `equipment` tags, a `category`, and `minReps`/`maxReps`. The existing `group` remains for current screens. The library can filter by muscle and equipment at the same time, and its text search also checks those tags. On load and backup import, `syncBuiltInExerciseCatalog()` adds newly shipped entries to every local profile and fills missing tags on older records. It keeps the existing names, rep ranges, custom exercises, plan IDs, workout records, and drafts. A test checks that this sync is safe to repeat and that it does not modify its input object.

For source research, LiftLab reviewed `smyrdev/exercises-dataset`, a 1,324-record MIT-licensed dataset with structured muscles and equipment. LiftLab takes a compact set rather than copying every variant into each profile's LocalStorage record. Its data has separate image/video rights, so no media was included. Exercise instructions are also deferred to their planned coaching-detail task. Rep ranges are LiftLab's initial logging targets, not claims from the source or scientific prescriptions. Source details and license text are in `EXERCISE_CATALOG_SOURCES.md` and `EXERCISE_CATALOG_LICENSE.txt`. Tests validate the IDs, names, tags, and rep ranges; the user still needs to check the expanded catalog and existing routine screens in the browser.

### Exercise library filters and first details view

The library now builds filter options from the saved exercise data rather than hard-coding a short list. The muscle filter checks both primary and secondary muscle tags; the equipment filter matches normalized equipment tags. They can be used together, and text search also checks tags. The Add exercise picker uses the same profile-derived filter options, so a routine or active workout can be narrowed in place. It reports the number currently available after excluding exercises already in the plan or session. On startup, the catalog sync appends the 61 new built-ins to the original 30, so the expected starter count is 91 before custom exercises.

The Details action opens a native HTML dialog so it works without another route or network service. It displays muscles, equipment, rep range, exercise setup, movement instructions, and a “Watch for” cue. The same dialog is available from the exercise library, planned workout list, routine editor, and active workout. The written cues live in `exercise-guides.js`, separate from page rendering, and cover all 91 built-in entries through curated movement-family rules. A Node test checks each built-in exercise resolves to a guide and checks a safe fallback for user-created exercises. English instructions in the MIT-licensed source dataset were reviewed and condensed as a reference; the full dataset and its media are not embedded. These are general technique prompts rather than individualized professional advice. On 2026-10-24, the user confirmed the phone layout, keyboard operation, and offline written guidance were all good.

### Weekly training metrics

`weeklyTrainingMetrics()` in `core.js` turns saved session records into Monday–Sunday buckets. It returns both the number of saved sessions and the number of distinct dates trained, so two sessions on one date count as two sessions but one training day. For weekly muscle set counts, the helper credits a valid set to each distinct primary muscle tag on its exercise; secondary muscles are left out, and a multi-primary exercise can credit one set to more than one muscle. Incomplete or invalid sets and entries with no matching exercise metadata are skipped. Tests exercise the same helper the Progress screen uses.

The Progress screen displays the most recent eight weeks, including weeks with no saved sessions so gaps remain visible. One panel shows session totals and distinct training days. The other lets the user select a week to inspect valid set counts by primary muscle. These are ordinary HTML rows with text labels and bars sized relative to that week's largest value; they do not need a charting library. The selectors and metric labels make the aggregation rules visible. The user manually reviewed the current Progress screen locally on 2026-10-24 and confirmed the metrics looked correct; no Android review of these new panels was reported.

The current Progress screen also attributes logged volume to primary muscles for a selected completed session and a selected week. It applies the same `weight × reps` formula used by the total-volume chart. Each exercise's volume is credited to every unique primary muscle tag; the per-muscle amounts therefore overlap and are not expected to sum to whole-session volume. Secondary muscles are not credited. This is an exercise-tag-based summary, not a precise measurement of how much each muscle worked. The user clarified that the desired display should show progression per muscle across sessions or weeks; the current selectors show snapshots and are an interim design. The trend view is deferred to the collaborative interface review.

### Relative load and effort decisions

The user found RIR difficult to estimate and selected two complementary metrics: load relative to the same exercise's previous estimated capacity, and performance change compared with the prior session for that exercise. The Progress screen now displays both for the exercise selected in the strength chart. It uses the latest session's heaviest valid set, compares it with the prior session's heaviest valid set, and calculates the relative-load percentage from the previous session's estimated 1RM. The displayed Epley estimate and its change are explicitly labeled as estimates. Neither metric is a direct measurement of how hard a set felt, and raw kilograms are not compared across different exercises. The user has deferred deciding whether to remove RIR; it still influences next-load suggestions.

Research note: resistance-training studies commonly express external load relative to 1RM. A load meta-analysis reported similar hypertrophy across higher- and lower-load training while higher loads improved 1RM strength more ([PMID 33874848](https://pubmed.ncbi.nlm.nih.gov/33874848/)). RIR estimation can be inaccurate, especially at lighter loads ([PMID 33337690](https://pubmed.ncbi.nlm.nih.gov/33337690/)); perceived-exertion scales have research support but remain subjective ([OMNI-RES validation](https://pubmed.ncbi.nlm.nih.gov/16686549/)). The selected product direction is to show exercise-specific context and previous performance, without treating either as a precise effort score.

A dropdown only stores the user's selection; the page must also listen for its change event and redraw the results. During manual testing, the Add exercise picker exposed both filters but no event handlers had been attached, so selecting a value left the old list on screen. Wiring each dropdown's change event to the picker renderer fixed the interaction. This is why a passing data-level test is not enough to verify interactive UI behavior.

### Later visual and exercise-media work

The roadmap separates exercise demonstrations from the written coaching content. Before adding an image or GIF, LiftLab needs a suitable reuse license, source and attribution, and a decision about whether the media should be bundled for offline use or loaded remotely. Each visual needs alt text and written guidance as a fallback. This avoids making the details view depend on a third-party asset that could disappear or lack permission.

The graphical interface is also a planned collaborative activity. The user can review screens at phone and desktop sizes, share observations or sketches, and choose a focused improvement. A small mockup can be useful before code changes. Each selected change is then checked at the sizes and device contexts it affects.

### My Workouts library

The Workouts screen reads the active profile's existing routine templates. Search checks the routine name, weekday, generated category, exercise names, and muscle groups. Categories are derived from the plan title and the included exercises' existing group and primary-muscle tags, so no category field or storage migration is needed. A plan name such as “Push” still categorizes an empty routine; once exercises are added, their tags also inform the category. Category counts may overlap because a routine can fit more than one category.

The three-dot menu edits the existing template, duplicates it onto the next unused weekday, or removes the template after confirmation. The current plan model permits one template per weekday, which is why duplicate uses an available day and explains when all days are occupied. Removing a template preserves saved sessions and the current active draft. The removal helper is pure: it returns a profile copy with the plan filtered out, leaving the original profile data and its history untouched. A test checks those preservation properties.

The desktop preview exposed a missing visually-hidden label style, so the new search label initially appeared beside the input. Adding the standard `.sr-only` CSS treatment made it available to assistive technology without taking visible layout space. Desktop rendering was visually reviewed after the fix; phone-size interaction and the menu actions still need the user's manual review.

This is only the first library slice of redesign Step 3. The reference screens also show workout detail tabs, exercise thumbnails, muscle-group illustrations, settings for sets/reps/rest, notes, and a three-step create/review flow. Those parts are not implemented yet. The current plan schema stores a single exercise ID per list entry and has no workout type, defaults, or notes; Step 3 must design and test a backward-compatible migration before adding that configuration. The user noted that several current pages still differ from the references; treat the images as target screens for the staged redesign, not as already matched layouts.

### Reference-image fidelity gate

The user clarified that the supplied screen images are the intended first-version target across the app, not loose inspiration. Steps 1 and 2 stay in refinement until the shared shell and Home dashboard have been compared at phone and desktop sizes and the user approves them as close to their reference images. Do not move to Step 3 because the dark theme or navigation is merely present. The Home dashboard's earlier layout used a weekday tab strip and a plain routine panel; the reference uses a compact week/streak strip and a vivid image-led workout card with a prominent gradient action. A transparent generated torso image is being used only as decorative Home artwork; it is not exercise instruction or performance data.

### Local data on the phone and computer

The app saves profiles, workout plans, active drafts, and session history in browser storage on the current device. GitHub Pages hosts the app files; it does not store or synchronize workout records. The hosted page, a local development address such as `localhost`, and another device each have separate browser storage. This is why workouts tested on the computer do not automatically appear on the phone. Use **Export data** on the source device and **Import** on the destination device to transfer a backup; import replaces the destination's current app data.

### Planned full-session timer

The requested timer will measure elapsed time from starting a workout until it is completed or discarded. The planned design stores a start timestamp in the active draft and computes elapsed time from the current clock, rather than counting timer ticks. That keeps the display accurate when the phone sleeps, the app is backgrounded, or the page is reopened. A valid saved session can record its elapsed duration; a discarded or invalid workout must not become a timed history entry. This is a future feature and has not been implemented yet.

### Aggregate exercise progress

The user chose an overall and per-muscle summary of relative performance change. For each exercise with a valid session in the recent eight-week window and an earlier usable session, LiftLab compares the two sessions' estimated 1RM values and calculates a percentage change. The overall value is the median across distinct exercises; a per-muscle median includes exercises tagged with that primary muscle. Each aggregate displays its sample size. The earlier comparison session may be outside the eight-week window. This is a transparent summary built from exercise-specific estimates, not a literature-validated whole-body strength score.

The user also asked to explore optional weekly challenges later, such as matching or exceeding a previous week's activity. That idea is recorded for a separate design step after core tracking is stable. No challenge logic is implemented, and no weekly increase is required.

### Interface redesign: theme and navigation shell

The first UI redesign step keeps LiftLab as its existing HTML/CSS/JavaScript PWA. `styles.css` now defines a dark navy and slate palette with electric blue and purple accents, larger touch-friendly controls, and responsive navigation. On phones the five destinations use a bottom bar with a central circular Start action; desktop keeps a side navigation. Workouts lists the saved profile routines, Progress keeps its existing charts, and Profile contains profile switching and backup actions. Exercise Library and History remain reachable from Workouts and Home. The user said the new shell looks good. A desktop screenshot has now been reviewed; phone-size review remains part of the user's ongoing UI feedback.

Home now builds its weekly view from saved sessions in the active profile. `homeWeeklyMetrics()` in `core.js` handles calendar-week boundaries, daily volume, previous-week comparison, and a consecutive-day streak; it is tested with fixed sample dates. The app renderer turns those values into the weekday strip, summary cards, and bars, and lists actual recent saved sessions. Workout duration is only labeled typical after at least two matching sessions contain start and finish times. No session or profile data is added to support the dashboard. The next review is at phone and desktop sizes.

### Home dashboard text density

The Home quick actions use larger labels so the two destinations are easier to scan. Supporting descriptions and repeated metric captions were removed where the title and value already explain the content—for example, a session count no longer repeats “this week,” and volume no longer repeats its weight-times-reps definition on this screen. Recent workout cards keep the workout name and volume while leaving date and set details to History. These are display-only changes: saved workouts and dashboard calculations are unchanged. The desktop preview confirmed the copy; the user accepted the current Home page and asked to move to the next screen.

### My Workouts library visual pass

The workout library still reads its plans from the active local profile. Search, muscle-derived categories, selecting the Home routine, starting a workout, and edit/duplicate/delete menus keep their existing handlers. The visual pass removes the library intro copy, centers the page title, reduces routine metadata to exercise count and a duration only when enough real sessions support one, and makes Start a circular play button like the reference. The category row remains horizontally scrollable on narrow screens. Desktop and responsive previews showed the page layout, and the user reviewed it and said it looks good. A syntax check caught and resolved a duplicate declaration during the change; reloading then restored the saved workout list, confirming this was a render failure rather than data loss.

### Premade workout content: research and data boundaries

The user asked for ready-made workouts informed by popular formats or research. The plan now separates a single-session template (a workout someone can run today), the user's editable copy of a template, a weekly schedule that assigns workouts to dates, and a multi-week program that combines sessions and schedule/progression. Keeping these separate preserves the user's rule that a workout itself has no day or date. The proposed built-in catalog should be read-only; users copy an item into their own library to customize it. Its exercise references should use the stable IDs in `exercise-catalog.js`, and each exercise entry needs its own identity and prescription so repeats remain possible.

Research so far: ACSM's 2026 position stand summarizes evidence for healthy adults and emphasizes consistency and tailoring the prescription to goals; the organization highlights training all major muscle groups at least twice weekly, heavier loads with 2–3 sets for strength, and higher weekly set volume for hypertrophy. A 2024 systematic review/meta-analysis of 14 studies and 392 participants found similar strength and muscle-growth results for split and full-body routines when training volume was equated. This supports offering both as workable formats rather than claiming one split is universally best. These studies do not establish a single ideal program for each individual, so catalog entries need clear audience/goal labels and editable prescriptions. We can synthesize broad patterns and cite them rather than copying a branded program's content. Source review: ACSM position-stand overview, https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/; ACSM summary, https://acsm.org/resistance-training-guidelines-update-2026/; split/full-body meta-analysis, https://pubmed.ncbi.nlm.nih.gov/38595233/. Online research is not yet a reviewed exercise-by-exercise prescription, and no workout data or app code has been added for this request.

The user clarified that first-use questions should learn the user's goal, experience, and available equipment. These answers are local profile preferences, editable later, and used to suggest relevant premade sessions. The user can still browse/filter/search the catalog without filling out onboarding. This separates preference-based suggestions from catalog search and avoids making a first-run questionnaire a gate to using the app. Keep the questions limited to workout matching; this is not health screening.

### Premade session catalog and preference matching

`premade-workouts.js` is built-in content, separate from the profile's saved workout plans and from any weekly schedule. Each session has a stable ID, goal/experience tags, required equipment, target muscles, exercise-entry IDs, set/rep/rest prescriptions, and source IDs. Exercise entries refer to stable IDs in `exercise-catalog.js`; the extra entry ID allows a template to use the same exercise more than once without confusing its prescriptions. The catalog is static app content and is precached for offline use. Starting a template copies its prescribed sets and reps into the active local draft; the completed session then uses the existing history pipeline.

Goal, experience, and equipment preferences are stored on the active profile as an optional `workoutPreferences` field. The existing version 2 profile envelope accepts a missing field, so no destructive database migration is needed: old backups still load, and profiles without preferences can use first-use setup. `validateProfileDatabase` checks saved preferences, and `recommendPremadeWorkouts` matches goal, experience, and all required equipment. Export/import serializes the whole profile object, so preferences travel with the backup. Skipping setup is saved and leaves the catalog searchable; the user can reopen the preference form later. Matching uses transparent local rules and does not send workout history or preferences to a service.

The initial sessions are original templates based on broad evidence and familiar split formats, not copies of commercial plans. Each template links to the ACSM 2026 overview and/or the 2024 split/full-body meta-analysis. These sources support offering varied formats, not claiming that the included workout is optimal for every person. The UI shows the content source, goal, experience, equipment, exercises, sets, reps, and rest before starting. The current catalog supports preview and direct start; saving a premade session as an editable personal workout remains part of the separate day-free template model and is not complete. Automated checks cover catalog references, matching, and profile persistence. Desktop preview confirmed onboarding, suggestions, details, and set targets; phone review remains pending.

### Planned migration from weekday plans to templates and schedules

The current profile version 2 combines two ideas in each plan: reusable content (`id`, `name`, `exerciseIds`) and a repeating weekday (`day`). The migration proposal splits those responsibilities. Version 3 will store `workoutTemplates` and a separate `schedule`: old plan IDs and names remain stable, and each old exercise ID becomes an ordered entry with its own ID. Since the old format has no prescribed sets, reps, or rest, the migration will leave those unset instead of guessing. Each old weekday becomes a recurring schedule default, preserving which routine Home shows on that weekday.

To let one week differ from the recurring defaults, `schedule.weeks` will store a complete dated schedule for a specific week. The first change to that week copies its effective defaults into the week record, then moves or edits assignments there. Other weeks still use the old defaults. Existing completed-session objects and their dates will be copied unchanged. Keeping workout IDs stable means old session and active-draft `planId` values continue to refer to the same template. The migration must be a pure transformation, preserve profile preferences, support v1 and v2 backups, and round-trip version 3 data. It is only a design at this point; the automatic LocalStorage migration stays unwired until preservation tests pass.

### Viewing a workout without editing it

The workout name in each library card opens a read-only detail page. Its Exercises tab lists the template's saved exercises and links to existing coaching details; Overview summarizes target muscles and equipment. The user clarified that a workout is reusable and must not own a weekday or date. A schedule is a separate concept: it can assign a reusable workout to a date, and move it to a different weekday the following week. In response, the details screen no longer presents the stored legacy `day` value as a workout feature; the user confirmed this revised view is good. This is display-only; current profile data still stores `day` and the old Home/editor flows still use it as a schedule assignment. Do not remove or rewrite that field until a tested migration transfers existing assignments to a separate schedule and preserves sessions, active drafts, profiles, and backups. The separate Edit action still opens the editor, while Start is an explicit action that creates or resumes an active workout. Simply viewing details does not persist changes. This screen does not show custom set, rep, rest, type, or note settings because the current template model does not store those fields. The previous layout was inspected at desktop and 400px responsive widths; the revised no-day layout was not rechecked visually after the code change. `node --check app.js` and `core.js`, all 31 tests, and `git diff --check` pass for the presentation change.
## Version 3 workout-template migration (2026-12-10)

The old profile format stored both a workout's content and its weekday in one `plan`. The new design splits that into a reusable `workoutTemplate` and a separate weekly schedule. During the pure conversion, each old plan keeps its ID and name, each exercise remains in the same order and gets an entry ID, and its old weekday becomes a recurring default. No set, rep, or rest targets are invented because the old plan did not contain them.

The converter is deliberately not connected to browser storage or backup import yet. That boundary is important: the existing screens still read version 2 plans, so writing version 3 into storage before those screens are adapted would make the app unable to use its own data. The tests check that completed sessions, active drafts, workout preferences, profiles, and their references survive, that the converter does not mutate its input, and that repeated conversion of version 3 is safe.

The schedule helpers now resolve a selected week's full assignments by using a saved week override when one exists, or the recurring defaults otherwise. Moving a template first copies those effective assignments into that one week and then changes its weekday. This means next week's default stays the same. A destination already used by a different workout produces a clear error instead of overwriting it.

The user clarified that the app needs a visible place to build these schedules and also a later feature for defining a sequence of workouts across multiple weeks. These are different layers: a weekly planner assigns templates to weekdays in a particular calendar week, while a multi-week program is a reusable series definition that can be applied to a chosen start week. The planner is the next user-facing scheduling feature; the program builder is planned later. A program must not silently edit its workout templates or completed history, and its behavior when the calendar has conflicting assignments needs a design decision before implementation.

Validation for this step: `npm.cmd test` passes all 38 tests, including migration preservation and week-isolation cases. Syntax checks for `core.js` and `test/store.test.js` and `git diff --check` pass. No browser data or workout records were changed.

## Weekly planner UI (2026-12-12)

The first visible planner is in Workouts, next to My Workouts. It treats saved workouts as reusable items and assigns them separately to weekdays in a selected calendar week. A workout can be moved from Monday to Wednesday for one week without changing the recurring defaults or the next week's schedule. Choosing “Rest day” removes that day's assignment. “Reset week” deletes the dated override so the old recurring weekday assignments apply again. Home now looks up today's effective assignment and links to the planner if there is none.

The profile is still version 2. To avoid a risky all-at-once data migration, a small optional `weeklySchedule.weeks` extension holds complete week overrides alongside the legacy plans. It is validated as part of the profile, saved with normal LocalStorage writes, exported in existing profile JSON backups, and carried by the pure v2-to-v3 converter. Automated tests cover save/reset, isolation between weeks, persistence and JSON round-trip, and preservation of sessions and active drafts. The fully separate template/schedule storage model is still waiting for the editor, active-workout links, and backup flows to support it.

The planner was visually reviewed in a local browser at desktop width and at approximately 520 CSS pixels using browser zoom. The narrow layout uses one column and a sticky action row above the bottom navigation. This is responsive browser evidence only; the user still needs to check the planner on the installed Android PWA with their own local workouts. Automated checks pass 41 tests plus JavaScript syntax and whitespace checks.

### Quick rescheduling by dragging

The whole scheduled workout tile is draggable; there is no separate grab handle. Dragging a workout onto a rest day moves it there and leaves the old day empty. Dragging onto another scheduled workout swaps their days. This uses Pointer Events so the same interaction can work with a mouse or touch. The day selectors remain available as an accessible alternative, and a live status message announces the move or swap.

The pure schedule transform does not mutate its input; app state changes only for the selected week's draft until the user presses Save this week. Tests cover occupied-day swaps, rest-day moves, same-day no-op, invalid input, and input immutability. Browser preview confirmed a move and a swap with unsaved temporary data at desktop width; a narrow zoomed layout was also inspected. Physical phone touch input and confirming saved changes on the user's own profile remain to be checked.

## Repeating an exercise in a workout (2026-12-13)

The existing workout editor stores its exercise list as an ordered array of exercise IDs. The picker used to remove an exercise from the available list as soon as it was selected, so a workout could not intentionally list the same exercise twice. It now leaves that exercise available and labels it “Add another.” After adding, the picker stays open and refreshes its list; focus returns to the added option, and a visible live confirmation names the exercise and shows how many copies are in the workout. Removing a row from the workout editor removes only that occurrence. The active-session picker still prevents adding the same exercise twice directly to a live session.

This keeps the current v2 storage shape and does not alter session history. When a saved workout is converted to v3, the ordered positions receive distinct `entryId` values even if their `exerciseId` is the same. A migration test now checks that duplicate entries preserve order and get separate entry IDs. The full three-step workout editor and independent prescriptions for each repeated entry are not implemented yet. Automated tests and syntax checks pass. The user confirmed checking the recent local editor changes on their phone; the exact interactions they reviewed were not specified.

## Reordering workout exercises (2026-12-13)

The editor keeps exercises in an ordered array, so changing the visible order is a list operation; it does not need a new storage field. Mouse/pen users can drag a row. On phones, a quick swipe still scrolls the list, while holding a row for 350 ms starts a drag; a short instruction above the list makes that gesture discoverable. The user preferred a simpler row without up/down buttons, so reordering is drag-only. Entries are moved by position rather than exercise ID, so two copies of the same exercise can be ordered independently.

Reordering changes only the workout editor's in-memory draft. The change is written with the existing plan only when Save workout is pressed. Completed sessions store their own exercise/set records, so editing a template order does not rewrite past training. A pure helper is covered for moving entries, duplicates, invalid indexes, and input immutability. Phone long-press uses touch events so movement before the hold timeout remains available for normal scrolling; the service-worker cache version is bumped so installed clients can fetch the updated interface. The 43-test suite and JavaScript syntax checks pass. Physical Android review of quick scrolling, long-press dragging, and saved order remains pending.

## Workout template details (2026-12-13)

The create/edit workout form now records an optional workout type (strength, hypertrophy, or endurance), broad target muscle groups, and notes. These are optional fields on the existing version-2 plan object. Keeping them optional lets older saved plans and imported backups continue to validate without guessing a type or rewriting user data. The workout details page displays the selected type, targets, and notes; when no targets were specified, it continues to infer them from the exercises.

The pure v2-to-v3 migration copies these details to the corresponding workout template, while leaving exercise entries unchanged. Tests cover valid/invalid metadata, local storage and JSON backup round-trips, and migration preservation. The service-worker cache was bumped so installed clients can load the form changes. The new fields still need review on the user's phone.

Each exercise occurrence now has its own `entryId` and prescription in an optional `exerciseEntries` array beside the legacy `exerciseIds` list. Keeping both in version 2 lets existing app code continue to find exercises while the editor and migration can distinguish repeated copies. Reordering moves an entire entry, including its settings. The v2 validator checks entry order, unique IDs, valid numeric ranges, and matching exercise IDs; the pure migration copies configured entries into version 3. Tests verify that two copies of one exercise retain different settings through storage, JSON backup, and conversion.

Workout-type defaults use the requested 3×5 for Strength, 3×8–12 for Hypertrophy, and 3×15 for Endurance. The editable rest starting points are 180, 90, and 60 seconds respectively; with no type selected, the exercise catalog's rep range and 90 seconds are used. These are editable presets, not individualized prescriptions. Each entry records whether it still inherits defaults. If the user changes workout type after customizing entries, the app asks whether to update every entry or only the ones that still inherit defaults. Starting a workout copies each entry's set count, rep range, rest target, and stable entry ID into the recoverable active draft. The rest timer itself is later work.

## Mobile-first design priority (2026-12-13)

Workout Review duplicates an exercise entry by copying its current prescription but assigning a fresh entry ID. That lets two copies start equal and then be customized independently; the exercise ID remains shared because both entries refer to the same catalog movement. The duration is shown only when the existing history contains at least two valid timed sessions with the same workout name; it uses the median. The estimate is omitted when evidence is sparse rather than guessed. Syntax and the 46 existing tests pass; screen and phone review remain pending.

The user confirmed the inline exercise selection flow works on the phone. This confirms search/filtering, duplicate selection, and navigation for that flow at a high level. It does not establish that the separate active-session picker or Review-only controls were individually tried; those are still listed for review.

The user wants the active workout to act like a guide through the session: focus on one current exercise/set, preview what comes next, log the set just completed, and begin rest only after explicit confirmation. The full list should be available when requested, not shown as the default screen. This separates three states that a workout tracker can otherwise blur: the planned target, the user's logged result, and the timed rest period. The timer must never imply that a set was completed. This decision is now in the active-workout roadmap; no implementation or data-model change was made.

The active screen now derives the guided position from the first set without a `completed` flag. Confirming a set adds that flag to the existing draft record, then renders the next incomplete set. Because active drafts already tolerate additional set fields and are saved as a whole, this survives reload without changing the database version. The full exercise list remains collapsed and allows jumping to another exercise; the focused index is kept in the draft, but completion still determines the next default position. Weight, reps, RIR, and adding a set remain available. All existing tests pass, but actual phone interaction and reload recovery still need manual validation. Rest countdown is a separate next implementation task.

The user clarified the rest interaction: immediately after logging and confirming a set, start the configured wait timer. When the wait ends, the next set or exercise should be ready for entry. This is not the same as the elapsed workout clock, which measures the whole session. No rest countdown is implemented yet.

The guided workout now stores a rest timer on the active draft as a duration plus start timestamp. The screen derives remaining seconds from those values instead of counting down only in memory, so closing or backgrounding the app does not reset the wait. Pause stores the remaining seconds; resume starts a new timestamp from that remainder. Adjustment changes the remaining duration, while reset starts the current duration over. When time reaches zero the timer is cleared and the next entry becomes available; completion remains an explicit user action. Existing tests pass but do not directly exercise these UI timer controls; Android reload and pause/resume checks remain pending.

The timer now also has Skip rest, which clears the timer without completing the next set. On phone, unsupported dash/plus-minus symbols appeared as question marks, so these controls now use words and the rep range says "to." Phone review should confirm that the replacement copy is legible.

The user clarified that `-15s` and `+15s` are preferred and that the actual problem is broader mojibake. Keep those controls. The guided exercise labels now use plain ASCII separators, and the Home checkmark and activity marks use numeric HTML entities so UTF-8 punctuation is not misdecoded by the phone display. The service-worker version was advanced to refresh the installed PWA. Syntax and regression checks pass; phone confirmation remains pending.

The user confirmed the corrected rest timer labels and Home symbols look good on the phone. This is a visual confirmation of those changes; it does not alone verify background/reload timer accuracy or every skip/pause edge case. With the guided timer work accepted, the next redesign area is the completed-workout summary and history flow.

Finishing a session now opens a review state in the active draft rather than immediately adding it to history. The review derives duration, exercises with valid logged sets, set count, total volume, average load per valid set, and target muscles from the current draft. Save runs the existing session finalizer; Back returns to the draft; Discard asks before removing it. Temporary review/timer state and set completion flags are removed from the completed record. Keeping the review inside the draft means it can survive a reload before the user chooses Save. The existing test suite passes; phone verification remains pending.

The user chose not to include rest duration in the completion summary. A countdown measures time until its alert, not when the person actually resumes the set, so it would be a misleading measure of rest or workout intensity. The app continues to use the between-set countdown as a prompt, but does not accumulate or report that time in the saved workout. The active exercise name is enlarged and has a high-contrast CURRENT EXERCISE label to make exercise changes more noticeable.

The History page uses native HTML `<details>` and `<summary>` for each saved workout. The collapsed row gives a quick overview (date, workout, exercise/set counts, and volume); opening it reveals its existing exercise sets and notes. Native disclosure elements provide built-in keyboard and touch behavior without adding JavaScript state. This only changes presentation: history records and their storage format are untouched. Automated checks pass, and the user confirmed the page looks good on the phone; a separate browser preview was unavailable.

Per-muscle volume progression is derived from saved sessions, not separately stored. `muscleVolumeForSession` credits each valid weight-times-reps set to the exercise's primary muscle tags. The new `muscleVolumeProgression` helper prepares the latest eight workout points or weekly points for one selected muscle; weekly points include empty weeks as zero so gaps are visible. A muscle selector and a workout/week selector drive the chart. Tests cover chronological session order, weekly aggregation, zero periods, and missing inputs. The live local screen was reviewed against the user's existing data; phone review remains pending.

The Progress page uses dark, high-contrast select controls with a visible chevron, a 44-pixel minimum touch height, and dark option backgrounds so exercise, week, and muscle names remain visible in the menu. Chart axes and period labels are larger and brighter; the line chart now uses an electric-blue stroke, and exercise-comparison cards match the dark panels. A local desktop preview confirmed the updated controls and charts render with actual saved data; physical phone review remains pending.

Start from a reusable workout must pass that workout's ID into session creation. Previously, library and detail handlers set the selection and redrew Home before starting. Home redraw derives its selection from today's schedule, so an unscheduled library workout lost its identity and nothing started. Session creation now uses the requested ID directly before rendering the active draft. This preserves the separation between a reusable template and a weekday assignment. The service-worker cache version was advanced so the phone can fetch the fix; automated checks pass, and phone confirmation remains needed.

Exercise selection now sits inside step 2. The same search/filter/list DOM controls move between the builder and the active-workout picker, keeping one set of event handlers and exercise filtering rules. Moving nodes preserves their handlers and search values; opening a different workflow resets filters explicitly. Review uses the existing entry editor. Browser inspection caught a background-color rule scoped to the old dialog, which was corrected for the inline cards. The 46 existing tests pass; browser checks confirmed duplicate selection and review navigation. Real phone interaction and the active-session dialog still require review. Enter is prevented from accidentally submitting the builder while searching.

The workout builder now divides the existing form into three visible steps. Back and Next hide/show sections without recreating the form or saving data, so inputs and per-exercise targets remain in the same draft. Only Save workout writes the template. Reusing the existing exercise picker, validation, and entry editor keeps filters, duplicates, and reorder behavior available. The existing 46 tests pass, and browser review checked step transitions and desktop/narrow layouts; physical phone save/reopen review is still required. A step-based flow is only one part of the redesign: the inline catalog and visual reference refinements remain future work.

The roadmap now includes a final smartphone UX pass after the core redesign. Visual design concerns how screens look; usability also includes how easily someone completes a task, reaches a button, understands feedback, and recovers from a mistake. We will review complete journeys on the installed Android app, identify friction, then make and verify focused improvements with the user. Desktop previews support layout checks, but cannot establish real touch, keyboard, or one-handed usability. This roadmap update changes no application behavior; acceptance of the latest exercise-target work was reported by the user.

The user clarified that the long-term product is a downloadable Android app and the near-term target is personal phone use. This does not require a different architecture today: LiftLab remains a local-first PWA that can later be packaged for Android. It does change design review priorities: size and place controls for touch, review each change on the phone and in the installed PWA when relevant, and use desktop mainly to catch responsive layout regressions. Do not spend redesign time polishing a laptop-only experience unless the user asks for it.

The Profile screen's export and restore buttons operate on a JSON backup of the local profile database. Export includes all profiles, exercise data, workout plans, saved sessions, and active drafts; restore validates that file, asks for confirmation, then replaces local profile data. The screen now uses the explicit labels "Export backup" and "Restore backup" and states the replacement behavior next to the restore action. These are existing behaviors, so the UI change does not alter storage or backup format. The broken plus glyph on Create profile was replaced with plain text for consistent rendering. The service-worker cache version is advanced when screen assets change so installed PWA clients can fetch the latest UI.

The active workout stores its start as an ISO timestamp. The timer computes elapsed time as the difference between the current clock and that timestamp, so the display stays correct if the app is paused, backgrounded, or reloaded; an interval only refreshes the visible text. When a valid workout is finalized, the app stores `durationSeconds` as a whole number derived from the start and finish timestamps. History shows this on the expanded record, while old sessions without valid timestamps omit it. A pure duration helper validates timestamp order and formats the duration consistently. No duration-based progress chart is added until there is a reason to analyze this metric.
