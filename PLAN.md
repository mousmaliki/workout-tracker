# LiftLab development roadmap

## Product direction

The near-term goal is to build and validate LiftLab for the user's personal local use on their phone. The long-term goal is an Android app that other people can download. The current personal-use delivery path is a Progressive Web App (PWA) hosted on GitHub Pages over HTTPS, which allows the phone browser to install it and cache it for offline launch. GitHub Pages is the current delivery mechanism, not the final distribution model.

For the current personal-use phase, LiftLab is local-first, with multiple profiles on one installation. Data remains on the device and is moved between devices through backup export/import. The current phase does not include accounts, cloud sync, or a server-side database. The eventual downloadable Android release may require packaging, publication, onboarding, support, privacy, or data-handling decisions; its distribution channel and technical format are not selected yet.

The user wants to learn app development while improving the product. Keep explanations beginner-friendly and record architecture and design decisions in `LEARNING_GUIDE.md`. Iterate on UI one focused change at a time with the user.

## Current baseline

The MVP supports routines, exercise editing, active workout logging, history, estimated 1RM and weekly volume charts, JSON backup/import, and PWA install/offline behavior. The exercise library now has 91 built-in strength exercises, combined muscle/equipment filters, and written coaching details. The current automated suite has 21 tests. See `PROGRESS.md` for validated status and known repository state.

## Milestone 1 — Stabilize workout logging

Tasks:

1. Inspect the existing uncommitted `app.js` change and validate the active script structure before making related edits.
2. Add automated cases for active-draft persistence and restoration, set editing/removal, session completion, and empty or invalid session handling.
3. Fix only issues exposed by those checks; confirm routine and exercise edits preserve saved session history.

Acceptance: an active workout survives reload; valid sets save to history; empty sessions cannot be saved; existing history survives routine and exercise edits.

Verification: run `npm test`; manually check starting, editing, reloading, finishing, and discarding a workout. Record the manual environment and result.

Learning record: explain the HTML, event handlers, core logic, and LocalStorage data path used by a workout.

## Milestone 2 — Add separate local profiles

Tasks:

1. Define and test a version 2 profile data envelope and a pure migration from version 1 data. The default profile has ID `profile-default`, name `Personal`, and owns its exercises, plans, sessions, and active draft.
2. Wire app loading/saving to the profile envelope, then add profile creation and switching with separate routines, exercise libraries, workout histories, and active drafts per profile. Include all-profile export/import in this same task so newly created profiles are not left out of the backup path; confirm before import replaces local data.

Version 2 envelope: `{ version: 2, activeProfileId: string, profiles: [{ id, name, exercises, plans, sessions, activeDraft }] }`. The migration in Task 1 returns this structure without mutating its version 1 input; applying it to LocalStorage is deferred until Task 2 is ready to use the profile format.

Acceptance: profiles stay isolated after switching and reload; migration preserves routines, exercises, sessions, and an active draft; all-profile backup round-trip preserves every profile, and legacy version 1 backups remain importable.

Verification: automated tests cover valid migration, preservation, non-mutation, invalid input, profile isolation, active drafts, and backup compatibility. Manually check existing-data migration, switching, reload, and import confirmation.

Learning record: explain the storage model, migration, and backup-format decisions. **Plan update:** all-profile backup support is included with profile UI/storage integration rather than deferred as a separate task; otherwise profiles could be created before the app had a way to back them up.

## Milestone 3 — Build the exercise catalog and filters

Tasks:

1. Give catalog exercises stable IDs, primary/secondary muscle arrays, normalized equipment tags, category, and rep ranges. Preserve existing IDs and make the profile catalog update append new entries and backfill tags without overwriting user edits or workout records.
2. Curate a useful starter set across bodyweight, barbell, dumbbell, machine, cable/pulley, kettlebell, and resistance bands. Prefer a compact subset of a reusable licensed source over copying a large dataset wholesale; record its source and license, and do not import media without separate rights.
3. Support text search and combined muscle/equipment filters in both the exercise library and the Add exercise picker; keep custom exercises editable and available. Show the number of matching/available exercises so active filters do not make the full catalog look smaller.

