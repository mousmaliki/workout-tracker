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

1. Open exercise details from the library, then extend the same detail view to the workout exercise picker before an item is added, preserving search/filter state and selection; also make details available from routine editor and active workout selections.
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

1. Review the app's overall UX with the user on a phone first. Discuss visual hierarchy, layout, navigation, color choices, typography, spacing, button size/shape/placement, touch-friendly controls, interaction feedback, and readability. Collect observations, screenshots, sketches, and ideas, then agree on the order of improvements. Use desktop as a supporting responsive check, not the main design target. For the Progress page, refine the per-muscle volume view so it shows progression across sessions or weeks; the current session/week selectors are point-in-time snapshots and are an interim view.
2. For a selected screen or shared design pattern, explore a small visual proposal or mockup when useful, then agree on one focused change before implementation. Consider accessibility, including readable contrast and usable control sizes.
3. Implement one UI change at a time and review the result at relevant screen sizes before choosing the next change. Check that shared styling changes remain consistent across screens and that workout logging remains easy to use.

Redesign sequence from the user's seven-step plan and reference screens (provided 2026-12-08):

1. Design system and navigation: establish the dark palette, typography, spacing, cards, outlines, gradients, and consistent controls. Add responsive Home, Workouts, Progress, and Profile destinations. Keep the central Start shortcut in desktop navigation; phone users start from Home or a workout card. Use circular compact icon actions, rectangular quick-action cards, and labeled primary actions. Keep Exercise Library and full History accessible.
2. Home dashboard: adapt real routine and progress data for greeting, today's workout, weekly activity, quick actions, and recent sessions. Show honest empty states instead of invented metrics.
3. My Workouts and workout creation: build the workout library and a three-step create/review flow around the existing exercise catalog. Treat saved workouts as reusable templates with no fixed weekday or date. Add editable workout types and defaults for sets, reps, and rest. Give each exercise entry its own identity and settings so the same exercise can appear more than once. Keep weekly scheduling separate: a schedule assigns a template to a date, and that assignment may move between weekdays from one week to another. Before removing the legacy weekday field from stored plans, define and test a backward-compatible migration that transfers existing assignments into a separate schedule and preserves routines, sessions, profiles, and drafts.
4. Active workout: redesign for the user's requested guided, one-item-at-a-time flow. By default show only the current exercise and current set, with the upcoming set and next exercise clearly highlighted; keep the full exercise list available on demand. Provide direct weight/reps entry for the set just performed and an explicit completion action. As soon as the user enters and confirms that set, start the configured rest countdown; during the wait, show the next set or exercise so the user knows what they will enter when rest ends. At countdown end, return to that next entry state and allow logging. The timer can be paused, resumed, reset, or adjusted; expiration notifies but does not complete a set. Preserve current logging and recovery behavior while persisting completion state and timer start/remaining state in drafts. Keep RIR optional/decision pending as separately tracked.
5. Workout summary and history: add a finish confirmation and a summary derived from the actual workout: duration, exercises and valid logged sets, volume, average weight per set, muscle groups, and relevant records. Do not show estimated calories without a reliable measurement. Keep saved history readable and compatible. Present each saved session as a compact overview that can expand to show its exercises, sets, and notes. Do not use the countdown timer as a rest-duration metric: timer expiry does not indicate when the user actually resumes training.
6. Progress and Profile: apply the design to current charts and refine per-muscle volume into progression over time. Keep local profiles, backup, and restore in Profile without adding accounts or cloud sync.
7. Regression and device review: after each stage, run relevant checks and inspect affected flows on the phone first, including the installed Android PWA when relevant. Use desktop as a supporting responsive regression check. Finish with workout logging, reload recovery, backup/restore, and the installed Android PWA.

The new workout-template configuration is the main data-model change in this redesign and requires an explicit migration design plus preservation tests. The reference images are screen-level targets for this staged work; implementing the shared palette and shell does not mean each screen matches them yet. Keep each subtask independently reviewable and preserve the existing PWA and workout logic.

