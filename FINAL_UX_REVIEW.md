# LiftLab — Final UX and product design review

**14 December 2026 · Pre-release review for personal Android gym testing**

**Luna — [Start with the prioritized action list](#prioritized-action-list-for-luna).** The first implementation task is 01, protecting the workout when a save fails.

This document records design recommendations for a future implementation session. The review itself changes no application behavior. [PLAN.md](PLAN.md) defines agreed scope and [PROGRESS.md](PROGRESS.md) tracks verified work. Keep the earlier [UX review](UX_REVIEW.md) for context. The UX-F numbers below identify this final pass independently.

**Review basis.** I inspected the running local application in Chrome, including a narrow layout approximately 410 CSS pixels wide, the existing UX backlog, the implementation and all eight files in [interface_inspiration](interface_inspiration/). The two Dashboard and Exercise Detail files are identical. Browser zoom constrained the available height. The preview cannot establish how much fits on a full-height phone or above an Android keyboard. I traced active logging, rest, completion and recovery in the source to avoid changing training records. Storage failure, locked-screen behavior, offline recovery and physical touch interactions still need device verification.

**Overall assessment.** LiftLab has a good functional baseline. Keep the architecture and visual identity. Temporarily freeze major feature expansion and concentrate on how quickly and confidently someone can use the existing functions during a workout.

**Jump to** [Assessment](#1-executive-assessment) · [Workout builder](#7-workout-creation) · [Active workout](#12-active-workout) · [Data integrity](#19-data-integrity-and-reliability) · [Implementation batches](#22-proposed-final-implementation-roadmap) · [Gym testing](#23-final-gym-testing-protocol)

## Prioritized action list for Luna

**Goal — a dependable first gym trial on the installed Android app.** Use the numbered order below for implementation. The six batches in section 22 group related design work. This list deliberately brings correction, recovery and device checks ahead of cosmetic changes because losing a session or logging an unperformed set would undermine the trial.

Read [AGENTS.md](AGENTS.md), [PLAN.md](PLAN.md) and [PROGRESS.md](PROGRESS.md) first. Check the working tree and current behavior before each task. The UX-F references point to the detailed proposals below. Use PROGRESS.md to find the first outstanding task on later visits. Verify source-level concerns in disposable data before treating them as reproduced failures.

### First assignment — 01. Make the final save trustworthy

**UX-F64 · Start here.** Inspect persist and saveFinishedSession in [app.js](app.js), saveProfileDatabase and finalizeSessionDraft in [core.js](core.js), and the preservation tests in [test/store.test.js](test/store.test.js). The current caller clears the active draft and announces success even though the write can fail.

1. Reproduce a rejected write using isolated storage and a reviewed draft with at least one completed set. Record the before-state of history, active draft and other profiles.
2. Prepare the proposed history entry and cleared draft together. Only switch the live app to that state after the write succeeds.
3. On failure, keep the review and entered values available. Show a persistent error with Retry. Preserve an export path for unsaved work. Do not navigate to History or show a success message.
4. Retry after restoring writes. Check rapid repeated taps, then reload. Expect exactly one saved session, identical values, no remaining draft and no changes to unrelated profiles.
5. Run the relevant regression checks and record the observed outcomes in PROGRESS.md. Include what survived in memory versus what was actually recoverable after reload. A failed storage write cannot guarantee recovery of unsaved edits after closing the app.

### P0 — Protect training records before relying on LiftLab

| Order | Action | Review | Evidence required |
|---|---|---|---|
| 01 | Handle final-save failures as described above. | UX-F64 | Rejected write retains the review. Retry and reload produce exactly one record. |
| 02 | Distinguish a fresh install from unreadable or incompatible data. Guard startup writes, including catalog synchronization. | UX-F67 | Missing storage starts normally. Malformed, unsupported and temporarily inaccessible data remain untouched. Valid legacy data still loads. |
| 03 | Apply the same completion flags and prescription settings to saved, suggested, direct ready-made and manually added exercises. | UX-F65 | For every path, untouched and partially entered sets contribute nothing. Completing one set adds exactly one. Rest matches the template. Legacy drafts still work. |
| 04 | Align validation at entry, completion, review and final save. | UX-F66, UX-F05 | Invalid values keep focus and an inline explanation. Valid zero load and decimal weights survive. No accepted set disappears from the summary. |
| 05 | Check draft autosave and remaining success messages after failed writes. | UX-F64, [earlier UX-35](UX_REVIEW.md) | Failed edits visibly remain unsaved. A later successful write restores the latest draft after reload. Template and schedule saves cannot announce false success. |
| 06 | Verify backup and restore in a separate test profile database. Preview replacement scope and explain separate storage origins. | UX-F69 | Round-trip multiple profiles, templates, schedules, history and an active draft. Invalid files and cancelled imports leave the database unchanged. |
| 07 | Verify offline launch, logging and recovery using an installed HTTPS build. | UX-F68, UX-F71 | After initial installation, cold-launch offline, inspect an unseen exercise, log, close, resume, save and reopen History. Missing art has a fallback. |

**Execution status (2026-12-14).** Actions 01–06 are implemented and covered by automated checks. Action 07's app-shell and full image pre-cache are implemented and simulated offline in tests. The user has checked the installed app on the phone and reports that it looks good. This does not confirm the full cold-start-offline, log, close, resume, save and History sequence, which remains unverified.

### P1 — Make a complete workout practical on a phone

| Order | Action | Review | Evidence required |
|---|---|---|---|
| 08 | Add completed-set inspection, Edit and Undo before restyling the logger. | UX-F39, UX-F40, UX-F47 | Correct the last and an earlier set, including a duplicate exercise. Totals update once, rest stays correct and the template stays intact. |
| 09 | Fix next-exercise selection and rest timing across interruptions. | UX-F48, UX-F49, UX-F51 | Train out of order. Pause, adjust, reset, skip, lock and reopen. No stale label, duplicate countdown or final rest. Earlier unfinished exercises remain reachable. |
| 10 | Carry actual results forward and distinguish untouched suggestions from deliberate overrides. | UX-F42 | Change a suggested 24 kg to 22 kg. The next untouched set shows 22 kg. A manually customized future set retains its own value. |
| 11 | Resolve optional RIR and equipment weight conventions before using them in recommendations or trend comparisons. | UX-F43, UX-F44, UX-F62 | Record the chosen rules. Missing RIR stays unknown. Labels explain per-hand, total and assisted loads. Preserve historical meaning and backup compatibility. |
| 12 | Establish readable type, touch areas and bottom action spacing. Fix the observed Start overlap and stray question-mark icon. | UX-F01–F05, UX-F16 | Check narrow widths, enlarged text and the last scrollable row. No essential action or number is obscured. |
| 13 | Build the one-exercise logging layout with an editable set table, numeric controls and compact session overview. | UX-F36–F41, UX-F50, UX-F73 | With the keyboard open, identify the exercise, change weight and reps, and complete a set one-handed. Check decimal entry and direct edits. |
| 14 | Provide a one-tap return to the active session and predictable Android Back navigation. | UX-F08, UX-F72 | From Progress return to the exact set or timer. Back dismisses the topmost UI first and protects unfinished edits. |
| 15 | Support Do later, Skip, Replace, extra sets and starting empty. | UX-F45, UX-F74, UX-F80, UX-F86 | Simulate a busy gym, revisit a deferred exercise and add a set after the planned last set. Session-only changes leave templates untouched. |
| 16 | Make completion and partial saves explicit. Show success only after task 01 succeeds. | UX-F51–F53, UX-F56 | Compare the review with reloaded History for complete and partial sessions. Back preserves work. A saved mistake can be corrected safely. |
| 17 | Make rest and station changes legible at a glance. | UX-F46–F48, UX-F82, UX-F83 | Keep ±15 s, pause, reset and skip. Confirm next movement and equipment. Verify optional alerts on-device before promising background behavior. |

**P1 execution status (2026-12-14).** Actions 08–17 are implemented locally. Automated checks cover duplicate-entry correction, undo/timer ownership, carry-forward behavior, skip/defer transition selection, history edit transaction safety, load convention separation, optional RIR behavior, and starting between-exercise rest on explicit entry. The app has not yet been refreshed and reviewed on Android after these P1 changes; do not count the physical-device criteria in the table as verified until that review is done.

### P2 — Finish the most useful visual and navigation improvements

| Order | Action | Review | Evidence required |
|---|---|---|---|
| 18 | Streamline Home, My Workouts and details. Fix misleading partial-week comparisons. | UX-F06–F07, UX-F09–F15, UX-F17 | Check long names, an unscheduled day, Monday with no training, repeat sessions and deliberate scheduling for a future date. |
| 19 | Give the builder a full screen and simplify exercise selection. | UX-F18–F22, UX-F25 | Select Chest and Triceps, filter by equipment, switch to All muscles, restore targets and add the same exercise twice without losing context. |
| 20 | Simplify review and configure each entry in a sheet. | UX-F23, UX-F24, UX-F78 | Reorder duplicates, edit one prescription, reset defaults and reopen the saved template. Verify independent values and any new notes survive backup. |
| 21 | Improve exercise discovery, guides and performance lookup. | UX-F26, UX-F27, UX-F76, UX-F77 | Find movements by aliases, inspect technique before adding and verify recent and favorite lists respect profile boundaries. |
| 22 | Clarify schedule edits, program previews and conflicts. | UX-F28–F33 | Move, swap and undo on a phone. Preview a program starting next week, verify affected dates and confirm History counts only performed work. |
| 23 | Refine editable session suggestions. | UX-F34, UX-F35, UX-F84 | Represent both selected muscles when possible, respect equipment and let users adjust the list or save a copy. |
| 24 | Fix calendar gaps, ambiguous dates and inconsistent metric definitions before chart polish. | UX-F57–F61 | Check two same-day sessions, missing weeks, Swiss date boundaries, heaviest versus highest estimated set, and comparison sample sizes. |
| 25 | Connect History, Progress, repeat sessions and personal records. | UX-F54–F56, UX-F75, UX-F85 | Locate the correct session, repeat it independently, correct a value and verify charts and record markers recalculate. |
| 26 | Make preferences discoverable and first use skippable. | UX-F62, UX-F63 | A new profile can skip setup, identify starter templates and later change preferences independently. |

### Release checkpoint — before the first real session

**27 · UX-F68, UX-F70–F73.** Repeat the installed-device checks on the actual candidate build after changes. Verify the release identifier, launch appearance, Android Back, keyboard, offline cold start, lock and resume, update during a disposable draft, save and reload, and backup recovery. Check that every required script, illustration and icon is present in the deployed build. A local HTTP network preview cannot establish service-worker behavior.

**Recommended trial threshold.** Resolve P0 issues and verify the core P1 path from starting through correcting, resuming and saving. Prioritize any P2 issue that blocks this path. Optional alerts, favorites, extra charts and decorative animation can wait. Record failed or unavailable device checks explicitly. Use [the seven gym sessions](#23-final-gym-testing-protocol) for the subsequent two-week field trial.

### P3 — Use field experience to decide what comes later

**28 · UX-F79, UX-F81, UX-F87–F90.** Revisit warm-up set classification, supersets, theme variants, challenges, animated demonstrations and research-based personalization after the trial. Keep external AI and data sharing subject to a separate design decision. See section 24 for other deferred work.

### Working rhythm

- Work on one numbered action at a time. Split larger rows into independently verifiable changes. Group user feedback around completed workflows.
- Run relevant checks before marking work complete, including npm.cmd test, syntax checks for changed scripts and git diff --check. For UI work, inspect the affected phone layout. Keep physical Android results separate from desktop previews.
- Record action number, changes, evidence, failures, decisions and the next precise step in PROGRESS.md. Explain important implementation decisions in LEARNING_GUIDE.md. Update PLAN.md when agreed scope changes.
- Preserve local changes and training data. The user handles commits and pushes. The proposed commit names in section 22 are optional.

## 1. Executive assessment

These are subjective ratings of the current implementation against the design references. They help prioritize work. No usability scores have been measured with participants.

| Area | Assessment | Priority |
|---|---:|---|
| Overall visual identity | 8/10 | Medium |
| Home dashboard | 8/10 | Medium |
| My Workouts | 7/10 | Medium |
| Workout details | 7/10 | Medium |
| Workout creation | 6/10 | High |
| Exercise selection | 6.5/10 | High |
| Exercise illustrations | 8.5/10 | Low |
| Weekly schedule | 7/10 | Medium |
| Training programs | 6/10 | Medium |
| Session suggestions | 7/10 | Medium |
| Active workout | 6/10 | Critical |
| Rest timer | 7/10 | High |
| Workout completion | 7/10 | High |
| History | 6.5/10 | High |
| Progress and statistics | 6/10 | High |
| Profile and settings | 6/10 | Medium |
| Data protection and recovery | 6/10 | Critical |
| Readiness for real gym use | 6.5/10 | Critical |

### Five biggest recommendations

1. Design active logging for one-handed use.
2. Make mistakes easy to correct, including completed sets.
3. Give the three-step workout builder a full mobile screen.
4. Simplify navigation and reduce competing controls.
5. Make saving, recovery and offline behavior trustworthy before collecting real training data.

## 2. Comparison with the original design

The app captures much of the original color palette and aesthetic. The largest remaining differences concern the organization of information and how efficiently each screen uses space.

| Element | Inspiration | Current LiftLab | Recommendation |
|---|---|---|---|
| Background | Very dark navy | Close | Keep |
| Cards | Subtle dark contrast | Sometimes too many borders | Refine |
| Primary buttons | Blue-purple gradients | Close | Keep |
| Exercise illustrations | Consistent and prominent | Good quality, sometimes small | Enlarge selectively |
| Muscle illustrations | Anatomical neon artwork | Very close | Keep |
| Typography | Strong hierarchy | Several tiny labels | Improve |
| Screen density | Compact and organized | More vertical scrolling | Improve |
| Workout creation | Full-screen workflow | Scrollable dialog | Redesign |
| Exercise selection | Compact illustrated rows | Multiple large controls per row | Redesign |
| Active workout | Large exercise focus and set table | Single-set form | Combine the strengths of both |
| Rest timer | Large circular countdown | Functional rectangular timer | Improve |
| Workout review | Compact summary and clear priorities | Functional summary | Refine |
| Navigation | Five destinations | Four on mobile | Keep the approved mobile version |

Preserve the user's decisions to remove the streak, weekly activity strip and central Start navigation button. Use the images for visual quality and hierarchy. Preserve independent duplicate exercise entries and the ability to inspect exercises before adding them.

### Reference index

- [Home and exercise detail](<interface_inspiration/Neon Fitness Dashboard and Exercise Detail.png>) and [duplicate image](<interface_inspiration/Neon Fitness Dashboard and Exercise Detail (1).png>)
- [My Workouts and workout overview](<interface_inspiration/Neon My Workouts Fitness App UI.png>)
- [Three-step workout creation](<interface_inspiration/Create Workout_ Dark Neon Gym UI.png>)
- [Exercise selection and configuration](<interface_inspiration/Create Workout_ Exercise Selection.png>)
- [Workout review and exercise editing](<interface_inspiration/Neon Workout Review Interface.png>)
- [Active workout and completion](<interface_inspiration/Neon Active Workout Flow.png>)
- [Push workout, overview and summary](<interface_inspiration/Neon Push Workout App Screens.png>)

## 3. Global design system

### UX-F01 — Establish a consistent typography scale · High

Some phone styles reduce exercise metadata, workout type descriptions, picker actions and program information to 8–11 px. A gym user may be standing, breathing heavily, holding the phone at a distance or reading under bright lights. Start with these sizes and validate them on a physical device.

| Element | Proposed size |
|---|---:|
| Main screen title | 25–28 px |
| Current exercise name | 23–26 px |
| Section heading | 18–20 px |
| Workout name | 16–18 px |
| Exercise name | 15–17 px |
| Body text | 15–16 px |
| Button text | 14–16 px |
| Secondary information | 13–14 px |
| Minor metadata | At least 12 px |
| Active set values | 24–30 px |
| Rest countdown | 42–54 px |

Reps, rest, equipment and previous weight are essential information. Acceptance requires readable exercise names without zoom, no essential text below 12 px, legible buttons in daylight and usable controls with enlarged system text.

### UX-F02 — Reduce visual noise · High

Several screens put bordered controls inside outlined sections inside nested panels. Use alignment, spacing, illustrations and selective color to establish hierarchy. Reserve most borders for interactive or selected items.

| Surface | Starting color | Use |
|---|---|---|
| Background | #080D18 | Main application |
| Standard card | #111A2B | Workouts, exercises, statistics |
| Elevated surface | #19253A | Selections, menus, dialogs |

| Color | Meaning |
|---|---|
| Electric blue | Main action and active selection |
| Purple | Secondary accent and exercise identity |
| Green | Completed or successfully saved |
| Amber | Attention, unfinished work, unsaved changes |
| Red | Destructive action or invalid input |
| Soft gray | Supporting information |

Pair colors with words or symbols. A blue selected exercise and a completed exercise should be distinguishable by the green check and completion label.

### UX-F03 — Standardize spacing and dimensions · Medium

Use shared design settings for 16 px horizontal page padding, 14–16 px card padding, 10–12 px card gaps, 22–28 px major section gaps, 16 px card corners and 12 px control corners. Aim for 50–56 px main buttons, 44–48 px minimum touch areas and 44–48 px circular icon buttons. Preserve room for long names and enlarged text.

### UX-F04 — Standardize icons and illustrations · Medium

The active view still contains a literal “? Add exercise to today's workout”. Replace the question mark with a proper plus icon. Use one local SVG outline family for Back, Close, Settings, Edit, Duplicate, Delete, Exercise library, Calendar, Timer, Play, Pause, Check, More, Expand and Information. Local icons avoid network and font differences.

Retain the diverse athletes and illustration style. Review backgrounds, cropping, perspective and relative figure scale across the catalog.

### UX-F05 — Make interaction feedback consistent · High

| Interaction | Immediate feedback |
|---|---|
| Add exercise | Brief highlight and updated count |
| Duplicate | Highlight the new row |
| Complete set | Green check and appropriate rest transition |
| Save template | Confirmation and visible saved card |
| Save session | Dedicated success feedback after persistence |
| Move scheduled workout | Highlight destination and offer Undo |
| Change filter | Update result count |
| Invalid input | Inline message and field highlight |
| Delete | Explicit confirmation or Undo |

Keep temporary messages for lightweight confirmations. Leave important errors visible until resolved. Use restrained 150–250 ms transitions, honor reduced motion and keep controls responsive during logging.

## 4. Home dashboard

[Dashboard reference](<interface_inspiration/Neon Fitness Dashboard and Exercise Detail.png>)

The hero artwork, gradient button, dashboard cards and rectangular quick actions already resemble the reference closely.

### UX-F06 — Simplify the header

In the narrow Chrome preview, the waving hand wrapped onto a line by itself. The install prompt also occupied a separate header row. Use one compact greeting with a right-aligned profile icon, reduce top padding, remove the redundant divider and move installation to Profile or a dismissible prompt. Omit the emoji if space is tight.

Allow renaming the default profile. “Good afternoon, Personal” sounds unnatural. Show “Good afternoon” until the user supplies a display name. Let long names wrap without displacing Profile.

### UX-F07 — Refine Today's Workout

Keep the artwork and provide a concise preview. Show duration only when based on meaningful history or explicitly labeled as a planned estimate.

```text
TODAY'S WORKOUT
Chest & Triceps
6 exercises                     ~55 min

           ▶ Start workout
```

Tap the card or name to inspect the workout. Start begins immediately. Put Edit and Change workout in a discreet menu. On an unscheduled day, prioritize **Choose a workout** and **Get suggestions**, followed by **Plan your week**.

### UX-F08 — Provide a persistent return to an active workout · Critical

Show a compact bar above bottom navigation while a session is active and the user is elsewhere.

```text
● Chest & Triceps               26:42
  Bench press · Set 3              ›
```

During rest, show “Rest 01:12 · Next set 3/4”. One tap returns to the exact active state. The bar disappears when no session is active. This gives a direct return path with the approved four-tab navigation.

### UX-F09 — Compare equivalent portions of a week · High

The live dashboard showed −100% on Monday before any session was recorded. Comparing a partial week with all of last week can be misleading. On Wednesday, for example, compare Monday–Wednesday with the same days last week. Alternatively, wait until there is enough activity to compare.

| Situation | Suggested display |
|---|---|
| No previous history | — |
| New week, no sessions yet | — |
| First recorded week | First week |
| Comparable periods | +8% or −5% |
| Both volumes zero | — |

Call the metric **Volume change** so it is clear what the percentage measures. Make the comparison period available in contextual help.

### UX-F10 — Make recent sessions identifiable

Keep three recent sessions. Include a completion check, workout name, date or relative day, duration where known and total volume. Repeated workouts need visible dates. Keep direct navigation to the matching expanded history entry.

```text
✓ Chest & Triceps            5,240 kg
  Yesterday · 54 min                ›
```

## 5. My Workouts

[Library reference](<interface_inspiration/Neon My Workouts Fitness App UI.png>)

### UX-F11 — Simplify the page structure

The heading, two creation/library buttons, repeated My Workouts tab, search and categories all precede saved workouts. Use a single Workouts heading and let the tabs identify the view.

```text
Workouts                            [+]
[ My workouts ] [ Schedule ] [ Programs ]
[ Search workouts                     ]
[ All ] [ Push ] [ Pull ] [ Legs ] ...

[art] Chest & Triceps             ▶  ⋯
      6 exercises · ~55 min
[art] Back & Biceps               ▶  ⋯
      7 exercises · ~60 min

Get suggestions                       ›
Explore ready-made workouts           ›
Exercise library                      ›
```

### UX-F12 — Give workouts a visual identity

Replace repeated dumbbells with existing muscle illustrations. Use chest for Push, back for Pull, legs for Legs or Lower body, upper torso for Upper body, biceps or triceps for Arms and full-body art for Full body. For custom workouts use the dominant target or a compact combination. Let users choose a cover later if needed.

### UX-F13 — Move Schedule into the more menu

Tap the card to view and the circular Play button to start. Offer Edit workout, Add to schedule, Duplicate, Rename and Delete under the three dots.

The current Schedule action prepares a change for today. Offer Today, Tomorrow and Choose another day in a small sheet. Show both workouts before replacing an occupied day.

### UX-F14 — Clarify ready-made workout discovery

| Term | Meaning |
|---|---|
| Workout | Reusable exercise template |
| Session | One actual training occurrence |
| Schedule | Workouts assigned to dates |
| Program | Reusable sequence of weeks |
| Suggested session | Temporary workout assembled for today |

Keep cards concise with name, primary muscles, exercise count, goal and a short equipment summary when useful. Show equipment, experience, configuration, programming sources and **Save editable copy** in details. Mark previously copied workouts as Saved while allowing another independent copy.

## 6. Workout details

[Exercises and Overview reference](<interface_inspiration/Neon My Workouts Fitness App UI.png>)

### UX-F15 — Improve the top summary

Keep Exercises and Overview. Add total planned sets to exercise count and typical duration. Two six-exercise templates may represent very different workloads. The set count can be derived from the existing entries.

```text
Chest & Triceps
 6 exercises      ~55 minutes      18 sets
[ Exercises ]                 [ Overview ]
```

### UX-F16 — Prevent sticky Start overlap · High

In Chrome the fixed Start button covered part of a visible exercise row. Give the bottom action a dedicated area, subtle background gradient, safe-area padding for gesture navigation and enough scrolling space to bring the entire final row above it. Reuse this pattern for builder and review screens. Check short displays and large text.

### UX-F17 — Enrich Overview

Include illustrated targets, workout type, total sets, default rest, equipment, notes, last performed date and typical duration when available. **View previous sessions** should lead to History filtered to this workout. Use a stable workout identifier where possible so renaming a template does not lose the connection.


## 7. Workout creation

[Three-step design](<interface_inspiration/Create Workout_ Dark Neon Gym UI.png>) · [Exercise selection](<interface_inspiration/Create Workout_ Exercise Selection.png>) · [Review and editing](<interface_inspiration/Neon Workout Review Interface.png>)

### UX-F18 — Give the builder a full screen · High

The current dialog combines outer margins, eyebrow, title, textual progress, visual progress, fields and sticky actions. At narrow width the header and footer consume valuable space. Use a dedicated mobile layout within the existing architecture.

```text
×             Create workout
   ① ───────── ② ───────── ③
 Details    Exercises     Review

           Step content

       Next: Add exercises
```

Remove the repeated eyebrow and visible textual step indicator, excess padding and duplicate headings. Keep accessible step announcements, the three-step logic, unsaved-change confirmation and existing exercise configuration.

### UX-F19 — Improve Step 1, workout details

**Name.** The field is prefilled with “New workout”. A workout with that name appeared in the live schedule. Use an empty field with “e.g. Chest & Triceps” as a placeholder. Optionally suggest Push for Chest, Shoulders and Triceps. Always allow editing.

**Muscles.** Retain eight illustrated tiles with consistent image scale, visible checks, selected outlines, subtle animation and a compact clear-selection action. Explain that Full body makes the whole catalog available.

**Workout type.** Keep readable cards showing Strength 3 × 5, Muscle growth 3 × 8–12 and Endurance 3 × 15. Explain Hypertrophy through contextual help instead of squeezing longer descriptions into tiny type. Preserve the option to use exercise defaults.

**Notes.** Keep them optional and collapsed initially.

### UX-F20 — Make Step 2 easier to scan · High

The narrow picker places Details and Add in a separate row beneath each exercise. The reference uses one compact illustrated row per movement.

```text
Add exercises                   3 selected
[ Search exercises                       ]
[ Chest ] [ Triceps ] [ Equipment ▾ ]

[image] Incline dumbbell press         (+)
        Chest · Dumbbell
[image] Bench press                 2  (+)
        Chest · Barbell
```

Tap the image or name for the exercise guide. Give the circular plus a generous touch area. Each tap adds an independent entry. Highlight selected rows and show copy counts. A check alone can suggest that another tap removes the exercise. Preserve successful-add feedback and current scroll position. Aim for five to seven rows on a typical full-height phone with the keyboard closed, subject to readability testing.

### UX-F21 — Refine the dark filter menus

Keep the custom dark style. Coordinate the menus so opening one closes the other. Outside taps and Android Back should dismiss the open menu first. After choosing, return focus to the filter, show the current selection, keep long labels legible and prevent menus from falling behind the footer. Offer Clear filters.

The current default label can become “Workout targets: Chest, Triceps” and truncate. Use **Workout targets · 2** with the individual targets visible inside the menu. Offer distinct choices for Workout targets, All muscles and specific muscles. Currently the default option takes the place of unrestricted browsing. Users should be able to explore the entire catalog without changing Step 1. Preserve search and equipment narrowing and the default union of selected targets.

### UX-F22 — Make the selected count interactive

Tapping **5 selected** should open a compact selection sheet. Let the user inspect entries, see duplicate counts, remove accidental additions and return to the same search position without navigating through Review.

### UX-F23 — Simplify Step 3, workout review

```text
Review workout
Chest & Triceps · 6 exercises · 18 sets

1 [image] Bench press                  ⋯
          3 × 8–12 · 90s
2 [image] Cable fly                    ⋯
          3 × 12 · 60s

            + Add exercise
             Save workout
```

Tap the row to configure it. Hold and drag the whole row to reorder. Keep the user's preference to omit arrows. Move Duplicate, Exercise guide and Remove to the row menu. This reduces repeated actions and expandable fields across a long workout.

### UX-F24 — Use a dedicated configuration sheet

```text
[image] Incline dumbbell press         ×
        Chest

Sets                 Repetitions
[ −   3   + ]        [ −   8–12   + ]
Rest time
[ −           90 sec              + ]

Exercise notes
[ Optional notes...                  ]

Reset defaults           Save changes
```

Support direct entry, plus/minus controls, fixed reps or ranges, rest presets of 30, 60, 90, 120 and 180 seconds, and reset to workout defaults. Keep the choice of updating all exercises or only entries using defaults, with a real Cancel.

Optional per-entry notes could record seat position 4, left cable station, lighter starting dumbbells or machine setting 7. Duplicate entries must retain independent notes. This requires a backward-compatible data addition and preservation checks.

## 8. Exercise library and exercise details

### UX-F25 — Harmonize the library and picker

The standalone library still uses native muscle and equipment selectors. Reuse the improved dark component. Use the same illustration, name, muscle terminology, equipment label, guide and opening interaction wherever an exercise appears.

### UX-F26 — Improve discovery

The local picker showed 94 exercises. When search is empty, offer Recently used, Favorites and All exercises. Rank recent movements by actual sessions in the active profile. Keep favorites personal without changing the public catalog.

| Search | Possible match |
|---|---|
| DB press | Dumbbell press |
| BB row | Barbell row |
| Pulley | Cable exercises |
| Pec | Chest exercises |
| Squats | Squat |
| Lat pull down | Lat pulldown |

Aliases help people who know the movement but use different English terms.

### UX-F27 — Bring technique and performance together

Use two tabs. **Technique** includes a larger, expandable illustration, name, primary and secondary muscles, equipment, setup, movement, two or three cues and common mistakes. **My performance** includes the last session, actual weights and reps, personal best, a small chart and recent sessions containing the movement. Derive these from saved records.

Review illustration accuracy before gym testing. Keep GIFs and animated demonstrations for later.

## 9. Weekly schedule

Preserve the approved gestures. Tap the workout to inspect it, use the selector to change it, and hold and drag the whole tile to move or swap it.

### UX-F28 — Show the state of each day

```text
MON 14                          TODAY
[art] Chest & Triceps               ▾
      6 exercises
```

Distinguish today, scheduled, completed, rest, past unmatched plans and unscheduled sessions actually performed. Use a green check for completion. Scheduling alone must never count as performance. Link sessions to dated assignments reliably, including repeated uses of one template.

### UX-F29 — Improve drag feedback

Elevate the dragged tile, highlight valid destinations and preview swaps where practical. Confirm the outcome with “Chest & Triceps moved to Thursday. Undo”. Test vertical scrolling near draggable tiles on a phone because current touch styling restricts native gestures. Keep the entire tile draggable.

### UX-F30 — Keep unsaved changes visible

Show a persistent **Unsaved changes** bar with Discard and Save week while edits are pending. Automatic save with Undo is a possible later alternative. Use a compact week header such as “‹ 14–20 Dec 2026 ›” with a Today shortcut. Make future weeks obvious so a user knows which dates will change.

## 10. Training programs

### UX-F31 — Simplify the landing page

In the live preview, Training Programs appeared twice, Create workout competed with Create program and the empty message referred to the catalog “above” even though it was below. Make the primary creation action follow the selected tab.

```text
Programs                            [+]
My programs
[ Current program card ]

Explore programs
[ Goal ▾ ] [ Level ▾ ] [ Split ▾ ]
[ Program card ]
[ Program card ]
```

### UX-F32 — Add a program detail page

Before copying, show name, objective, experience level, split, duration, sessions per week, equipment, week preview, workout details and a short programming explanation.

```text
Upper / Lower Foundations
4 weeks · 4 sessions/week

Monday        Upper A
Tuesday       Lower A
Wednesday     Rest
Thursday      Upper B
Friday        Lower B
Saturday      Rest
Sunday        Rest

         Add to my programs
```

Allow inspecting individual workouts before copying or applying the program.

### UX-F33 — Preview program application

Offer Start this week, Start next week and Choose a week so users need not manually find a Monday. Preserve the existing conflict check and explicit confirmation. Show the date range, affected workouts and replacement details first.

```text
Apply Upper / Lower Foundations
14 Dec – 10 Jan · 4 weeks
16 scheduled workouts
3 existing workouts will be replaced.

[ Review changes ]      [ Apply program ]
```

Continue opening the applied first week. Later, connect Home and Schedule with “Week 2 of 4 · Upper / Lower Foundations”.

## 11. Session suggestions

### UX-F34 — Organize suggestions into three decisions

1. **Choose today's focus.** Keep illustrated muscles and workout type. Confirm available equipment and optionally ask for available time or exercise count.
2. **Review the suggested session.** Show a name, exercise count, total sets, cards, reps and rest. Make Add, Remove and Replace obvious.
3. **Start or save.** Offer Start session and Save as workout so an improvised routine can be repeated.

### UX-F35 — Explain suggestions and balance selected groups

Use short reasons such as “Last trained 6 days ago”, “Matches your equipment”, “Included for chest” or “New exercise for you”. The local logic considers recorded history, available equipment and chosen muscles. Avoid claiming knowledge of recovery, fatigue or readiness.

Sorting by recent sets and last performance may cluster similar movements or favor unfamiliar ones. Review movement variety and ensure that Chest and Biceps both receive representation when eligible exercises exist. Keep scientific personalization and AI optional.

## 12. Active workout

[Active flow](<interface_inspiration/Neon Active Workout Flow.png>) · [Push workout](<interface_inspiration/Neon Push Workout App Screens.png>) · [Exercise detail](<interface_inspiration/Neon Fitness Dashboard and Exercise Detail.png>)

**Critical.** Give this screen the largest share of design effort. Someone may interact with it 20–40 times per workout. They should immediately know the exercise, current set, previous performance and next action.

### UX-F36 — Redesign the active screen

```text
‹       Chest & Triceps        24:18   ⋯
             Exercise 2 of 6
━━━━━━ ━━━━━━ ────── ────── ────── ──────

          Exercise illustration
         Incline dumbbell press
            Chest · Dumbbells

Previous                Personal best
24 kg × 10              28 kg × 8

Set       Previous     Weight    Reps
✓ 1       24 × 10      24        10
✓ 2       24 × 9       24         9
● 3       24 × 8       —          —

              SET 3 OF 3
      Weight                 Reps
   [ −  24  + ]          [ −  8  + ]

           ✓ Complete set
Next exercise · Cable fly
```

Combine the reference's table with the user's preference for one exercise at a time. Keep the full workout list available on demand. Examples throughout this review are illustrative and must never be hardcoded into production screens.

### UX-F37 — Move infrequent actions out of the logging path

Put date editing, notes, full statistics, RIR explanation, Discard and other management actions behind a menu or secondary view. Retain date editing for retrospective entries. Keep the current set and its main action immediately accessible.

### UX-F38 — Make the current movement unmistakable

Use a bold name, visible equipment, exercise number, segmented progress, restrained movement transition and an information icon. Try an expandable or collapsible illustration approximately 120–160 px tall. Keep inputs and the primary action reachable on short phones.

### UX-F39 — Make the set table interactive · Critical

| Set | Previous | Kg | Reps | State |
|---|---|---:|---:|---|
| 1 | 24 × 10 | 24 | 10 | Completed |
| 2 | 24 × 9 | 24 | 9 | Completed |
| 3 | 24 × 8 | 24 | 8 | Active |
| 4 | — | — | — | Planned |

Tap completed rows to load their values in large controls. Distinguish planned, current, completed, skipped and edited rows with symbols and labels. Use a blue outline for the current row and green checks for completed rows.

### UX-F40 — Make corrections easy · Critical

The active view searches for an incomplete set. Selecting a completed exercise offers no straightforward correction path. If a user records 80 kg × 12 but performed 10 reps, provide three ways to recover.

- Immediately offer “Set 2 saved · Undo”.
- During rest show “Completed 80 kg × 12 · Edit”.
- Let users revisit any completed set from the overview.

Recalculate totals, preserve the existing timer where appropriate, avoid extra set creation or unnecessary timer restarts and leave the saved template intact.

### UX-F41 — Improve numerical entry

Use large steppers for weight and reps. Single tap changes the value, pressing and holding repeats, tapping the number selects it for direct entry. Support a numeric keyboard and local decimal separators.

Offer weight increments of 0.5, 1, 1.25, 2, 2.5 or 5 kg and a custom value. Start with a global preference and optionally support per-exercise overrides for different equipment.

### UX-F42 — Carry actual performance forward · High

Currently the next set inherits values only when its fields are empty. The app often initializes them with recommendations. If 24 kg was suggested and the user performed 22 kg, the following set can still show 24 kg.

Use prior performance or the starting recommendation for set one. Carry actual weight and reps into later untouched sets. Preserve deliberately customized future values and keep the prescribed rep target separately visible.

### UX-F43 — Make RIR optional

Several start paths prefill repetitions in reserve with 2. An untouched value can become an apparent assessment and influence recommendations. The user has expressed uncertainty about estimating RIR.

Propose an optional **Track repetitions in reserve** switch, initially off. When disabled, show just weight and reps, preserve missing RIR as unavailable and avoid using fabricated effort in recommendations. When enabled, allow a blank third input with short contextual help. Review the recommendation logic and preserve historical records. This is a proposed decision before collecting substantial training data.

### UX-F44 — Define how loads are recorded · High

Two 20 kg dumbbells could be entered as 20 or 40. Explicit conventions are essential for meaningful history.

| Exercise type | Proposed convention |
|---|---|
| Barbell | Total weight including bar |
| Dumbbells | Weight per dumbbell |
| Machine | Displayed machine setting in kg |
| Bodyweight | Bodyweight mode with optional added load |
| Assisted movement | Assistance recorded separately |
| Unilateral | Explicit reps per side or total reps |

Label the input, for example “Weight per dumbbell (kg)”. Define how the convention translates to volume and preserve the original meaning of existing records. Decide before comparing large amounts of historical data.

### UX-F45 — Support a busy gym

Offer Exercise details, Add set, Remove unused set, Skip exercise, Do later, Replace exercise, Add exercise and Exercise notes in the exercise menu.

**Do later** moves the entry to the end of this session. **Replace** opens a picker filtered to the same target and preserves planned sets and reps where appropriate. Apply adjustments to this session by default. At completion, optionally ask “Update the saved workout with today's changes?” Never silently alter a reusable template.


## 13. Rest timer and exercise transitions

### UX-F46 — Introduce the circular countdown

Use the reference's decreasing blue-purple ring with a large numerical countdown. Text should remain sufficient when motion is reduced.

```text
                 REST
             ╭────────╮
            │  01:24   │
            │ of 1:30  │
             ╰────────╯
       [−15s]  [Pause]  [+15s]
              Skip rest
           Next · Set 3 of 4
```

Keep −15s, +15s, Pause, Resume, Reset and Skip rest. Give Reset a smaller recognizable icon with a generous touch area. Emphasize Skip rest. Timer expiry must never complete a set.

### UX-F47 — Show the last set during rest

```text
✓ Set 2 completed
  24 kg × 10 reps                  Edit
                 01:24
Next set · 24 kg · Target 8–12 reps
```

Make this a natural correction opportunity. Allow users to inspect the next exercise or overview while the timer continues.

### UX-F48 — Refine exercise transitions

Preserve the dedicated transition. Make the upcoming movement the dominant element, since two exercises can use the same station.

```text
✓ Bench press completed
           NEXT EXERCISE
           [Illustration]
              Cable fly
            Chest · Cable
          3 sets × 12 reps
               01:24
             Skip rest
```

Replace the generic “Time to change stations” with “Next up · Cable fly”. At expiry or after skipping rest, show “Ready to start” and **Start cable fly**. Preserve explicit acknowledgement.

### UX-F49 — Verify timer reliability · Critical

Timestamp-based timing provides a good recovery foundation. Source review found that Reset can reuse the adjusted remaining duration after pausing or changing the timer. Opening review clears rest. Switching exercises can retain a previous next-exercise label. The transition search only considers later entries. Workout rerenders also occur while timers are active.

Define Reset against the original prescribed rest. Decide whether review should preserve a running countdown on return. Verify that every timer has the correct label, that only one countdown is running, and that earlier unfinished entries remain discoverable.

Check locking, backgrounding, incoming calls, reopening after expiry, switching exercises during rest, pausing then adjusting and resetting, and completing the last listed exercise while an earlier one remains unfinished.

Offer optional vibration, sound, silent mode and keeping the screen awake. Verify behavior on installed Android before promising locked-screen or background alerts.

## 14. Workout overview during training

### UX-F50 — Add a session overview sheet

[Overview reference](<interface_inspiration/Neon Active Workout Flow.png>)

Expand the existing View all exercises disclosure into a dedicated sheet.

```text
Workout overview
[ Exercises ]            [ Summary ]

✓ Bench press                   3/3
✓ Incline press                 3/3
▶ Cable fly                     1/3
○ Shoulder press                0/3
○ Triceps extension             0/3
```

Distinguish completed, current, upcoming, partial, skipped and deferred exercises. Tap any entry to inspect it, resume it or correct previous sets.

The Summary tab should show elapsed time, completed exercises and sets, volume, illustrated muscles and recent completed sets. This frees the main screen from the long session summary beneath the logging controls.

## 15. Workout completion

[Completion reference](<interface_inspiration/Neon Active Workout Flow.png>)

### UX-F51 — Make the final action direct

After the last planned set, replace the general all-complete message and separate review action with a compact completion card.

```text
✓ All planned sets completed
6 exercises · 18 sets · 52:34

          Review workout
          + Add exercise
```

Keep room for additional work. Avoid a final countdown unless deliberately requested. Check all exercises before declaring completion.

### UX-F52 — Improve the review screen

```text
             Review workout
             Chest & Triceps

  54:32            6/6            18/18
 Duration       Exercises          Sets

Workout summary
Total volume                    5,420 kg
Personal bests                         2

Muscles trained
[Chest] [Shoulders] [Triceps]

Review completed exercises             ›

             Save workout
           Back to workout
```

Prioritize duration, completed exercises, completed sets, total volume and genuine personal records. Move average weight per set into expanded statistics because it mixes exercises with different loads. Keep calories and measured rest excluded. A timer cannot establish when training actually resumed.

For an early finish, explain “2 exercises and 4 planned sets remain unfinished.” Offer **Continue workout** and **Save completed work**. Allow partial sessions and clearly identify what will enter history.

### UX-F53 — Celebrate only after successful saving

```text
                 ✓
            Workout saved!
           Chest & Triceps
           18 sets · 54 min

    New personal best on Incline press

           View workout
                Done
```

Use a small success animation and green check. Show one meaningful result only when supported by actual history. Avoid repetitive confetti and motivational filler. The main purpose is reassurance that the record is safe.

## 16. Workout history

### UX-F54 — Make History easier to reach

Keep Recent Workouts on Home and add History within Progress. A compact tab row can expose Overview, Exercises and History, with Muscles as a fourth section if it fits comfortably. Preserve direct links to matching sessions.

### UX-F55 — Support months of records

Group by month. Offer workout-name search, exercise and muscle filters, date range and Jump to current month. Summaries should show name, date, duration, exercise and set counts, total volume and relevant record markers. Retain expandable cards for quick browsing.

### UX-F56 — Give saved sessions a detailed view

Reuse the completion summary with readable set tables.

| Bench press set | Weight | Reps |
|---|---:|---:|
| 1 | 80 kg | 10 |
| 2 | 80 kg | 9 |
| 3 | 75 kg | 8 |

Provide Repeat workout, Save as workout template, Edit session and Delete session. Prioritize correcting a saved weight or rep count before real gym use. Require clear confirmation and recovery safeguards for historical changes, then recalculate affected statistics.

## 17. Progress and analytics

### UX-F57 — Organize Progress around four questions

| Section | Information |
|---|---|
| Overview | Sessions, weekly volume, consistency, recent records |
| Exercises | Exercise selection, weight, reps, estimated 1RM, volume, previous performance |
| Muscles | Muscle selection, weekly sets and volume, performance comparison, frequency |
| History | Searchable individual sessions and details |

Use tabs or a compact segmented control to avoid scrolling through unrelated charts.

### UX-F58 — Correct chart behavior · High

**Repeated dates.** The live strength chart showed multiple identical date labels. Limit the axis to four or five visible labels and let users tap individual points. Keep same-day sessions individually accessible.

**Missing weeks.** The general weekly chart connects weeks containing sessions. October and December appeared adjacent in the preview. Use calendar spacing and zero-volume weeks or explicit gaps, aligning with the more explicit per-muscle timeline.

**Week boundaries.** One chart converts a local week start to UTC while other metrics use a different helper. Use one Monday–Sunday definition and verify Swiss local dates around midnight and daylight-saving transitions.

| Metric | Recommended visualization |
|---|---|
| Weekly volume | Vertical bars |
| Estimated strength | Line |
| Maximum weight | Line |
| Training frequency | Calendar or bars |
| Sets per muscle | Horizontal bars |
| Relative performance | Positive and negative bars |
| Muscle progression | Selectable line or bars |

### UX-F59 — Let users inspect data points

```text
Tuesday, 8 December
Estimated 1RM                  92.5 kg
Actual set                   80 kg × 5
View session                         ›
```

Offer 4 weeks, 8 weeks, 3 months and All. Reduce axis density as history grows. Provide numerical text equivalents for accessibility.

### UX-F60 — Explain metric definitions

| Concept | Suggested label |
|---|---|
| Estimated 1RM | Estimated strength |
| Relative load | Load vs. previous estimated strength |
| Aggregate relative change | Overall performance change |
| Muscle volume | Volume by primary muscle |
| Weekly muscle sets | Working sets by muscle |

Use contextual information icons for calculations. The current strength graph estimates 1RM from the heaviest set, which may differ from the set with the highest calculated estimate. Choose one definition and apply it consistently. Show the sample size behind aggregate changes, for example “+4.2% across 6 comparable exercises”. Keep volume, relative performance and subjective effort distinct.

### UX-F61 — Make muscle progression visual

Reuse the existing muscle artwork for selection.

```text
Muscle progress
[ Chest ] [ Back ] [ Shoulders ]
[ Biceps ] [ Triceps ] [ Legs ] ...

Chest
[ Sets ] [ Volume ] [ Performance ]
              Weekly graph
This week                       12 sets
Previous week                   10 sets
Change                               +2
```

Keep session and week views. Later consider a selectable anatomical map colored by recorded work in the selected period. Avoid interpreting training volume as measured fatigue or recovery.

## 18. Profile and settings

### UX-F62 — Make Profile a settings hub

The current view focuses on local profiles and backup. Make training preferences easy to rediscover outside ready-made workouts.

```text
Profile
[Avatar] Moustapha · Personal profile

Training preferences                 ›
Equipment                            ›
Workout defaults                     ›
Timer and notifications              ›
Units and logging                    ›
Appearance                           ›

My data
Export backup                        ›
Restore backup                       ›
Manage profiles                      ›
About LiftLab                        ›
```

| Setting | Purpose |
|---|---|
| Display name | Personalized greeting |
| Goal and experience | Relevant suggestions and programs |
| Available equipment | Filter suggestions |
| Preferred split | Program discovery |
| Default rest | Faster configuration |
| Weight increment | Easier logging |
| RIR visibility | Optional effort tracking |
| Weight units | Kg initially, pounds later |
| Sound and vibration | Optional rest alerts |
| Keep screen awake | Workout usability |
| App version | Deployment verification |

### UX-F63 — Make first use deliberate and skippable

The current preferences dialog appears shortly after loading if a profile has no preferences. Replace this with a short flow that can also be accessed later.

1. **Welcome to LiftLab.** Enter a display name, continue or skip.
2. **What are you training for?** Strength, muscle growth, endurance or general fitness.
3. **What equipment do you have?** Full gym, home gym, dumbbells, bodyweight or custom selection.
4. **Choose a starting point.** Suggested workout, ready-made workouts or create my own.

New profiles receive starter workouts. Clearly identify them and let users decide whether to use them. Explain why a workout appears on today's schedule.

## 19. Data integrity and reliability

The following are source-level findings. They need controlled verification in disposable data before being described as reproduced device failures.

### UX-F64 — Prevent false save confirmations · Critical

In [app.js](app.js), persist catches storage errors and displays a notification. Some callers continue their success path. In particular, saveFinishedSession can clear the active draft, call persistence and report success after the write failed. A session visible in memory can disappear after reload.

Keep the workout in memory and the review screen visible on failure. Display a persistent error, offer Retry and emergency export, and report success only after the storage write succeeds. Ensure retries cannot duplicate a session. Resolve this first.

### UX-F65 — Count only explicitly completed new sets · Critical

Saved workouts and suggested sessions initialize new sets as incomplete. Direct ready-made starts and exercises added during training do not consistently set that flag. [Session finalization](core.js) also supports legacy drafts without a flag. A prefilled or partially entered new set could therefore count without confirmation.

Give every newly created set an explicit state. Support Planned, In progress, Completed and Skipped. Handle legacy drafts separately with preservation tests. Verify live totals, review and history agree on all start paths.

Direct ready-made starts also omit the configured rest target carried by saved templates. Apply identical set, rep and rest prescriptions whether starting directly or from an editable copy.

### UX-F66 — Validate entries before completion · Critical

The current completion handler checks for entered weight and reps and positive reps. Align the input, completion and finalization rules for negative loads, fractional or implausibly high reps, invalid decimals, invalid RIR, empty dates and incompatible exercise modes.

Display persistent inline guidance such as “Enter a weight of 0 kg or more.” Focus the affected field and retain the other inputs. A successfully completed set must never silently disappear from review. Consider a dismissible warning for unusual changes such as 800 kg following 80 kg.

### UX-F67 — Protect data during loading and recovery · Critical

[loadProfileDatabase](core.js) falls back to initial data in several failure situations. Distinguish first install, absent records, unavailable storage, corrupted content, unsupported database version and invalid backup. If existing records cannot be read, preserve the original data and offer recovery before writing starter data. A read failure must not look like an empty training history.

### UX-F68 — Define offline coverage · Critical

The [service worker](sw.js) caches core files and dynamically caches other assets as requested. Muscle art and thumbnails are absent from the required initial list. A never-viewed exercise may lack artwork on its first offline visit.

**Essential offline functions** include opening LiftLab, viewing templates, starting, logging, resting, saving, reading History and recovering an active session.

**Visual assets** include all muscle illustrations, exercise thumbnails, icons, fonts and interface artwork. Assess caching the optimized collection and provide a consistent placeholder for missing media.

Verify the installed HTTPS app. Under the current registration conditions, a phone using the laptop's local HTTP network address does not register the service worker. The npm preview alone cannot establish offline readiness.

### UX-F69 — Preview backups and restores

Include backup date, profile and session counts, format version and last export request. Distinguish requesting an export from confirming a file exists. Preserve the existing replacement warning.

```text
Restore backup?
Backup created 14 December
2 profiles · 38 workouts · 124 training sessions

This will replace your current data.
[ Export current data first ]
Cancel                         Restore
```

Explain that development addresses, GitHub Pages and other origins may use separate local stores. Tell users how to move records with a backup.

## 20. Mobile application experience

### UX-F70 — Align Android installation and startup

The [manifest](manifest.webmanifest) still uses a light startup background and older blue theme color while the page uses dark navy. Align them, inspect the icon under circular and rounded-square Android masks, confirm standalone launch and check status bar and bottom gesture insets. Verify actual launch appearance on the target phone.

### UX-F71 — Make updates visible

Display a release identifier in Profile, for example “LiftLab · Version 0.9.0”. Change it with each test deployment. Show an available-update notice and explicit Update action. Defer disruptive reloads during a workout. Review immediate service worker activation and mixed file versions with an open draft. The user should be able to identify the installed release after pushing to GitHub.

### UX-F72 — Define Android Back behavior

Dismiss the topmost open UI first. Close an open dropdown, exercise guide or configuration sheet before moving back a builder step. Then return to the previous application page. Leave the app only when appropriate. Preserve unsaved-change protection and active-session recovery. Current navigation mainly switches visible sections without corresponding history for every screen.

### UX-F73 — Check the numeric keyboard

Keep the focused input, exercise identity and Complete set reachable. Reduce navigation space during typing, close the keyboard on completion and support Next between fields where available. Verify on a physical phone with decimal input, enlarged text and Android gesture navigation.


## 21. Product behavior and quality-of-life improvements

| ID | Improvement | Priority |
|---|---|---|
| UX-F74 | Start an empty, unplanned workout directly | High |
| UX-F75 | Repeat a previous session from History | High |
| UX-F76 | Favorite exercises and workouts | Medium |
| UX-F77 | Recently used exercises | Medium |
| UX-F78 | Exercise-specific and machine-setting notes | High |
| UX-F79 | Mark warm-up sets separately | Medium |
| UX-F80 | Add sets after completing the planned sets | High |
| UX-F81 | Supersets and circuits | Later |
| UX-F82 | Keep the screen awake during a workout | High |
| UX-F83 | Optional timer vibration and sound | High |
| UX-F84 | Save an improvised session as a reusable workout | Medium |
| UX-F85 | Personal record notifications from real history | Medium |
| UX-F86 | Optional exercise substitution suggestions | Medium |
| UX-F87 | Dark theme variations | Later |
| UX-F88 | Training challenges and gamification | Later |
| UX-F89 | Animated exercise demonstrations | Later |
| UX-F90 | Research-based personalized training recommendations | Later |

**Start empty workout** is worth considering before gym testing. Some users arrive without a plan. Start the session timer, let them add exercises as they go and optionally save the completed structure as a reusable workout. This should work independently of templates, schedules and suggestions.

## 22. Proposed final implementation roadmap

Use six batches to reduce feedback interruptions. Work through focused tasks within each batch, verify before marking work complete and record evidence in PROGRESS.md. The commit descriptions are suggestions for the user. The review does not authorize implementation or deployment.

### Batch A — Data reliability and workout integrity

**Essential before gym testing.** Cover UX-F64–F69, all workout start paths, incomplete sets, false confirmations, validation, recovery and offline availability. Agree on RIR and load conventions from UX-F43–F44 before changing recorded values. Preserve existing records.

**Acceptance**

- A failed save never produces a success confirmation.
- Unconfirmed new sets never enter history.
- All start paths preserve their intended settings.
- Reload restores the active session.
- Logging works without connectivity.
- Existing sessions, profiles, drafts and backups remain intact.

Suggested commit — Improve workout data integrity, recovery and offline reliability

### Batch B — Global design and navigation

Cover UX-F01–F17. Standardize typography, spacing, colors and icons. Refine Home, simplify Workouts, improve details and add a return bar. Remove overlapping actions, repetitive headings and unnecessary controls.

**Acceptance**

- Primary destinations use consistent components.
- Fixed navigation leaves all important controls reachable.
- Saved workouts are immediately accessible.
- The normal phone header has no redundant installation row.
- An active session is one tap away from any primary page.

Suggested commit — Refine mobile design system, dashboard and workout navigation

### Batch C — Workout builder and exercise library

Cover UX-F18–F27. Give creation a full screen, compact progress indicator, efficient illustrated selection, coordinated filters, selected-entry management, compact review, configuration sheet and consistent exercise details.

**Acceptance**

- Create a workout targeting multiple muscles and confirm the automatic filter.
- Override or clear filters without losing selected targets or entries.
- Add duplicate exercises and configure them independently.
- Reorder by dragging and preserve work through navigation and confirmations.
- Save and reopen with the same settings.

Suggested commit — Redesign mobile workout creation and exercise selection

### Batch D — Active workout and rest experience

The largest visual batch covers UX-F36–F50 and empty workout support from UX-F74. Include the exercise-focused layout, set table, numeric controls, corrections, carryover, optional RIR, flexible exercise order, circular countdown, movement transitions and overview.

**Acceptance**

- Logging is comfortable with one hand.
- After entering values, completion requires one primary action.
- Completed sets can be corrected without duplicating them.
- Rest can be paused, extended, reset or skipped.
- Users can train out of order.
- Session changes survive reload.
- The last completed set leads clearly to review.

Suggested commit — Redesign active workout logging, exercise transitions and rest timer

### Batch E — Schedule, programs, completion and analytics

Cover UX-F28–F35 and UX-F51–F62. Improve scheduling, program application, suggestions, final review, historical corrections, charts, Progress organization and Profile settings.

**Acceptance**

- Users can understand program changes before confirming them.
- Scheduled and completed workouts are distinguishable.
- History matches the reviewed session.
- Historical errors can be corrected safely.
- Charts show dates and missing periods accurately.
- Preferences remain accessible and independent per profile.

Suggested commit — Improve training planning, history, progress and profile workflows

### Batch F — Final mobile deployment readiness

Cover UX-F63 and UX-F70–F73. Check onboarding, installation, release identity, updates, Back, keyboard, accessibility, offline regression and physical device behavior.

**Acceptance**

- Installed Android experience is coherent from launch through completion.
- No application-breaking errors occur in the intended training flow.
- Existing automated regression checks pass.
- Physical phone tests confirm critical interactions.
- A backup can be exported and restored successfully using isolated test data.
- The installed release can be identified easily.

Suggested commit — Prepare LiftLab for real-world Android workout testing

## 23. Final gym testing protocol

After implementation, use LiftLab for approximately two weeks before another major development phase. Record friction, unexpected behavior and missing capabilities in context. Use disposable profiles or isolated data for deliberate failures and restoration exercises.

### Session 1 — Normal planned workout

Open the installed app, start today's workout, follow the planned order, enter actual weights and reps, complete each set, use rest, save and compare History with the review.

### Session 2 — Busy gym

Start a planned session. Simulate an occupied machine, switch exercises, return to the earlier movement, replace one exercise and add an extra set. Check that the saved template remains intact.

### Session 3 — Interruptions

Lock the phone during rest, switch apps, return after several minutes, close and reopen LiftLab. Confirm the correct exercise, completed sets and timer state recover.

### Session 4 — Offline

Launch the installed application without connectivity, open an illustration, start a workout, complete several sets, save, reopen and verify History. Include a previously unseen illustration.

### Session 5 — Mistakes

Enter an incorrect weight, confirm the set, correct it during rest, adjust reps, correct an earlier exercise and finish a partial session. Verify the corrected totals.

### Session 6 — Unplanned workout

Start empty or from suggestions, add movements while training, reorder them and save the session. Optionally save it as a reusable template.

### Session 7 — Longer-term use

Review progress after several sessions, compare repeated exercises, check weekly volumes and muscle progression, move scheduled workouts and export a backup.

### Proposed evaluation criteria

These targets have not yet been measured.

| Indicator | Target |
|---|---|
| Open app to start scheduled workout | Under 5 seconds |
| Confirm an unchanged suggested set | 1 tap |
| Correct the last completed set | At most 3 actions before editing |
| Return to active workout | 1 tap |
| Find a known exercise | Under 10 seconds |
| Unintentionally recorded sets | Zero |
| Lost workout sessions | Zero |
| Accidental discarded sessions | Zero |
| Essential functions requiring connectivity | Zero |
| Confusion about whether a session was saved | Zero |

## 24. What to postpone

Wait for real training experience before committing substantial work to AI-generated workouts, scientific publication retrieval, cloud sync, accounts, social features, leaderboards, gamification, weekly challenges, complex recovery scoring, animated demonstrations for every movement, advanced periodization, wearable integrations and public Android store distribution.

The immediate objective is an enjoyable personal phone app that can be trusted with training history. Several weeks of real use should inform the next investment.

## 25. Final recommendation

Keep the navy background, blue-purple gradients, anatomical muscle illustrations, diverse exercise thumbnails, four mobile destinations and rectangular Home quick actions.

| Area | Suggested share of remaining effort |
|---|---:|
| Active workout and rest | 30% |
| Data reliability and recovery | 20% |
| Workout builder and exercise selection | 15% |
| Global visual refinement and navigation | 10% |
| History and progress | 10% |
| Schedule, programs and suggestions | 5% |
| Android and offline testing | 10% |

**Design for the moment between sets.** A user should be able to glance at the phone, recognize the next movement, adjust two numbers, confirm the set and put the phone down.

**Review status.** The design and source assessment is complete. Physical Android interaction, keyboard behavior, background timers, offline recovery and storage failure handling remain unverified. These recommendations are a brief for later implementation. No application changes or deployments were made as part of the review.