Acceptance: every built-in exercise has validated stable IDs, target-muscle tags, equipment tags, and usable rep ranges; existing plans, history, customized exercise names, and profiles survive catalog updates. Users can find catalog exercises by name, muscle, or equipment in both the library and Add exercise picker, combine filters, and add catalog or custom exercises to plans and workouts.

Verification: test catalog integrity, ID stability, profile catalog upgrades, and preservation of edited data. Then test filter matching; manually check catalog visibility, combined filters, empty results, and adding exercises to plans.

Learning record: explain the exercise data schema, source/license choices, how exercise IDs connect to plans and historical records, and how tags support future filters.

## Milestone 4 — Add exercise coaching details

Tasks:

1. Open exercise details from the library, then extend the same detail view to routine editor and active workout selections.
2. Show target muscles, equipment, concise setup and movement cues, common mistakes, and recent performance where available. Keep coaching copy exercise-specific and reviewed; initial pattern-based cues are a temporary baseline.
3. Later optional step: add curated exercise images or short GIF demonstrations. First check the reuse rights for each asset and record its source and attribution. Prefer a small selected set, load assets only when details open, and provide alt text plus a written fallback. Choose local/offline caching versus remote loading before adding assets.

Acceptance: catalog entries have useful text guidance; details open from the library, planned workout, routine editor, and active session; missing media does not break the view or offline text guidance. For the optional media step, each image/GIF has documented reuse rights and attribution, loads without delaying text guidance, and has an accessible text alternative.

Verification: test detail rendering and missing-media behavior; manually check mobile layout, keyboard access, and offline use. Before optional media work, review licenses and attribution, then verify selected assets on phone and confirm the offline/cache-size decision.

Learning record: explain the detail UI, content structure, accessibility, and media-loading choices.

Plan update (2026-10-22): the user reported that the catalog seemed smaller and that muscle filters and exercise guidance were missing. These user-visible library pieces are being brought forward from Milestones 3–4 into the current catalog task. Current app copy uses conservative movement-pattern cues; exercise-specific review and details from plan/workout screens remain follow-up work.

Plan update (2026-10-22): the first detail screen now uses curated movement-family guidance for every built-in entry, with a fallback for custom exercises. The follow-up is manual review of the wording and adding detail access from workout/routine views; media remains deferred until rights are clear.

Plan update (2026-10-22): the user found that the Add exercise picker did not include the new muscle/equipment filters. Milestone 3 Task 3 now explicitly covers both the library page and picker so users can filter while building a routine or adding to an active workout.

Plan update (2026-10-23): the user asked to make two later activities explicit: adding exercise images/GIFs and spending time on the graphical interface. Milestone 4 now calls out a curated, rights-cleared media step with offline and accessibility requirements; Milestone 6 now includes user-led screen reviews, optional mockups, and iterative phone/desktop checks.

## Milestone 5 — Improve progress insights

Tasks:

1. Add and test pure weekly calculations. Use Monday–Sunday calendar weeks; report saved session count and distinct training days so multiple sessions on one day are visible without inflating days. Count each valid set once for each distinct primary muscle tag on the exercise; exclude secondary muscles and incomplete or invalid sets.
2. Display weekly training consistency and sets by primary muscle on the Progress screen while retaining estimated 1RM, weekly volume, and personal records. Label the definitions, including that a set can count toward multiple primary muscles.
3. Display training volume by primary muscle for a selected completed session and a selected week. Use the existing `weight × reps` definition, credit volume to every unique primary muscle tag, and explain that multi-primary exercises make muscle subtotals overlap.
4. Handle empty history and incomplete records without misleading totals.
5. Keep the user-selected exercise-relative load and previous-session performance views separate. Relative load is the latest session's heaviest set weight divided by the previous session's estimated 1RM for that same exercise. Compare the latest and previous sessions' heaviest sets and Epley 1RM estimates. Also aggregate relative performance change: for exercises with a latest valid session in the recent eight-week window and an earlier usable estimate, compare their estimated 1RM change and show the median per primary muscle and overall. Count each exercise once overall; do not compare raw loads across different exercises or turn these views into an effort score. Show sample counts and when no reference exists.