Step 1 and Step 2 are visual acceptance gates. Do not begin Step 3 until the user has reviewed the shared design system/navigation and Home dashboard on a phone and considers them a close first version of the matching reference screens. Use desktop as a supporting responsive check. A dark theme, responsive navigation, or working dashboard alone does not satisfy this gate. Compare the actual hierarchy, image placement, card shapes, color treatment, spacing, controls, and phone composition to the references; record any intentional content differences. Use original, generated, or rights-cleared artwork where the references depend on imagery; never use a screenshot crop as production artwork.

End-of-redesign acceptance: every screen represented in the supplied references has a functional first-pass implementation whose layout and visual treatment are close to the corresponding image at mobile size, with responsive desktop layouts where relevant. The app must use real workout data and actions rather than static mockups. Record any unavoidable differences and have the user review them before calling the redesign complete; future personal adjustments can follow afterward.

Acceptance: the visual and interaction decisions are user-reviewed; each UI change follows an agreed before/after decision, works at relevant screen sizes, and does not disrupt workout logging. Keep a short record of the idea, decision, and outcome in `LEARNING_GUIDE.md`.

Verification: run relevant checks and manually inspect changed screens on the phone; test on the installed Android app when a change affects the installed experience. Use desktop inspection to catch responsive regressions where relevant.

Active-workout acceptance: the default view centers one current exercise and set, visibly identifies what follows, and does not present the full workout list unless the user asks for it. Weight/reps can be entered and the completed set explicitly confirmed. Confirmation immediately starts the configured countdown; after it ends, the next set/exercise is ready for entry. Timer completion never marks a set complete. Pause/resume/reset/adjust work, and leaving/reopening the app preserves the correct active draft and elapsed rest state. User can navigate to another exercise and return without losing entries. Verify phone touch targets, numeric keyboard behavior, reload/background recovery, and edge cases such as final set/exercise and manually skipped exercises.

Plan update (2026-12-13): user specified the active workout should guide the trainee through the next item rather than show the full exercise list by default. Center the current set/exercise, highlight what comes next, make logging and confirmation immediate, then start a rest timer. The full list remains reachable on demand.

Plan update (2026-12-13): clarified rest timing: entering and confirming the completed set starts the waiting countdown right away. When the wait ends, show the next set or exercise ready for entry. The app currently has only the whole-workout elapsed timer; the between-set/rest countdown remains future work.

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
3. Show elapsed time in the workout summary and expanded session-history details. Keep older sessions without timing data readable and omit a duration value rather than guessing. Do not add duration-based progress charts in this task; revisit them only if duration analysis is useful after basic collection has been validated.

Acceptance: elapsed time starts once per active workout, survives reload/backgrounding without resetting, and is saved only alongside a valid completed session. Existing sessions without a duration remain readable and display gracefully.

Verification: add calculation and persistence tests for start, reload, completion, discard, invalid completion, and legacy sessions. Manually verify the timer on the installed Android app, including backgrounding and reopening during a workout.

Learning record: explain why the app stores a start timestamp and computes elapsed time from the clock instead of incrementing a counter, and document the completed-session duration format.

Plan decision (2026-12-13): store completed duration as whole seconds, derived from the saved start and finish timestamps. Show it in the completion summary and expanded History details; do not add duration charts yet. Legacy sessions without valid timing remain readable without a fabricated duration.

## Later release-readiness decision — Downloadable Android app

After the personal-use experience is stable, decide how other people will download LiftLab and what that release requires. Compare a packaged PWA with native or hybrid Android packaging, and decide the release channel, account/data expectations, support, privacy, and maintenance scope before committing to an implementation.

Acceptance to start release work: a separate, reviewed release proposal defines the audience, distribution channel, packaging approach, data/privacy model, and ongoing support expectations. This later goal does not expand the current personal-use scope automatically.

## Later feature — Workout programs and history-aware session suggestions

Explore this after reliable workout logging and the core progress views are established. The app already supports user-created routines/plans; first review whether that workflow meets the goal of saving a workout and selecting it before starting, then improve it only where needed.

Tasks:

1. Define the workout-building and selection experience: let users create and save reusable workouts, edit/reorder their exercise list, and select one to start. Preserve existing plans and their connection to workout history. Workout templates have no inherent date or weekday.
2. Build a user-facing weekly schedule in the Workouts area. Show a selected week and the workouts assigned to each weekday; let the user assign, remove, and move saved workout templates between days. Make each scheduled workout tile directly draggable: dropping onto an occupied day swaps the two assignments, while dropping onto a rest day moves the workout and leaves its old day as rest. Keep the day selectors as an accessible alternative to dragging. A one-week change must create an override for that week and leave recurring defaults and other weeks unchanged. Give Home a clear empty state when today has no assignment instead of silently choosing an unrelated workout. The first planner screen, v2 persistence path, and whole-tile drag-to-swap interaction are implemented; finish the remaining template/editor, active-workout, and backup compatibility work before enabling the coordinated v3 profile migration.
3. Add a user-created multi-week program builder after weekly scheduling is usable. Let the user name a program, choose its duration, and define saved workout templates by week and weekday. Keep program definitions separate from templates and dated calendar assignments. Applying a program materializes date-specific schedule snapshots; editing the reusable program later does not silently change those dates. If any scheduled assignment would change (including a scheduled workout becoming a rest day), show the conflicts and require explicit confirmation before replacing the complete affected weeks. Preserve schedule entries outside the program's date range, workout templates, history, and active drafts. Do not create a persistent active-program state in the first version. Program order and timing are user-defined; do not invent progressive overload prescriptions.
4. Add a curated catalog of premade single-session workout templates, separate from the user's editable templates and from any weekly schedule. Store stable template IDs, title, goals, experience guidance, target muscles, required equipment, exercise IDs with editable set/rep/rest prescriptions, and evidence/source notes. At first use, ask the user for their training goal, experience level, and available equipment; save these as editable per-profile preferences and use them to suggest matching templates. Keep the full catalog browsable, with search/filter by goal and equipment, so setup is not required to find a workout. Explain why each suggestion matches and allow the user to change preferences. Let the user copy a premade template into their own library before editing it. Keep templates compatible with the existing exercise catalog and do not overwrite user data.
5. Later, design optional premade multi-week programs by training experience level and user objective. These programs combine session templates with a separate week-by-week schedule. Review evidence and clearly describe intended audience, schedule, progression, rest/recovery, adaptations, and limitations before adding program content.
6. Support user preferences for training splits, including a bro split (one primary muscle group per session) and other selected split types. Let users choose a split or express which muscles they want to train that day; define how programs distribute the requested training over the week. Present different splits as preference and scheduling options where evidence does not establish one as universally superior.
7. Explore a session recommender that uses the selected muscle focus and the user's on-device workout history (for example, what was trained last week) to suggest suitable exercises and account for recent training. Explain the main reasons for each suggestion, allow edits or rejection, and avoid assuming that more work or heavier loads are always appropriate.
8. Decide whether recommendations should use transparent local rules, reviewed program templates, or a separately proposed external service. Do not send workout history to an AI/API or other external service without a separate design and explicit agreement.

### Backward-compatible profile migration design

The current persisted profile database is version 2. Each profile stores `plans: [{ id, day, name, exerciseIds }]`, plus `sessions` and `activeDraft`. Migrate it to version 3 only after a pure migration and preservation tests are complete:

- Replace `plans` with `workoutTemplates`, preserving each plan's `id` and `name`. Convert each `exerciseIds` item, in its existing order, into an exercise entry with a stable per-template `entryId` and the original `exerciseId`. Do not invent sets, rep targets, rest times, or notes that the old structure did not store.
- Move each old `day` to `schedule.weeklyDefaults` as `{ id, templateId, weekday, source: 'legacy' }`. These recurring defaults preserve the current Home selection and existing weekly routine behavior while making the template itself day-free.
- Add `schedule.weeks`, keyed by the Monday `weekStart`, for concrete per-date assignments. When a user changes one week, materialize that week's current defaults into that week record before editing it; future weeks continue to inherit the defaults. A week record is a complete schedule for that week, allowing a Monday workout to move to Wednesday without changing its template or later weeks.
- Keep workout template IDs unchanged so existing session and active-draft `planId` references continue to point to the same reusable template. Preserve session objects, their dates, names, exercises, sets, notes, and timestamps byte-for-byte through the migration. Preserve active drafts and profile-local workout preferences.
- Add a version-2-to-version-3 migration path for LocalStorage and backup import. Keep version-1 imports supported by first converting them to the established version-2 envelope and then applying the version-3 transformation. Version-3 export/import must round-trip all profiles, templates, schedules, sessions, drafts, exercises, and preferences.
- Keep migrations pure and idempotent: transformation returns a new object without mutating the input. Wire the automatic LocalStorage upgrade only after fixture tests prove the migration preserves data. The UI switch from weekday plans to templates plus schedule is a separate, subsequent implementation task.

This is the proposed design for review; do not change the persisted application format until the proposal and preservation tests are accepted.

Implementation note (2026-12-10): added an isolated, pure v2-to-v3 conversion and v3 shape validator with preservation tests. The app still reads and writes version 2; this helper is not connected to LocalStorage, import, or export. This keeps existing user data and screens on the current format until the remaining v3 application flows are ready and reviewed.

Implementation note (2026-12-10): added pure schedule helpers that resolve a week's inherited defaults and move one template to a free weekday within one Monday-start week. They materialize only that week's complete schedule and leave recurring defaults and other weeks unchanged. A conflicting occupied weekday is rejected instead of silently replacing its workout. These helpers are not yet connected to the screens or persistence.

Implementation note (2026-12-12): added the first Workouts > Weekly Schedule screen using the current v2 profile model. A selected week can be edited and saved as an optional `weeklySchedule` override; reset removes that override and restores the recurring weekdays already stored on legacy plans. Home now uses today's effective assignment and offers a schedule link when the day is unassigned. The extension is validated and preserved by LocalStorage and JSON backup round-trips. The app remains on v2; no full template migration was enabled. Automated tests pass, and a local desktop/responsive browser preview was reviewed; physical Android review remains pending.

Implementation note (2026-12-13): the existing workout editor now lets a template contain the same exercise more than once and keeps the exercise picker open while the user adds entries. Each duplicate is kept as a separate ordered exercise ID; the v2-to-v3 conversion gives each position its own entry ID. The three-step editor and per-entry prescriptions remain future work.

Implementation note (2026-12-13): the legacy workout editor supports moving exercise entries by mouse/pen drag or phone long-press drag. A quick touch scrolls the exercise list; holding a row for 350 ms arms dragging. The user asked to remove the up/down buttons for a simpler editor. Reordering acts on array positions so repeated instances of one exercise stay independently movable. The edit remains an unsaved draft until Save workout; session history is unchanged. Physical Android confirmation of touch scrolling and reordering remains pending.

Implementation note (2026-12-13): adding an exercise to a workout now leaves a visible, screen-reader-announced confirmation in the still-open picker. It names the exercise and reports the number of copies currently in the workout, so repeated additions have clear feedback without navigating away.

Implementation note (2026-12-13): the first workout-builder details are editable and saved: workout type, selected target muscle groups, and notes. These are optional fields on the current v2 workout record, so old plans remain valid and no LocalStorage version switch occurs. The pure v2-to-v3 converter carries the fields forward; tests cover profile validation, storage/JSON backup round-trips, and conversion. Per-exercise sets/reps/rest configuration and the three-step review flow remain future work.

Implementation note (2026-12-13): workout exercises now have separately identified prescription entries, so duplicate copies can have distinct sets, rep ranges, and rest targets. Type defaults follow the approved set/rep table; editable rest defaults are Strength 180 seconds, Hypertrophy 90 seconds, Endurance 60 seconds, and 90 seconds when no type is selected. When the type changes, confirm updates every exercise including customized entries; cancelling updates only entries still inheriting defaults. Starting a workout uses each entry's settings, and the v2-to-v3 converter preserves them. The full three-step creation/review experience and rest timer remain future tasks.

