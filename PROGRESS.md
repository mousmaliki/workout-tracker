# LiftLab progress

## Current status

Milestones 1–4 are complete: workout logging is validated, profiles are local and separated, the curated catalog and filters are implemented, and coaching details are manually verified on the user's phone. Milestone 5 calculations and Progress-screen panels are implemented; final phone review is pending.

## Completed and verified

- The starter catalog contains 91 built-in strength exercises. Existing exercise IDs are preserved; catalog updates add new entries without replacing user exercise edits, plans, history, or active workout drafts.
- Exercise library filters support text, muscle, and equipment together. The user confirmed combined Chest + Machine filtering.
- The Add exercise picker supports the same combined filters. The user reported that the filters work after the missing change handlers were connected.
- Exercise Details show muscles, equipment, a starter rep range, setup, movement, and a watch-for cue. Details open from the exercise library, planned workout list, routine editor, and active workout. The user said the cue wording is good and confirmed the entry points work.
- Coaching cues cover all built-in exercises by movement family. Custom exercises receive a general fallback. Exercise text was informed by the English instructions in the MIT-licensed source dataset; LiftLab does not include the full dataset or media.
- `npm.cmd test` passed 21 tests. JavaScript syntax checks passed for `app.js`, `exercise-guides.js`, and `sw.js`. `git diff --check` passed before staging.
- User manually confirmed workout completion/history, recovery of an unfinished workout after reopening, empty-session validation, profile creation/switching, export/import, reload persistence, catalog visibility, library filtering, picker filtering, and Details access.
- On 2026-10-24, the user confirmed the Milestone 4 phone checks were all good, covering the exercise details experience on the phone, keyboard operation, and offline written guidance.
- Added `weeklyTrainingMetrics()` in `core.js`. It groups saved sessions into Monday–Sunday weeks, returns both session count and distinct training-day count, and credits each valid set to each unique primary muscle tag. It excludes secondary muscles, malformed dates, unknown exercises, and incomplete/invalid sets.
- `npm.cmd test` passed 24 tests, including hand-checkable coverage for multiple sessions on the same and different days, primary muscles shared by an exercise, invalid sets, and malformed dates. `git diff --check` passed after the documentation and code updates.
- Added a recent eight-week consistency panel with zero-session weeks and a week selector for primary-muscle set totals. Labels distinguish saved sessions from training days and explain that a set may count toward more than one primary muscle.
- Added a per-muscle training-volume view with independent session and week selectors. It uses `weight × reps`, excludes invalid/incomplete sets, credits each exercise to its unique primary muscles, and labels overlapping subtotals.
- The user clarified that these selectors show point-in-time snapshots, while the desired view is progression per muscle across sessions or weeks. The current panel is interim; refine its visual design during Milestone 6. The user asked to defer that refinement for now.
- Updated the hand-checkable weekly metrics test to verify that session-level and week-level muscle volume agree and accumulate across sessions. `npm.cmd test` passes all 28 tests; app/core syntax checks, `git diff --check`, and local server checks passed on 2026-10-24.
- The Progress-screen update passed `npm.cmd test` (24 tests), `node --check app.js`, `node --check core.js`, and `git diff --check` on 2026-10-24. The screen has not yet been manually reviewed on phone or compared against a populated backup on the deployed site.
- Added the selected same-exercise metrics beneath the Strength progression chart. For the latest session, the panel shows its heaviest set, previous session's heaviest set, the latest load as a percentage of the previous session's estimated 1RM, and the change in estimated 1RM. It shows a clear explanation when there is no prior valid session. RIR remains unchanged; the user has deferred deciding whether to remove it and how the next-load recommendation should change.
- `npm.cmd test` passed 26 tests, including same-exercise comparisons, unrelated exercises between sessions, invalid sets, relative-load arithmetic, and missing prior-session handling. `node --check app.js`, `node --check core.js`, and `git diff --check` passed on 2026-10-24.
- Added an overall and per-primary-muscle summary of median percentage change in exercise-specific estimated 1RM. Each exercise contributes once to the overall median, and a lift contributes to each of its primary muscle groups. Only exercises with a latest valid session in the recent eight-week window and a prior usable session are included.
- `npm.cmd test` now passes 28 tests, including aggregate median calculations, multi-muscle attribution, distinct overall exercise counts, and empty/no-reference behavior. The aggregate panel has not yet received manual phone review.
- The user asked to keep a possible week-to-week challenge as optional later work; it is documented in `PLAN.md` and has not been implemented.
- On 2026-10-24, the user confirmed the recently deployed GitHub Pages app shows the latest app additions. Sessions previously tested on the computer do not appear there because data is stored separately on each device/browser; this is expected, and export/import is the current transfer method.

## Known issues and limits

- Browser UI and offline/install behavior are not automated. The user manually verified exercise details at phone size, keyboard operation, and offline written guidance on 2026-10-24; broader install/update behavior remains a manual check.
- Coaching cues are general movement-family guidance, not individually authored or reviewed by a coach or clinician. No GIFs or images are included.
- New custom exercises only receive a broad default muscle tag and no equipment tag; users cannot yet edit these tags through the custom exercise form.
- Progress metrics now include estimated 1RM, overall weekly volume, weekly consistency, sets and volume by primary muscle, and aggregate exercise performance change. Manual review of these new panels is pending. The per-muscle volume panel is a temporary snapshot design; the user wants a trend over sessions or weeks.
- Evidence-based training suggestions and any AI service remain optional future research; no external service is selected.

## Decisions

- Near-term: personal, local-first phone use. The long-term goal remains a downloadable Android app.
- Keep data on-device and support separate local profiles; no accounts or cloud sync.
- Workout data is stored locally by the browser/app on each device; publishing the app to GitHub Pages does not upload or synchronize session history. Use Export data / Import to transfer a backup between devices.
- Keep exercise media out until reuse rights are clear. Written guidance remains available offline.
- `PLAN.md` is the scope source of truth; this file records execution status. `LEARNING_GUIDE.md` explains the app concepts and decisions.
- The reviewed workout reliability, profile, planning, catalog, filter, and coaching-guidance changes are committed as one group because shared application files span those milestones.

## Next recommended action

When resuming Progress UI work, begin the Milestone 6 review with the user's request for per-muscle volume progression across sessions or weeks. Decide the chart and interaction before changing the interim snapshot panel. Manual validation of the current metrics remains unrecorded; do not mark Milestone 5 complete until the applicable display is agreed and reviewed.

## Repository note

`LIFTLAB_HANDOFF.md` was untracked before this commit work and is intentionally left untouched.

- Roadmap update (2026-10-24): added a later core feature for a full-session elapsed timer, including persistence across reload/backgrounding and duration on valid completed sessions. No timer code has been implemented.

- Roadmap update (2026-10-23): explicitly scheduled curated exercise images/GIFs as an optional later step, with licensing, attribution, alt text, written fallback, and offline/cache decisions. Expanded Milestone 6 into a user-led graphical-interface review and iterative design task, with optional mockups and phone/desktop validation. No application code changed in this update.
