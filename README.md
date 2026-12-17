# AidQuest — front-end prototype, consolidated revision

Plain HTML, CSS and JavaScript. No React, npm, build step or backend.

## Run
Extract the ZIP to a new folder. Open `index.html` in Chrome or Edge. For consistent storage, use VS Code Live Server or run `python -m http.server 8000` in this folder and open http://localhost:8000. Use the same origin/browser throughout a demo. The optional Google Fonts stylesheet needs internet; the app has system-font fallbacks.

Demo accounts (shared password: `password123`):
- Learner: nour@example.com
- Instructor: salma@example.com
- Administrator: admin@example.com

Use fictional data only. Local storage is not secure authentication or a multi-device database. If testing from an earlier version at the same origin, clear only AidQuest storage or use a fresh browser profile for a clean demo.

## File map and flow
1. `index.html`: loads styles and scripts in dependency order.
2. `css/styles.css`: original design, responsive layout, focus styling and readability improvements.
3. `js/data.js`: original sample records and questions.
4. `js/store.js`: shared local state, mock accounts, published library, class membership, assignments, audit and preferences.
5. `js/gamification.js`: provisional reward rules, per-learner progress, activity ledger, streaks, badges, accuracy and level calculation.
6. `js/aiEngine.js`: replaceable mock scenario bank, difficulty selection, scoring, feedback, checkpoint persistence.
7. `js/ui.js`: common UI components and event helpers.
8. `js/pages-auth.js`: login, demo registration, reset preview, quick guide.
9. `js/pages-learner.js`: published library, multiple-question quizzes, simulator, progress, local rankings, resume and demo certificate.
10. `js/pages-account.js`: profile, preferences, class assignments.
11. `js/pages-instructor.js`: draft editing, submit for review, class creation, assignment, class reporting/export.
12. `js/pages-admin.js`: review and publication, mock account management and audit.
13. `js/app.js`: hash routing, role checks, navigation and page mounting.
14. `js/localization.js`: expanded Arabic interface labels and RTL support.
15. `js/offline.js` and `sw.js`: optional local shell caching on localhost or a secure hosted origin.
16. `docs/`: traceability, test report, data flow and Role 9 integration contract.

## Demonstration sequence
1. Instructor: New lesson, enter fictional demo text and reference, add questions, Submit for review.
2. Sign out. Admin: Content review > Review > Approve and publish. Pending lessons are not exposed in the learner library. The bundled scene-safety demo remains accessible independently.
3. Sign out. Learner: Learn > newly published lesson > Take quiz > Submit quiz. Check progress and leaderboard.
4. Simulate: choose a topic; select an answer, use a hint, confirm, proceed. Exit and resume at a saved checkpoint. Finish to record results.
5. Instructor: Classes > Manage classes & assignments. Assign a published lesson to First Aid Club. The demo learner is already a member; new learners can join via invite code AQ7F2K. See updated reports.

## Provisional rules (Role 9 to confirm)
Correct scenario response 20 XP, hinted correct 10 XP, wrong 0; quiz pass threshold 70%, first pass 50 XP; first completed activity per day 25 XP. The same rewarded scenario variant or quiz cannot earn base XP twice; attempts still count toward accuracy. Streak counts consecutive local calendar days. Levels at 0/100/300/500/1000 XP. Badges derive from the activity ledger. Weekly ranking uses XP since Monday. Scores are saved per account; class/global rankings only include local demo accounts.

## Integration handoff
Replace `SCENARIO_BANK` and the functions `generateScenario(topic, progress, previous)` and `evaluateAnswer(step, choice, hint)` in `aiEngine.js` with agreed Role 9 logic. Each scenario has id, topic, difficulty, title and steps; each step has question, context, options, answer (zero-based), hint, right, wrong, ideal. Replace `GAME_RULES` and badge conditions in `gamification.js` with final specifications. Coordinate data schema changes before merging. No API key is needed or included.

## Scope and limitations
- All AI is prewritten mock logic, not a real model. Original CPR example is a scene-safety sample; the other variants are explicitly generic awareness placeholders, not clinically validated topic-specific training. Specialist review and Role 9 content are outstanding. Demo approval does not establish medical accuracy.
- Published content, accounts, progress, scenarios and classes are browser-local. Access control, reset, reminder preference and registration are demonstrations; no actual password reset email, push notifications, backend security, remote analytics or real global leaderboard. Demo certificate is not a first-aid qualification. Quick guide has manually selectable Egypt and EU emergency-service references and an unspecified-region state; it does not place calls.
- Arabic localization is expanded across main role screens, but some messages and authored content remain English; no claim of full WCAG conformance or production NFR compliance. Final independent requirement/user-story files have not been provided for validation.
- Tests: see `docs/TEST_REPORT.md` for the consolidated verification and limitations. Direct localhost/file navigation was blocked in the test environment; inline Chromium tests used simulated storage. Service-worker caching and real browser persistence require a manual check.

## Changes in this revision
- Added dynamic Admin Analytics and navigation; improved review validation and notes.
- Added Instructor published-lesson revision workflow, question removal and duplicate-class/assignment checks. A revision is temporarily unpublished until reviewed again; previous results are retained.
- Added regional quick guide with official source links, expanded Arabic UI labels, sign-in language/theme controls and responsive adjustments.
- Randomized prewritten scenario selection within suggested difficulty and added protection against accidentally replacing a saved unfinished run.
- Kept `gamification.js` byte-for-byte unchanged. It is the existing temporary engine, not the teammate's final work.
- Added a traceability matrix against the available preliminary Blueprint; final team documents still need reconciliation.

See `docs/ROLE9_HANDOFF.md` and `docs/FLOW.md`.