Acceptance: calculations and displayed metrics match saved sessions, including multiple sessions in a week or on one day and exercises tagged to multiple primary muscles. Secondary muscle tags are not credited; counts and partial data are labeled clearly. Per-muscle volume is available for individual sessions and weeks using `weight × reps`, and overlapping primary-muscle credits are explained. Relative load and performance comparison use the same exercise's prior record and are labeled as estimates. Aggregates use median percentage change, count each exercise once overall, and show the number of compared exercises.

Verification: test calculation helpers with hand-checkable records, empty history, multiple sessions/days, multi-primary exercises, and incomplete sets; manually compare the Progress screen to those records.

Learning record: explain how session data becomes metrics and charts, including estimate limitations.

## Milestone 6 — Explore and refine the graphical interface

Tasks:

1. Review current screens at desktop and phone sizes with the user; collect observations, screenshots, sketches, and ideas for layout, navigation, colors, and readability. For the Progress page, refine the per-muscle volume view so it shows progression across sessions or weeks; the current session/week selectors are point-in-time snapshots and are an interim view.
2. For a selected screen, explore a small visual proposal or mockup when useful, then agree on one focused change before implementation.
3. Implement one UI change at a time and review the result at relevant screen sizes before choosing the next change.

Acceptance: UI changes follow a user-reviewed before/after decision, work at relevant screen sizes, and do not disrupt workout logging. Keep a short record of the idea, decision, and outcome in `LEARNING_GUIDE.md`.

Verification: run relevant checks and manually inspect changed screens at desktop and phone widths; test on the Android phone when a change affects the installed experience.

Learning record: record the UI problem, decision, implementation area, and validation result for each completed change.

## Milestone 7 — Prepare the core app for continued use

Tasks:

1. Make the installed phone experience the acceptance target: verify home-screen installation, standalone launch, workout use, cache update, and offline launch on Android.
2. Verify desktop/local development as a supporting workflow; document GitHub Pages HTTPS deployment as the current delivery path to phone installation.
3. Document setup, profile behavior, backups, and validation steps; leave a precise next action in `PROGRESS.md`.

Acceptance: the app can be installed and launched directly from the Android home screen, core workout tasks are usable in that standalone experience, and it launches offline after caching. A fresh session can continue from project docs.

Verification: run `npm test`; manually check the installed Android experience, including offline launch and update behavior. Record if any phone/browser restriction requires reopening the app through the hosted URL.

Learning record: maintain the component map for HTML, CSS, JavaScript, data storage, tests, local serving, PWA, and deployment.

## Later core feature — Elapsed workout timer

Add a timer for the full workout session, from starting a workout until it is saved or discarded. This is elapsed session time, not a between-set rest timer.

Tasks:

1. When a workout starts, save its start timestamp with the active draft. Display elapsed time during the session and keep it accurate if the app is backgrounded, closed, or reopened by calculating from the saved timestamp.
2. On successful completion, record the elapsed duration with the saved session. Discarding a workout must not add a timed session to history; invalid sessions must not be saved as completed.
3. Decide how duration appears in session history and progress before expanding it into duration-based charts or other analysis.

Acceptance: elapsed time starts once per active workout, survives reload/backgrounding without resetting, and is saved only alongside a valid completed session. Existing sessions without a duration remain readable and display gracefully.

Verification: add calculation and persistence tests for start, reload, completion, discard, invalid completion, and legacy sessions. Manually verify the timer on the installed Android app, including backgrounding and reopening during a workout.

Learning record: explain why the app stores a start timestamp and computes elapsed time from the clock instead of incrementing a counter, and document the completed-session duration format.

## Later release-readiness decision — Downloadable Android app