Roadmap refinement (2026-12-12): the user clarified that the whole workout tile should be directly draggable rather than requiring a separate handle. An occupied-day drop swaps the workouts, and a rest-day drop moves the workout and leaves the source day empty. Retain selectors as an accessible fallback. This interaction is implemented with Pointer Events; physical Android touch review remains pending.

Roadmap update (2026-12-10): the user clarified that both a visible weekly planner and user-authored multi-week workout series belong in scope. The planner comes first; a program builder comes later and remains distinct from both reusable single-workout templates and actual dated schedule assignments. No UI or program-builder code was added in this update.

Acceptance to enter implementation: a reviewed proposal defines premade single-session templates, user-owned workout templates, date-specific weekly assignments, program levels and objectives, supported splits, recommendation inputs and explanations, privacy boundaries, evidence/content sources, and how users control or dismiss suggestions. The proposal distinguishes these content types. Existing workout records and user-created plans remain intact. First-use preferences are optional, local to the selected profile, editable later, and do not block browsing or search. The catalog can be searched by goal independently of personalized suggestions. Starter content should reflect current evidence for healthy adults while making clear that a generic template is not individualized medical or coaching advice. Initial evidence sources include the ACSM 2026 resistance-training position stand and the 2024 split-versus-full-body meta-analysis; popular commercial routines may inform format recognition but must not be copied wholesale.

Verification: test saved workout creation, editing, selection, and preservation of linked history. Verify preference setup, skip/edit behavior, per-profile persistence, equipment/goal matching, and the ability to browse/search without onboarding. For programs and recommendations, use hand-checkable sample histories to verify schedule and recency rules, empty/sparse-history behavior, requested muscle focus, and user overrides; manually review the phone flow and all program guidance before release.

Learning record: explain how premade templates relate to user-owned workouts and completed sessions, how a multi-week program differs from a single workout, the evidence and licensing choices for the catalog, and how any history-aware suggestion logic is designed and validated.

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

## Final smartphone UX pass

Added at the user's request after phone approval of workout exercise targets. Schedule this as the final core redesign stage, after the screen redesigns and regression/device review; optional research and future features do not block it. The goal is a modern, intuitive smartphone experience consistent with the supplied reference images.

Tasks, reviewed one at a time with the user:

1. Walk through the complete installed Android journeys: create/edit a workout, select or schedule it, start/resume, log sets, finish, inspect progress, and back up data. Record confusing steps and unnecessary taps before selecting fixes.
2. Refine navigation, back/cancel behavior, primary-action placement, and one-handed reach. Make gestures discoverable and provide accessible alternatives where needed.
3. Harmonize typography, spacing, colors, icons, cards, buttons, and feedback with the approved visual references. Keep copy brief and meaningful.
4. Review touch targets (aim for at least 48 CSS pixels for primary controls), numeric keyboard behavior, keyboard-obscured fields, safe areas, scrolling, readable contrast, text resizing, focus, and reduced-motion preferences.
5. Review empty/error/saving states and recovery after backgrounding or reload. Give every important action clear feedback; preserve unsaved work where the agreed flow requires it.
6. Fix the agreed issues in small tasks and repeat the affected phone journeys. Record the user's final acceptance and any explicitly deferred issues.

Acceptance: the user can complete the core journeys on their phone without coaching, controls are reachable and readable without horizontal page scrolling, keyboard and bottom navigation do not hide required actions, and repeated actions give clear feedback. The user approves visual consistency and remaining tradeoffs. Do not mark this pass complete from desktop screenshots alone.

Verification: inspect narrow and typical phone widths and the installed Android PWA; test actual touch and keyboard interactions. Run relevant automated checks for changed behavior, including persistence/recovery and backup preservation when affected. Record device/browser context, observed issues, fixes, and user acceptance in PROGRESS.md.

Dependencies: the core redesigned screens and their data flows must be available first. Preserve the user's data and approved functionality throughout; this is an iterative usability and visual refinement pass.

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

