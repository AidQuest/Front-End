# AidQuest — requirements traceability (prototype)

**Baseline:** AidQuest_Team_Roles_and_Blueprint.pdf, pages 6–9, and CSE334s-SW-Project-Spring26.pdf, page 4. The independent final FR/NFR, User Stories and Use Case files from the team were not available. The use-case names below are proposed mappings, **not** a transcription of the final Use Case Diagram. The Class column references the preliminary domain model; the vanilla JS implementation need not reproduce its Java-style classes one-for-one.

| FR / priority | User story | Actor / proposed use case | Domain class | Screen / implementation | Prototype status |
|---|---|---|---|---|---|
| FR1 / Must | Shared prerequisite | User: register, sign in/out, update profile | User, Learner, Instructor, Admin | Login, registration, profile; `store.js`, `pages-auth.js`, `app.js` | Local demo accounts and route guards; no secure backend |
| FR2 / Must | Learning prerequisite | Learner: browse/open lessons | Lesson | Learn, lesson detail; `library()`, `pages-learner.js` | Published content, search, category and difficulty filters; bundled demo distinguished |
| FR3 / Must | US1 | Learner: start adaptive scenario | Scenario, AIEngine | Simulate; `aiEngine.js` | Random selection among 4 prewritten variants per topic; difficulty recommendation; not real generative AI or validated clinical scenarios |
| FR4 / Must | US2 | Learner: choose action, receive feedback, continue | Scenario, AIEngine | Play, results, checkpoint | Immediate mock evaluation and feedback; current XP rules provisional |
| FR5 / Must | Learning prerequisite | Learner: submit quiz | Quiz, Question, Lesson | Lesson/quiz/results | Multiple-question quiz and result; only available for published demo lessons |
| FR6 / Must | US3, US5 | Learner: earn rewards and maintain streak | Learner, Badge, Progress | Progress, activity results | Existing provisional gamification preserved unchanged; Role 9 must approve/replace rules |
| FR7 / Should | US4 | Learner: view progress and weak topics | Progress | Progress, recent activity | Dynamic local data; formulas depend on provisional Role 9 logic |
| FR8 / Should | US6 | Learner: join class, view rankings | Leaderboard, Learner | Leaderboard, privacy | Local class/weekly/global-scope demos; no shared online ranking; final ranking rules pending Role 9 |
| FR9 / Should | US7, US8 | Instructor: create/update lesson and quiz, submit, view class report | Instructor, Lesson, Quiz, Question, Progress | Content, editor, classes, activities | Draft, question add/remove, submission, revision, class reports, assignments, CSV/print |
| FR10 / Should | US9 | Admin: manage accounts, review and publish content | Admin, User, Lesson | Users, review, analytics, audit | Role/status changes, local account management, approval, return for changes and dynamic analytics |
| FR11 / Could | US10 | Learner: view quick guide offline | Shared UI (no separate class specified) | Quick Guide | Bundled selected-region references for Egypt/EU; local files work without network; service worker added for localhost, offline cache not browser-tested |
| FR12 / Could | US5 | Learner: set reminder preference | Learner, Progress | Profile, privacy | Preference stored; actual timed notifications not implemented |
| Additional Class Diagram operation | — | Admin: view system analytics | Admin (`viewAnalytics()`) | Analytics | Dynamic aggregate counts and local activity; no remote analytics |

## NFR review

| Baseline NFR | Prototype implementation / boundary |
|---|---|
| Performance | Local assets and synchronous mock scenario selection; no formal 2s/3s performance benchmark |
| Usability | Consistent navigation, filters, status feedback and dialogs; formal user study pending |
| Security | Demonstrated role routing, suspension and demo lockout; no hashed passwords, server enforcement or TLS implementation |
| Privacy | Fictional records, nickname visibility, analytics preference; no real medical data or remote analytics |
| Reliability | Local persistence and scenario checkpoint; no uptime claim; browser storage behavior depends on environment |
| Scalability | Not a networked implementation; 5,000-concurrent-user requirement not demonstrated |
| Localization | English and expanded Arabic UI labels with RTL; dynamic copy, authored content, and some interface messages remain English |
| Content accuracy | Review workflow and reference fields demonstrate moderation; specialist validation and approved content outstanding |
| Portability | Responsive HTML/CSS/JS for desktop/mobile browser; no native apps |
| Offline | Bundled local assets; optional Google Fonts have fallbacks. Localhost service worker caches shell after first successful load; not an audited production offline deployment |

## Final-team reconciliation checklist

- [ ] Compare each ID and priority against the final Requirements Document.
- [ ] Compare US acceptance criteria and final actor permissions against the final User Stories and Use Case Diagram.
- [ ] Confirm final Class Diagram operations and any newly added classes with Role 6.
- [ ] Confirm Role 9 scenario data, AI scoring and gamification contracts; replace provisional logic.
- [ ] Obtain qualified review of all first-aid teaching content.
- [ ] Run the acceptance walkthrough in the actual presentation browser and capture evidence.

Any extra features (class invite codes, assignments, audit and CSV export) are prototype design choices that support the baseline, not separately mandated requirements.
