# LiftLab UX review and improvement ideas

Review date: 2026-12-13. Status: UX-01 through UX-15 implemented locally on 2026-12-14; Android review pending. Later items remain proposals.

This document supports the final smartphone UX pass in PLAN.md. It is an ideas backlog, not a replacement for PLAN.md (scope) or PROGRESS.md (verified status). The user has approved the current appearance and the program/suggestion workflows; the recommendations below refine that working baseline.

## Review basis and limits

- Inspected the live local app in Chrome, including a 400 CSS-pixel-wide responsive preview. DevTools constrained the visible height; this was not a physical Android test or a reliable keyboard/one-handed-use test.
- Visually reviewed Home, My Workouts, Weekly Schedule, Programs, workout details, all three workout-builder steps, exercise library, exercise guidance, Progress, Profile, and History.
- Read the current HTML, CSS, and JavaScript for preferences, program editing/application, session suggestions, active logging, rest, completion, validation, navigation, and persistence feedback. Those flows were not all exercised live in this review. In particular, no workout was started or saved for this audit.
- Used the supplied Home/exercise and active-workout reference images to assess hierarchy and visual direction. This is not a pixel-by-pixel acceptance review of every reference.
- Walked through an unsaved workout-builder example and closed it without saving. No training records, schedules, profiles, or application files were deliberately changed.
- No automated tests were run: this is a design review, not an implementation or regression test. Source concerns below are distinguished from observed behavior.

Evidence labels: **Observed** = live screen/interaction; **Source** = current code/markup; **Proposal** = design hypothesis that needs review. Priorities: **P1** = address confusion/readability first; **P2** = polish the core experience; **P3** = optional enhancement. Priorities do not constitute approval.

## Overall direction

Keep the deep navy background, slate cards, blue/purple accents, rounded controls, and four phone navigation destinations. The app already has a recognizable visual identity. The biggest gains will come from larger useful content, fewer competing actions, and clearer transitions between choosing, planning, doing, and reviewing a workout.

Respect the user's decisions: do not restore the Home weekday/streak strip, central bottom-bar Start button, reorder arrows, explanatory subtitles everywhere, estimated calories, or a rest-duration intensity metric. Keep the guided current-set experience, optional exercise overview, whole-tile schedule dragging, duplicate exercise entries, and concise exercise cues. RIR remains a separate decision.

## Highest-value improvements

| ID | Priority | Finding and proposed improvement | Evidence |
|---|---|---|---|
| UX-01 | P1 | Define navigation behavior: new destinations open at the top; returning to a list restores its previous position. Give History and Exercise Library an explicit Back destination and keep their parent bottom tab selected. | Observed History opening partway down after scrolling Home; Source: `nav()` switches visibility without scroll/focus management, and these child pages have no matching active main tab. |
| UX-02 | P1 | Make exercise guidance readable in the dark theme. Use light body text, larger cue text, consistent section spacing, and a dark warning/caution treatment. | Observed dim guide text and a bright white “Watch for” box. |
| UX-03 | P1 | Bring saved workouts and saved programs nearer the top. Reduce repeated headers and move discovery/suggestions into a compact entry or a separate local view. | Observed My Workouts shows several control blocks before its first saved card; Programs places six catalog cards before My programs. |
| UX-04 | P1 | Make action labels describe their result: “Review workout” before final confirmation, “Save workout” when saving, and explicit choices for changing exercise defaults. | Source: “Finish and save” opens a review; changing defaults uses OK/Cancel for two different update modes. |
| UX-05 | P1 | Align what “completed,” “logged,” and “saved” mean. Clearly distinguish proposed values from sets the user actually performed. | Source: completion flags drive guidance, but summary/finalization count valid weight/reps even without completion flags. Prefilled values could be mistaken for performed work. Requires a behavior decision and preservation tests before any fix. |
| UX-06 | P2 | Establish a shared phone type/spacing scale and a consistent button hierarchy. Give essential labels more room instead of shrinking them. | Observed small exercise metadata, chart captions, and secondary actions; CSS includes many 9–11px labels. |