Plan update (2026-10-24): the user requested a later feature covering reusable user-created workouts, premade multi-week programs by experience level and objective, selectable training splits (including bro split), and session suggestions based on chosen muscle focus and recent training history. The app already has routine/plan creation, so first review that workflow before duplicating it. Keep program content evidence-reviewed and any AI or external data sharing behind a separate design decision.

Plan update (2026-10-24): the user clarified that Milestone 6 should cover broad visual and UX design, including button sizing and behavior, colors, and overall usability. Begin with a collaborative review, then choose focused changes one at a time.

Plan update (2026-12-13): the user reiterated that the end goal is a mobile app and desktop should receive less design attention. Phone use and the installed Android PWA are now the primary UX acceptance target; desktop checks are supporting responsive regression checks. No architecture change is required for this priority because LiftLab is already a local-first PWA.

Plan update (2026-12-08): the user provided visual references and approved a first interface step: dark navy/slate styling with electric blue and purple accents, green completion states, responsive Home/Workouts/Start/Progress/Profile navigation, and preservation of current app behavior. Exercise Library remains reachable within Workouts and full History from Home. Implement these foundations before the dashboard and workout-flow redesigns.

Plan update (2026-12-08): the user clarified that a workout is a reusable template and must not own a weekday or date. A separate weekly schedule can assign that template to a date and vary the weekday from one week to another. The current stored plan `day` is legacy schedule information; preserve it until a tested migration transfers its meaning into a separate schedule without changing sessions, drafts, or backups. The workout details screen no longer presents the legacy day as a feature of the workout.

Plan update (2026-12-08): the Home dashboard follows the user's brief: greeting, weekly activity, today's routine, My Workouts/Create Workout quick actions, this-week session/volume comparison and day chart, and recent sessions. Display values from the active profile only. Show a typical workout duration only after at least two matching saved sessions have valid start/finish timestamps; otherwise omit it instead of inventing an estimate.

Plan update (2026-12-13): removed rest duration from the workout-summary scope at the user's request. The countdown ending cannot tell us when someone resumes exercise, so presenting elapsed countdown time as actual rest would be inaccurate. The countdown remains a between-set prompt; no rest-duration metric is collected or shown.

Plan update (2026-12-13): the per-muscle progression view uses a muscle selector and a workout/week interval selector. Showing one muscle at a time keeps the phone chart legible; the chart spans the latest eight periods and includes zero-volume periods so gaps remain visible.

Plan update (2026-12-13): implemented the first reviewed content tranche for later multi-week programs and local workout suggestions. The first catalog includes six general templates and treats splits as preferences; it is not a claim that bro split, PPL, or full-body is universally optimal. Suggestions use transparent, on-device history and user-selected muscle focus. No AI/API integration or workout-data sharing is included. Optional evidence-based personalization remains a separate future design decision.

Plan refinement (2026-12-13): session suggestions must allow users to vary the exercise count. Before starting, users can select/deselect recommendations and add other exercises from the existing filtered catalog picker. Recommendations are optional starting suggestions, not a fixed prescription.

Plan refinement (2026-12-13): approved a three-action Weekly Schedule tile: tap its workout name to inspect details, use a compact adjacent selector to change the assignment, and drag the tile to move or swap. Preserve the user's place in Weekly Schedule when returning from details. This extends the existing planner interaction without changing schedule data semantics.

Plan refinement (2026-12-13): the user removed the Home weekly streak as not useful and requested that the central Start shortcut be removed from the phone bottom navigation. Remove the weekday activity strip from Home along with the streak; keep contextual workout-start actions and the desktop sidebar Start shortcut. This narrows the navigation and Home presentation without changing workout behavior.

## Proposed visual-reference refinement (2026-12-13)

The user requested a closer match to all images in interface_inspiration, specifically including small body-part illustrations. The sculpted grey figures with violet highlights and the no-shorts Legs and Full Body artwork were approved. The eight local illustrations are now integrated as selectable cards in Create Workout. Phone review is the next acceptance check; GIFs and a complete movement-media catalog remain later work.

