# AidQuest front-end flow

1. `index.html` loads CSS and plain JavaScript scripts in order. No npm or React.
2. `data.js` holds initial fictional records. `store.js` restores saved data and current user from browser-local storage.
3. `gamification.js` contains the preserved temporary game engine; `aiEngine.js` selects a prewritten scenario and evaluates answers against its answer key.
4. `ui.js` creates reusable HTML components and event bindings. Each `pages-*.js` file defines screens and handlers for the relevant role. `localization.js` translates common interface labels.
5. `app.js` interprets the hash route, checks demo role permissions and mounts the screen. Buttons either change the hash or invoke a handler, which updates state/storage and redraws the screen.
6. Instructor saves or submits content → `saveContent()` updates the shared `state.content` and persists it → Admin reviews and changes status → `library()` selects published records → Learner opens a lesson and submits a quiz → `recordActivity()` records results → Progress, class reports and System Analytics read the updated records.
7. `offline.js` registers `sw.js` on supported HTTP/HTTPS localhost/hosted origins; local `file://` access does not use a service worker.

Browser storage keys are shared by the three roles **within one origin and browser profile**. A new browser or a different localhost port has separate records. Use fictional data only; this architecture is not an authenticated multi-user production backend.