## Screen-by-screen ideas

### 1. Home

**UX-07 · P1 · Observed/Proposal:** On an unscheduled day, the large hero says “Nothing planned for today” and offers Weekly Schedule. Offer a direct **Choose a workout** action here, with scheduling secondary. Someone who wants to train now should not feel they must organize a calendar first. The workout remains undated as a reusable template.

**UX-08 · P2 · Observed/Proposal:** Reduce the empty-day hero height and the header's vertical spacing. In the narrow preview, the artwork takes substantial space while useful content sits lower. Keep the approved artwork, but size the empty and scheduled states deliberately. Keep the greeting/profile icon on a clean baseline; the greeting emoji currently wraps onto its own line in the reviewed layout. Consider “Good evening” when the profile name is the generic “Personal.”

**UX-09 · P2 · Observed/Source:** Make recent workout cards open the corresponding saved session directly. They currently look like tappable cards but are plain articles. Keep their approved concise labels; an optional small date could distinguish repeated names, but reintroducing date text needs user agreement. “View all” can continue to open full History.

Keep the separate This Week summary. Its comparisons should have accessible definitions available on request; avoid bringing back explanatory text beneath every number.

### 2. My Workouts and ready-made workouts

**UX-10 · P1 · Observed/Proposal:** Show saved workout cards earlier. Suggested order: compact title/create action, search and a filter control, saved workouts, then a compact “Explore ready-made workouts” entry. Keep session suggestions reachable through a smaller action. Avoid making the user scroll through an invitation to suggestions every time they want their normal workout.

**UX-11 · P2 · Observed/Proposal:** Hide or de-emphasize empty categories such as “Pull 0,” and show active filters with a clear reset. Keep the useful exercise count. In workout cards, retain tap-to-view and the circular play action; consider moving Schedule into the existing more menu if the row feels crowded. This is a tradeoff between quick scheduling and visual simplicity, not an automatic change.

**UX-12 · P2 · Source/Proposal:** Use one consistent detail presentation for saved and ready-made workouts. Explain “Add to My Workouts” as making an editable copy through a brief confirmation after adding. Separate “start now” from “save a copy” visually. Do not repeat long equipment/experience labels on every list card; show the most useful attributes and leave the rest in details.

### 3. Workout details

**UX-13 · P2 · Observed/Proposal:** Keep the existing Exercises/Overview tabs and prominent Start action. Improve the exercise row hierarchy: name first, sets/reps second, rest time third. Replace repeated generic symbols with consistent movement/equipment icons now, and rights-cleared illustrations later. “Details” should be a generous tap target even if it looks like a small link.

Use **Typical duration** only when derived from recorded sessions, as today. Do not imply that an invented duration is measured. Inspect bottom padding so the fixed Start control cannot obscure the last exercise when the keyboard, browser bars, or large text reduce the viewport.

### 4. Create/edit workout

**UX-14 · P1 · Observed/Source:** Remove the contradictory “EDIT WORKOUT” eyebrow when creating a workout. Use consistent language for “Muscle growth” versus “Hypertrophy,” with the technical term available if needed. Show a compact three-step indicator: Details → Exercises → Review.

**UX-15 · P1 · Observed/Source:** Protect editing effort. Closing the builder currently closes immediately; reopening initializes a new editing state. Propose an explicit “Keep editing / Discard changes” choice when changed, or a recoverable builder draft. Decide the desired recovery behavior before adding storage. Replace the defaults-change browser confirmation with named choices: **Update all exercises** and **Only exercises using defaults**, plus a real Cancel that makes no change.

**UX-16 · P2 · Observed/Proposal:** Use more of the phone width for this substantial workflow, potentially a full-screen editor with a stable header and bottom step actions. The current dialog margins and header leave limited room for exercise results. Enlarge exercise names and filter text; keep the existing selected count, duplicate additions, and successful-add feedback. On Review, simplify the cluster of Details/Duplicate/Remove actions, perhaps with a more menu. Keep drag on the row and do not restore arrows.

### 5. Weekly Schedule