Proposed sequence: V1 approve Chest/Back/Legs artwork samples and a Create Workout step-1 mockup; V2 complete the eight existing muscle-group illustrations and presentation mappings; V3 refine the three-step builder; V4 add a reviewed starter set of movement thumbnails, then expand coverage to every built-in exercise while refining exercise configuration; V5 refine My Workouts/details/Overview; V6 refine guided training, rest presentation, and illustrated completion; V7 harmonize the remaining screens and compare the referenced screens on Android. Detailed reference mapping, tasks, dependencies, asset requirements, and acceptance points are in UX_REVIEW.md under "Visual reference proposal: illustrations and closer screen layouts."

Keep anatomy-group imagery separate from movement demonstrations. Use original or rights-cleared assets, verify highlighted regions and exercise variants, retain text/fallbacks, and preserve current exercise IDs and detailed muscle metrics. Muscle highlighting does not imply recovery or intensity. Do not restore the removed Home strip/Start tab or override the user's guided active-workout preference merely to copy a screenshot. Acceptance requires visual review against the applicable reference, usable phone controls, offline image fallback, and preservation checks for any changed workout behavior.

Plan refinement (2026-12-13): the user wants exercise illustrations to show a mix of races and sexes across the app. Randomly assign representation per exercise during asset curation, then keep each image mapping stable by exercise ID. Do not randomize on each render or imply a connection between a person's identity and a muscle group, equipment type, or training level. The four-panel design proposal now demonstrates this variety.

Plan refinement (2026-12-13): the user wants the long-term exercise-image goal to cover every built-in catalog exercise, not only the initial 6-10 examples. Build and review the media in batches, with size/offline budget and stable exercise-ID mapping; user-created custom exercises keep the existing icon fallback unless a later feature lets users add images. Ensure the mix includes a Black female athlete and other races and sexes.

Plan refinement (2026-12-14): the user chose full built-in exercise-image coverage using optimized local assets. Use 512 x 512 JPEG at quality 82 for opaque movement thumbnails, targeting no more than 50 KB each, and 256 x 256 transparent PNG for muscle illustrations, targeting no more than 100 KB each. Keep lazy loading and runtime caching, but judge total repository/deployment size separately from first-install download. Continue reviewing each movement mapping and representation in batches.

### UX review implementation batch (2026-12-14)

The user approved implementing UX_REVIEW.md items UX-01 through UX-05 as one batch, without feedback between items. This batch includes scroll-aware navigation and explicit Back destinations; more readable exercise guidance; prioritizing saved workouts/programs over discovery; action labels and explicit workout-default update choices; and distinguishing suggested set values from completed performance. Apply the dark visual system to picker, guide, confirmation, and feedback surfaces. This batch is implemented locally; phone review remains before acceptance.
Active workout transition refinement (2026-12-14): when the final set of an exercise is completed and another exercise remains, show a dedicated handoff card with the completed exercise, next exercise, target muscles, and equipment. Do not start the between-exercise rest timer while the user is moving to or deciding about a station. The user explicitly starts the next exercise; that action starts the next exercise's configured rest countdown. When it ends or is skipped, the set logger appears. Completing the final exercise goes directly to review with no orphaned timer. Persist the transition alongside the active draft so reload recovery retains the handoff. Acceptance requires unit coverage of next-entry selection and timer source, phone review of station clarity and timer controls, reload during transition/rest, and checking final-set/final-exercise behavior.

### Final UX review P1 workout usability scope (2026-12-14)