After the personal-use experience is stable, decide how other people will download LiftLab and what that release requires. Compare a packaged PWA with native or hybrid Android packaging, and decide the release channel, account/data expectations, support, privacy, and maintenance scope before committing to an implementation.

Acceptance to start release work: a separate, reviewed release proposal defines the audience, distribution channel, packaging approach, data/privacy model, and ongoing support expectations. This later goal does not expand the current personal-use scope automatically.

## Optional later exploration — Evidence-based training suggestions

This work is optional and does not block the core app.

1. Review suitable scientific publications and define what useful, appropriately limited suggestions should look like.
2. Compare transparent rules with an AI API only after the evidence review. Assess source attribution, accuracy evaluation, privacy, cost, and maintenance before choosing an approach.
3. Do not implement until a separate proposal defines evidence sources, user experience, evaluation, data sent to any service, and whether an API is justified.

Acceptance to enter implementation: the design and risks are documented and explicitly agreed. No AI provider, API, or recommendation behavior is selected in this roadmap.

Learning record: if explored, explain the evidence and architecture behind the chosen approach and its limitations.

## Optional later feature — User-selected weekly challenges

Explore a light gamification layer after the core tracking and progress views are stable. One idea is to invite the user to match or exceed a previous week's activity or a personal lift benchmark, with an opt-in, user-controlled target.

Tasks:

1. Ask the user what kinds of challenges feel motivating and which ones should be avoided.
2. Compare candidate targets such as completing a planned session, maintaining weekly set totals, or improving an exercise-specific result. Define how rest weeks, missed sessions, and sparse history are handled.
3. Agree on an optional design before implementation. Avoid treating a weekly increase as a requirement or automatically encouraging heavier loads.

Acceptance to enter implementation: a separate reviewed proposal defines the target, time window, user controls, language, and safeguards against pressure to increase every week.

Learning record: if implemented, document how the challenge uses local workout data and how it avoids presenting a game score as a measure of health or training quality.

Plan update (2026-10-24): the user requested training volume by muscle for a selected session and week. The app uses its existing weight-times-reps calculation and attributes volume to primary muscle tags, explaining that multi-primary exercises cause overlapping subtotals.

Plan update (2026-10-24): the user clarified that selecting a single session or week is not the desired final view. They want to see per-muscle volume progression across sessions or weeks. Keep the current snapshot selectors as an interim implementation; refine the chart/interaction in the user-led Milestone 6 review when the desired view is clearer. Do not mark the muscle-volume display as final yet.

## Dependencies and risks

- Stabilize logging before changing the storage model. Add profiles before expanding exercise metadata.
- Profile migration and all-profile backups are compatibility-sensitive and must have preservation tests.
- Exercise filters combine text search with muscle and equipment criteria. Exercise details use one shared view across library, plan editing, and active sessions.
- Media is optional and curated; no external content API or cloud service is assumed.
- Browser UI, Android install, and offline behavior require manual verification beyond current automated tests.
- Inspect the pre-existing `app.js` change before touching its wrapper/scope. Preserve unrelated user changes.

Plan update (2026-10-24): added optional user-selected weekly challenges to a later stage at the user's request. A challenge design is not selected, and no gamification behavior is part of the current implementation scope.

Plan update (2026-10-24): clarified Milestone 5 metric definitions before implementation. Weekly consistency reports both session count and distinct training days; weekly muscle set counts use primary muscle tags only and exclude invalid/incomplete sets, so calculation and UI results can be interpreted consistently.

Plan update (2026-10-24): after discussing effort ratings and RIR uncertainty, the user selected exercise-relative load and comparison with previous performance for Milestone 5. Keep the measures separate: the first contextualizes the latest top-set load against the same exercise's prior estimated capacity; the second describes top-set and estimated-1RM change against that exercise's previous session. The user chose aggregate relative change for the current addition, using median percent change per primary muscle and overall. Do not compare kilograms across exercises or label either value as subjective effort. Removing RIR and changing its role in next-load recommendations remains undecided.