**UX-17 · P2 · Observed/Proposal:** Keep the approved tap-name/view, chevron/change, and drag/move-or-swap interaction. Compact the repeated headings and unrelated Exercise library/Create workout controls so more days are visible. Keep the date range and Today indicator prominent. Make unsaved changes visible near Save this week, and consider displaying the save bar only when changes exist to reclaim room.

**UX-18 · P2 · Source/Proposal:** “Reset to recurring schedule” exposes a concept that is not easy to inspect. Offer a preview of what reset restores and explain whether the shown week is a saved override or inherited. For gestures, add a brief first-use hint and clear drop feedback; do not add a permanent handle. If needed, a Move-to-day action in a menu can provide a non-drag alternative without cluttering each row.

### 6. Programs: browsing, editing, applying

**UX-19 · P1 · Observed/Proposal:** Put **My programs** first and separate it from **Explore programs**. Change the prominent header action according to the selected section: Create program while viewing Programs. Remove duplicate “Training Programs” titles. Show compact program cards with weeks, days/week, goal, and equipment; keep guidance/source notes expandable.

**UX-20 · P2 · Source/Proposal:** For the editor, show one numbered week at a time with an overview and “Copy this week” option. A 12-week list of seven daily selectors is hard to scan. Copying weeks is a proposed new convenience feature and needs separate approval.

**UX-21 · P1 · Source/Proposal:** Improve applying a program with a preview of the exact date range, scheduled workouts, and conflicting days. Use a week picker or normalize the choice visibly to “Week of Monday …”; the current date field accepts any day and then rejects non-Mondays. Distinguish **Add to My Programs** from **Apply to calendar**. Keep the already-working transition to the first applied week. Do not introduce an “active program” status without defining that additional feature.

### 7. Session suggestions

**UX-22 · P2 · Source/Proposal:** Present the existing flow as three clear states: Choose muscles → Review exercises → Start. Give the final button a count, such as “Start 6 exercises.” Keep manual catalog additions and variable exercise count. Use compact reason labels with “Why this suggestion?” for detail instead of repeating long explanations on every row.

Make the applied equipment preferences visible and editable from this flow. If the user changes focus after choosing exercises, make regeneration explicit and protect manual selections. Source review shows generating suggestions replaces the result list; the intended handling of manual additions should be agreed. Clearly identify whether there is recent history available; avoid implying recovery or readiness from past set counts.

### 8. Active workout and rest

**UX-23 · P1 · Source/Proposal:** Keep current exercise and current set dominant. Compress workout date/elapsed/header information, and put notes/date editing behind secondary actions. Aim to fit the exercise name, previous performance, weight/reps inputs, and Complete set above the keyboard. Keep exercise overview available on demand. A compact progress indicator can add orientation without bringing back the full list by default.

**UX-24 · P1 · Source/Proposal:** Make correction straightforward: “Edit last set” or a completed-set list with an obvious edit action. Current guidance focuses on the first incomplete set; inspect whether users can correct a completed entry without awkward navigation. This is a recovery requirement, not permission to change stored history silently.

**UX-25 · P2 · Source/Proposal:** Give rest its own clear visual state: large countdown, explicit next exercise/set, Pause/Resume, and Skip rest. Keep the approved -15/+15 controls. A restrained progress ring could match the references, with text remaining sufficient and animation respecting reduced motion. Make the transition to a different exercise visually obvious. Optional sound/vibration controls would need a separate decision and device testing.

**UX-26 · P1 · Source concern to reproduce:** Check the final-set transition before visual polish. The completion handler can retain a rest timer when every set is complete, while the all-complete layout omits the countdown element and the update function still targets it. This may interrupt the finish flow. It was not reproduced in this audit; test an isolated draft before calling it a confirmed bug. The desired UX is an obvious next step to review the session, with no unexplained final rest state.

Keep RIR optional as a pending design decision; do not remove it as part of an unrelated visual pass. Fix the source's literal “? Add exercise…” label if reproduced on the current screen.

### 9. Completion and History