Implement the agreed actions 08–17 in [FINAL_UX_REVIEW.md](FINAL_UX_REVIEW.md): completed-set inspection/edit/undo; correct next-exercise and rest state through interruption; carry actual results into untouched sets; optional RIR with no seeded estimates and explicit per-exercise load conventions; readable phone controls and an editable set overview; one-tap draft resume and browser/Android Back behavior; session-only defer/skip/replace/add/start-empty controls; explicit complete/partial review and safe correction of saved history; and a clear station handoff with rest timing beginning when the next exercise is explicitly started. This batch does not introduce cloud data, AI, or template edits from the active session. Automated checks cover pure data and timer behavior. Physical Android review remains required before marking the phone acceptance criteria complete.
UX review batch UX-06 through UX-10 (2026-12-14): apply a shared phone type/spacing/touch-target scale; provide direct Home workout selection when no workout is scheduled and reduce the empty-state hero; make recent workout cards open their matching expanded history entry; prioritize saved workouts before discovery, with ready-made workouts behind a compact disclosure and session suggestions as a compact action. Keep user-approved Home content and existing workout/history data. Acceptance requires phone review of the empty and scheduled Home states, navigation from Recent Workouts into the matching session, mobile control sizing, and expansion/filtering of the ready-made catalog.
Session suggestion refinements (2026-12-14): use the same eight illustrated muscle-group choices as Create Workout. Let users choose Strength, Hypertrophy, Endurance, or each exercise's own rep range before suggestions are added. Derive set, rep, and rest starting values from the existing `workoutExerciseDefaults` helper; changing the selected type updates already listed suggestions without clearing their checked state. Store the chosen type on the active draft and apply the same defaults to exercises added manually. Tighten the Home topbar-to-greeting gap. Acceptance: each type yields the existing tested defaults; changing type updates both suggested and manually added entries; focus tiles match the builder art; and the Home greeting starts closer to the topbar on phone.

UX review implementation batch UX-11 through UX-15 (2026-12-14): hide empty workout categories, add a reset for active search/category filters, clarify that ready-made workouts are editable copies, simplify ready-made cards, align ready-made and saved workout exercise details, enlarge exercise Details targets, distinguish create/edit builder labels, and protect changed builder content with an explicit keep/discard dialog. Keep the three-step builder and existing workout data model. Scope excludes new builder-draft storage; edits are protected until explicitly discarded or saved. Acceptance requires phone checks for filtering/reset, both workout detail types, create/edit wording, and closing a changed builder by each choice; full regression checks must continue to pass.
Plan refinement (2026-12-14): in the workout builder, selected target muscle groups filter the exercise picker by default (union across selected groups). Match the exercise's broad catalog group or primary muscle tags; selecting Full body permits the full catalog. A manual muscle choice in the picker overrides the target-based default, and returning the picker filter to its default restores the target-based results. With no target groups selected, show all exercises. Equipment and text search continue to narrow results.

## Gym-use follow-up: session flexibility and weight units

Implement these as workout-session features after the current P0-P2 review. Keep temporary order and replacement edits on the active session draft; never change the saved workout template unless the user explicitly edits it.

1. On Workout Details, let the user slide the full exercise tiles into a temporary session order before starting. Do not add an order button to Home. Preserve repeated entries by their entry IDs and pass the displayed order into the active draft.
2. During a workout, show the session exercise list below the current exercise. Tapping a different unfinished entry swaps it with the current position: the selected exercise becomes current and the former current exercise takes its place in the list. Preserve each entry's logged sets and update transition/rest references safely; no separate Choose another exercise button.
3. Filter exercise replacement choices to exercises sharing a primary target muscle with the selected movement or matching the workout's derived Push, Pull, or Legs category when available. Preserve the replaced movement's completed work and template settings; replacement affects only this session.
4. Add a compact kg/lb control to each active exercise. Store the selected unit with the session exercise entry, convert displayed entered values when the user changes units, retain kg as the default for existing records, and normalize weights to kg in volume and strength calculations. Display the recorded unit in session history and summaries.

Acceptance: the daily template and saved workout remain unchanged after temporary reorder/replacement; the detail-page drag order is session-only; tapping a pending entry swaps positions without changing the template, losing logged sets, or corrupting transition/rest references; replacement results exclude unrelated movements while including same-muscle or eligible split movements; kg/lb conversions preserve equivalent load and existing kg-only backups continue to import unchanged; cross-unit history and aggregates remain comparable.

Verification: add tests for repeated-entry reorder, focus/defer/return transitions, replacement compatibility, kg/lb conversion, legacy records, metric normalization, backup round-trips, and template preservation. Run the app checks and review the active workout at phone and desktop widths. Record a physical Android gym-flow review before marking the work accepted.