**UX-27 · P1 · Source/Proposal:** The review screen currently says “WORKOUT COMPLETE” before saving. Use “Review your workout” until persistence succeeds, then show clear saved confirmation. Combine this with UX-05 so counts reflect the agreed meaning of performed sets. Keep duration, exercises, sets, and volume easy to scan; move average weight per set to secondary detail if it offers little actionable meaning across different exercises. Do not introduce calories or rest-intensity scores.

**UX-28 · P2 · Observed/Proposal:** History's expandable rows are a useful foundation. Group them by week/month and add workout/exercise/date filtering as history grows. Ensure the first visit opens at the latest session, and a return preserves where the user was browsing. Date badges plus a second full date repeat information; use that space for useful session detail with larger text. Make repeated same-day sessions distinguishable when actual timestamps exist.

### 10. Progress

**UX-29 · P1 · Observed/Proposal:** Progress contains many useful metrics in one long page. Organize it around questions with local views such as **Overview / Exercises / Muscles**. Show a few meaningful trends first; leave relative load, estimated 1RM details, and definitions in expandable sections. Lifetime totals should not obscure recent changes. The per-muscle workout/week trend already exists: refine it instead of planning it as missing.

**UX-30 · P2 · Observed/Source:** Use readable labels, fewer date ticks, consistent date formats, and tap-to-inspect values. Same-day sessions currently produce repeated date labels; an inspected point should show the workout and time where available. Keep units clear and identify estimated values. Offer the comparison reference and sample count on demand. Show a zero differently from missing history, and avoid celebrating every volume increase as inherently better.

### 11. Profile, preferences, backup, and installation

**UX-31 · P1 · Observed/Source:** Add a visible **Training preferences** entry in Profile for goal, experience, equipment, and split. These settings currently live through the ready-made workout flow, although they affect suggestions more broadly. Keep optional setup short and skippable. Explain unfamiliar split names on demand rather than adding long onboarding text.

**UX-32 · P2 · Observed/Proposal:** Separate profile identity, training preferences, and data management into clear groups. Allow profile renaming as a future convenience if wanted. Give backup actions plain contextual help and show an import preview before replacement: profile count, session count, and backup date where known. Any backup-state indicator must accurately distinguish “export requested” from a file actually saved. Preserve the existing replacement warning.

Consider moving the persistent Install app action into Profile or making it a dismissible introduction. It currently occupies header space across screens in the browser. Provide update availability/status in a predictable place so an old installed version does not feel like a failed change. These are proposed PWA UX improvements, not a request to add accounts or sync.

### 12. Shared visual and interaction language

**UX-33 · P1 · Observed/Source:** Standardize typography and spacing. As a starting proposal, use roughly 16px for input/main body text, 14px for useful secondary labels, and 12px only for tertiary metadata; validate at real phone sizes rather than applying those values blindly. Aim for 48px primary touch targets and adequate space between actions. Increase text contrast, and test enlarged text and daylight readability.

**UX-34 · P2 · Observed/Proposal:** Use one outline icon family, one prominent gradient action per decision area, quieter secondary actions, and restrained selection glow. Replace ambiguous decorative exercise glyphs with consistent icons. Reuse a small set of card radii/paddings rather than many similar treatments. Keep rectangular Home quick actions and circular compact icon actions. Rights-cleared exercise illustrations/GIFs remain an optional later project, not a blocker for good typography and controls.

**UX-35 · P1 · Source/Proposal:** Provide persistent inline errors near the relevant field, focus the field that needs correction, and retain entries. Toasts are useful for small success feedback but easy to miss for save failures or required corrections. Review empty results with a Clear filters action, fresh profiles with a clear starting action, and storage failures with an honest unsaved state. Review focus return after dialogs, Android Back, keyboard-obscured buttons, reduced motion, and non-color status cues on a physical device.

## Suggested review batches

1. **Clarity and readability:** UX-01/02/04/14/33; reproduce UX-05 and UX-26 in disposable data before deciding changes. Success: destinations open predictably, guidance is readable, and save/review actions are unambiguous.
2. **Finding and planning a workout:** UX-07/10/17/19/21/22/31. Success: users can find a saved workout, apply a program, or build today's session without being coached about the difference between them.
3. **Training and correcting mistakes:** UX-15/23/24/25/27/35. Success: one-handed set entry, clear rest transitions, easy corrections, and no uncertainty about saved work.
4. **Visual consistency and understanding progress:** UX-06/08/09/11/12/13/16/18/20/28/29/30/32/34. Success: consistent controls and legible charts, with details available without overwhelming the first view.

The next step is to review these ideas with the user and select the first batch. Do not implement the entire list automatically. Each selected task should have a before/after screen or flow, an acceptance check, and relevant preservation testing if behavior or storage changes. Final acceptance still requires the installed Android experience, including the keyboard and actual touch gestures.

## Visual reference proposal: illustrations and closer screen layouts

Added 2026-12-13 after inspecting all eight PNG files in `interface_inspiration`. The user approved the sculpted grey/violet art direction, separate muscle-group cards, and no-shorts Legs and Full Body figures. The first illustration integration is implemented locally; phone review is pending. The remaining sequence is a proposal for later focused reviews. It extends the earlier usability audit with specific visual targets. The comparisons use the live app review above and current markup; this follow-up did not repeat the browser walkthrough.

### What the references consistently show

The largest missing visual ingredient is a coordinated set of anatomical figures and exercise illustrations. The references use shaded grey/navy figures with purple muscle highlights, recognizable movement thumbnails, larger white headings, compact metadata, and repeated card proportions. Thin blue/purple borders and selective glow reinforce the hierarchy. Applying more glow alone will not close the gap.

| Reference file | Main design to follow |
|---|---|
| `Create Workout_ Dark Neon Gym UI.png` | Full-screen three-step builder; illustrated muscle selection cards; workout-type cards; numbered exercise review rows. |
| `Create Workout_ Exercise Selection.png` | Search and compact filters; movement thumbnails; obvious selected state/count; large configuration controls in a bottom sheet. |
| `Neon Workout Review Interface.png` | Ordered thumbnail rows with set/rep/rest badges; separate exercise configuration; clear workout defaults. |
| `Neon My Workouts Fitness App UI.png` | Search and categories immediately above saved cards; distinctive workout icons; read-only details; illustrated muscle groups in Overview. |
| `Neon Fitness Dashboard and Exercise Detail.png` | Compact Home hero/quick actions; exercise illustration with previous performance and personal record panels. |
| `Neon Fitness Dashboard and Exercise Detail (1).png` | The same Home/exercise composition visually; treat these as one design direction rather than two separate screens. |
| `Neon Push Workout App Screens.png` | Large current exercise; rest countdown ring; on-demand exercise overview; session summary with muscle illustrations. |
| `Neon Active Workout Flow.png` | Current exercise, completion states, rest controls, and a finishing summary using illustrated muscle groups. |

The screenshots do not provide dedicated designs for Programs, Weekly Schedule, Profile, or the full Progress page. Apply the same components there; do not claim an exact reference match for screens without a reference.

### A. Build a small, reusable muscle illustration set

Recommended appearance: a neutral, faceless anatomical figure with softly shaded slate muscles on a transparent background. Highlight the relevant region in purple. Use the same model, lighting, crop, and scale throughout. Front and back views should be used deliberately so the highlighted region can actually be seen.

The first set should match the eight existing broad groups, avoiding a new classification system:

| Label | Proposed illustration |
|---|---|
| Chest | Front upper torso, pectorals highlighted. |
| Back | Back upper torso, back muscles highlighted. |
| Shoulders | Upper torso with visible shoulder caps; use a rear or front three-quarter view if clearer. |
| Biceps | Front upper body, front upper arms highlighted. |
| Triceps | Rear upper body, back upper arms highlighted. |
| Legs | Front/back lower-body views so the icon does not imply only quadriceps. |
| Core | Torso with abdominal and oblique regions highlighted. |
| Full body | Full figure with broad muscle regions highlighted, visibly different from a single-region selection. |

Use a figure plus a written label. A selected card should have a clear border and checkmark as well as color. Purple indicates the target region; selection is a separate state. Do not use highlight brightness to imply fatigue, recovery, training intensity, or performance.

Suggested starting sizes, to be checked on the phone: about 64-88px for the figure in a selection tile, 40-56px for a compact summary image, and a tile large enough to include a readable label and comfortable tap area. Use three columns only where the labels and figures fit; allow two on smaller screens or with enlarged text.

Reuse the set in:

1. Create Workout: replace plain target-muscle checkboxes with illustrated multi-select cards.
2. Workout details > Overview: show the workout's target groups as a row/grid of labeled figures.
3. Session suggestions: use the same cards to choose today's focus.
4. Workout completion: show groups actually represented by logged exercise data.
5. Progress: optionally use small illustrations beside the muscle selector or section title, keeping precise chart labels.

Exercise data includes detailed tags such as Lats, Quads, and Hamstrings. Define an explicit presentation mapping for broad illustrations, deduplicate broad groups in summaries, and retain detailed labels/calculations. A general Legs image must not relabel a hamstring-only chart as all-leg progress. Custom or unmapped tags should keep their text and a neutral fallback.

### B. Create a separate exercise-image collection

Muscle images explain *where*; exercise images help recognize *which movement*. Reusing a chest icon for every chest exercise would not match the reference thumbnails.

Use a consistent illustration style and pale neutral thumbnail background, while varying the athlete's race and sex across exercises. Randomly assign representations to exercise IDs during asset curation, then keep each mapping stable so the same exercise does not change appearance between views or app launches. Do not associate a particular race or sex with a muscle group, equipment type, or training level. Start with 6-10 common movements spanning pushing, pulling, squatting, hinging, and isolation exercises; then expand in reviewed batches until every built-in catalog exercise has a matching thumbnail. Include Black women as well as people of other races and sexes. User-created exercises can retain the existing symbol fallback unless adding user-provided images becomes a separate feature. Map every image to its actual exercise ID and equipment variant.

Use roughly 48-64px thumbnails in lists and an expandable larger illustration in exercise details. During active training, the image should be compact/collapsible so the current set and Complete set action remain easy to reach. Two poses may help explain movement later. GIFs or short video remain a later extension; static images establish the visual language first.

Do not crop the reference screenshots into production assets. For the muscle set, prepare original artwork or a generated prototype, then review anatomy and consistency before use. For movement illustrations, prefer an original or licensed collection with reviewed technique. Generated movement drawings require careful checks of equipment, joints, and posture before being treated as instruction. No asset source has been selected or licensed in this proposal.

Serve approved assets locally for the current personal PWA. Use SVG for ordinary UI icons; transparent optimized raster images are suitable for the shaded anatomical look. Record source, reuse rights, attribution, exercise/group mapping, and review status in an asset manifest. The user chose full built-in exercise coverage with optimized media: use 512 x 512 JPEG at quality 82 for opaque exercise thumbnails (target <=50 KB each) and 256 x 256 transparent PNG for anatomy art (target <=100 KB each). The first measured batch is below those limits; keep the files lazy-loaded, and retain text/symbol fallbacks for missing images. Runtime caching reduces immediate downloads but not repository size. Avoid remote image dependencies for basic offline browsing.

### Proposed implementation order after review

| Stage | Small tasks | Review/acceptance point |
|---|---|---|
| V1. Approve the artwork style | Produce a contact sheet of Chest, Back, and Legs; show each at intended phone size, selected/unselected, beside current dark cards. Agree crop, shading, purple highlight, label size, and asset origin. | The user recognizes the regions and approves a style close to the screenshots. No app integration required for this first review. |
| V2. Finish the reusable muscle set | Complete the eight groups; define view/mapping/fallback rules; prepare consistent files and accessible labeled selection cards. **Implemented locally:** all eight cards are in Create Workout; phone review remains. | No anatomy mix-ups; all figures align visually; selection is understandable without color alone; no new exercise taxonomy or stored-data migration. |
| V3. Bring Create Workout closer to the reference | Use the phone screen more fully, replace the text-only step label with a numbered Details/Exercises/Review indicator, add illustrated muscle cards and three workout-type cards, and establish consistent bottom actions. | Review the three screens side by side with their references at narrow/typical phone widths; existing fields, defaults, duplicates, and save/cancel behavior still work. |
| V4. Add exercise thumbnails and refine review rows | Prepare the initial movement-image batch with varied races and sexes (including a Black woman), randomly assign representation per exercise during curation, and keep each exercise-ID mapping stable. Reuse images in catalog selection, ordered review rows, and workout details. Expand in batches toward every built-in catalog exercise. Show sets/reps/rest in compact badges; move configuration to a clear panel/bottom sheet with large controls. | Every built-in exercise has a reviewed matching thumbnail before V4 is complete; custom exercises retain a usable icon fallback; representation is varied without stereotypes or muscle/equipment associations; mappings remain stable; missing-image fallbacks work; repeat entries keep independent settings; scrolling/dragging remain usable. Rep-range controls preserve both minimum and maximum values. Full coverage respects an agreed optimized asset budget. |
| V5. Refine My Workouts and Overview | Move saved cards near the top; align icon, title, exercise count, play action, and more menu with the library reference. Add illustrated target groups to Overview and a compact summary strip. | A workout can be found, inspected, and started immediately; large names fit; no fake duration; read-only details stay separate from editing. |
| V6. Refine active training and completion | Add a compact current-exercise illustration and clear progress cue, align controls with the reference, style rest with a restrained ring, and add muscle figures to the completion summary. | Preserve the user's guided current-set flow, -15/+15 and Skip rest, draft recovery, and clear save confirmation. Reproduce the audit's set-accounting/final-rest concerns before modifying this area. Actual Android keyboard use is required for acceptance. |
| V7. Harmonize the remaining pages | Reuse approved typography, icons, cards, and muscle imagery in Home summaries, Progress, Programs, Schedule, Profile, and History; compare all referenced pages again. | A consistent app at phone sizes, no horizontal overflow, readable contrast, documented exceptions to references, and user acceptance of the complete first version. |

V1 established the art direction and approved builder layout. V2 is implemented locally and awaits phone review. V2 supports V3, V5, and completion imagery; V4 supplies movement thumbnails for V5/V6. V5 can proceed before the full movement catalog is illustrated using honest fallbacks. Keep each implementation task small even when several are grouped into a review batch.

### Deliberate adaptations of the screenshots

- Keep the user's four-item phone navigation and omit the removed weekday/streak strip.
- Keep rectangular Home quick actions, concise copy, and the approved Home artwork.
- Keep current-set logging as the default; show the reference's all-exercise/set overview only on request.
- Preserve whole-row dragging and duplicate exercise entries. The reference's handles and selected checkmarks must not prevent repeated additions or restore unwanted arrows.
- Use real recorded duration or a clearly defined estimate; omit unavailable values. Do not copy the screenshots' example metrics, estimated calories, or remaining-time claims.
- Treat muscle highlights as anatomical labels, not a training recommendation or recovery heatmap.
- Keep RIR's future role undecided. Per-exercise notes visible in some references would be a separately agreed feature if the current data model does not support them.

The first deliverable is complete: a contact sheet and Create Workout step-1 proposal were reviewed; the user approved the eight-group sculpted anatomy style. The live builder now uses separate cards and locally served assets. Next, verify the cards on the installed phone and check selection/reopening before choosing another redesign task.

Implementation status update (2026-12-14): V4 now maps an optimized, locally hosted thumbnail to every built-in exercise (94 total). V5 received a first pass by showing muscle-group illustrations in workout Overview while keeping the exact muscle label visible. V6 received a first pass with the movement thumbnail on the guided current-exercise card and illustrated muscles on the pre-save review screen; the review wording now makes clear that the session has not yet been saved. All relevant automated checks pass. These screens and full image coverage still need a phone review before these stages are accepted.